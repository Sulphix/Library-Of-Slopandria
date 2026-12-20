"""Rebuild the original Breakfast study with Blender 5.3 in background mode.

Run blender --background --factory-startup --python-exit-code 1 --python still_life.py
The browser reads embedded sRGB bytes to allow pixel access offline over file://.
"""
from pathlib import Path
from math import sin, cos, pi
from mathutils import Vector
import base64
import bpy
import sys
import tempfile

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12 if '--draft' in sys.argv else 112
scene.cycles.use_adaptive_sampling = False
scene.cycles.use_denoising = True
scene.cycles.diffuse_bounces = 4
scene.render.resolution_x = 864
scene.render.resolution_y = 648
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.image_settings.color_depth = '8'
scene.world = bpy.data.worlds.new('Overcast fill')
scene.world.color = (.19, .26, .37)
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = -.20


def material(name, base, rough=.42, metal=0, grain=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    bs = tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = (*base, 1)
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Metallic'].default_value = metal
    if grain:
        noise = tree.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = grain
        bump = tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = .25
        bump.inputs['Distance'].default_value = .012
        tree.links.new(noise.outputs['Fac'], bump.inputs['Height'])
        tree.links.new(bump.outputs[0], bs.inputs['Normal'])
    return mat


sun = material('Primrose enamel', (.96, .44, .012), .21)
edge = material('Black lacquer', (.006, .012, .012), .25)
iron = material('Nickel', (.63, .67, .69), .21, .94)
milk = material('Porcelain', (.92, .91, .88), .18)
bean = material('Coffee', (.032, .007, .002), .11)
blue = material('Cobalt glaze', (.017, .051, .47), .18)
jade = material('Kingfisher wall', (.022, .29, .31), .91, grain=115)
brick = material('Red counter', (.53, .048, .026), .6, grain=180)
orange = material('Tangerine peel', (.99, .106, .003), .54, grain=90)
cloth = material('Unbleached linen', (.72, .64, .5), .83, grain=240)
red = material('Russet thread', (.48, .016, .009), .7)
green = material('Herb', (.06, .23, .017), .43, grain=55)
mint = material('New leaf', (.18, .39, .027), .45, grain=60)
strip = material('Striped tile', (.09, .43, .43), .44)


def finish(ob, mat):
    ob.data.materials.append(mat)
    return ob


def box(pos, size, mat, radius=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    ob = bpy.context.object
    ob.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if radius:
        bevel = ob.modifiers.new('Edges', 'BEVEL')
        bevel.width = radius
        bevel.segments = 4
        bevel.harden_normals = True
    return finish(ob, mat)


def surface(verts, faces, mat, name='Surface', subdivision=0):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    ob = bpy.data.objects.new(name, data)
    scene.collection.objects.link(ob)
    for face in data.polygons:
        face.use_smooth = True
    if subdivision:
        ob.modifiers.new('Rounded', 'SUBSURF').render_levels = subdivision
    return finish(ob, mat)


def turn(pos, profile, mat, name, ribs=0):
    n = 160
    verts = []
    for r, z in profile:
        for i in range(n):
            angle = i * 2 * pi / n
            radius = r * (1 + ribs * cos(angle*24))
            verts.append((cos(angle)*radius, sin(angle)*radius, z))
    faces = [(j*n+i, j*n+(i+1)%n, (j+1)*n+(i+1)%n, (j+1)*n+i)
             for j in range(len(profile)-1) for i in range(n)]
    ob = surface(verts, faces, mat, name, 1)
    ob.location = pos
    return ob


def ball(pos, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=36, location=pos)
    ob = bpy.context.object
    ob.scale = scale
    bpy.ops.object.shade_smooth()
    return finish(ob, mat)


def tube(name, points, r, mat):
    data = bpy.data.curves.new(name, 'CURVE')
    data.dimensions = '3D'
    data.bevel_depth = r
    data.bevel_resolution = 6
    spline = data.splines.new('BEZIER')
    spline.bezier_points.add(len(points)-1)
    for p, xyz in zip(spline.bezier_points, points):
        p.co = xyz[:3]
        p.handle_left_type = p.handle_right_type = 'AUTO'
        if len(xyz) > 3:
            p.radius = xyz[3]
    ob = bpy.data.objects.new(name, data)
    scene.collection.objects.link(ob)
    return finish(ob, mat)


def ring(pos, r, z, width, mat):
    return turn(pos, [(r+width*cos(i*pi/8), z+width*sin(i*pi/8)) for i in range(17)], mat, 'Rim')


box((0, .8, -.095), (15, 7, .19), brick, .03)
box((0, 2.25, 2.9), (12, .12, 6), jade)
for i in range(-9, 10):
    box((i*.59, 2.17, .265), (.583, .064, .52), strip, .018)
# Folded runner
for z in (.016, .042):
    box((1.06, -.46, z), (1.55, 4.28, .029), cloth, .012)
for x in (.37, .44, 1.68, 1.75):
    box((x, -.46, .057), (.03, 4.24, .002), red, .0005)

pot = (-.53, .13, 0)
turn(pot, [(0, .06), (.64, .06), (.69, .08), (.8, .26), (.84, .64), (.765, .94), (.59, 1.22),
           (.53, 1.27), (.53, 1.31), (.48, 1.33), (.44, 1.31), (0, 1.27)], sun, 'Kettle')
ring(pot, .67, .082, .041, edge)
ring(pot, .76, .214, .014, milk)
ring(pot, .54, 1.321, .03, edge)
turn(pot, [(0, 1.305), (.54, 1.325), (.54, 1.37), (.43, 1.386), (.242, 1.475), (0, 1.486)], sun, 'Lid')
turn(pot, [(0, 1.46), (.1, 1.46), (.085, 1.55), (.14, 1.55), (.14, 1.642), (.11, 1.665), (0, 1.67)], edge, 'Knob')
for direction in (-1, 1):
    x = -.53 + direction*.725
    tube('Hinge', [(x,.13,.8), (x+direction*.06,.13,1.14),
                   (x+direction*.025,.13,1.39)], .053, iron)
    ball((x+direction*.044, .079, 1.223), (.069, .026, .069), edge)
tube('Handle', [(-.53 + .77*cos(a*pi/12), .13, 1.35+.99*sin(a*pi/12),
                 .76+.38*sin(a*pi/12)) for a in range(13)], .094, edge)
# Hollow tapered spout, following a rising curve.
def spout(f):
    return Vector((-1.02-.94*f, -.06-.19*f, .47+.4*f+.6*f*f))

profile = [(i/22, .304-.208*i/22, False) for i in range(23)]
profile += [(1.025, .098, False), (1.04, .117, False), (1.06, .12, False), (1.06, .097, True),
            (1, .077, True), (.75, .123, True), (.48, .17, True), (.48,.001,True)]
verts = []
for t, radius, inside in profile:
    tangent = (spout(t+.01)-spout(t)).normalized()
    e = Vector((0, 1, 0)).cross(tangent).normalized()
    f = tangent.cross(e)
    for i in range(56):
        a = i * 2*pi / 56
        verts.append(spout(t) + radius*(sin(a)*f + cos(a)*e))
faces = [(j*56+i, j*56+(i+1)%56, (j+1)*56+(i+1)%56, (j+1)*56+i)
         for j in range(len(profile)-1) for i in range(56)]
ob = surface(verts, faces, sun, 'Pouring spout', 1)
ob.data.materials.append(iron)
ob.data.materials.append(edge)
for face in ob.data.polygons:
    if face.index//56 >= 22:
        face.material_index = 1 if face.index//56 < 26 else 2

cup = (.914, -.862, .061)
turn(cup, [(0, .022), (.22, .022), (.33, .02), (.56, .055), (.62, .096), (.59, .119),
           (.49, .086), (.28, .057), (0, .057)], milk, 'Saucer')
ring(cup, .564, .103, .012, blue)
turn(cup, [(0,.058), (.195,.056), (.2,.11), (.265,.124), (.366,.286), (.397,.546), (.386,.568),
           (.356,.566), (.343,.52), (.32,.24), (.235,.146), (0,.135)], milk, 'Cup')
tube('Cup handle', [(1.26,-.862,.55),(1.45,-.862,.553),(1.48,-.862,.43),(1.37,-.862,.317),
                    (1.198,-.862,.305)],.04,milk)
for z in (.488, .522):
    ring(cup, .386 if z>.49 else .383, z, .009, blue)
turn(cup, [(0,.497), (.35,.497), (.375,.502)], bean, 'Coffee')

vase = (1.38,.583,.06)
turn(vase,[(0,.001),(.28,.001),(.32,.08),(.415,.95),(.33,1.07),(.17,1.155),(.17,1.38),
           (.201,1.402),(.154,1.43),(.14,1.39),(.134,1.16),(.27,.96),(.225,.16),(0,.12)],blue,'Fluted vase',.045)
ring(vase, .188, 1.46-.06, .018, milk)


def leaf(a, b, w, mat):
    va, vb = Vector(a), Vector(b)
    across=(vb-va).cross(Vector((.18,-.9,.65))).normalized()
    verts=[]
    for i in range(11):
        u=i/10
        reach=sin(u*pi)**.88*(.77+.38*u)
        for offset in (-1,0,1):
            v=va.lerp(vb,u)+across*w*reach*offset
            v.z+=reach*(w*.28+(.039 if offset==0 else 0))
            verts.append(v)
    faces=[(i,i+1,i+4,i+3) for i in range(30) if i%3!=2]
    surface(verts,faces,mat,'Leaf',2)

for dx,dz in [(-.89,2.24),(-.012,2.69),(.584,2.05)]:
    path=[Vector((1.38+dx*t*t,.58+.119*sin(4*t),1.27+(dz-1.27)*t)) for t in (0,.33,.51,.7,.87,1)]
    tube('Stem', path,.014,green)
    for j in range(2,len(path)):
        pt=path[j]
        direction=(-1 if j%2 else 1)
        if j==5:
            direction=-1 if dx<0 else 1
        leaf(pt, pt + Vector((.397*direction,-.24+.043*direction,.157 if j==5 else .052*(j-2.85))),.128+.018*sin(j*dx),mint if j%3 else green)
for i,(x,y,r) in enumerate([(-1.73,-.336,.35),(-1.22,-1.017,.279),(-.58,-1.18,.213)]):
    z=r*.873
    ball((x,y,z),(r,r,r*.91),orange)
    ball((x,y,1.985*z),(.058,.058,.026),green)
    leaf((x,y,z*1.991),(x+(-1 if i==0 else 1)*.317,y-.09,2*z+.092),.082,green)


def light(pos, target, power, size, color):
    data=bpy.data.lights.new('Softbox','AREA')
    data.energy=power
    data.color=color
    data.shape='DISK'
    data.size=size
    ob=bpy.data.objects.new('Window',data)
    scene.collection.objects.link(ob)
    ob.location=pos
    ob.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()


light((-4.55,-3.18,5.72),(-.4,.15,1),755,1.46,(1,.86,.68))
light((3.17,-2.62,3.6),(.2,0,1),108,3.1,(.54,.8,1))
light((1.3,1.83,4.23),(-.03,.23,.55),205,1.14,(1,.94,.8))
bpy.ops.object.camera_add(location=(0,-8.6,4.02))
cam=scene.camera=bpy.context.object
cam.data.lens=64
cam.rotation_euler=(Vector((0,.1,1.26))-cam.location).to_track_quat('-Z','Y').to_euler()
with tempfile.TemporaryDirectory() as temp:
    path=Path(temp)/'breakfast.png'
    scene.render.filepath=str(path)
    bpy.ops.render.render(write_still=True)
    data=path.read_bytes()
    if '--draft' in sys.argv:
        Path(sys.argv[sys.argv.index('--draft')+1]).write_bytes(data)
    else:
        script='// Generated by still_life.py for offline canvas readback.\nwindow.breakfastPNG="data:image/png;base64,'
        Path(__file__).with_name('renderer.js').write_text(script+base64.b64encode(data).decode('ascii')+'";\n',encoding='ascii')
