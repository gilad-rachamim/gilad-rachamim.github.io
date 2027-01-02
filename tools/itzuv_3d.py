# איורי תלת-ממד לכלים, לפי תחום: blender -b -P tools/itzuv_3d.py -- <תיקיית פלט> [שמות]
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



R = math.radians
FRONT = (R(90), 0, 0)


def M():
    return dict(gold=mat("ffc21a", .22, .85), navy=mat("14236e", .3, .3), white=mat("fffdf6", .55), teal=mat("19d3a2", .3),
                pink=mat("ff4d9d", .3), blue=mat("41a8ff", .3), red=mat("e8453c", .3), brown=mat("8a5a2b", .5))


def tor(loc, R_, r, m):  # טבעת שפונה למצלמה
    return torus(loc, R_, r, m, FRONT)


def disc(loc, r, h, m):
    return cyl(loc, r, h, m, FRONT, .06)


def rod(a, b, r, m):
    a, b = Vector(a), Vector(b)
    o = cyl((a + b) / 2, r, (b - a).length, m, bevel=r * .4)
    o.rotation_euler = (b - a).to_track_quat("Z", "Y").to_euler()
    return o


def coins(c, x, z, n, r=.55):
    for i in range(n):
        cyl((x, -.2, z + i * .2), r, .16, c["gold"], bevel=.04)


def sheet(c, x=0, z=0, w=2.0, h=2.5, tilt=-7, line="navy"):
    rot = (0, R(tilt), R(8))
    box((x, .2, z), (w, .12, h), c["white"], .06, rot)
    for i, f in enumerate((.75, .8, .6, .78, .5)):
        box((x + (.8 - f) * w / 2, .07, z + h / 2 - .45 - i * .36), (w * f, .06, .12), c["gold" if i == 0 else line], .03, rot)


def apple(c):
    for x in (-.35, .35):
        ball((x, 0, 0), 1.0, c["red"], (1, .9, 1.05))
    rod((0, 0, .75), (.25, 0, 1.5), .08, c["brown"])
    ball((.65, 0, 1.3), .4, c["teal"], (1.3, .35, .7))
    for i, h in enumerate((.5, .9, 1.4)):
        box((1.75 + i * .42, -.2, -1 + h / 2), (.3, .3, h), c[("teal", "gold", "pink")[i]], .08)


def scale_(c):
    box((0, 0, -.3), (3.0, 2.0, .7), c["blue"], .3)
    disc((0, -1.0, -.3), .0, .01, c["white"])
    cyl((0, -.1, .1), .75, .16, c["white"], bevel=.04)
    rod((0, -.15, .22), (.45, -.45, .22), .06, c["red"])
    for i, h in enumerate((.6, 1.1, 1.7, 1.2)):
        box((-1.0 + i * .65, .7, .2 + h / 2), (.4, .3, h), c[("teal", "gold", "pink", "navy")[i]], .1)


def money(c):
    coins(c, -1.3, -1.3, 6)
    coins(c, .0, -1.3, 10)
    coins(c, 1.3, -1.3, 4)
    disc((.9, -.9, .9), .8, .22, c["gold"]); tor((.9, -1.02, .9), .58, .07, c["navy"])
    for z, m, s in ((1.25, "teal", -1), (.55, "pink", 1)):
        rod((-1.8, 0, z), (-.5, 0, z), .1, c[m])
        ball((-1.15 + s * .65, 0, z), .24, c[m])


def pen(c):
    sheet(c, -.6)
    rod((.2, -.5, -.6), (1.7, -.5, 1.4), .24, c["navy"])
    rod((1.4, -.52, 1.0), (1.9, -.52, 1.67), .28, c["gold"])
    ball((.14, -.5, -.68), .12, c["gold"])
    for i in range(4):
        rod((-1.3 + i * .32, -.1, -.85 + (i % 2) * .22), (-.98 + i * .32, -.1, -.63 - (i % 2) * .22), .045, c["pink"])


def candles(c):
    for x in (-.8, .8):
        cyl((x, 0, -1.2), .65, .2, c["gold"], bevel=.06)
        cyl((x, 0, -.85), .14, .6, c["gold"])
        cyl((x, 0, -.5), .42, .16, c["gold"], bevel=.05)
        cyl((x, 0, .25), .22, 1.35, c["white"], bevel=.04)
        ball((x, 0, 1.2), .24, mat("ff9d1a", .4), (1, 1, 1.7))
        ball((x, -.18, 1.12), .11, c["gold"], (1, 1, 1.7))


def speaker(c):
    box((-.9, 0, 0), (.9, .9, 1.1), c["navy"], .14)
    bpy.ops.mesh.primitive_cone_add(location=(.0, 0, 0), radius1=.4, radius2=1.25, depth=1.0, rotation=(0, R(90), 0), vertices=64)
    done(bpy.context.object, c["gold"], .08)
    for i, (h, m) in enumerate(((.6, "teal"), (1.3, "pink"), (2.0, "blue"))):
        box((1.0 + i * .5, -.1, 0), (.2, .2, h), c[m], .1)


def phone(c):
    tilt = (0, R(10), R(10))
    box((-.3, 0, 0), (1.7, .26, 3.1), c["navy"], .2, tilt)
    box((-.3, -.15, 0), (1.45, .06, 2.65), c["blue"], .06, tilt)
    ball((-.25, -.35, .45), .35, c["white"])
    ball((-.33, -.32, -.3), .55, c["white"], (1, .4, .65))
    for i, r in enumerate((.35, .65, .95)):
        ball((1.0 + i * .45, -.2, .9 + i * .28), .1 + i * .04, c[("gold", "pink", "teal")[i]])


def book(c):
    for s in (-1, 1):
        rot = (0, R(9 * s), 0)
        box((s * 1.05, .25, -.1), (2.15, .2, 2.5), c["navy"], .1, rot)
        box((s * 1.0, .05, -.02), (1.95, .25, 2.3), c["white"], .08, rot)
        for i in range(6):
            box((s * 1.0, -.13, .75 - i * .32), (1.45, .05, .09), c["gold" if i == 0 else "navy"], .02, rot)
    box((.35, -.2, -1.1), (.24, .08, 1.0), c["pink"], .04)


def card(c):
    for i, (m, a) in enumerate((("pink", -14), ("teal", -6), ("white", 4))):
        box((-.2 + i * .12, .6 - i * .35, .05), (3.0, .14, 2.0), c[m], .14, (0, R(a), 0))
    ball((-.75, -.35, .35), .34, c["navy"])
    ball((-.75, -.3, -.3), .5, c["navy"], (1, .35, .6))
    for i, w in enumerate((1.1, .9, 1.0)):
        box((.6, -.32, .45 - i * .4), (w, .06, .13), c["gold" if i == 0 else "navy"], .03, (0, R(4), 0))


def screen(c):
    box((0, .1, .3), (3.2, .25, 2.1), c["navy"], .14)
    box((0, -.06, .3), (2.85, .06, 1.75), c["blue"], .05)
    for i, w in enumerate((1.6, 1.1, 1.9, .9)):
        box((-.3 + (i % 2) * .3, -.14, .8 - i * .34), (w, .05, .14), c[("white", "gold", "white", "teal")[i]], .04)
    box((0, .1, -1.0), (.4, .3, .6), c["white"], .08)
    box((0, -.1, -1.35), (1.8, 1.0, .18), c["white"], .08)


def printer(c):
    box((0, .2, .9), (1.8, .12, 1.4), c["white"], .05)
    box((0, 0, -.1), (3.0, 1.6, 1.2), c["blue"], .25)
    box((0, -.85, -.95), (1.9, .7, .1), c["white"], .03, (R(12), 0, 0))
    for i, m in enumerate(("pink", "gold", "teal")):
        ball((.55 + i * .32, -.84, .2), .11, c[m])
    for i, w in enumerate((1.2, 1.0)):
        box((0, .12, 1.25 - i * .3), (w, .05, .1), c["navy"], .02)


def bulb(c):
    ball((0, 0, .55), 1.0, c["gold"])
    cyl((0, 0, -.55), .48, .6, c["white"], bevel=.08)
    for z in (-.55, -.75):
        torus((0, 0, z), .49, .05, c["navy"])
    ball((0, 0, -.95), .25, c["navy"])
    for i in range(7):
        a = R(-20 + i * 36.7)
        rod((1.3 * math.cos(a), 0, .55 + 1.3 * math.sin(a)), (1.75 * math.cos(a), 0, .55 + 1.75 * math.sin(a)), .09, c[("teal", "pink", "blue")[i % 3]])


def music(c):
    for x, z in ((-.9, -.8), (.9, -.45)):
        ball((x, 0, z), .5, c["pink"], (1.2, .8, .85))
        rod((x + .48, 0, z), (x + .48, 0, z + 1.9), .1, c["navy"])
    rod((-.42, 0, 1.1), (1.38, 0, 1.45), .2, c["navy"])
    for i, (x, z) in enumerate(((-1.9, .7), (2.0, .2), (-1.6, -1.0))):
        ball((x, 0, z), .18 + i * .03, c[("gold", "teal", "blue")[i]])


def baby(c):
    for i, (x, z, m) in enumerate(((-.8, -.8, "pink"), (.55, -.8, "teal"), (-.1, .45, "gold"))):
        box((x, 0, z), (1.15, 1.15, 1.15), c[m], .18, (0, 0, R((i - 1) * 8)))
        disc((x, -.62, z), .3, .08, c["white"])
    ball((1.6, -.3, .6), .5, c["blue"]); tor((1.6, -.3, .6), .66, .06, c["white"])


def party(c):
    for x, z, m in ((-1.0, .7, "pink"), (.3, 1.1, "gold"), (1.3, .45, "teal")):
        ball((x, 0, z), .68, c[m], (1, 1, 1.2))
        rod((x, 0, z - .8), (.1, 0, -1.6), .025, c["navy"])
    for i in range(9):
        box((-2.0 + i * .5, -.3, -.5 - (i * 7 % 5) * .22), (.18, .06, .18), c[("blue", "gold", "pink")[i % 3]], .02, (0, R(i * 33), 0))


def house(c):
    box((0, 0, -.55), (2.3, 1.4, 1.6), c["white"], .1)
    bpy.ops.mesh.primitive_cone_add(location=(0, 0, .85), radius1=1.95, radius2=0, depth=1.3, rotation=(0, 0, R(45)), vertices=4)
    done(bpy.context.object, c["red"], .08)
    box((0, -.73, -.9), (.55, .1, .9), c["navy"], .05)
    for x in (-.7, .7):
        box((x, -.73, -.3), (.42, .08, .42), c["blue"], .05)
    ball((1.75, -.2, -.9), .5, c["teal"]); ball((-1.75, -.2, -1.0), .4, c["teal"])


def compass(c):
    disc((0, 0, 0), 1.45, .4, c["gold"]); disc((0, -.2, 0), 1.2, .1, c["white"])
    rod((0, -.34, 0), (.55, -.34, .85), .17, c["red"])
    rod((0, -.34, 0), (-.55, -.34, -.85), .17, c["navy"])
    ball((0, -.42, 0), .17, c["gold"])
    tor((0, 0, 1.65), .28, .09, c["navy"])


def school(c):
    for i, (m, w) in enumerate((("pink", 2.5), ("teal", 2.2), ("blue", 2.35))):
        box((0, 0, -1.2 + i * .48), (w, 1.5, .42), c[m], .08)
        box((.05, -.05, -1.2 + i * .48), (w - .12, 1.52, .25), c["white"], .03)
    box((0, 0, .75), (2.4, 2.0, .14), c["navy"], .04, (0, R(-6), R(20)))
    cyl((0, 0, .45), .7, .45, c["navy"], bevel=.08)
    rod((.1, -.1, .85), (1.35, -.6, .15), .05, c["gold"]); ball((1.35, -.6, .05), .17, c["gold"])


def heart(c):
    for s in (-1, 1):
        ball((s * .55, 0, .45), .8, c["pink"], (1, .7, 1))
    bpy.ops.mesh.primitive_cone_add(location=(0, 0, -.45), radius1=0, radius2=1.22, depth=1.45, vertices=64)
    o = bpy.context.object; o.scale = (1, .6, 1); done(o, c["pink"], .1)
    for x, z, a in ((-1.75, -.7, 35), (1.75, -.7, -35)):
        box((x, -.1, z), (1.1, .2, .5), c["teal"], .24, (0, R(a), 0))


def star(c):
    bpy.ops.curve.primitive_bezier_circle_add()
    bpy.ops.object.delete()
    pts = [((1.6 if i % 2 == 0 else .72) * math.sin(R(i * 36)), (1.6 if i % 2 == 0 else .72) * math.cos(R(i * 36))) for i in range(10)]
    verts = [(x, -.3, z) for x, z in pts] + [(x, .3, z) for x, z in pts]
    faces = [list(range(10)), list(range(19, 9, -1))] + [[i, i + 10, (i + 1) % 10 + 10, (i + 1) % 10] for i in range(10)]
    me = bpy.data.meshes.new("s"); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new("s", me); bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(c["gold"])
    md = o.modifiers.new("b", "BEVEL"); md.width = .1; md.segments = 5
    for x, z, m, r in ((-1.9, 1.0, "pink", .28), (1.9, .9, "teal", .22), (1.7, -1.0, "blue", .3), (-1.7, -1.1, "teal", .18)):
        ball((x, 0, z), r, c[m])


ALL = dict(apple=apple, scale=scale_, money=money, pen=pen, candles=candles, speaker=speaker, phone=phone, book=book,
           card=card, screen=screen, printer=printer, bulb=bulb, music=music, baby=baby, party=party, house=house,
           compass=compass, school=school, heart=heart, star=star)

for n in sys.argv[sys.argv.index("--") + 2:] or ALL:
    stage(440, 300, (0, 0, 0), 12, 5.4)
    ALL[n](M())
    shot(n)
