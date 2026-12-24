# room – נכתב עם Claude, מתוך המדריך ב-hakelim.com/kelim/
# הרצה: בבלנדר, לשונית Scripting, פתיחת הקובץ ו-Run Script
import bpy, math, random, sys
from mathutils import Vector, noise

# ---------- עזרים משותפים ----------
def clean(sky=(0.03, 0.05, 0.12), horizon=None, strength=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    w = bpy.data.worlds.new("sky"); s.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes["Background"]
    bg.inputs["Strength"].default_value = strength
    if horizon:
        tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        nt.links.new(tc.outputs["Generated"], sep.inputs[0])
        nt.links.new(sep.outputs["Z"], ramp.inputs[0])
        e = ramp.color_ramp.elements
        e[0].position = 0.0; e[0].color = (*horizon, 1); e[1].position = 0.45; e[1].color = (*sky, 1)
        nt.links.new(ramp.outputs[0], bg.inputs["Color"])
    else:
        bg.inputs["Color"].default_value = (*sky, 1)
    return s

def mat(name, color, rough=0.6, metal=0.0, glow=None, glow_power=0.0, alpha=1.0, glass=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Transmission Weight"].default_value = glass
    if glow:
        b.inputs["Emission Color"].default_value = (*glow, 1)
        b.inputs["Emission Strength"].default_value = glow_power
    return m

def put(o, m=None, smooth=False):
    if m: o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o

def cube(loc, size, m, bevel=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.object; o.scale = [v / 2 for v in size]
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        md = o.modifiers.new("b", "BEVEL"); md.width = bevel; md.segments = 4
    return put(o, m, bevel > 0)

def cyl(loc, r, h, m, verts=48, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    o = bpy.context.object
    if bevel:
        md = o.modifiers.new("b", "BEVEL"); md.width = bevel; md.segments = 3
    return put(o, m)

def cone(loc, r1, r2, h, m, verts=32, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=h, location=loc, rotation=rot)
    return put(bpy.context.object, m)

def ball(loc, r, m, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=loc)
    o = bpy.context.object; o.scale = scale
    return put(o, m, True)

def mesh(name, verts, faces, m, smooth=False, loc=(0, 0, 0)):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.location = loc
    return put(o, m, smooth)

def copy(o, loc, rot=(0, 0, 0), scale=1.0):
    c = o.copy(); c.location = loc; c.rotation_euler = rot; c.scale = (scale,) * 3
    bpy.context.scene.collection.objects.link(c)
    return c

def aim(o, target):
    o.rotation_euler = (Vector(target) - o.location).to_track_quat("-Z", "Y").to_euler()

def camera(loc, target, lens=50, dof=None, f=2.0):
    cam = bpy.data.cameras.new("cam"); cam.lens = lens
    o = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(o)
    o.location = loc; aim(o, target); bpy.context.scene.camera = o
    if dof:
        cam.dof.use_dof = True
        cam.dof.focus_distance = (Vector(dof) - Vector(loc)).length
        cam.dof.aperture_fstop = f
    return o

def sun(elevation, azimuth, color=(1, 0.95, 0.9), power=3.0, angle=2.0):
    li = bpy.data.lights.new("sun", "SUN"); li.color = color; li.energy = power
    li.angle = math.radians(angle)
    o = bpy.data.objects.new("sun", li); bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = (math.radians(90 - elevation), 0, math.radians(azimuth))
    return o

def area(loc, target, color, power, size=2.0):
    li = bpy.data.lights.new("area", "AREA"); li.color = color; li.energy = power; li.size = size
    o = bpy.data.objects.new("area", li); bpy.context.scene.collection.objects.link(o)
    o.location = loc; aim(o, target)
    return o

def point(loc, color, power, radius=0.05):
    li = bpy.data.lights.new("p", "POINT"); li.color = color; li.energy = power; li.shadow_soft_size = radius
    o = bpy.data.objects.new("p", li); bpy.context.scene.collection.objects.link(o); o.location = loc
    return o

def orbit(cam, target, frames, degrees):
    """מצלמה שמקיפה את המטרה – אנימציה."""
    s = bpy.context.scene; s.frame_start = 1; s.frame_end = frames
    off = cam.location - Vector(target)
    r = math.hypot(off.x, off.y); a0 = math.atan2(off.y, off.x)
    for f in range(1, frames + 1):
        a = a0 + math.radians(degrees) * ((f - 1) / max(frames - 1, 1) - 0.5)
        cam.location = Vector(target) + Vector((r * math.cos(a), r * math.sin(a), off.z))
        aim(cam, target)
        cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f)

def finish(name, size=(1200, 900), samples=96):
    """מגדיר רינדור, שומר קובץ blend ומרנדר. אחרי -- אפשר להעביר: תיקייה, אחוז, דגימות, פריימים."""
    import os
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out = a[0] if a else os.path.join(os.path.expanduser("~"), "blender-guide")
    pct = int(a[1]) if len(a) > 1 else 100
    samples = int(a[2]) if len(a) > 2 else samples
    frames = a[3] if len(a) > 3 else "still"
    os.makedirs(out, exist_ok=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
            if any(d.type == kind for d in prefs.devices):
                for d in prefs.devices: d.use = d.type == kind
                s.cycles.device = "GPU"
                break
        except TypeError:
            pass
    s.render.resolution_x, s.render.resolution_y = size
    s.render.resolution_percentage = pct
    s.render.image_settings.file_format = "PNG"
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, name + ".blend"), compress=True)
    if frames == "still":
        s.frame_set(s.frame_start if s.frame_end == 250 else (s.frame_start + s.frame_end) // 2)
        s.render.filepath = os.path.join(out, name + ".png")
        bpy.ops.render.render(write_still=True)
    elif frames == "anim" and s.frame_end != 250:
        for f in range(s.frame_start, s.frame_end + 1):
            s.frame_set(f)
            s.render.filepath = os.path.join(out, name, "%04d.png" % f)
            bpy.ops.render.render(write_still=True)
    print("DONE", name)

# ---------- הסצנה ----------
s = clean(sky=(0.35, 0.40, 0.55), strength=0.35)
wall = mat("wall", (0.78, 0.66, 0.52), 0.9); floor = mat("floor", (0.33, 0.17, 0.07), 0.5)
blue = mat("blue", (0.04, 0.10, 0.28), 0.95); white = mat("white", (0.85, 0.83, 0.78), 0.8); wood = mat("wood", (0.20, 0.09, 0.03), 0.45)
green = mat("green", (0.04, 0.2, 0.05), 0.6); lamp = mat("lamp", (1, 0.8, 0.5), glow=(1.0, 0.7, 0.35), glow_power=5)
pot = mat("pot", (0.55, 0.2, 0.08), 0.7)
cube((0, 0, -0.2), (10, 10, 0.4), floor); cube((-5.2, 0, 2.8), (0.4, 10.4, 6.4), wall); cube((0, 5.2, 2.8), (10, 0.4, 6.4), wall)
cube((0.3, -0.6, 0.03), (5.6, 4.2, 0.05), white, 0.02)
cube((-3.6, 0.2, 0.55), (2.2, 4.6, 0.7), blue, 0.18); cube((-4.55, 0.2, 1.35), (0.6, 4.6, 1.5), blue, 0.22)
for y in (-2.3, 2.7): cube((-3.6, y, 0.95), (2.3, 0.55, 1.1), blue, 0.2)
for y, m in ((-1.2, white), (1.6, pot)): cube((-4.05, y, 1.45), (0.35, 1.0, 0.9), m, 0.17, rot=(0, -0.2, 0))
cube((-0.6, -0.4, 0.85), (1.9, 2.6, 0.12), wood, 0.04)
for dx in (-0.8, 0.8):
    for dy in (-1.15, 1.15): cyl((-0.6 + dx, -0.4 + dy, 0.4), 0.07, 0.8, wood)
cube((-0.6, -0.8, 0.98), (0.8, 1.1, 0.12), blue, 0.02); cyl((-0.3, 0.4, 1.1), 0.18, 0.38, white, bevel=0.02)
random.seed(5)
for level in range(4):
    z = 0.9 + level * 1.15
    cube((2.3, 4.75, z), (4.2, 0.6, 0.1), wood)
    x = 0.35
    while x < 4.2:
        w, hh = random.uniform(0.12, 0.28), random.uniform(0.6, 0.95)
        cube((x, 4.75, z + 0.05 + hh / 2), (w, 0.45, hh), mat("book", (random.random() * 0.6, random.random() * 0.3, random.random() * 0.4), 0.7), 0.015)
        x += w + 0.03
cyl((3.8, -0.6, 0.35), 0.45, 0.7, pot, bevel=0.04)
for k in range(26):
    a, r = random.random() * 6.28, random.random() * 0.55
    ball((3.8 + r * math.cos(a), -0.6 + r * math.sin(a), 0.9 + random.random() * 1.2), 0.22, green, (1, 0.55, 1.2))
cyl((-3.9, 3.9, 1.6), 0.05, 3.2, wood); cone((-3.9, 3.9, 3.35), 0.6, 0.3, 0.7, lamp); point((-3.9, 3.9, 2.9), (1.0, 0.68, 0.35), 220, 0.2)
cube((-4.98, 0.2, 3.7), (0.08, 2.4, 1.7), wood); cube((-4.93, 0.2, 3.7), (0.05, 2.1, 1.4), mat("art", (0.9, 0.45, 0.15), 0.8))
area((5, -7, 8), (-1, 0, 1), (0.95, 0.95, 1.0), 650, 4)
cam = camera((13, -13, 11), (-0.4, 0.4, 1.7), lens=68)
finish("room")
