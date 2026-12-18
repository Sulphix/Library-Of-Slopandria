"""Rebuild the reading room in Blender 5.3 with --background --python gi_renders.py."""
import bpy,sys
from pathlib import Path
from mathutils import Vector
from math import pi
folder=Path(__file__).parent/'images'
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
prefs=bpy.context.preferences.addons['cycles'].preferences
if 'OPTIX' in [item[0] for item in prefs.get_device_types(bpy.context)]:
    prefs.compute_device_type='OPTIX'
    prefs.refresh_devices()
    for dev in prefs.devices: dev.use=dev.type=='OPTIX'
    if any(d.use for d in prefs.devices): s.cycles.device='GPU'
s.render.resolution_x,s.render.resolution_y,s.render.resolution_percentage=960,648,100
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality=95
s.cycles.samples=48
s.cycles.use_denoising=True
s.cycles.use_adaptive_sampling=False
s.cycles.diffuse_bounces=4
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=-.25
s.world=bpy.data.worlds.new('Reading room')
s.world.color=(.035,.04,.055)
def mat(rgb,metal=False):
    m=bpy.data.materials.new('Surface')
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF').inputs
    p['Base Color'].default_value=(*rgb,1)
    p['Roughness'].default_value=.31 if metal else .78
    p['Metallic'].default_value=int(metal)
    return m
def box(x,y,z,w,d,h,m,r=.012):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
    ob=bpy.context.object
    ob.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    ob.data.materials.append(m)
    if r:
        b=ob.modifiers.new('Round','BEVEL')
        b.width=r
        b.segments=8
        b.harden_normals=True
    return ob
def disk(x,y,z,r,h,m):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=h,location=(x,y,z))
    ob=bpy.context.object
    ob.data.materials.append(m)
    b=ob.modifiers.new('Round','BEVEL')
    b.width=min(h*.15,.012)
    b.segments=4
    b.harden_normals=True
    return ob
def view(eye,target,lens):
    c=s.camera
    c.location=eye
    c.rotation_euler=(Vector(target)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    c.data.lens=lens
def shot(name):
    s.render.filepath=str(folder/('gi-'+name+'.jpg'))
    bpy.ops.render.render(write_still=True)
cream=mat((.87,.78,.62))
chalk=mat((.88,.89,.92))
gold=mat((.83,.47,.12),True)
wood=mat((.29,.11,.038))
red=mat((.93,.19,.04))
duck=mat((.045,.25,.27))
sage=mat((.24,.49,.46))
ochre=mat((.96,.5,.065))
ink=mat((.015,.026,.037))
bpy.ops.mesh.primitive_plane_add(size=5,location=(0,-.8,0))
floor=bpy.context.object
stone=mat((.69,.67,.61))
floor.data.materials.append(stone)
box(0,1.42,1.4,6,.12,3,cream)
box(-1.78,-.9,1.4,.15,5,3,cream)
box(1.95,-.9,1.4,.15,5,3,cream)
box(0,1.34,.075,4,.055,.15,chalk)
for x in (-1.68,1.85):box(x,-.9,.075,.055,5,.15,chalk)
box(0,0,2.9,5,5,.1,cream)
# Lounge chair
for x in (-.88,-.08):
    for y in (.16,.9):
        leg=box(x,y,.19,.066,.066,.42,wood)
        leg.rotation_euler.y=.15 if x<-.5 else -.15
    box(x,.49,.56,.165,1,.46,duck,.081)
box(-.48,.5,.37,.99,.97,.2,duck,.098)
box(-.48,.37,.5,.73,.77,.17,sage,.081)
box(-.48,.89,.81,.97,.27,.87,duck,.13).rotation_euler.x=-.19
box(-.62,.595,.79,.42,.23,.44,ochre,.11).rotation_euler=(-.32,-.2,.19)
# Reading table and stacked books
for x in (.47,.92):
    for y in (.17,.61):disk(x,y,.265,.022,.53,ink)
disk(.695,.39,.55,.41,.062,wood)
box(.72,.37,.608,.4,.27,.055,red).rotation_euler.z=-.2
box(.67,.4,.656,.32,.24,.046,chalk).rotation_euler.z=.12
disk(.63,.37,.766,.069,.17,duck)
# Wall print
box(-.5,1.32,1.85,1.11,.055,1.31,wood)
box(-.5,1.285,1.85,1.04,.02,1.24,chalk)
disk(-.5,1.269,2,.366,.01,red).rotation_euler.x=pi/2
for i in range(6):
    box(-.5,1.252,1.4+.064*i,.8,.013,.043,duck if i%2 else sage)
# Glass globe with an independent point source. Ray depth stages a stale indirect tint.
disk(.77,.35,2.5,.008,1.05,ink)
disk(.77,.35,2.018,.092,.13,gold)
globe=mat((1,1,1))
glow=globe.node_tree.nodes.get('Principled BSDF').inputs
glow['Emission Color'].default_value=(.24,.59,1,1)
glow['Emission Strength'].default_value=4
bpy.ops.mesh.primitive_uv_sphere_add(segments=80,ring_count=40,radius=.206,location=(.77,.35,1.79))
ob=bpy.context.object
ob.data.materials.append(globe)
ob.visible_shadow=ob.visible_diffuse=ob.visible_glossy=False
for poly in ob.data.polygons:poly.use_smooth=True
bpy.ops.object.light_add(type='POINT',location=(.77,.35,1.79))
lamp=bpy.context.object.data
lamp.energy=85
lamp.shadow_soft_size=.046
lamp.use_nodes=True
t=lamp.node_tree
path=t.nodes.new('ShaderNodeLightPath')
mix=t.nodes.new('ShaderNodeMixRGB')
bounced=t.nodes.new('ShaderNodeMath')
bounced.operation='GREATER_THAN'
bounced.inputs[1].default_value=1.5
t.links.new(path.outputs['Ray Depth'],bounced.inputs[0])
t.links.new(bounced.outputs[0],mix.inputs[0])
t.links.new(mix.outputs[0],t.nodes.get('Emission').inputs['Color'])
warm=(1,.22,.047,1)
cool=(.24,.57,1,1)
mix.inputs[1].default_value=cool
mix.inputs[2].default_value=warm
bpy.ops.object.camera_add()
s.camera=bpy.context.object
view((.08,-3.88,1.56),(0,.43,1.12),38)
if 'maps' not in sys.argv:
    shot('stale')
    mix.inputs[2].default_value=cool
    shot('fresh')
if 'lights' not in sys.argv:
    mix.inputs[1].default_value=mix.inputs[2].default_value=(1,.83,.57,1)
    view((1.37,-1.69,1.1),(.34,.0,.22),43)
    bpy.ops.object.select_all(action='DESELECT')
    floor.select_set(True)
    bpy.context.view_layer.objects.active=floor
    tree=stone.node_tree
    tex=tree.nodes.new('ShaderNodeTexImage')
    tree.nodes.active=tex
    emission=tree.nodes.new('ShaderNodeEmission')
    output=tree.nodes.get('Material Output').inputs[0]
    original=tree.nodes.get('Principled BSDF').outputs[0]
    for res,old in [(512,True),(32,False),(512,False)]:
        if old:mix.inputs[2].default_value=warm
        tree.links.new(original,output)
        tex.image=bpy.data.images.new('Baked diffuse',res,res,float_buffer=True)
        s.cycles.samples=256
        bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT','COLOR'},margin=0)
        s.cycles.samples=24
        tree.links.new(tex.outputs['Color'],emission.inputs[0])
        tree.links.new(emission.outputs[0],output)
        mix.inputs[2].default_value=(1,.83,.57,1)
        shot('oldmap' if old else str(res))
