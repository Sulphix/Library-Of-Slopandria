"""Rebuild the original comparison images in Blender 5.3 with --background --python render.py."""
import bpy, random, sys
from mathutils import Vector
from pathlib import Path
from math import sin, cos, pi

out = Path(__file__).parent / 'images'
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
prefs=bpy.context.preferences.addons['cycles'].preferences
if 'OPTIX' in [item[0] for item in prefs.get_device_types(bpy.context)]:
    prefs.compute_device_type='OPTIX'
    prefs.refresh_devices()
    for dev in prefs.devices: dev.use=dev.type=='OPTIX'
    if any(d.use for d in prefs.devices): s.cycles.device='GPU'
s.render.resolution_x,s.render.resolution_y,s.render.resolution_percentage=1200,810,100
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality=95
s.cycles.samples=48
s.cycles.use_denoising=True
s.cycles.use_adaptive_sampling=False
s.cycles.diffuse_bounces=4
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=-.72
s.world=bpy.data.worlds.new('Courtyard')
s.world.color=(0.24,0.34,0.52)
random.seed(12)

def mat(name,rgb,rough=.6,grain=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    tree=m.node_tree
    bs=tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*rgb,1)
    bs.inputs['Roughness'].default_value=rough
    if grain:
        noise=tree.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value=grain
        bump=tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.32
        bump.inputs['Distance'].default_value=.018
        tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
        tree.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
    return m

clay=mat('Sienna',(.56,.105,.038),.77,100)
cream=mat('Ivory',(.9,.76,.53),.38,150)
blue=mat('Petrol',(.018,.135,.152),.21)
gold=mat('Brass',(.68,.32,.068),.28)
gold.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value=1
lime=mat('Plaster',(.76,.55,.35),.84,225)
wood=mat('Stem',(.105,.068,.025))
orange=mat('Citrus',(.97,.17,.004),.42,68)
leaf=mat('Olive',(.047,.16,.026),.39,110)
leaves=leaf.node_tree
mix=leaves.nodes.new('ShaderNodeMixShader')
trans=leaves.nodes.new('ShaderNodeBsdfTranslucent')
trans.inputs[0].default_value=(.42,.68,.045,1)
leaves.links.new(leaves.nodes.get('Principled BSDF').outputs[0],mix.inputs[1])
leaves.links.new(trans.outputs[0],mix.inputs[2])
leaves.links.new(mix.outputs[0],leaves.nodes.get('Material Output').inputs[0])
mix.inputs[0].default_value=.38

def box(pos,size,m,r=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    ob=bpy.context.object
    ob.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    ob.data.materials.append(m)
    if r:
        bevel=ob.modifiers.new('Round','BEVEL')
        bevel.width=r
        bevel.segments=6
        bevel.harden_normals=True
    return ob
def mesh(name,verts,faces,m):
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    ob=bpy.data.objects.new(name,data)
    s.collection.objects.link(ob)
    data.materials.append(m)
    for f in data.polygons: f.use_smooth=True
    return ob
def vessel(pos,profile,m):
    n=128
    verts=[(x*cos(i*2*pi/n),x*sin(i*2*pi/n),z) for x,z in profile for i in range(n)]
    faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(profile)-1) for i in range(n)]
    ob=mesh('Thrown ceramic',verts,faces,m)
    ob.location=pos
    ob.modifiers.new('Smooth','SUBSURF').render_levels=2
    return ob
def line(points,r,m):
    c=bpy.data.curves.new('Curve','CURVE')
    c.dimensions='3D'
    c.bevel_depth=r
    c.bevel_resolution=4
    spline=c.splines.new('BEZIER')
    spline.bezier_points.add(len(points)-1)
    for b,p in zip(spline.bezier_points,points):
        b.co=p
        b.handle_left_type=b.handle_right_type='AUTO'
    ob=bpy.data.objects.new('Curve',c)
    s.collection.objects.link(ob)
    c.materials.append(m)

box((0,0,-.17),(18,14,.34),lime)
box((0,2.4,3),(18,.2,9),clay)
box((3.45,0,3),(.2,8,9),clay)
for i in range(12):
    box((.94+i*.212,2.29,2.6),(.13,.135,5.2),clay,.062)
for z in [3.8,6.1,8.4]: box((-5,0,z),(.11,14,.14),wood)
for y in [-4.3,-2.7,-1.1,.5]: box((-5,y,6),(.11,.11,12),wood)
base=box((-.48,.26,.24),(1.85,1.58,.48),cream,.055)
base.rotation_euler.z=-.13
vessel((-.5,.32,.48),[(0,0),(.38,0),(.44,0),(.44,.07),(.44,.1),(.67,.28),(.72,.72),(.59,1.04),(.24,1.26),(.24,1.46),(.27,1.48),(.27,1.54),(.19,1.54),(.19,1.48),(.19,1.28),(.46,.93),(0,.22)],blue)
line([(-.9,.32,1.58),(-1.28,.32,1.65),(-1.39,.32,1.37),(-1.11,.32,1.01)],.067,blue)
for z in [1.917,1.94]:
    bpy.ops.mesh.primitive_torus_add(major_radius=.247,minor_radius=.007,location=(-.5,.32,z))
    bpy.context.object.data.materials.append(gold)
vessel((1.12,.4,0),[(0,0),(.35,0),(.35,.07),(.7,.22),(.84,.5),(.84,.55),(.78,.55),(.77,.49),(.59,.22),(0,.1)],cream)
for x,y,z,r in [(1.31,.25,.5,.31),(.88,.52,.52,.34),(1.26,.78,.63,.3),(1.05,.32,.92,.3),(.62,-.74,.34,.34),(1.34,-.88,.275,.275)]:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=r,location=(x,y,z))
    fruit=bpy.context.object
    fruit.data.materials.append(orange)
    for f in fruit.data.polygons: f.use_smooth=True
    line([(x,y,z+r-.02),(x-.03,y,z+r+.037)],.021,wood)

def blade(p,d,w):
    across=d.cross(Vector((.18,-1,random.uniform(-1,.8)))).normalized()*w
    verts=[]
    for i in range(13):
        a=i/12
        for j in [-1,0,1]:
            verts.append(p+d*a+(j*across+Vector((0,.042*abs(j),.073)))*sin(pi*a))
    mesh('Leaf',verts,[(i,i+1,i+4,i+3) for i in range(36) if i%3!=2],leaf)
for dx,dy,dz in [(1.15,.12,.87),(-.98,.01,.49),(.28,.11,1.18)]:
    start=Vector((-.5,.32,1.92))
    def branch(a): return start+Vector((dx*a**1.45,dy*a,dz*a))
    line([branch(i/6) for i in range(7)],.012,wood)
    for i in range(8):
        side=(-1)**i
        p=branch(.24+.106*i)
        d=Vector((dx*.29+side*.23,random.uniform(-.27,.14),dz*.27-side*dx*.32)).normalized()
        blade(p,d*random.uniform(.32,.54),.102)

bpy.ops.object.light_add(type='SUN',location=(-5,-3,6))
sun=bpy.context.object
sun.rotation_euler=Vector((5,2.4,-5.7)).to_track_quat('-Z','Y').to_euler()
sun.data.energy=9
sun.data.color=(1,.855,.68)
sun.data.angle=.065
bpy.ops.object.camera_add()
cam=s.camera=bpy.context.object
def view(eye,aim,lens):
    cam.location=eye
    cam.rotation_euler=(Vector(aim)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=lens
def render(name):
    if '--extras' in sys.argv and name not in extras: return
    s.render.filepath=str(out/(name+'.jpg'))
    bpy.ops.render.render(write_still=True)
extras={'metal','pink','coat','mirror','amber','cool','side','noon','wide','film','standard','grain','flat','whitewall','point','spot'}
view((3.2,-8.5,3.95),(0,0,1.49),55)
if '--extras' in sys.argv:
    glaze=blue.node_tree.nodes.get('Principled BSDF').inputs
    def variation(socket,value,name):
        original=socket.default_value
        if isinstance(value, tuple): original=tuple(original)
        socket.default_value=value
        render(name)
        socket.default_value=original
    variation(glaze['Metallic'],1,'metal')
    variation(glaze['Base Color'],(.64,.055,.14,1),'pink')
    variation(glaze['Roughness'],.025,'mirror')
    glaze['Roughness'].default_value=.78
    variation(glaze['Coat Weight'],1,'coat')
    glaze['Roughness'].default_value=.21
    variation(clay.node_tree.nodes.get('Principled BSDF').inputs['Base Color'],(.7,.7,.7,1),'whitewall')
    assert tuple(round(c,3) for c in glaze['Base Color'].default_value)==(.018,.135,.152,1)
    assert tuple(round(c,3) for c in clay.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value)==(.56,.105,.038,1)
    orig=sun.data.color.copy()
    sun.data.color=(1,.48,.16)
    render('amber')
    sun.data.color=(.57,.73,1)
    render('cool')
    sun.data.color=orig
    rot=sun.rotation_euler.copy()
    sun.rotation_euler=Vector((5,2,-1.7)).to_track_quat('-Z','Y').to_euler()
    render('side')
    sun.rotation_euler=Vector((.4,.4,-6)).to_track_quat('-Z','Y').to_euler()
    render('noon')
    sun.rotation_euler=rot
    cam.data.lens=36
    render('wide')
    cam.data.lens=55
    s.view_settings.look='None'
    s.view_settings.view_transform='Standard'
    render('standard')
    s.view_settings.view_transform='AgX'
    render('film')
    s.view_settings.look='AgX - Medium High Contrast'
    variation(orange.node_tree.nodes.get('Bump').inputs['Strength'],0,'flat')
    variation(orange.node_tree.nodes.get('Bump').inputs['Strength'],.95,'grain')
    sun.data.energy=0
    for kind in ['POINT','SPOT']:
        bpy.ops.object.light_add(type=kind,location=(-.9,-1.2,4.6))
        lamp=bpy.context.object
        lamp.data.energy=1300
        lamp.rotation_euler=Vector((.9,1.2,-3.5)).to_track_quat('-Z','Y').to_euler()
        if kind=='SPOT': lamp.data.spot_size=.72
        render(kind.lower())
        lamp.data.energy=0
    sun.data.energy=9
render('courtyard')
s.cycles.diffuse_bounces=0
render('direct')
s.cycles.diffuse_bounces=4
sun.data.angle=.004
render('hard')
sun.data.angle=.24
render('soft')
sun.data.angle=.065
blue.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.78
render('matte')
blue.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.21
s.cycles.samples=2
s.cycles.use_denoising=False
render('noise')
s.cycles.use_denoising=True
render('filtered')
s.cycles.samples=64
view((1.95,-3.3,1.49),(.46,-.42,.52),56)
render('deep')
cam.data.dof.use_dof=True
cam.data.dof.focus_distance=(cam.location-Vector((.62,-.74,.34))).length-.2
cam.data.dof.aperture_fstop=.32
render('shallow')
cam.data.dof.use_dof=False
view((1.27,-3.53,1.72),(-.53,-.29,.37),84)
render('bevel')
base.modifiers.clear()
render('sharp')
view((1.26,-3.3,3.02),(-.17,.34,2.59),74)
sun.data.energy=1.6
bpy.ops.object.light_add(type='AREA',location=(-.3,1.85,3.3))
back=bpy.context.object
back.rotation_euler=Vector((0,-1.5,-.65)).to_track_quat('-Z','Y').to_euler()
back.data.energy=175
back.data.shape='DISK'
back.data.size=1.4
back.visible_camera=False
render('translucent')
mix.inputs[0].default_value=0
render('opaque')
