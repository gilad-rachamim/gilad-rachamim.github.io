# gift – נכתב עם Claude, מתוך המדריך ב-hakelim.com/kelim/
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
random.seed(3)
s = clean(sky=(0.02, 0.01, 0.05), strength=1.0)
red = mat("red", (0.55, 0.015, 0.03), 0.35); gold = mat("gold", (1.0, 0.7, 0.22), 0.25, 1.0)
floor = mat("floor", (0.03, 0.015, 0.07), 0.3)
cube((0, 0, -0.25), (40, 40, 0.5), floor)
cube((0, 0, 1.0), (2.6, 2.6, 2.0), red, 0.08); cube((0, 0, 2.25), (2.85, 2.85, 0.5), red, 0.08)
cube((0, 0, 1.0), (0.42, 2.66, 2.02), gold, 0.02); cube((0, 0, 1.0), (2.66, 0.42, 2.02), gold, 0.02)
cube((0, 0, 2.27), (0.44, 2.9, 0.52), gold, 0.02); cube((0, 0, 2.27), (2.9, 0.44, 0.52), gold, 0.02)
for sx in (-1, 1):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.52, minor_radius=0.14, location=(sx * 0.46, 0, 2.9))
    o = bpy.context.object; o.rotation_euler = (math.radians(90), math.radians(sx * 28), 0); o.scale = (1.15, 0.75, 1.2); put(o, gold, True)
ball((0, 0, 2.62), 0.24, gold)
cols = [(1.0, 0.75, 0.2), (0.1, 0.6, 0.9), (0.9, 0.1, 0.4), (0.2, 0.8, 0.35)]
ms = [mat("c%d" % i, c, 0.3, 0.3, glow=c, glow_power=0.5) for i, c in enumerate(cols)]
for i in range(260):
    p = (random.uniform(-6, 6), random.uniform(-3, 7), random.uniform(0.05, 7.5) if i % 3 else 0.03)
    if abs(p[0]) < 2 and p[2] < 3.6 and p[1] < 1.6: continue
    cube(p, (0.16, 0.09, 0.015), ms[i % 4], rot=(random.random() * 3, random.random() * 3, random.random() * 3) if p[2] > 0.1 else (0, 0, random.random() * 3))
area((-5, -5, 7), (0, 0, 1.5), (1.0, 0.85, 0.65), 700, 3)
area((6, 1, 3), (0, 0, 1.5), (0.35, 0.5, 1.0), 350, 3)
area((0, 6, 5), (0, 0, 2), (1.0, 0.3, 0.6), 500, 3)
cam = camera((5.2, -9.2, 5.0), (0, 0, 1.6), lens=55, dof=(0, -1.3, 2), f=1.0)
orbit(cam, (0, 0, 1.6), 96, 50)
finish("gift")
