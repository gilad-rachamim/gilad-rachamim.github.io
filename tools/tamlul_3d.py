# איורי תלת-ממד לדף הניסיון של התמלול: blender -b -P tools/tamlul_3d.py -- <תיקיית פלט>
import bpy, math, sys
from mathutils import Vector

OUT = sys.argv[sys.argv.index("--") + 1]


def srgb(h):
    def lin(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))


def mat(h, rough=0.35, metal=0.0):
    m = bpy.data.materials.new(h); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*srgb(h), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m


def done(o, m, bevel=0.0):
    o.data.materials.append(m)
    if bevel:
        md = o.modifiers.new("b", "BEVEL"); md.width = bevel; md.segments = 5
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def box(loc, size, m, bevel=0.08, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.object; o.scale = [v / 2 for v in size]
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler = rot
    return done(o, m, bevel)


def ball(loc, r, m, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, radius=r, segments=48, ring_count=24)
    o = bpy.context.object; o.scale = scale
    return done(o, m)


def cyl(loc, r, h, m, rot=(0, 0, 0), bevel=0.02):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=r, depth=h, rotation=rot, vertices=64)
    return done(bpy.context.object, m, bevel)


def torus(loc, R, r, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(location=loc, rotation=rot, major_radius=R, minor_radius=r)
    return done(bpy.context.object, m)


def stage(w, h, target, dist, scale):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in [e.identifier for e in s.render.bl_rna.properties["engine"].enum_items] else "BLENDER_EEVEE"
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.film_transparent = True
    s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"
    s.view_settings.view_transform = "Standard"
    wd = bpy.data.worlds.new("w"); s.world = wd; wd.use_nodes = True
    wd.node_tree.nodes["Background"].inputs["Color"].default_value = (0.55, 0.6, 0.75, 1)
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); s.collection.objects.link(cam); s.camera = cam
    cam.data.type = "ORTHO"; cam.data.ortho_scale = scale
    pos = Vector((dist * 0.25, -dist, dist * 0.3))
    cam.location = Vector(target) + pos
    cam.rotation_euler = (-pos).to_track_quat("-Z", "Y").to_euler()
    for loc, e, col, size in (((-4, -5, 6), 420, (1, 0.93, 0.8), 4), ((6, -2, 2), 180, (0.6, 0.75, 1), 3), ((1, 4, 5), 300, (1, 0.7, 0.3), 2)):
        li = bpy.data.lights.new("a", "AREA"); li.energy = e; li.color = col; li.size = size
        o = bpy.data.objects.new("a", li); s.collection.objects.link(o); o.location = loc
        o.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()


def shot(name):
    bpy.context.scene.render.filepath = f"{OUT}/{name}.png"
    bpy.ops.render.render(write_still=True)


def mic():
    """מיקרופון זהב, גלי קול ודף שהמילים נכתבות בו."""
    stage(900, 600, (0, 0, 0), 12, 6.2)
    gold, navy, white, teal, pink = mat("ffc21a", .22, .85), mat("14236e", .3, .3), mat("fffdf6", .55), mat("19d3a2", .3), mat("ff4d9d", .3)
    x = 1.55
    ball((x, 0, 1.0), .72, gold); cyl((x, 0, .45), .72, 1.1, gold, bevel=.05); ball((x, 0, -.1), .72, gold, (1, 1, .55))
    for z in (.25, .6, .95):
        torus((x, 0, z), .735, .035, navy)
    torus((x, 0, .1), .98, .085, navy)
    cyl((x, 0, -1.15), .1, .65, navy); cyl((x, 0, -1.55), .6, .18, navy, bevel=.06)
    for i, h in enumerate((.45, 1.0, 1.55, .8)):
        box((.3 - i * .28, -.2, .35), (.15, .15, h), (teal, pink)[i % 2], .07)
    rot = (0, math.radians(-7), math.radians(12))
    box((-1.85, .15, .05), (2.0, .12, 2.6), white, .06, rot)
    for i, w in enumerate((1.45, 1.55, 1.2, 1.5, .9, 1.35)):
        z = .95 - i * .34
        box((-1.85 + (1.55 - w) / 2 + z * -.12, .03 - (1.55 - w) * .1, z), (w, .06, .11), gold if i == 0 else navy, .03, rot)
    shot("mic")


def calendar():
    """לוח שנה עם תאריך מסומן, שעון ומטבעות: 'מה סוכם'."""
    stage(900, 600, (0, 0, 0), 12, 5.6)
    gold, navy, white, pink, teal = mat("ffc21a", .22, .85), mat("14236e", .35), mat("fffdf6", .55), mat("ff4d9d", .3), mat("19d3a2", .3)
    tilt = (math.radians(-4), 0, math.radians(8))
    box((-.3, .2, -.1), (3.0, .35, 2.7), white, .14, tilt)
    box((-.3, .17, 1.1), (3.02, .42, .62), pink, .14, tilt)
    for x in (-1.25, -.3, .65):
        torus((x, .1, 1.5), .17, .055, navy, (0, math.radians(90), 0))
    for r in range(3):
        for c in range(4):
            hit = (r, c) == (1, 2)
            x, z = -1.35 + c * .7, .45 - r * .62
            box((x, -.04 - .1 * hit + x * .14, z), (.48, .16 if hit else .08, .42), gold if hit else mat("cdd8ff", .5), .06, tilt)
    cyl((1.75, -.6, -.75), .78, .28, teal, (math.radians(90), 0, 0), .07)
    cyl((1.75, -.76, -.75), .62, .06, white, (math.radians(90), 0, 0))
    box((1.75, -.82, -.55), (.09, .05, .44), navy, .03)
    box((1.93, -.82, -.75), (.38, .05, .09), navy, .03)
    for i in range(3):
        cyl((-1.9, -.8, -1.3 + i * .17), .48, .14, gold, bevel=.04)
    shot("yoman")


mic()
calendar()
