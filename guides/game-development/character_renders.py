"""Blender 5.3 --background --factory-startup --python character_renders.py
Optional arguments after -- select individual groups or named shots.
The poses and effects are staged in Blender for comparison.
"""
from pathlib import Path
from math import sin,cos,pi,sqrt,exp
from mathutils import Vector as V, Euler, Matrix
from random import Random
import bpy, sys

out=Path(__file__).parent/'images'
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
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
s.render.image_settings.quality=93
s.cycles.samples=14
s.cycles.max_bounces=5
s.cycles.use_denoising=True
s.cycles.use_adaptive_sampling=False
s.view_settings.look='AgX - Medium High Contrast'
s.world=bpy.data.worlds.new('Studio sky')
s.world.color=(.42,.51,.65)

def mat(name,rgb,rough=.53,metal=0,emit=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    shader=m.node_tree.nodes.get('Principled BSDF').inputs
    shader['Base Color'].default_value=(*rgb,1)
    shader['Roughness'].default_value=rough
    shader['Metallic'].default_value=metal
    if emit:
        shader['Emission Color'].default_value=(*rgb,1)
        shader['Emission Strength'].default_value=emit
    return m

cream=mat('Ivory',(.9,.71,.45))
floor=mat('Oat',(.52,.39,.255))
mist=mat('Mist',(.094,.23,.235))
slate=mat('Jade',(.035,.12,.136))
ink=mat('Ink',(.009,.027,.037))
fabric=mat('Ocean',(.005,.177,.168))
teal=mat('Patina',(.034,.32,.256))
red=mat('Vermilion',(.76,.044,.014))
orange=mat('Saffron',(.975,.28,.026))
gold=mat('Gold',(.81,.43,.089),.29,.75)
skin=mat('Apricot',(.59,.236,.109),.53)
nose=mat('Nose',(.59,.236,.109),.53)
blush=mat('Rouge',(.56,.108,.053))
hair=mat('Espresso',(.048,.014,.011),.39)
hair2=mat('Chestnut',(.124,.032,.012),.39)
eye=mat('Glass',(.007,.009,.012),.11)
dull=mat('Dull',(.007,.009,.012),1)
dull.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=0
leather=mat('Saddle',(.27,.073,.018))
amber=mat('Amber',(.98,.44,.038),.3,0,3)
hot=mat('Honey',(.99,.74,.18),.3,0,10)
ember=mat('Ember',(.99,.081,.008),.3,0,3)

def obj(name,data):
    o=bpy.data.objects.new(name,data)
    s.collection.objects.link(o)
    return o

def aim(o,p):
    o.rotation_euler=(V(p)-o.location).to_track_quat('-Z','Y').to_euler()
cam=obj('Camera',bpy.data.cameras.new('Camera'))
s.camera=cam
cam.data.type='ORTHO'
def camera(pos,at,w):
    cam.location=pos
    aim(cam,at)
    cam.data.ortho_scale=w
def lamp(name,p,energy,size,color):
    o=obj(name,bpy.data.lights.new(name,'AREA'))
    o.location=p
    o.data.energy=energy
    o.data.shape='DISK'
    o.data.size=size
    o.data.color=color
    aim(o,(0,0,1.3))
    return o
key=lamp('Window',(1,-4,6),530,4,(1,.83,.68))
edge=lamp('Sun',(-2,3,5),860,3,(1,.65,.36))
fill=lamp('Bounce',(3,3,2),100,4,(.66,.86,1))
fixed={cam,key,edge,fill}
library={}
def mesh(verts,faces,m,smooth=False):
    data=bpy.data.meshes.new('Clay')
    data.from_pydata(verts,[],faces)
    data.materials.append(m)
    if smooth:
        for f in data.polygons: f.use_smooth=True
    return data

def ball(p,r,m,rot=None):
    k=('ball',m.name)
    if k not in library:
        n,h=40,24
        v=[(cos(i*2*pi/n)*sin(j*pi/h),sin(i*2*pi/n)*sin(j*pi/h),cos(j*pi/h)) for j in range(h+1) for i in range(n)]
        f=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(h) for i in range(n)]
        library[k]=mesh(v,f,m,True)
    o=obj('Clay',library[k])
    o.location=p
    o.scale=(r,r,r) if isinstance(r,(float,int)) else r
    if rot: o.rotation_euler=rot
    return o

def box(p,size,m,w=.024,rot=None):
    k=('box',m.name,tuple(size))
    if k not in library:
        v=[(x*size[0]/2,y*size[1]/2,z*size[2]/2) for z in (-1,1) for y in (-1,1) for x in (-1,1)]
        f=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]
        library[k]=mesh(v,f,m)
    o=obj('Stone',library[k])
    o.location=p
    if w:
        b=o.modifiers.new('Edges','BEVEL')
        b.width=w
        b.segments=4
        b.harden_normals=True
    if rot:o.rotation_euler=rot
    return o

def rod(a,b,r,m):
    a,b=V(a),V(b)
    o=ball((a+b)/2,(r,r,(b-a).length*.5+r*.57),m)
    o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    return o

def line(points,r,m,radii=None):
    c=bpy.data.curves.new('Cord','CURVE')
    c.dimensions='3D'
    c.bevel_depth=r
    c.bevel_resolution=3
    c.use_fill_caps=True
    path=c.splines.new('BEZIER')
    path.bezier_points.add(len(points)-1)
    for i,(b,p) in enumerate(zip(path.bezier_points,points)):
        b.co=p
        b.handle_left_type=b.handle_right_type='AUTO'
        if radii: b.radius=radii[i]
    c.materials.append(m)
    return obj('Cord',c)

def transform_since(previous,origin,rot=(0,0,0),shift=(0,0,0),scale=(1,1,1)):
    M=Matrix.Translation(V(origin)+V(shift))@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*scale,1))@Matrix.Translation(-V(origin))
    for o in set(s.objects)-previous:
        o.matrix_basis=M@o.matrix_basis

def selected(name,group):
    return not args or name in args or group in args
def start():
    for o in list(s.objects):
        if o not in fixed: bpy.data.objects.remove(o,do_unlink=True)
    s.world.color=(.42,.51,.65)
    key.data.energy,edge.data.energy,fill.data.energy=530,860,100
def save(name):
    s.render.filepath=str(out/('chr-'+name+'.jpg'))
    bpy.ops.render.render(write_still=True)

def backdrop():
    box((0,5,1),(40,.3,36),mist)
    for i in range(-5,12):
        box((i*1.52,4.6,2),(.19,.28,20),slate,.085)
        box((i*1.52+.22,4.65,2),(.055,.20,20),gold,.018)
def head(face='',turn=0):
    # Local +X is the courier’s forward direction.
    r=Random(311)
    prev=set(s.objects)
    ball((0,0,2.095),(.454,.491,.492),skin)
    for side in (-1,1):
        ball((-.02,side*.457,2.056),(.105,.102,.128),skin)
        ball((.046,side*.487,2.054),(.057,.062,.081),blush)
        ball((.019,side*.504,1.96),.045,gold)
        y=side*.178
        if face=='blink':
            line([(.382,side*.239,2.049),(.425,y,2.023),(.44,side*.115,2.053)],.014,hair)
        else:
            ball((.413,y,2.06),(.051,.055,.086 if face!='surprise' else .103),dull if face=='dull' else eye,(0,0,side*.35))
        z=2.208+(.04 if face=='surprise' else 0)
        line([(.37,side*.235,z-.016),(.396,y,z+.003),(.421,side*.123,z)],.023,hair,[.4,1,.6])
        for i in range(3):
            yy=.214+i*.031
            zz=1.966+(i%2)*.027
            xx=.454*sqrt(1-(yy/.491)**2-((zz-2.095)/.492)**2)
            ball((xx,side*yy,zz),.009,leather)
    ball((.44,0,1.986),(.058,.046,.048),nose)
    if face=='surprise':
        ball((.416,0,1.908),(.023,.055,.064),hair)
    else:
        line([(.402,-.096,1.908),(.407,0,1.875),(.402,.096,1.908)],.013,hair,[.45,1,.45])
    ball((-.12,0,2.24),(.462,.514,.455),hair)
    ball((-.42,0,2.57),(.27,.292,.272),hair)
    ball((-.343,0,2.474),(.186,.308,.187),red)
    for side in (-1,1):
        rod((.12,side*.44,2.31),(.133,side*.446,2.102),.076,hair)
    if face!='base':
        for k in range(9):
            y=(k-4)*.098
            x=.32-.18*(y/.41)**2
            z=2.399+.032*sin(3*k)
            ball((x,y,z),(.149,.135,.234),hair,(.42,.3,-.08))
        for k in range(10):
            a=2*pi*k/10
            ball((-.444+.153*cos(a),.177*sin(a),2.615),(.126,.116,.21),hair,(0,.47,0))
    if face=='strand':
        for k in range(260):
            j=k%9
            y=(j-4)*.098
            center=V((.32-.18*(y/.41)**2,y,2.399+.032*sin(3*j)))
            a=r.uniform(-1.6,1.6)
            off=r.uniform(.001,.008)
            points=[center+Euler((.42,.3,-.08)).to_matrix()@V(((.149+off)*cos(a)*sin(t),(.135+off)*sin(a)*sin(t),(.234+off)*cos(t))) for t in (.15,.62,1.16,1.78,2.36,2.91)]
            line(points,.0025,hair2 if k%3==0 else hair,[.2,1,1,1,.8,.05])
        for k in range(46):
            a=2*pi*k/46
            line([(-.41,0,2.53),(-.443+.21*cos(a),.224*sin(a),2.72),(-.53+.25*cos(a),.276*sin(a),2.8+r.uniform(-.05,.08)),(-.59+.27*cos(a),.28*sin(a),2.78)],.002,hair2,[.7,1,.68,.02])
    transform_since(prev,(0,0,2.1),(0,0,turn))
def neck():
    ball((0,0,1.64),(.288,.379,.135),red)
    ball((0,0,1.566),(.299,.365,.095),red)
    ball((.273,-.13,1.60),.049,gold)
    ball((-.01,0,1.295),(.247,.326,.403),fabric)

for name,face in [('portrait',''),('base','base'),('strand','strand'),('surprise','surprise'),('blink','blink'),('dull','dull'),('skin','skin')]:
    if not selected(name,'faces'):continue
    start()
    camera((6,-3.1,2.71),(0,0,2.115),2.56)
    backdrop()
    neck()
    bs=skin.node_tree.nodes.get('Principled BSDF').inputs
    bs['Subsurface Weight'].default_value=.68 if face=='skin' else 0
    bs['Subsurface Scale'].default_value=.071
    head(face)
    save(name)
    bs['Subsurface Weight'].default_value=0

# Effects are purpose-built stills. Parametric geometry makes it possible to hold
# the camera, timing, light rig and all unaffected shapes fixed across both shots.
def spark_burst(p,n=70,strength=1):
    r=Random(311)
    p=V(p)
    for i in range(n):
        d=V((r.uniform(-1,1),r.uniform(-1,.35),r.uniform(-.31,1))).normalized()
        q=p+d*r.uniform(.2,1.56)*strength
        if q.z<.06:continue
        rod(q,q+d*r.uniform(.012,.22)*strength,r.uniform(.008,.025),r.choice([hot,amber,ember]))

def crate(x,y,a):
    prev=set(s.objects)
    box((0,0,.595),(1.15,1.15,1.18),leather,.045)
    for side in (-1,1):
        for i in range(5):
            box((.219*(i-2),side*.576,.594),(.213,.055,1.069),orange,.013)
            box((side*.576,.219*(i-2),.594),(.055,.213,1.069),orange,.013)
        for z in (.118,1.064):
            box((0,side*.608,z),(1.26,.085,.133),leather,.017)
            box((side*.608,0,z),(.085,1.26,.133),leather,.017)
        for j in (-1,1):
            box((j*.53,side*.608,.591),(.126,.08,.91),leather)
            box((side*.608,j*.53,.591),(.08,.126,.91),leather)
            for z in (.118,1.064):
                ball((j*.53,side*.654,z),.033,gold)
                ball((side*.654,j*.53,z),.033,gold)
        box((0,side*.61,.59),(.128,.065,1.16),leather,.015,(0,.787,0))
        box((side*.61,0,.59),(.065,.128,1.16),leather,.015,(.787,0,0))
    transform_since(prev,(0,0,0),(0,0,a),(x,y,0))

def vehicle(sprung):
    for x in (-.88,.88):
        for side in (-1,1):
            y=side*.623
            z=.43 if x<0 else .707
            ball((x,y,z),(.43,.198,.43),ink)
            ball((x,y+side*.153,z),(.253,.088,.253),gold)
            ball((x,y+side*.23,z),(.121,.063,.121),slate)
            line([(x+.072*cos(i*.62),y+.066*sin(i*.62),z+.066+i*.014) for i in range(35)],.021,red)
    box((1,0,.14),(1.09,2.4,.28),mist,.108)
    prev=set(s.objects)
    box((0,0,1.084),(2.77,1.22,.47),red,.192)
    box((-.148,0,1.49),(1.46,1.048,.614),slate,.206)
    box((-.148,0,1.793),(1.385,1.074,.146),orange,.071)
    for side in (-1,1):
        box((.03,side*.517,1.526),(.063,.053,.491),red)
        ball((1.365,side*.36,1.14),(.084,.13,.122),amber)
        box((0,side*.619,1.056),(2.009,.028,.083),cream,.012)
    box((1.375,0,.937),(.129,1.249,.137),ink,.062)
    transform_since(prev,(0,0,1.084),(0,0 if sprung else -.149,0),(0,0,.069 if sprung else .14))

water=mat('Water',(.012,.306,.409),.115,.28)
def pool(splash):
    box((0,0,.087),(4.1,3.8,.174),mist,.07)
    n=160
    verts=[]
    faces=[]
    for i in range(85):
        d=.002+.029*i
        for j in range(n):
            t=2*pi*j/n
            a=d*(1+.031*sin(6*t))
            h=.042*cos(14*d)
            h+=exp(-((a-.68)/.148)**2)*(.73+.32*cos(t*11)+.16*sin(t*16))
            h-=.135*exp(-(a/.32)**2)
            q=min(d,min(1.921/(abs(cos(t))+.00001),1.826/(abs(sin(t))+.00001)))
            verts.append((q*cos(t),q*sin(t),.4+h*int(splash)))
            if i:
                u=i*n+j
                v=i*n+(j+1)%n
                faces.append((u-n,u,v,v-n))
    obj('Pool',mesh(verts,faces,water,True))
    if splash:
        r=Random(571)
        for i in range(55):
            t=r.random()*2*pi
            d=r.uniform(.65,1.24)
            radius=r.uniform(.012,.069)
            ball((d*cos(t),d*sin(t),r.uniform(.89,1.988)),(radius,radius,radius*1.41),water)
    for side in (-1,1):
        box((0,side*1.848,.29),(4.13,.263,.58),slate,.063)
        box((side*1.941,0,.29),(.26,3.77,.58),slate,.063)

def puff(fade):
    # Radial alpha sprite in the plane y=0, intersecting a horizontal floor.
    # Here world Z is the perpendicular distance above that plane.
    m=mat('Dust',(.77,.51,.28))
    tree=m.node_tree
    def node(t):return tree.nodes.new('ShaderNode'+t)
    def set_input(n,value):
        if isinstance(value,(int,float)):n.default_value=value
        else:tree.links.new(value,n)
    def math(op,a,b):
        n=node('Math')
        n.operation=op
        n.use_clamp=True
        set_input(n.inputs[0],a)
        set_input(n.inputs[1],b)
        return n.outputs[0]
    loc=node('NewGeometry').outputs['Position']
    xyz=node('SeparateXYZ')
    set_input(xyz.inputs[0],loc)
    noise=node('TexNoise')
    set_input(noise.inputs['Vector'],loc)
    noise.inputs['Scale'].default_value=2.8
    length=node('VectorMath')
    length.operation='DISTANCE'
    set_input(length.inputs[0],loc)
    length.inputs[1].default_value=(0,0,.208)
    radius=math('SUBTRACT',1,math('MULTIPLY',length.outputs['Value'],.65))
    amount=math('MULTIPLY',math('MULTIPLY',noise.outputs[0],1.79),math('MULTIPLY',radius,1.48))
    if fade:amount=math('MULTIPLY',amount,math('MULTIPLY',xyz.outputs['Z'],2.85))
    mix=node('MixShader')
    set_input(mix.inputs[0],amount)
    set_input(mix.inputs[1],node('BsdfTransparent').outputs[0])
    set_input(mix.inputs[2],tree.nodes.get('Principled BSDF').outputs[0])
    set_input(tree.nodes.get('Material Output').inputs[0],mix.outputs[0])
    obj('Dust',mesh([(-2,0,-1),(2,0,-1),(2,0,2),(-2,0,2)],[(0,1,2,3)],m))

def effects(name):
    r=Random(612)
    stage()
    camera((3,-8,3.3),(0,0,1.079),4.565)
    if name in ['quiet','burst','layered','shake','wood','chips','held','past']:
        key.data.energy=95
        edge.data.energy=230
        s.world.color=(.075,.11,.136)
        if name=='shake':cam.rotation_euler.rotate_axis('Z',.096)
        if name in ('wood','chips'):crate(0,.27,0)
        else:
            box((0,.395,.586),(1.281,1.414,1.18),ink,.086)
            box((0,.395,1.16),(1.352,1.481,.205),slate,.086)
            for x in (-.44,.44):ball((x,-.33,1.161),.052,gold)
        if name in ('held','past'):
            h=.386 if name=='past' else .842
            rod((.075,-.647,h),(-1.594,-.647,h+.17),.077,leather)
            box((.075,-.647,h),(.396,.58,.701),slate,.07)
            box((.075,-.647,h),(.405,.585,.176),gold,.03)
        if name in ('burst','layered','shake','held','past'):
            spark_burst((0,-.413,1.167))
        if name in ('layered','shake'):
            for i in range(16):
                ball((r.uniform(-.62,.62),r.uniform(-.55,-.35),1.2+r.uniform(-.1,.69)),r.uniform(.121,.27),mist)
            ball((0,-.643,1.16),.15,hot)
            for i in range(12):
                a=i*pi/6
                rod((0,-.705,1.16),(.41*cos(a),-.705,1.16+.42*sin(a)),.044,amber)
        if name=='chips':
            for i in range(58):
                box((r.uniform(-1.38,1.36),r.uniform(-1.284,-.516),r.uniform(.14,1.958)),(.043,.047,r.uniform(.04,.31)),r.choice([orange,leather,cream]),.008,(r.random()*4,r.random()*4,r.random()*4))
    if name in ('dust','fade'):
        camera((1.3,-8,3.664),(0,0,.689),3.876)
        box((0,2,-.08),(8,9,.167),slate)
        box((0,2.2,1.5),(7,.1,3),ink)
        puff(name=='fade')
    if name in ('pool','splash'):
        camera((3,-7,4.418),(0,0,.86),4.506)
        pool(name=='splash')
    if name in ('torch','breeze'):
        windy=name=='breeze'
        camera((1,-8,3.133),(0,0,1.334),4.64)
        s.world.color=(.032,.05,.082)
        key.data.energy=51
        edge.data.energy=93
        rod((0,0,-.19),(0,0,.845),.146,leather)
        box((0,0,.81),(.576,.576,.193),slate,.06)
        box((0,0,.71),(.504,.504,.077),gold,.032)
        for j in range(14):
            z=1.071+j*.037
            x=.097*sin(j*.47)+.32*j/14*windy
            radius=.244*(1-j/16)
            ball((x,0,z),(radius,radius,radius*1.03),ember)
            ball((x,-radius*.62,z),(radius*.71,radius*.58,radius*.97),amber)
        for j in range(17):
            t=j/16
            x=.1*cos(j*.46)+1.37*t*windy+.36*windy
            radius=.094+.239*t
            ball((x,r.uniform(-.085,.085),1.633+t*.982-.42*t*windy),radius,slate if j%3 else mist)
        for j in range(29):
            h=r.uniform(.32,1.249)
            ball((r.uniform(-.39,.39)+h*windy,r.uniform(-.36,-.22),.803+h),r.uniform(.009,.032),amber)
    if name in ('wall','cut','collapse','rubble'):
        fallen=[(-.65,.5),(.038,.63),(.651,.47),(-1.32,-.11),(-.54,-.22),(.26,-.1),(1.01,-.16),(-1.13,-.881),(-.319,-.96),(.51,-.85),(1.43,-.938),(-.698,-1.62),(.21,-1.56)]
        r.shuffle(fallen)
        for i in range(7):
            for j in range(5):
                x=(i-3)*.527
                z=.2+.405*j
                rot=None
                y=.55
                if name=='cut':
                    x*=1.162
                    z*=1.172
                if name in ('collapse','rubble') and abs(i-3)<=j*.44+1:
                    if not fallen:continue
                    x,y=fallen.pop()
                    z=.223
                    rot=(0,0,r.uniform(-1.6,1.6))
                box((x,y,z),(.514,.445,.393),leather if (i+j)%3 else red,.028,rot)
        if name=='rubble':
            for i in range(83):
                w=r.uniform(.024,.121)
                box((r.uniform(-1.696,1.696),r.uniform(-1.488,.664),w*.5),(w,w,w),r.choice([red,leather,orange]),.01,(0,0,r.uniform(0,5)))
    if name in ('slide','spin'):
        crate(.252,0,.85 if name=='spin' else 0)
    if name in ('fixed','sprung'):
        vehicle(name=='sprung')
    if name in ('ball','compressed','stretch'):
        h={'ball':.784,'compressed':.43,'stretch':1.109}[name]
        radius=sqrt(.784**3/h)
        ball((0,0,h),(radius,radius,h),red)
        for side in (-1,1):
            ball((.298*side*radius,-.949*radius,h*1.048),(.057,.062,.105),eye)
    if name in ('coin','pulse'):
        q=1 if name=='coin' else 1.37
        ball((0,0,1.11),(.537*q,.107*q,.536*q),gold)
        ball((0,-.057,1.11),(.459*q,.084*q,.451*q),orange)
        box((0,-.153,1.11),(.344*q,.081,.345*q),gold,.018,(0,.785,0))
        if name=='pulse':spark_burst((0,0,1.11),52,1.394)

def stage(gap=False,step=False):
    backdrop()
    if gap:
        box((0,0,-1.3),(25,16,.22),slate)
        for x in (-3.81,3.81):
            box((x,0,-.55),(5.5,4,1.1),mist,.07)
            box((x,0,-.08),(5.48,4.02,.16),floor,.03)
            box((x,0,-.22),(5.46,4.05,.08),gold)
        return
    box((0,0,-.25),(30,14,.32),slate)
    for i in range(-4,5):
        for j in range(-2,4):
            box((i*1.25,j*1.25,-.056),(1.239,1.239,.112),floor,.014)
    if step:
        box((0,.81,.132),(3.8,1.62,.264),mist,.025)
        box((0,.81,.239),(3.8,1.625,.05),cream,.012)
    for i in (-1,1):
        for j in range(4):
            x=i*(1.9+j*.63)
            box((x,2.95,.28+.21*j),(.63,.98,.56+.42*j),slate,.028)
            box((x,2.95,.57+.42*j),(.63,1,.057),cream,.014)
def knee(a,b,pole,length):
    a,b,pole=V(a),V(b),V(pole)
    d=b-a
    pole-=d.normalized()*pole.dot(d.normalized())
    return a+d*.5+pole.normalized()*sqrt(max(0,length**2-d.length**2/4))
def boot(x,y,z):
    box((x+.056,y,z+.053),(.398,.235,.106),ink,.047)
    box((x+.056,y,z+.123),(.401,.239,.138),leather,.063)
    box((x,y,z+.205),(.246,.219,.209),leather,.061)
    box((x,y,z+.272),(.255,.233,.056),gold,.024)
    line([(x+.126,y-.08,z+.184),(x+.135,y,z+.19),(x+.126,y+.08,z+.184)],.015,cream)
def scarf(wind):
    verts=[]
    faces=[]
    for i in range(25):
        t=i/24
        for j in range(11):
            a=j/5-1
            verts.append((-.21-.28*t-.922*t*wind-.063*cos(a*8+t*4),a*(.21+.227*t)-.22*t*wind,1.59-t*(1.19-1.11*wind)+wind*(.16*sin(t*7)+a*t*.17)))
            if i>0 and j>0:
                u=i*11+j
                faces.append((u,u-1,u-12,u-11))
    o=obj('Cape',mesh(verts,faces,red,True))
    o.modifiers.new('Smooth','SUBSURF').render_levels=2
    o.modifiers.new('Thickness','SOLIDIFY').thickness=.021

def courier(lean=0,turn=-.32,reach=None,feet=None,lower=0,wind=.23,shift=(0,0,0),breathe=0,pouch=0,fall=False,tall=False):
    body=set(s.objects)
    root=(0,0,.91)
    head(turn=turn)
    neck()
    scarf(wind)
    ball((-.014,0,1.079),(.258,.338,.239),fabric)
    ball((0,0,1.064),(.269,.353,.128),leather)
    box((.261,0,1.063),(.049,.164,.133),gold)
    for z in (1.24,1.38):ball((.236,0,z),.027,gold)
    bag=set(s.objects)
    box((-.119,-.343,.963),(.295,.121,.263),leather,.04)
    box((-.119,-.395,1.006),(.301,.061,.14),orange,.028)
    ball((-.119,-.433,.964),.032,gold)
    transform_since(bag,(-.119,-.343,1.12),(0,pouch,0))
    if tall:lower-=.22
    transform_since(body,root,(0,lean,0),(0,0,-lower+breathe))
    for side in (-1,1):
        foot=feet[0 if side==-1 else 1] if feet else (0,side*.164,0)
        hip=V((0,side*.155,.92-lower))
        ankle=V(foot)+V((0,0,.207))
        k=knee(hip,ankle,(1,0,0),.505 if tall else .385)
        rod(hip,k,.126,slate)
        ball(k,.115,slate)
        rod(k,ankle,.11,slate)
        old=set(s.objects)
        boot(*foot)
        if foot[0]<-.2 and foot[2]>.1:
            transform_since(old,ankle,(0,1.02,0))
        shoulder=V((sin(lean)*.53,.31*side,.91-lower+breathe+cos(lean)*.53))
        hand=shoulder+V((.097,.105*side,-.569))
        if reach and reach[0 if side==-1 else 1]:
            hand=V(reach[0 if side==-1 else 1])
            if tall:hand.z+=.22
        elbow=knee(shoulder,hand,(-.57,side*.29,-1),.341)
        ball(shoulder,.118,teal)
        line([shoulder,elbow,elbow.lerp(hand,.75)],.112,teal,[1.12,1,.86])
        rod(elbow.lerp(hand,.56),elbow.lerp(hand,.77),.112,gold)
        ball(hand,.129,skin)
        ball(hand+V((.035,-.086*side,.062)),.065,skin)
    if fall:
        transform_since(body,root,(0,-pi/2,0),(.52,0,-.37))
    else:
        transform_since(body,root,shift=shift)

def lamp_post(x,z=1.36):
    box((x,-.398,z*.5),(.128,.128,z),slate)
    box((x,-.398,z+.055),(.24,.24,.135),gold)
    ball((x,-.398,z+.208),.139,amber)

def stride(t=1):
    return dict(lean=.275*t,reach=[(.095+.487*t,-.438, .872+.58*t),(-.39*t,.388,.974+.16*t)],feet=[(-.47*t,-.165,.32*t),(.354*t,.162,0)],wind=.85*t,lower=.09*t)

poses={
'idle':{},'bend':dict(reach=[(.344,-.44,1.511),None]),
'reach':dict(reach=[(.656,-.398,1.397),None]),
'miss':dict(reach=[(.656,-.398,1.397),None]),
'handle':dict(reach=[(.628,-.398,1.663),None]),
'short':dict(reach=[(.663,-.398,1.505),None]),
'lean':dict(lean=.46,reach=[(.87,-.398,1.505),None]),
'floating':dict(shift=(0,0,.264)),
'step':dict(feet=[(0,-.17,0),(0,.17,.264)]),
'half':stride(.5),'run':stride(),'wind':dict(wind=.93),
'settle':dict(wind=.53),
'look':dict(turn=-1.195),'inhale':dict(breathe=.094),
'pouch':dict(pouch=1.19,reach=[(.344,-.44,1.511),None]),'recoil':dict(lean=-.306,reach=[(.27,-.55,1.768),(.19,.42,1.616)]),
'fall':dict(fall=True,reach=[(.44,-.575,1.277),(.65,.404,1.337)],wind=.05,feet=[(.17,-.16,.031),(.129,.22,.07)]),
'tall':dict(**stride(),tall=True),
'windup':dict(lean=-.164,reach=[(.061,-.69,1.988),(.096,.607,1.87)],lower=.146),
'warped':dict(lean=.46,reach=[(.87,-.398,1.505),None],shift=(-.38,0,0)),
'walk':dict(**stride(),shift=(.63,0,0)),
'center':stride(),'ahead':stride(),'lag':stride(),'drop':dict(**stride(),shift=(0,0,-.694)),
'jump':dict(**stride(),shift=(0,0,.55)),'risen':dict(**stride(),shift=(0,0,.268)),
}
for name,pose in poses.items():
    if not selected(name,'body'): continue
    start()
    steps=name in ('floating','step')
    gap=name in ('drop','jump')
    stage(gap,steps)
    camera((4,-9,3.4),(0,0,1.4),5.24)
    if name in ('miss','handle'): lamp_post(.755,1.465)
    if name in ('short','lean','warped'): lamp_post(.998,1.307)
    if steps:camera((7,-5,2.62),(0,0,.684),2.85)
    if name in ('center','ahead','lag'):
        off={'center':0,'ahead':.987,'lag':-1.026}[name]
        camera((off,-9,3.5),(off,0,1.4),6.2)
        for x in (2.79,3.33,3.87):
            box((x,0,.38),(.45,.75,.76),red)
            box((x,0,.75),(.457,.76,.154),orange)
    if gap:camera((1,-10,3.3),(0,0,1.29),7.166)
    if name=='risen':camera((4,-9,3.4),(0,0,1.4),5.24)
    courier(**pose)
    save(name)

for name in 'quiet burst layered shake wood chips held past dust fade pool splash torch breeze wall cut collapse rubble slide spin fixed sprung ball compressed stretch coin pulse'.split():
    if selected(name,'effects'):
        start()
        effects(name)
        save(name)

def capsule(a,b,r):
    a,b=V(a),V(b)
    n=24
    length=(b-a).length
    ring=[(r*cos(t*pi/16),r*sin(t*pi/16)+h) for h,k in ((0,-8),(length,0)) for t in range(k,k+9)]
    verts=[(x*cos(i*2*pi/n),x*sin(i*2*pi/n),z) for x,z in ring for i in range(n)]
    faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(ring)-1) for i in range(n)]
    o=obj('Shadow proxy',mesh(verts,faces,slate))
    o.location=a
    o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    o.visible_camera=o.visible_diffuse=o.visible_glossy=o.visible_transmission=False

for name in ['no-shadow','capsules']:
    if selected(name,'extras'):
        start()
        stage()
        camera((4,-9,4.7),(0,0,1.34),5.31)
        old=set(s.objects)
        courier()
        for o in set(s.objects)-old:o.visible_shadow=False
        if name=='capsules':
            capsule((0,0,1.04),(0,0,1.48),.191)
            capsule((0,0,2.04),(0,0,2.16),.37)
            for side in (-1,1):
                y=.164*side
                capsule((-.023,y,.099),(.158,y,.099),.098)
                capsule((0,y,.185),(.142,y,.565),.085)
                capsule((.142,y,.565),(0,y,.91),.089)
                capsule((0,side*.33,1.446),(.061,side*.4,.904),.07)
        save(name)

if selected('atlas','extras') or selected('cell','extras'):
    # Bake a fixed-view burst as a six-frame RGBA atlas in one pass.
    from tempfile import TemporaryDirectory
    start()
    camera((0,-10,0),(0,0,0),6)
    for frame in range(6):
        x,z=(frame%3-1)*2,1-(frame//3)*2
        t=(frame+1)/6
        r=Random(601)
        for i in range(26):
            a=i*2*pi/26+r.uniform(-.114,.114)
            c,d=cos(a),sin(a)
            dist=(.08+.82*t**.71)*r.uniform(.56,1)
            length=(.02+.15*sin(t*pi))*r.uniform(.76,1.42)
            h=r.uniform(-.24,.24)
            rod((x+c*dist,h,z+d*dist),(x+c*(dist-length),h,z+d*(dist-length)),r.uniform(.019,.046)*(1-.55*t),r.choice([hot,amber,ember]))
        for i in range(11):
            a=i*2*pi/11
            dist=.43*t*r.uniform(.69,1.1)
            ball((x+cos(a)*dist,.24,z+sin(a)*dist),(.16+.075*sin(t*pi))*(1-.79*t),r.choice([mist,slate]))
        ball((x,-.15,z),.17*(1-t)+.014,hot)
    with TemporaryDirectory(dir=out) as tmp:
        s.render.filepath=str(Path(tmp)/'spark.exr')
        s.render.resolution_x,s.render.resolution_y=1536,1024
        s.render.film_transparent=True
        s.render.image_settings.file_format='OPEN_EXR'
        s.render.image_settings.color_mode='RGBA'
        bpy.ops.render.render(write_still=True)
        atlas=bpy.data.images.load(s.render.filepath)
        s.render.resolution_x,s.render.resolution_y=960,648
        s.render.film_transparent=False
        s.render.image_settings.file_format='JPEG'
        m=mat('Burst card',(0,0,0))
        tree=m.node_tree
        tex=tree.nodes.new('ShaderNodeTexImage')
        tex.image=atlas
        bsdf=tree.nodes.get('Principled BSDF').inputs
        tree.links.new(tex.outputs['Color'],bsdf['Emission Color'])
        tree.links.new(tex.outputs['Alpha'],bsdf['Alpha'])
        bsdf['Emission Strength'].default_value=1
        for name in ['atlas','cell']:
            if not selected(name,'extras'):continue
            start()
            camera((0,-8,1.6),(0,0,1.6),5.18)
            backdrop()
            key.data.energy=48
            box((0,.21,1.6),(4.97,.28,3.349),ink,.066)
            sheet=name=='atlas'
            w=2.394 if sheet else 1.596
            card=obj('Flipbook',mesh([(-w,0,.004),(w,0,.004),(w,0,3.196),(-w,0,3.196)],[(0,1,2,3)],m))
            uv=card.data.uv_layers.new()
            for i,(u,v) in enumerate([(0,0),(1,0),(1,1),(0,1)]):
                uv.data[i].uv=(u,v) if sheet else (u/3,v/2)
            if sheet:
                for x in [-.798,.798]:box((x,.048,1.6),(.009,.012,3.2),mist,0)
                box((0,.048,1.6),(4.8,.012,.009),mist,0)
            save(name)
