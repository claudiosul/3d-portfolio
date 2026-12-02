"""
auto_swap.py — Sostituzione chirurgica di blender/sen.blend con blender/claudio.glb:
1. Rileva automaticamente i bulbi oculari scolpiti in claudio.glb (fitting sferico
   sui poligoni della sclera) e allinea scala e posizione di claudio.glb in modo che
   gli occhi e il volto coincidano 1:1 con gli occhi e il volto originali di sen.blend.
   Così tutte le inquadrature di CameraAction (Hero + 4 intermedie sulle guance + finale)
   inquadrano esattamente gli stessi punti del viso allo stesso livello di zoom.
2. Segmenta chirurgicamente solo i bulbi scolpiti di claudio.glb (lasciando intatte
   palpebre e ciglia) e crea due sfere mobili separate ('eye_L', 'eye_R') con pivot
   al centro esatto del bulbo e texture 1024x1024 anti-aliased campionata da claudio.glb.
3. Aggancia (raycast) i punti focali focus-0..5 esattamente sulla superficie del volto
   di claudio.glb lungo il raggio della camera, per un autofocus DoF perfetto.
4. Preserva Camera + CameraAction ed esporta in web/public/models/me.glb.

Uso:
    blender -b blender/sen.blend -P auto_swap.py
"""

import math
import os
import re
import sys
from collections import deque

import bmesh
import bpy
import numpy as np
from mathutils import Vector

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BLEND_PATH = os.path.join(ROOT_DIR, "blender", "sen.blend")
NEW_MODEL_PATH = os.path.join(ROOT_DIR, "blender", "claudio.glb")
EXPORT_GLB_PATH = os.path.join(ROOT_DIR, "web", "public", "models", "me.glb")


def ensure_object_mode():
    if bpy.context.mode != "OBJECT":
        try:
            bpy.ops.object.mode_set(mode="OBJECT")
        except RuntimeError:
            pass


def world_bbox(obj):
    pts = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    bmin = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    bmax = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return bmin, bmax


def select_only(objects, active=None):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        if o is not None and o.name in bpy.data.objects:
            o.select_set(True)
    if active is not None and active.name in bpy.data.objects:
        bpy.context.view_layer.objects.active = active
    elif objects:
        bpy.context.view_layer.objects.active = objects[0]


def get_base_color_image(mesh_obj):
    for mat in mesh_obj.data.materials:
        if mat and mat.node_tree:
            for n in mat.node_tree.nodes:
                if n.type == "BSDF_PRINCIPLED":
                    links = n.inputs["Base Color"].links
                    if links and links[0].from_node.type == "TEX_IMAGE":
                        return links[0].from_node.image
    for mat in mesh_obj.data.materials:
        if mat and mat.node_tree:
            for n in mat.node_tree.nodes:
                if n.type == "TEX_IMAGE" and n.image:
                    return n.image
    return None


def fit_sphere(points):
    """Least-squares sphere fit: returns (center_vec3, radius, mean_error)."""
    A = np.hstack([2.0 * points, np.ones((len(points), 1))])
    b = np.sum(points ** 2, axis=1)
    sol, _, _, _ = np.linalg.lstsq(A, b, rcond=None)
    center = sol[:3]
    radius = float(np.sqrt(sol[3] + np.sum(center ** 2)))
    err = float(np.mean(np.abs(np.linalg.norm(points - center, axis=1) - radius)))
    return center, radius, err


def is_sclera_rgb(rgb):
    r, g, b = float(rgb[0]), float(rgb[1]), float(rgb[2])
    val = max(r, g, b)
    sat = val - min(r, g, b)
    return val > 0.55 and sat < 0.09 and (r - b) < 0.07


def is_skin_rgb(rgb):
    r, g, b = float(rgb[0]), float(rgb[1]), float(rgb[2])
    # Pelle rosata/pesca di claudio.glb: luminosa con blu > 0.22 (non confonde mai l'iride ambra che ha blu < 0.12)
    return r > 0.40 and g > 0.28 and b > 0.22 and (r - b) > 0.12


def detect_eyes_in_mesh(mesh_obj, pix, w, h, search_boxes=None):
    """
    Rileva i due bulbi oculari scolpiti nella mesh (in coordinate mondo correnti)
    tramite fitting sferico sui poligoni della sclera.
    Se search_boxes è None, ricava automaticamente la fascia degli occhi dalla bbox del modello.
    """
    mw = mesh_obj.matrix_world
    mesh = mesh_obj.data
    uv_layer = mesh.uv_layers.active.data

    if search_boxes is None:
        bmin, bmax = world_bbox(mesh_obj)
        height = bmax.z - bmin.z
        width = bmax.x - bmin.x
        mid_x = 0.5 * (bmin.x + bmax.x)
        # In un busto/volto gli occhi si trovano nella metà superiore frontale (-Y)
        z_lo = bmin.z + 0.50 * height
        z_hi = bmin.z + 0.85 * height
        y_hi = bmin.y + 0.45 * (bmax.y - bmin.y)
        search_boxes = [
            ("eye_L", (mid_x - 0.35 * width, mid_x - 0.02 * width), (z_lo, z_hi), y_hi),
            ("eye_R", (mid_x + 0.02 * width, mid_x + 0.35 * width), (z_lo, z_hi), y_hi),
        ]

    eyes_info = []
    for eye_name, (x_min, x_max), (z_min, z_max), y_max in search_boxes:
        sclera_pts = []
        sclera_rgbs = []
        region_faces = []
        for poly in mesh.polygons:
            c = mw @ poly.center
            if not (x_min <= c.x <= x_max and z_min <= c.z <= z_max and c.y < y_max):
                continue
            u = sum(uv_layer[li].uv.x for li in poly.loop_indices) / len(poly.loop_indices)
            v = sum(uv_layer[li].uv.y for li in poly.loop_indices) / len(poly.loop_indices)
            px = int(max(0, min(w - 1, u * w)))
            py = int(max(0, min(h - 1, v * h)))
            rgb = pix[py, px, :3]
            pt = np.array([c.x, c.y, c.z], dtype=np.float64)
            region_faces.append((pt, rgb))
            if is_sclera_rgb(rgb):
                sclera_pts.append(pt)
                sclera_rgbs.append(rgb)

        if len(sclera_pts) < 20:
            raise RuntimeError(f"Sclera non trovata per {eye_name} nel box x=({x_min:.3f},{x_max:.3f}), z=({z_min:.3f},{z_max:.3f})")

        sclera_pts_np = np.array(sclera_pts, dtype=np.float64)
        center, radius, err = fit_sphere(sclera_pts_np)
        sclera_avg = np.mean(sclera_rgbs, axis=0).astype(np.float32)

        # Centro pupilla sulla sfera per ricavare il vettore sguardo frontale
        pupil_pts = [
            pt for pt, rgb in region_faces
            if abs(np.linalg.norm(pt - center) - radius) < radius * 0.06
            and pt[1] < center[1] - 0.5 * radius
            and float(np.max(rgb)) < 0.05
            and abs(pt[0] - center[0]) < radius * 0.65
            and abs(pt[2] - center[2]) < radius * 0.55
        ]
        if pupil_pts:
            p_center = np.mean(pupil_pts, axis=0)
            fwd = p_center - center
            fwd = fwd / np.linalg.norm(fwd)
        else:
            fwd = np.array([0.0, -1.0, 0.0], dtype=np.float64)

        eyes_info.append({
            "name": eye_name,
            "center": center,
            "radius": radius,
            "err": err,
            "fwd": fwd,
            "sclera_rgb": sclera_avg,
            "x_range": (x_min, x_max),
            "z_range": (z_min, z_max),
        })
    return eyes_info


def build_eye_texture_from_claudio(name, mesh_obj, pix, w, h, center_np, radius, fwd_np, sclera_rgb):
    """
    Genera una texture 1024x1024 perfettamente liscia e anti-aliased campionando il
    profilo cromatico reale (pupilla, gradiente iride ambra/marrone superiore-inferiore,
    anello limbale e sclera) direttamente dai pixel di claudio.glb.
    """
    tex_size = 1024
    u_lin = np.linspace(0.0, 1.0, tex_size, dtype=np.float32)
    v_lin = np.linspace(0.0, 1.0, tex_size, dtype=np.float32)
    uu, vv = np.meshgrid(u_lin, v_lin)

    theta_deg = (1.0 - vv) * 180.0
    phi = (uu - 0.5) * 2.0 * math.pi
    sin_phi = np.sin(phi)

    fwd = fwd_np / np.linalg.norm(fwd_np)
    up_ref = np.array([0.0, 0.0, 1.0], dtype=np.float64)
    right = np.cross(up_ref, fwd)
    right = right / np.linalg.norm(right)
    up = np.cross(fwd, right)
    up = up / np.linalg.norm(up)

    mesh = mesh_obj.data
    uv_layer = mesh.uv_layers.active.data
    center_vec = Vector(center_np.tolist())

    top_iris_samples = []
    bot_iris_samples = []
    limbal_samples = []
    pupil_samples = []
    for deg in (6.0, 20.0, 26.0):
        th = math.radians(deg)
        for k in range(36):
            ph = (k / 36.0) * 2.0 * math.pi - math.pi
            d_np = math.cos(th) * fwd + math.sin(th) * (math.cos(ph) * right + math.sin(ph) * up)
            hit, loc, norm, poly_idx = mesh_obj.ray_cast(center_vec, Vector(d_np.tolist()), distance=radius * 1.35)
            if hit and poly_idx >= 0:
                poly = mesh.polygons[poly_idx]
                u_avg = sum(uv_layer[li].uv.x for li in poly.loop_indices) / len(poly.loop_indices)
                v_avg = sum(uv_layer[li].uv.y for li in poly.loop_indices) / len(poly.loop_indices)
                px = int(max(0, min(w - 1, u_avg * w)))
                py = int(max(0, min(h - 1, v_avg * h)))
                rgb = pix[py, px, :3]
                if deg == 20.0:
                    if math.sin(ph) > 0.25:
                        top_iris_samples.append(rgb)
                    elif math.sin(ph) < -0.25:
                        bot_iris_samples.append(rgb)
                elif deg == 6.0:
                    pupil_samples.append(rgb)
                else:
                    if float(np.max(rgb)) < 0.35:
                        limbal_samples.append(rgb)

    pupil_col = np.mean(pupil_samples, axis=0) if pupil_samples else np.array([0.005, 0.005, 0.015], dtype=np.float32)
    iris_top = np.mean(top_iris_samples, axis=0) if top_iris_samples else np.array([0.16, 0.06, 0.015], dtype=np.float32)
    iris_bot = np.mean(bot_iris_samples, axis=0) if bot_iris_samples else np.array([0.46, 0.21, 0.025], dtype=np.float32)
    limbal_col = np.mean(limbal_samples, axis=0) if limbal_samples else np.array([0.09, 0.035, 0.010], dtype=np.float32)

    def smoothstep(edge0, edge1, x):
        t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
        return t * t * (3.0 - 2.0 * t)

    vert_t = np.clip((sin_phi + 1.0) * 0.5, 0.0, 1.0)[..., None]
    iris_col = (1.0 - vert_t) * iris_bot + vert_t * iris_top

    limbal_w = smoothstep(22.5, 26.8, theta_deg)[..., None] * 0.65
    iris_col = (1.0 - limbal_w) * iris_col + limbal_w * limbal_col

    w_iris = smoothstep(13.2, 14.4, theta_deg)[..., None]
    w_sclera = smoothstep(26.8, 28.2, theta_deg)[..., None]

    col = (1.0 - w_iris) * pupil_col + w_iris * iris_col
    col = (1.0 - w_sclera) * col + w_sclera * sclera_rgb

    out = np.ones((tex_size, tex_size, 4), dtype=np.float32)
    out[:, :, :3] = np.clip(col, 0.0, 1.0)

    img = bpy.data.images.new(name=name, width=tex_size, height=tex_size, alpha=True)
    img.colorspace_settings.name = "sRGB"
    img.pixels.foreach_set(out.ravel())
    img.pack()
    return img


def create_eyeball_mesh(name, center_np, radius, eye_img):
    """
    Crea una sfera UV centrata sull'origine locale (0,0,0), con posizione mondo = center_np,
    rotazione (0,0,0) e UV equirettangolari con il polo della pupilla su -Y locale (+Z in Three.js).
    """
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=radius)

    uv_layer = bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        face.smooth = True
        for loop in face.loops:
            v = loop.vert.co.normalized()
            cos_th = max(-1.0, min(1.0, -v.y))
            th = math.acos(cos_th)
            ph = math.atan2(v.z, v.x)
            u = (ph / (2.0 * math.pi)) + 0.5
            v_coord = 1.0 - (th / math.pi)
            loop[uv_layer].uv = (u, v_coord)

    for face in bm.faces:
        us = [loop[uv_layer].uv.x for loop in face.loops]
        if max(us) - min(us) > 0.5:
            for loop in face.loops:
                if loop[uv_layer].uv.x < 0.5:
                    loop[uv_layer].uv.x += 1.0

    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()

    obj = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(obj)
    obj.location = Vector(center_np.tolist())
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    mat = bpy.data.materials.new(name=f"Mat_{name}")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = eye_img
    tex.extension = "EXTEND"

    bsdf.inputs["Roughness"].default_value = 0.10
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.6
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.4
    if "Coat Roughness" in bsdf.inputs:
        bsdf.inputs["Coat Roughness"].default_value = 0.05

    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

    me.materials.append(mat)
    return obj


def carve_sculpted_eye_faces(mesh_obj, pix, w, h, eyes_info):
    """
    Rimuove chirurgicamente SOLO i poligoni del bulbo oculare scolpito (sclera + iride + pupilla)
    da claudio.glb, lasciando intatte al 100% palpebre, ciglia e contorni, ed estrude
    leggermente verso l'interno (+Y) il bordo della palpebra.
    """
    mesh = mesh_obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.faces.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.verts.ensure_lookup_table()
    bm_uv = bm.loops.layers.uv.active

    def face_rgb(f):
        u = sum(l[bm_uv].uv.x for l in f.loops) / len(f.loops)
        v = sum(l[bm_uv].uv.y for l in f.loops) / len(f.loops)
        px = int(max(0, min(w - 1, u * w)))
        py = int(max(0, min(h - 1, v * h)))
        return pix[py, px, :3]

    to_delete = set()
    for info in eyes_info:
        center = info["center"]
        radius = info["radius"]
        fwd = info["fwd"]
        x_min, x_max = info["x_range"]
        z_min, z_max = info["z_range"]

        seeds = []
        candidates = set()
        for f in bm.faces:
            c = f.calc_center_median()
            if not (x_min <= c.x <= x_max and z_min <= c.z <= z_max and c.y < center[1] - 0.15 * radius):
                continue
            pt = np.array([c.x, c.y, c.z])
            d = float(np.linalg.norm(pt - center))
            rgb = face_rgb(f)
            if is_skin_rgb(rgb):
                continue
            vdir = (pt - center) / max(d, 1e-6)
            ang = math.degrees(math.acos(max(-1.0, min(1.0, float(np.dot(vdir, fwd))))))

            tol = radius * 0.105 if ang < 30.0 else radius * 0.055
            if abs(d - radius) > tol:
                continue

            if is_sclera_rgb(rgb) or ang < 31.5:
                candidates.add(f)
                if is_sclera_rgb(rgb) or ang < 27.0:
                    seeds.append(f)

        visited = set(seeds)
        q = deque(seeds)
        while q:
            cur = q.popleft()
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf not in visited and nf in candidates:
                        visited.add(nf)
                        q.append(nf)

        extra = set()
        for f in visited:
            for e in f.edges:
                for nf in e.link_faces:
                    if nf not in visited:
                        c = nf.calc_center_median()
                        pt = np.array([c.x, c.y, c.z])
                        d = float(np.linalg.norm(pt - center))
                        if abs(d - radius) < radius * 0.035 and not is_skin_rgb(face_rgb(nf)):
                            extra.add(nf)
        visited.update(extra)
        to_delete.update(visited)
        print(f"  [{info['name']}] Rimossi {len(visited)} poligoni del bulbo scolpito (palpebre intatte).")

    bmesh.ops.delete(bm, geom=list(to_delete), context="FACES")

    # Salda i vertici duplicati lungo le cuciture UV (le UV sono per-loop in Blender, quindi restano intatte!)
    # così le normali sulla pelle attorno agli occhi e al naso sono 100% continue e prive di crepe/spigoli.
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)

    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def adjust_initial_camera_zoom(cam_obj, target_y=-3.35, target_z=0.34):
    """
    Avvicina leggermente il solo keyframe iniziale (frame 1) di CameraAction in modo
    che il bordo inferiore del busto scenda oltre il bordo inferiore dello schermo
    (nessun vuoto sotto il busto), mantenendo margine sopra i capelli e lasciando
    invariate tutte le inquadrature successive (frame 50..350).
    """
    if not cam_obj or not cam_obj.animation_data or not cam_obj.animation_data.action:
        return
    act = cam_obj.animation_data.action
    fcurves = []
    if hasattr(act, "layers"):
        for layer in act.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    fcurves.extend(bag.fcurves)
    elif hasattr(act, "fcurves"):
        fcurves.extend(act.fcurves)

    for fc in fcurves:
        if fc.data_path != "location" or fc.array_index not in (1, 2):
            continue
        new_val = target_y if fc.array_index == 1 else target_z
        for kp in fc.keyframe_points:
            if abs(kp.co.x - 1.0) < 0.5:
                dy = new_val - kp.co.y
                kp.co.y = new_val
                kp.handle_left.y += dy
                kp.handle_right.y += dy
        fc.update()
    print(f"  [Camera] Frame 1 zoommato: y={target_y}, z={target_z} (nessun vuoto sotto il busto).")


def snap_focus_points_to_face(new_mesh, cam_obj, focus_objs):
    """
    Proietta ciascun focus-k lungo il raggio Camera(frame=50*k) -> focus-k sulla superficie
    reale del viso di claudio.glb, garantendo un autofocus DoF sempre nitido sulle guance.
    """
    scene = bpy.context.scene
    frame_map = {
        "focus-0": 1,
        "focus-start": 1,
        "focus-1": 50,
        "focus-2": 100,
        "focus-3": 150,
        "focus-4": 200,
        "focus-5": 250,
    }
    for fobj in focus_objs:
        fr = frame_map.get(fobj.name)
        if fr is None:
            continue
        scene.frame_set(fr)
        bpy.context.view_layer.update()
        cam_pos = cam_obj.matrix_world.translation.copy()
        target_pos = fobj.matrix_world.translation.copy()
        direction = (target_pos - cam_pos).normalized()
        hit, loc, norm, poly_idx = new_mesh.ray_cast(cam_pos, direction, distance=10.0)
        if hit:
            mw = fobj.matrix_world.copy()
            fobj.parent = None
            fobj.matrix_world = mw
            fobj.location = loc
            print(f"  [Focus] {fobj.name} (frame {fr:3d}) agganciato alla superficie: {tuple(round(x, 4) for x in loc)}")
    scene.frame_set(1)
    bpy.context.view_layer.update()


def main():
    # 1. Inizializzazione
    current_blend = os.path.abspath(bpy.data.filepath) if bpy.data.filepath else ""
    if os.path.normcase(current_blend) != os.path.normcase(os.path.abspath(BLEND_PATH)):
        print(f"[1/7] Apertura {BLEND_PATH}...")
        bpy.ops.wm.open_mainfile(filepath=BLEND_PATH)
    else:
        print(f"[1/7] Scena già aperta: {BLEND_PATH}")

    ensure_object_mode()
    bpy.context.scene.frame_set(1)
    bpy.context.view_layer.update()

    # 2. Identificazione oggetti originali in sen.blend (in particolare occhi di riferimento per l'allineamento facciale!)
    print("[2/7] Identificazione oggetti e landmark facciali originali in sen.blend...")
    armature = next((o for o in bpy.data.objects if o.type == "ARMATURE"), None)
    old_eye_objs = sorted(
        [o for o in bpy.data.objects if re.search(r"eye", o.name, re.IGNORECASE)],
        key=lambda o: o.matrix_world.translation.x,
    )
    focus_objs = [o for o in bpy.data.objects if o.name.startswith("focus-")]
    camera_objs = [o for o in bpy.data.objects if o.type == "CAMERA"]

    body_obj = bpy.data.objects.get("man")
    if body_obj is None:
        raise RuntimeError("Impossibile trovare 'man' in sen.blend.")
    if len(old_eye_objs) < 2:
        raise RuntimeError("Servono almeno 2 oggetti occhio in sen.blend per l'allineamento facciale.")

    # Calcola punto medio e distanza interpupillare (IPD) degli occhi originali di Sen
    sen_eL = old_eye_objs[0].matrix_world.translation.copy()
    sen_eR = old_eye_objs[-1].matrix_world.translation.copy()
    sen_eye_mid = (sen_eL + sen_eR) * 0.5
    sen_ipd = (sen_eR - sen_eL).length
    print(f"  Sen occhi: L={tuple(round(x, 4) for x in sen_eL)}, R={tuple(round(x, 4) for x in sen_eR)}, IPD={sen_ipd:.4f}")

    orig_body_name = body_obj.name
    orig_body_origin = body_obj.matrix_world.translation.copy()
    orig_action = body_obj.animation_data.action if (body_obj.animation_data and body_obj.animation_data.action) else None

    # 3. Importazione claudio.glb
    if not os.path.isfile(NEW_MODEL_PATH):
        raise FileNotFoundError(f"Nuovo modello non trovato: {NEW_MODEL_PATH}")

    print(f"[3/7] Importazione {NEW_MODEL_PATH}...")
    before_names = set(bpy.data.objects.keys())
    bpy.ops.import_scene.gltf(filepath=NEW_MODEL_PATH)
    imported_objs = [bpy.data.objects[n] for n in bpy.data.objects.keys() if n not in before_names]
    imported_meshes = [o for o in imported_objs if o.type == "MESH"]
    if len(imported_meshes) > 1:
        select_only(imported_meshes, active=imported_meshes[0])
        with bpy.context.temp_override(
            active_object=imported_meshes[0],
            selected_objects=imported_meshes,
            selected_editable_objects=imported_meshes,
        ):
            bpy.ops.object.join()
    new_mesh = imported_meshes[0]

    if new_mesh.parent is not None:
        mw = new_mesh.matrix_world.copy()
        new_mesh.parent = None
        new_mesh.matrix_world = mw
    for o in list(imported_objs):
        if o != new_mesh and o.name in bpy.data.objects:
            bpy.data.objects.remove(o, do_unlink=True)
    bpy.context.view_layer.update()

    # Carica la texture Base Color di claudio.glb
    base_img = get_base_color_image(new_mesh)
    if base_img is None:
        raise RuntimeError("Texture Base Color non trovata su claudio.glb.")
    w, h = base_img.size[0], base_img.size[1]
    pix = np.array(base_img.pixels[:], dtype=np.float32).reshape((h, w, 4))

    # 4. Allineamento FACCIALE 1:1 (occhi di claudio.glb -> occhi di sen.blend)
    print("[4/7] Rilevamento occhi su claudio.glb e allineamento facciale 1:1 con sen.blend...")
    raw_eyes = detect_eyes_in_mesh(new_mesh, pix, w, h, search_boxes=None)
    raw_cL = Vector(raw_eyes[0]["center"].tolist())
    raw_cR = Vector(raw_eyes[1]["center"].tolist())
    raw_ipd = (raw_cR - raw_cL).length
    scale_factor = sen_ipd / raw_ipd

    new_mesh.scale = tuple(s * scale_factor for s in new_mesh.scale)
    bpy.context.view_layer.update()

    # Dopo la scala, calcola dove è finito il punto medio degli occhi di Claudio e traslalo su sen_eye_mid
    scaled_cL = new_mesh.matrix_world @ (new_mesh.matrix_world.inverted() @ (raw_cL * scale_factor))
    # Più semplicemente: raw_eyes erano in world space con location=(0,0,0) e scale=(1,1,1), quindi dopo scale_factor:
    scaled_mid = ((raw_cL + raw_cR) * 0.5) * scale_factor
    delta = sen_eye_mid - scaled_mid
    new_mesh.location += delta
    bpy.context.view_layer.update()

    # Applica trasformazioni e porta l'origine a orig_body_origin (0,0,0)
    select_only([new_mesh], active=new_mesh)
    with bpy.context.temp_override(
        active_object=new_mesh,
        selected_objects=[new_mesh],
        selected_editable_objects=[new_mesh],
    ):
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.context.scene.cursor.location = orig_body_origin
    with bpy.context.temp_override(
        active_object=new_mesh,
        selected_objects=[new_mesh],
        selected_editable_objects=[new_mesh],
    ):
        bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    bpy.context.view_layer.update()

    nbmin, nbmax = world_bbox(new_mesh)
    print(f"  Scala facciale applicata: {scale_factor:.4f} (IPD allineata a {sen_ipd:.4f})")
    print(f"  BBox finale claudio: min={tuple(round(v, 3) for v in nbmin)}, max={tuple(round(v, 3) for v in nbmax)}")

    # 5. Estrazione precisa degli occhi sulle coordinate allineate + creazione eye_L / eye_R + rimozione chirurgica
    print("[5/7] Estrazione occhi scolpiti e creazione sfere mobili eye_L / eye_R...")
    aligned_boxes = [
        ("eye_L", (sen_eL.x - 0.11, sen_eL.x + 0.08), (sen_eL.z - 0.07, sen_eL.z + 0.07), sen_eL.y + 0.02),
        ("eye_R", (sen_eR.x - 0.08, sen_eR.x + 0.11), (sen_eR.z - 0.07, sen_eR.z + 0.07), sen_eR.y + 0.02),
    ]
    eyes_info = detect_eyes_in_mesh(new_mesh, pix, w, h, search_boxes=aligned_boxes)
    for info in eyes_info:
        print(f"  {info['name']}: center={np.round(info['center'], 4)}, R={info['radius']:.4f} (err={info['err']:.5f}), fwd={np.round(info['fwd'], 4)}")

    new_eye_objs = []
    for info in eyes_info:
        eye_img = build_eye_texture_from_claudio(
            name=f"Tex_{info['name']}",
            mesh_obj=new_mesh,
            pix=pix,
            w=w,
            h=h,
            center_np=info["center"],
            radius=info["radius"],
            fwd_np=info["fwd"],
            sclera_rgb=info["sclera_rgb"],
        )
        eye_obj = create_eyeball_mesh(
            name=info["name"],
            center_np=info["center"],
            radius=info["radius"] * 0.985,
            eye_img=eye_img,
        )
        new_eye_objs.append(eye_obj)

    carve_sculpted_eye_faces(new_mesh, pix, w, h, eyes_info)

    # Zoomma leggermente il solo frame 1 della camera per nascondere il vuoto sotto il busto
    if camera_objs:
        adjust_initial_camera_zoom(camera_objs[0], target_y=-3.35, target_z=0.34)
        snap_focus_points_to_face(new_mesh, camera_objs[0], focus_objs)

    # 6. Sostituzione corpo originale e parenting
    print("[6/7] Rimozione vecchio modello/occhi e parenting nuovi occhi e punti focali...")
    bpy.context.view_layer.update()
    keep_focus = [f for f in focus_objs if f.name in bpy.data.objects]
    saved_focus_mw = {f: f.matrix_world.copy() for f in keep_focus}
    for f in keep_focus:
        f.parent = None
        f.matrix_world = saved_focus_mw[f]

    for o in list(old_eye_objs):
        if o.name in bpy.data.objects:
            bpy.data.objects.remove(o, do_unlink=True)
    for c in list(body_obj.children):
        if c not in keep_focus and c.name in bpy.data.objects:
            bpy.data.objects.remove(c, do_unlink=True)
    bpy.data.objects.remove(body_obj, do_unlink=True)

    new_mesh.name = orig_body_name

    if armature is not None:
        select_only([new_mesh, armature], active=armature)
        with bpy.context.temp_override(
            active_object=armature,
            selected_objects=[new_mesh, armature],
            selected_editable_objects=[new_mesh, armature],
        ):
            bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    else:
        if orig_action is not None:
            if new_mesh.animation_data is None:
                new_mesh.animation_data_create()
            new_mesh.animation_data.action = orig_action

        for f in keep_focus:
            f.parent = new_mesh
            f.matrix_parent_inverse = new_mesh.matrix_world.inverted()
            f.matrix_world = saved_focus_mw[f]

        for e in new_eye_objs:
            mw = e.matrix_world.copy()
            e.parent = new_mesh
            e.matrix_parent_inverse = new_mesh.matrix_world.inverted()
            e.matrix_world = mw

    bpy.context.view_layer.update()

    # 7. Esportazione GLB
    print(f"[7/7] Esportazione GLB in {EXPORT_GLB_PATH}...")
    export_objs = [new_mesh] + new_eye_objs + keep_focus + camera_objs
    if armature is not None:
        export_objs.append(armature)

    select_only(export_objs, active=new_mesh)
    os.makedirs(os.path.dirname(EXPORT_GLB_PATH), exist_ok=True)

    with bpy.context.temp_override(
        active_object=new_mesh,
        selected_objects=export_objs,
        selected_editable_objects=[o for o in export_objs if o.type in ("MESH", "ARMATURE")],
    ):
        bpy.ops.export_scene.gltf(
            filepath=EXPORT_GLB_PATH,
            export_format="GLB",
            use_selection=True,
            export_cameras=True,
            export_animations=True,
            export_extras=True,
            export_apply=True,
        )

    size_mb = os.path.getsize(EXPORT_GLB_PATH) / (1024 * 1024)
    print(f"COMPLETATO! Esportato {EXPORT_GLB_PATH} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"ERRORE in auto_swap.py: {exc}", file=sys.stderr)
        raise
