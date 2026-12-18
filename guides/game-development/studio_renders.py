"""Original lens workshop. Blender 5.3, background mode. Optional output names after --."""
import bpy, sys, random, math
from math import pi, sin, cos, radians
from mathutils import Vector
from pathlib import Path
out=Path(__file__).parent/'images'
selected=set(sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else set()
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.render.resolution_x,s.render.resolution_y=1000,675
s.render.resolution_percentage=100
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality=95
s.render.use_persistent_data=True
s.cycles.samples=16
s.cycles.use_denoising=True
s.cycles.use_adaptive_sampling=False
s.cycles.max_bounces=8
s.cycles.diffuse_bounces=3
s.cycles.sample_clamp_indirect=14
s.view_settings.look='AgX - Medium High Contrast'
s.world=bpy.data.worlds.new('Studio fill')
backdrop=s.world.node_tree.nodes.get('Background').inputs
backdrop['Color'].default_value=(.055,.084,.14,1)
prefs=bpy.context.preferences.addons['cycles'].preferences
if 'OPTIX' in [item[0] for item in prefs.get_device_types(bpy.context)]:
    prefs.compute_device_type='OPTIX'
    prefs.refresh_devices()
    for dev in prefs.devices: dev.use=dev.type=='OPTIX'
    if any(d.use for d in prefs.devices): s.cycles.device='GPU'

def render(name):
    if selected and name not in selected: return
    s.render.filepath=str(out/('cam-'+name+'.jpg'))
    bpy.ops.render.render(write_still=True)

def shader(m):
    return m.node_tree.nodes.get('Principled BSDF').inputs
def material(name,color,rough=.4,metal=0,bump=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    b=shader(m)
    b['Base Color'].default_value=(*color,1)
    b['Roughness'].default_value=rough
    b['Metallic'].default_value=metal
    if bump:
        t=m.node_tree
        no=t.nodes.new('ShaderNodeTexNoise')
        no.inputs['Scale'].default_value=bump
        bn=t.nodes.new('ShaderNodeBump')
        bn.inputs['Strength'].default_value=.55
        bn.inputs['Distance'].default_value=.018
        t.links.new(no.outputs[0],bn.inputs['Height'])
        t.links.new(bn.outputs[0],b['Normal'])
    return m
bronze=material('Champagne brass',(.83,.45,.16),.23,1)
chrome=material('Brushed alloy',(.47,.58,.61),.3,.86)
black=material('Ebony',(.012,.02,.025),.24,.5)
teal=material('Peacock leather',(.016,.16,.145),.54,0,124)
dark=material('Matte rubber',(.006,.009,.014),.61,0,55)
paint=material('Vermilion enamel',(.85,.088,.012),.21)
ivory=material('Lettering',(.94,.8,.55),.45)
lens=material('Optical coating',(.017,.041,.09),.095,.84)
shader(lens)['Coat Weight'].default_value=.85
wall=material('Wall',(.034,.083,.101),.8,0,100)
floor=material('Worktop',(.13,.185,.185),.34,.26,240)
bulb=material('Tungsten',(.96,.43,.09),.4)
shader(bulb)['Emission Color'].default_value=(1,.32,.067,1)
def assign(o,m,r=0):
    o.data.materials.append(m)
    if r:
        bev=o.modifiers.new('Machined edges','BEVEL')
        bev.width=r
        bev.segments=4
        bev.harden_normals=True
    return o
def cube(pos,size,m,r=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    o=bpy.context.object
    o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return assign(o,m,r)
def cyl(pos,r,h,m,front=False,b=.012,n=96):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=pos,rotation=(pi/2 if front else 0,0,0))
    o=bpy.context.object
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    return assign(o,m,b)
def ring(pos,r,minor,m,front=True):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=minor,major_segments=96,minor_segments=12,location=pos,rotation=(pi/2 if front else 0,0,0))
    o=bpy.context.object
    for f in o.data.polygons: f.use_smooth=True
    return assign(o,m)
def sphere(pos,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=72,ring_count=48,location=pos)
    o=bpy.context.object
    for p in o.data.polygons: p.use_smooth=True
    return assign(o,m)
def lettering(pos,txt,size,m):
    bpy.ops.object.text_add(location=pos,rotation=(pi/2,0,0))
    o=bpy.context.object
    o.data.body=txt
    o.data.align_x='CENTER'
    o.data.align_y='CENTER'
    o.data.size=size
    o.data.extrude=.002
    o.data.bevel_depth=.0006
    return assign(o,m)
def aim(o,target):
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def light(pos,target,power,size,col=(1,.85,.66),kind='AREA'):
    bpy.ops.object.light_add(type=kind,location=pos)
    l=bpy.context.object
    l.data.energy=power
    l.data.color=col
    if kind=='AREA': l.data.shape='DISK';l.data.size=size
    else: l.data.shadow_soft_size=size
    aim(l,target)
    return l
def toggle(obs,visible):
    for ob in obs: ob.hide_render=not visible

# A bespoke rangefinder camera. Concentric barrels, knurled grip and real raised details.
body=cube((0,0,.91),(3.38,1.04,1.82),black,.15)
cube((0,0,.795),(3.404,1.066,1.275),teal,.12)
for z,h,mat in [(.09,.18,chrome),(1.605,.424,chrome),(1.39,.04,bronze),(.19,.035,bronze)]:
    cube((0,0,z),(3.42,1.075,h),mat,min(h*.43,.115))
for x,r in [(-1.22,.326),(.63,.24),(1.213,.252)]:
    cyl((x,0,1.88),r,.155,black)
    cyl((x,0,1.967),r*.94,.032,chrome)
    for i in range(32):
        a=i*pi/16
        cube((x+r*cos(a),r*sin(a),1.9),(.019,.019,.106),chrome,.003).rotation_euler.z=a
    cyl((x,0,1.99),r*.65,.024,bronze if x<0 else black)
cyl((1.213,0,2.035),.116,.085,paint,b=.027)
for x,w in [(-1.21,.56),(-.604,.277),(.37,.54)]:
    cube((x,-.537,1.618),(w,.066,.288),black,.04)
    cube((x,-.578,1.618),(w-.064,.022,.216),lens if x<0 else ivory,.01)
for y,r,h,m in [(-.56,.745,.13,chrome),(-.65,.684,.10,bronze),(-.73,.67,.085,black),(-.83,.617,.125,chrome),(-1.055,.655,.36,dark),(-1.25,.647,.035,bronze),(-1.327,.64,.13,black),(-1.399,.56,.035,black),(-1.416,.453,.02,lens)]:
    cyl((-.132,y,.809),r,h,m,True,.01)
for i in range(96):
    a=2*pi*i/96
    cube((-.132+.657*cos(a),-1.06,.809+.657*sin(a)),(.025,.298,.026),black,.004).rotation_euler.y=-a
for r,m in [(.622,chrome),(.563,black),(.456,bronze),(.387,black),(.286,teal),(.196,black)]:
    ring((-.132,-1.426,.809),r,.011,m)
sphere((-.132,-1.438,.809),.411,lens).scale.y=.19
for i in range(28):
    a=2*pi*i/28
    cube((-.132+.515*cos(a),-1.421,.809+.515*sin(a)),(.055 if i%7==0 else .024,.008,.008),ivory).rotation_euler.y=-a
lettering((1.09,-.542,1.606),'A R C   /   8',.139,black)
cyl((.864,-.541,1.17),.106,.054,bronze,True)
cyl((.864,-.58,1.17),.079,.042,paint,True)
for x in [-1.72,1.72]:ring((x,0,1.23),.133,.033,bronze)
for x in [-1.4,-1.31,-1.22,-1.13,-1.04]:
    cube((x,-.543,.76),(.036,.024,.84),dark,.01)
for x in [-1.54,1.54]:
    for z in [.098,1.577]:cyl((x,-.54,z),.029,.013,black,True,.003)
camera_parts=list(s.objects)
# Film roll in foreground, can move independently for blur tests.
bpy.ops.object.empty_add(location=(0,0,0))
roll=bpy.context.object
for z,r,h,m in [(.455,.332,.89,paint),(.05,.37,.10,black),(.858,.37,.095,black),(.928,.158,.087,chrome),(.456,.334,.38,ivory)]:
    cyl((0,0,z),r,h,m).parent=roll
lettering((0,-.339,.456),'400',.205,black).parent=roll
roll.location=(2.18,-.744,0)
roll.rotation_euler.z=.33
table=cube((0,0,-.11),(34,28,.22),floor,.03)
rear=cube((0,4.7,4),(30,.33,10),wall)
for i in range(23):
    x=1.5+i*.202
    cube((x,4.54,3.8),(.09,.12,8),wall,.038)
# Warm wall practicals sit well behind the in-focus product.
fixture=[]
for x,z in [(-3.2,2.52),(-2.41,2.76),(-1.62,2.62),(-.83,2.86),(-.04,2.66),(.75,2.93),(1.54,2.53),(2.33,2.85),(3.12,2.63)]:
    z-=.5
    fixture.extend([cyl((x,3.48,z+3.1),.012,6,black),cyl((x,3.48,z+.145),.066,.13,bronze),sphere((x,3.48,z),.105,bulb)])
toggle(fixture,False)
bpy.ops.object.camera_add()
cam=s.camera=bpy.context.object
def view(pos=(4.52,-10.52,4.12),target=(.13,-.28,1.08),lens_mm=72):
    cam.location=pos
    aim(cam,target)
    cam.data.lens=lens_mm
view()
key=light((-3.9,-4,4.9),(0,0,1),480,2.5)
fill=light((4,-3.3,2.85),(0,0,1),150,3.7,(.47,.76,1))
rim=light((1.3,2.3,4.6),(0,0,1.3),640,2.8,(1,.56,.22))
rim.data.shape='RECTANGLE'
rim.data.size_y=.55
def powers(k=480,f=150,r=640):
    key.data.energy=k
    fill.data.energy=f
    rim.data.energy=r
powers(480,0,0)
render('key')
powers(480,150,0)
render('fill')
powers()
render('trio')
powers(95,0,0)
render('ambient')
backdrop['Color'].default_value=(.62,.78,1,1)
render('sky')
backdrop['Color'].default_value=(.055,.084,.14,1)
toggle(fixture,True)
render('cold')
shader(bulb)['Emission Strength'].default_value=75
render('tungsten')
powers()
render('studio')
cam.data.dof.use_dof=True
cam.data.dof.focus_distance=(cam.location-Vector((-.132,-1.426,.81))).length
cam.data.dof.aperture_fstop=.12
render('bokeh')
cam.data.dof.aperture_blades=6
render('hex')
cam.data.dof.use_dof=False
toggle(fixture,False)
powers(0,0,0)
projector=light((-1.4,-2.5,5.9),(0,0,.5),1300,.059,(1,.79,.48),'SPOT')
projector.data.spot_size=1.55
projector.data.spot_blend=.5
render('pool')
projector.data.spot_size=.62
render('narrow')
projector.data.spot_size=1.55
slats=[]
for i in range(-9,10):
    slat=cube((-.8+i*.38,-1.4,3.68),(.098,7,.035),dark)
    slat.rotation_euler.z=.42
    slat.visible_camera=False
    slats.append(slat)
render('cookie')
toggle(slats,False)
projector.hide_render=True
if not selected or selected.intersection({'plain','ies'}):
    lamp=light((-.55,-1.34,4.7),(0,0,0),880,.065,(1,.79,.48),'POINT')
    render('plain')
    lamp.data.use_nodes=True
    tree=lamp.data.node_tree
    profile=tree.nodes.new('ShaderNodeTexIES')
    profile.mode='INTERNAL'
    profile.ies=bpy.data.texts.new('Synthetic ring light')
    profile.ies.write("""IESNA:LM-63-2002
[TEST] Synthetic teaching profile
TILT=NONE
1 1000 1 19 1 1 2 0 0 0
1 1 10
0 5 10 15 20 25 30 35 40 45 50 55 60 65 70 75 80 85 90
0
10 10 20 100 650 650 120 30 5 0 0 0 0 0 0 0 0 0 0
""")
    tree.links.new(profile.outputs[0],tree.nodes.get('Emission').inputs['Strength'])
    render('ies')
    lamp.hide_render=True
powers(480,0,0)
key.data.size=.09
render('hard')
key.data.size=4.5
render('soft')
key.data.size=2.5
powers()
for ob in camera_parts:ob.visible_shadow=False
render('unshadowed')
for ob in camera_parts:ob.visible_shadow=True
# Isolate ambient occlusion under uniform, shadow-free illumination.
def occlusion(m,radius):
    t=m.node_tree
    ao=t.nodes.new('ShaderNodeAmbientOcclusion')
    ao.samples=4
    ao.inputs['Distance'].default_value=radius
    ao.inputs['Color'].default_value=(.69,.795,.78,1)
    e=t.nodes.new('ShaderNodeEmission')
    t.links.new(ao.outputs['Color'],e.inputs[0])
    mix=t.nodes.new('ShaderNodeMixShader')
    mix.inputs[0].default_value=.77
    t.links.new(t.nodes.get('Principled BSDF').outputs[0],mix.inputs[1])
    t.links.new(e.outputs[0],mix.inputs[2])
    t.links.new(mix.outputs[0],t.nodes.get('Material Output').inputs[0])
    return ao
clay=material('Unlit clay',(.7,.7,.7))
ao=occlusion(clay,.001)
s.view_layers[0].material_override=clay
render('flat')
ao.inputs['Distance'].default_value=.19
render('local')
ao.inputs['Distance'].default_value=1.5
render('ao')
s.view_layers[0].material_override=None
# Reflections of the camera in its base and of the light bank in glass.
view((3.3,-10.44,2.42),(.18,-.14,.287),61)
toggle(fixture,True)
for ob in fixture: ob.location.z+=.88
floor.node_tree.nodes.get('Bump').inputs['Strength'].default_value=0
shader(floor)['Metallic'].default_value=1
shader(floor)['Roughness'].default_value=.052
shader(floor)['Base Color'].default_value=(.51,.59,.65,1)
render('mirror')
for ob in fixture: ob.visible_glossy=False
render('missing')
for ob in fixture: ob.visible_glossy=True
for ob in camera_parts: ob.visible_glossy=False
render('hollow')
for ob in camera_parts: ob.visible_glossy=True
shader(floor)['Roughness'].default_value=.32
render('brushed')
shader(floor)['Roughness'].default_value=.052
shader(floor)['Metallic'].default_value=0
shader(floor)['Base Color'].default_value=(.02,.04,.05,1)
render('low')
view((3.3,-7.2,7.77),(.18,-.14,.287),65)
render('high')
view()
toggle(fixture,False)
shader(floor)['Base Color'].default_value=(.13,.185,.185,1)
shader(floor)['Roughness'].default_value=.34
shader(floor)['Metallic'].default_value=.26
floor.node_tree.nodes.get('Bump').inputs['Strength'].default_value=.55
for ob in fixture: ob.location.z-=.88
# The compositor takes scene-linear light from the render, not a decoded still.
toggle(fixture,True)
def comp(name,effect,opts):
    if selected and name not in selected: return
    t=bpy.data.node_groups.new('Optical demonstration','CompositorNodeTree')
    t.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
    s.compositing_node_group=t
    link=t.links.new
    def node(ty):return t.nodes.new(ty)
    result=node('NodeGroupOutput')
    raw=node('CompositorNodeRLayers').outputs['Image']
    if effect=='lookup':
        # A small 1D lookup table per channel, interpolated in scene-linear light.
        split=node('CompositorNodeSeparateColor')
        link(raw,split.inputs[0])
        merge=node('CompositorNodeCombineColor')
        for i,channel in enumerate([[.014,.29,.61,.86,1],[.012,.21,.46,.71,.96],[.026,.155,.31,.52,.76]]):
            ramp=node('ShaderNodeValToRGB')
            points=ramp.color_ramp.elements
            for x,v in enumerate(channel):
                elem=points[0] if x==0 else points[-1] if x==4 else points.new(x/4)
                elem.color=(v,v,v,1)
            link(split.outputs[i],ramp.inputs[0])
            link(ramp.outputs[0],merge.inputs[i])
        output=merge.outputs[0]
    elif effect in ('vignette','noise','local'):
        mix=node('ShaderNodeMix')
        mix.data_type='RGBA'
        mix.blend_type='MULTIPLY'
        link(raw,mix.inputs[6])
        mix.inputs[0].default_value=.79
        if effect=='vignette':
            mask=node('CompositorNodeEllipseMask')
            mask.inputs['Size'].default_value=(.94,.72)
            b=node('CompositorNodeBlur')
            link(mask.outputs[0],b.inputs[0])
            b.inputs['Size'].default_value=(240,240)
            link(b.outputs[0],mix.inputs[7])
        if effect=='noise':
            noise=node('ShaderNodeTexNoise')
            coord=node('CompositorNodeImageCoordinates')
            link(coord.outputs['Pixel'],noise.inputs[0])
            noise.inputs['Scale'].default_value=.53
            noise.inputs['Detail'].default_value=.1
            gain=node('ShaderNodeMath')
            gain.operation='MULTIPLY'
            gain.inputs[1].default_value=2.0
            link(noise.outputs[0],gain.inputs[0])
            link(gain.outputs[0],mix.inputs[7])
        if effect=='local':
            lum=node('CompositorNodeRGBToBW')
            link(raw,lum.inputs[0])
            b=node('CompositorNodeBlur')
            link(lum.outputs[0],b.inputs[0])
            b.inputs['Size'].default_value=(90,90)
            gain=node('ShaderNodeMath')
            gain.operation='ADD'
            gain.inputs[1].default_value=.05
            link(b.outputs[0],gain.inputs[0])
            gain2=node('ShaderNodeMath')
            gain2.operation='DIVIDE'
            gain2.inputs[0].default_value=.32
            link(gain.outputs[0],gain2.inputs[1])
            link(gain2.outputs[0],mix.inputs[7])
        output=mix.outputs[2]
    else:
        n=node('CompositorNode'+effect)
        link(raw,n.inputs[0])
        for k,v in opts.items():n.inputs[k].default_value=v
        output=n.outputs[0]
    link(output,result.inputs[0])
    render(name)
    s.compositing_node_group=None
    bpy.data.node_groups.remove(t)

comp('bloom','Glare',{'Type':'Fog Glow','Strength':1.65,'Size':.7,'Threshold':2})
comp('ghosts','Glare',{'Type':'Ghosts','Strength':.78,'Iterations':3,'Threshold':3})
comp('streak','Glare',{'Type':'Streaks','Strength':2.2,'Streaks':2,'Streaks Angle':0.,'Iterations':5,'Fade':.96,'Threshold':3})
comp('dispersion','Lensdist',{'Dispersion':.35,'Fit':True})
comp('distorted','Lensdist',{'Distortion':.31,'Fit':True})
comp('grade','ColorBalance',{4:(.946,1.008,1.05,1),6:(1.05,1.,.94,1),8:(1.19,.96,.72,1)})
comp('sharpen','Filter',{'Type':'Diamond Sharpen','Factor':.75})
comp('vignette','vignette',{})
comp('grain','noise',{})
comp('localtone','local',{})
comp('lut','lookup',{})
s.view_settings.use_white_balance=True
s.view_settings.white_balance_temperature=3400
render('blue')
s.view_settings.use_white_balance=False
s.view_settings.exposure=-1
render('minus')
s.view_settings.exposure=1.5
render('bright')
s.view_settings.exposure=0
s.view_settings.look='None'
for transform,name in [('Standard','sdr'),('Filmic','filmic'),('ACES 2.0','aces'),('AgX','agx')]:
    s.view_settings.view_transform=transform
    render(name)
s.view_settings.look='AgX - Medium High Contrast'
# Exposure over time. At the middle frame the geometry exactly matches the static render.
s.render.motion_blur_shutter=.92
s.render.use_motion_blur=True
s.cycles.samples=36
for frame,x in [(1,1.22),(2,2.18),(3,3.14)]:
    roll.location.x=x
    roll.keyframe_insert(data_path='location',frame=frame)
s.frame_set(2)
render('object')
roll.animation_data_clear()
roll.location.x=2.18
for frame,x in [(1,4.23),(2,4.52),(3,4.81)]:
    cam.location.x=x
    cam.keyframe_insert(data_path='location',frame=frame)
s.frame_set(2)
render('pan')
cam.animation_data_clear()
s.render.use_motion_blur=False
s.cycles.samples=16
view()
cam.rotation_euler.z+=.043
render('kick')
view()
# Light transport and visibility. Create a procedural high dynamic range environment in memory.
import numpy as np
toggle(fixture,False)
powers(0,0,0)
world=s.world.node_tree
nodes=world.nodes
bg=nodes.get('Background')
yy,xx=np.mgrid[0:256,0:512]
hdr=np.zeros((256,512,4),dtype=np.float32)
hdr[:,:,3]=1
hdr[:,:,:3]=(.04,.085,.14)
hdr[122:,:,:3]=(.21,.32,.49)
hdr[146:224,80:156,:3]=(8,5.8,3.8)
hdr[134:181,333:382,:3]=(5.3,8.5,12)
hdr[134:152,211:237,:3]=(35,21,8)
hdr[180:184,80:156,:3]=.1
hdr[146:224,116:119,:3]=.1
env=bpy.data.images.new('Three softboxes',width=512,height=256,float_buffer=True)
env.pixels.foreach_set(hdr.ravel())
mapnode=nodes.new('ShaderNodeTexEnvironment')
mapnode.image=env
world.links.new(mapnode.outputs[0],bg.inputs[0])
render('environment')
# Evaluate the value of sampling an environment according to its radiance.
s.cycles.samples=3
s.cycles.use_denoising=False
s.world.cycles.sampling_method='NONE'
render('random')
s.world.cycles.sampling_method='AUTOMATIC'
render('importance')
s.cycles.use_denoising=True
s.cycles.samples=24
ceiling=cube((0,0,4),(12,12,.2),dark)
ceiling.visible_camera=False
render('covered')
ceiling.hide_render=True
world.links.remove(bg.inputs[0].links[0])
# Light leak under a partition. Hold the front wall and subject fixed.
barrier=cube((0,1.18,2.1),(14,.12,4),wall)
spill=light((1.85,1.6,.105),(0,0,0),95,.055,(1,.32,.038),'POINT')
powers(45,28,0)
render('leak')
barrier.location.z=1.99
render('sealed')
barrier.hide_render=spill.hide_render=True
# A gold reflector outside the frame warms the shadow side of the camera.
powers(480,0,0)
card=cube((3.06,0,2.32),(.03,5.8,5.12),ivory)
card.visible_camera=False
render('card')
card.hide_render=True
# Control arm for specular occlusion. The camera body blocks reflected light.
powers(360,80,440)
view((2.12,-6.14,2.43),(0,-.52,.98),58)
shader(floor)['Metallic'].default_value=.9
shader(floor)['Roughness'].default_value=.2
for ob in camera_parts:ob.visible_glossy=False
render('specleak')
for ob in camera_parts:ob.visible_glossy=True
render('spec')
shader(floor)['Metallic'].default_value=.26
shader(floor)['Roughness'].default_value=.34
view((3.15,-7,3.43),(0,-1.3,.855),47)
glass=material('Optical glass',(.98,.995,1),.012)
shader(glass)['Transmission Weight'].default_value=1
globe=sphere((-.31,-2.16,.85),.85,glass)
shader(glass)['IOR'].default_value=1.0001
render('straight')
shader(glass)['IOR'].default_value=1.47
render('bent')
powers(42,0,42)
shader(floor)['Base Color'].default_value=(.82,.64,.47,1)
shader(floor)['Metallic'].default_value=0
tiny=light((-3.9,-1.65,4.4),globe.location,670,.045,(1,.76,.53),'SPOT')
tiny.data.spot_size=.96
tiny.data.spot_blend=.6
globe.cycles.is_caustics_caster=True
table.cycles.is_caustics_receiver=True
s.cycles.samples=42
s.cycles.caustics_refractive=False
render('nofocus')
s.cycles.caustics_refractive=True
tiny.data.cycles.is_caustics_light=True
render('caustic')
