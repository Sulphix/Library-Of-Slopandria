"""Run in Blender 5.3 with --background --python environment_renders.py
Optional arguments after -- are shot names without env- or .jpg.
Coordinates in metres, all illustrations synthetic. """
import bpy,numpy as np,sys,random
from mathutils import Vector
from math import sin,cos,pi,sqrt,exp
from pathlib import Path
targets=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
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
s.render.image_settings.quality=94
s.cycles.use_denoising=True
s.cycles.use_adaptive_sampling=False
s.cycles.max_bounces=5
s.cycles.diffuse_bounces=2
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=-.85
s.world=bpy.data.worlds.new('Alps')
s.world.use_nodes=True
world=s.world.node_tree
bg=world.nodes.get('Background')
bg.inputs[0].default_value=(.42,.69,1.15,1)
random.seed(72)
u=random.uniform
pick=random.choice
def mat(rgb,rough=.8,emission=0):
    m=bpy.data.materials.new('Surface')
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF').inputs
    p['Base Color'].default_value=(*rgb,1)
    p['Roughness'].default_value=rough
    if emission:
        p['Emission Color'].default_value=(*rgb,1)
        p['Emission Strength'].default_value=emission
    return m
grass=mat((.31,.41,.075))
field=mat((.5,.51,.10))
pathmat=mat((.52,.305,.14))
sand=mat((.65,.53,.30))
roof=mat((.48,.06,.02))
warm=mat((.84,.64,.34))
wood=mat((.165,.061,.024))
door=mat((.02,.16,.17))
white=mat((.94,.97,.99))
golds=mat((1,.52,.034),.4,.34)
rocks=[mat((.22,.25,.24)),mat((.14,.18,.18)),mat((.32,.34,.31))]
pines=[mat((.022,.119,.074)),mat((.061,.22,.123)),mat((.023,.135,.104)),mat((.14,.29,.082))]
glow=mat((1,.48,.12),.3,4)
def mesh(v,f,m,idx=None,smooth=False):
    data=bpy.data.meshes.new('Mesh')
    data.from_pydata(v,[],f)
    obj=bpy.data.objects.new('Landscape',data)
    s.collection.objects.link(obj)
    for ma in (m if isinstance(m,list) else [m]): data.materials.append(ma)
    if idx is not None:data.polygons.foreach_set('material_index',np.array(idx,dtype=np.int32))
    if smooth:data.polygons.foreach_set('use_smooth',np.ones(len(data.polygons),dtype=bool))
    return obj
def grid(x,y,z,m,idx=None,smooth=False):
    rows,cols=x.shape
    a=(np.arange(rows-1)[:,None]*cols+np.arange(cols-1)).ravel()
    f=np.stack([a,a+1,a+1+cols,a+cols],axis=1)
    return mesh(np.stack([x,y,z],axis=-1).reshape(-1,3).tolist(),f.tolist(),m,idx,smooth)
class Batch:
    def __init__(self):
        self.v=[];self.f=[];self.m=[];self.ind=[]
    def add(self,v,f,m):
        n=len(self.v)
        if m not in self.m:self.m.append(m)
        self.v.extend(v)
        self.f.extend([tuple(n+i for i in row) for row in f])
        self.ind.extend([self.m.index(m)]*len(f))
    def box(self,x,y,z,w,d,h,m,rot=0):
        self.add([(x+a*w/2,y+b*d/2*cos(rot)-c*h/2*sin(rot),z+c*h/2*cos(rot)+b*d/2*sin(rot)) for c in (-1,1) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
    def cone(self,x,y,z,r,h,m,n=8,top=.01,dx=0):
        self.add([(x+b*dx+cos(i*2*pi/n)*rr,y+sin(i*2*pi/n)*rr,z+h*b) for b,rr in enumerate([r,top]) for i in range(n)], [tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m)
    def stone(self,x,y,z,r,m):
        v=[(x+r*cos(i*pi/4)*u(.75,1.19)*sc,y+r*sin(i*pi/4)*u(.64,1.25)*sc,z+r*(h+u(-.12,.12))) for h,sc in [(-.4,.82),(.32,1),(.85,.55)] for i in range(8)]
        self.add(v,[(i+j,(i+1)%8+j,(i+1)%8+j+8,i+j+8) for j in (0,8) for i in range(8)]+[tuple(range(16,24)),tuple(range(7,-1,-1))],m)
    def pine(self,x,y,z,h,m,b=0):
        self.cone(x,y,z,.041*h,.82*h,wood,6,.01*h,b*.58*h)
        for t in range(4):
            self.cone(x+b*(.15+.16*t)**2*h,y,z+(.15+.16*t)*h,(.246-.034*t)*h,(.43-.02*t)*h,m,8,.003*h,b*(.22+.1*t)*h)
    def obj(self):return mesh(self.v,self.f,self.m,self.ind)
def box(x,y,z,w,d,h,m):
    b=Batch();b.box(x,y,z,w,d,h,m);return b.obj()
def vis(obj,val=True):obj.hide_render=not val
def hide(*obs):
    for ob in obs:vis(ob,False)
def show(*obs):
    for ob in obs:vis(ob)
bpy.ops.object.light_add(type='SUN')
sun=bpy.context.object
def solar(v=(-5,-2,6),energy=7,color=(1,.78,.51)):
    sun.rotation_euler=(-Vector(v)).to_track_quat('-Z','Y').to_euler()
    sun.data.energy=energy
    sun.data.color=color
    sun.data.angle=.045
solar()
bpy.ops.object.camera_add()
cam=s.camera=bpy.context.object
cam.data.clip_end=1600
def view(eye=(7,-18,6),aim=(0,4,3.55),lens=34):
    cam.location=eye
    cam.rotation_euler=(Vector(aim)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=lens
def shot(name,samples=12):
    if targets and name not in targets:return
    s.cycles.samples=samples
    s.render.filepath=str(folder/('env-'+name+'.jpg'))
    bpy.ops.render.render(write_still=True)

# Layered ridges
def ridges():
    obs=[]
    for j in range(3):
        x,y=np.meshgrid(np.linspace(-236,175,261),np.linspace(27+j*34,73+j*34,64))
        t=26+j*34
        z=(10+j*19)*np.maximum(0,(1-np.abs(y-t-23)/22))*(.71+.19*np.sin(x*.15+j)+.11*np.sin(x*.37)+.19*np.sin(x*.087-j))
        z+=1.2*np.sin(x*.7+y*.34)+.69*np.cos(x*1.6+y*.51)+np.random.default_rng(j).uniform(-.65,.65,x.shape)
        z=.76*z-3
        idx=np.where(z[:-1,:-1]>16+4*np.sin(x[:-1,:-1]),3,np.where(z[:-1,:-1]<5,2,j%2))
        obs.append(grid(x,y,z,[rocks[1],rocks[0],pines[0],white],idx.ravel()))
    return obs
peaks=ridges()
def shore(y):return -5.8-.18*y+.72*np.sin(y*.62)
def ground(x,y):
    rise=1.2+.22*np.sin(y*.58+x*.42)+.12*np.cos(x*.83-y*.53)+.029*np.sin(x*2.7+y*1.7)
    ridge=np.maximum(0,y-7)*.14*np.sin(y*.15+x*.13)**2+np.maximum(0,x-6)*.32
    return np.minimum(rise+ridge,(x-shore(y))*.51)
x,y=np.meshgrid(np.linspace(-60,55,331),np.linspace(-36,46,242))
z=ground(x,y)
terrain=grid(x,y,z,[grass,field,sand],np.where(z[:-1,:-1]<.84,2,0).ravel(),True)
sea=mat((.012,.224,.267),.16)
lake=box(-40,0,-1,134,126,2,sea)
def trail(mode):
    xx,yy=np.meshgrid(np.linspace(-1,1,12),np.linspace(-19,3,180))
    if mode=='bend':x0=1+2.7*np.sin((yy-1)*.52)
    elif mode=='miss':x0=2+yy*.43
    else:x0=2-(yy-1)*.16
    xx=x0+xx*(1 if mode!='road' else 1.65)
    return grid(xx,yy,ground(xx,yy)+.059,rocks[1] if mode=='road' else pathmat,smooth=True)
path,bend,miss,road=[trail(m) for m in ['path','bend','miss','road']]
hide(bend,miss,road)
def cabin(x,y,z):
    a=Batch()
    a.box(x,y,z+.9,4.6,3.8,3.6,warm)
    for sign in (-1,1):
        a.add([(x+sign*2.3,y-1.9,z+2.69),(x+sign*2.3,y+1.9,z+2.69),(x+sign*2.3,y,z+4.45)],[(0,1,2)],warm)
        a.box(x,y+sign*1.14,z+3.46,5.25,3.15,.22,roof,-sign*.743)
        for j in range(22):a.box(x-2.52+j*.24,y+sign*1.14,z+3.62,.036,3.12,.045,roof,-sign*.743)
        a.box(x+sign*2.1,y-1.93,z+1.4,.18,.21,2.76,wood)
        a.box(x+sign*1.35,y-1.94,z+1.29,1,.16,1.15,wood)
        a.box(x+sign*1.35,y-2.04,z+1.29,.87,.04,1.02,glow)
        a.box(x+sign*1.35,y-2.08,z+1.29,.072,.054,1.02,wood)
        a.box(x+sign*1.35,y-2.08,z+1.29,.85,.054,.072,wood)
        a.box(x+sign*1.35,y-2.07,z+.68,1.15,.34,.11,wood)
    a.box(x-1.4,y+.57,z+4,.56,.58,2,wood)
    a.box(x-1.4,y+.57,z+5.05,.74,.72,.21,rocks[0])
    a.box(x,y-1.97,z+1.01,1.19,.18,2.4,wood)
    a.box(x,y-2.09,z+1.02,1.01,.12,2.12,door)
    a.box(x+.32,y-2.18,z+1,.1,.1,.11,golds)
    a.box(x,y-2.21,z-.05,1.5,.65,.23,wood)
    return a.obj()
house=cabin(2,3,1.34)
others=[cabin(-2.6,10,1.5),cabin(5,14,2),cabin(-5,17,1.6)]
hide(*others)
trees=Batch()
for _ in range(790):
    xx,yy=u(-14,28),u(7,40)
    zz=ground(xx,yy)
    if zz<.94 or min(abs(xx-a)+abs(yy-b) for a,b in [(-2.6,10),(5,14),(-5,17)])<5:continue
    trees.pine(xx,yy,zz-.19,u(2.4,7),pick(pines))
forest=trees.obj()
trees=Batch()
for xx,yy,h in [(-2.4,3.4,4.4),(-4.3,4.3,6.1),(-4,1.2,3.2),(6.1,2,6.4),(7,4.4,5.2),(8,-4.8,5.3),(9,-5,6.6),(-1.6,-7.2,5.4)]:
    trees.pine(xx,yy,ground(xx,yy)-.09,h,pick(pines))
frames=trees.obj()
debris=Batch()
for _ in range(280):
    yy=u(-12,10)
    xx=shore(yy)+u(-1.8,1.12)
    debris.stone(xx,yy,ground(xx,yy)-.12,u(.12,.62),pick(rocks))
shoreline=debris.obj()
view()
shot('lodge')
hide(forest)
shot('open')
show(forest,*others)
shot('village')
hide(*others,frames)
shot('unframed')
show(frames)
hide(path)
shot('nopath')
for p,name in [(miss,'wrongturn'),(bend,'switchback'),(road,'road')]:
    show(p);shot(name);hide(p)
show(path)
# NEXT
# Forest floor and cabin vignettes
def clear(rgb,o):
    o.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*rgb,1)
spray=Batch()
shrubs=Batch()
for j in range(1200):
    a,b=u(-4,7),u(-12,1)
    if abs(a-2+(b-1)*.16)<1.17 or ground(a,b)<.83:continue
    c=ground(a,b)
    if j%19==1:shrubs.stone(a,b,c-.12,u(.11,.38),pick(rocks))
    spray.cone(a,b,c-.07,.031,u(.2,.48),pick(pines),5)
    if j%4==0:spray.stone(a,b,c+.22,u(.043,.115),pick([white,white,golds,roof]))
flowers=spray.obj(); yardrocks=shrubs.obj()
a=Batch()
for n in range(13):
    xx=-2.9+n*.4
    a.box(xx,.27,4.7-.85*sin(pi*n/12),.44,.05,.04,wood)
    a.add([(xx-.18,.26,4.7-.85*sin(pi*n/12)),(xx+.18,.26,4.7-.85*sin(pi*n/12)),(xx,.26,4.2-.85*sin(pi*n/12))],[(0,1,2)],pick([roof,golds,white]))
a.box(-3,.26,3,.082,.08,4.1,wood)
flags=a.obj()
a=Batch()
for j in range(12):
    xx=-3.9+j*.44
    zz=ground(xx,-1)
    a.box(xx,-1,zz+.5,.117,.11,1.3,wood)
    if j<11:
        for h in (.33,.89):a.box(xx+.22,-1,zz+h,.48,.121,.11,wood)
a.box(3.55,.43,1.94,1.58,.64,.14,wood)
a.box(3.55,.69,2.27,1.58,.11,.44,wood)
for dx in (-.6,.6):a.box(3.55+dx,.43,1.58,.116,.52,.65,wood)
for xx,yy in [(.33,.51),(-.39,.06)]:
    zz=ground(xx,yy)
    a.cone(xx,yy,zz-.025,.31,.81,wood,12,.31)
    for h in [.14,.58]:a.cone(xx,yy,zz+h,.32,.068,rocks[1],12,.32)
props=a.obj()
a=Batch()
for j in range(15):
    yy=.78-j*.48
    xx=2-(yy-1)*.16+.135*(-1)**j
    a.box(xx,yy,ground(xx,yy)+.09,.155,.31,.021,wood)
    a.box(xx,yy-.205,ground(xx,yy-.205)+.09,.151,.062,.025,wood)
steps=a.obj()
a=Batch()
for j in range(16):
    xx=u(1.44,2.82);yy=u(-3.4,.15)
    a.box(xx,yy,ground(xx,yy)+.23,.42,.42,.42,pick([wood,sand,pathmat]))
clutter=a.obj()
a=Batch()
a.box(1.44,-.8,2.31,.45,.28,.59,roof)
for dx in [-.117,.117]:a.box(1.44+dx,-.8,1.68,.17,.22,.71,door)
a.stone(1.44,-.8,2.81,.23,pathmat)
a.cone(1.44,-.8,2.84,.27,.15,roof,12,.22)
for dx in [-.30,.30]:a.box(1.44+dx,-.8,2.26,.14,.18,.59,roof)
person=a.obj()
hide(person,flags,steps,clutter,props)
shot('meadow')
hide(yardrocks)
shot('flowers')
show(yardrocks,props)
shot('dressed')
for ob,name in [(person,'person'),(flags,'festival'),(steps,'prints'),(clutter,'clutter')]:
    show(ob);shot(name);hide(ob)
show(*others)
view((17,-25,19),(-3,4,2),43)
shot('shared')
hide(*others)
shot('single')
view()
clear((.96,.28,.007),door)
shot('contrast')
clear((.02,.16,.17),door)
solar((-4,2,2),4,(1,.34,.12))
bg.inputs[0].default_value=(.24,.19,.52,1)
shot('dusk')
solar()
bg.inputs[0].default_value=(.42,.69,1.15,1)
# SKY
view((3,-20,4),(-4,33,12),34)
shot('flat')
sky=world.nodes.new('ShaderNodeTexSky')
sky.sun_disc=False
sky.sun_elevation=.42
sky.sun_rotation=.27
world.links.new(sky.outputs[0],bg.inputs[0])
bg.inputs[1].default_value=.28
shot('sky')
sky.air_density=.2
shot('thinair')
sky.air_density=1
sky.aerosol_density=5
shot('aerosol')
sky.aerosol_density=1
sky.sun_elevation=.038
solar((-.25,1,.038),4.6,(1,.28,.035))
shot('sunset')
world.nodes.remove(sky)
bg.inputs[1].default_value=1
solar()
def volume(center,scale,density,color=(.79,.9,1),height=0,cloud=False):
    m=mat(color)
    t=m.node_tree;link=t.links.new
    t.nodes.remove(t.nodes['Principled BSDF'])
    sc=t.nodes.new('ShaderNodeVolumeScatter')
    sc.inputs[0].default_value=(*color,1)
    sc.inputs[1].default_value=density
    sc.inputs[2].default_value=.22
    link(sc.outputs[0],t.nodes['Material Output'].inputs['Volume'])
    if height or cloud:
        pos=t.nodes.new('ShaderNodeNewGeometry').outputs['Position']
        def op(kind,a,b):
            ob=t.nodes.new('ShaderNodeMath')
            ob.operation=kind
            for i,val in enumerate([a,b]):
                if isinstance(val,(int,float)):ob.inputs[i].default_value=val
                else:link(val,ob.inputs[i])
            return ob.outputs[0]
        if cloud:
            noise=t.nodes.new('ShaderNodeTexNoise')
            noise.inputs['Scale'].default_value=.074
            noise.inputs['Detail'].default_value=4
            link(pos,noise.inputs[0])
            den=op('MAXIMUM',op('SUBTRACT',noise.outputs[0],.528),0)
        else:
            sep=t.nodes.new('ShaderNodeSeparateXYZ')
            link(pos,sep.inputs[0])
            den=op('POWER',2.71828,op('MULTIPLY',sep.outputs[2],-height))
        link(op('MULTIPLY',den,density),sc.inputs[1])
    return box(*center,*scale,m)
mist=volume((0,48,30),(210,160,63),.009)
shot('mist',18)
hide(mist)
fog=volume((0,31,11),(130,123,24),.176,height=.34)
shot('fog',18)
hide(fog)
fog2=volume((0,31,11),(130,123,24),.176,height=.75)
shot('lowfog',18)
hide(fog2)
cloud=volume((0,23,17),(160,106,5),4,(.99,.99,.99),cloud=True)
shot('clouds',20)
view()
shot('shadow',18)
solar((5,10,7),24,(1,.8,.55))
sun.data.angle=.013
bg.inputs[0].default_value=(.055,.084,.173,1)
dust=volume((0,6,9),(64,78,20),.017,(.96,.89,.73))
bands=Batch()
for i in range(8):
    bands.box(i*4.5-12,0,15,2.4,78,.4,rocks[1])
cloudbreak=bands.obj()
cloudbreak.visible_camera=False
cloudbreak.rotation_euler.z=.33
shot('shafts',28)
hide(cloud,cloudbreak)
shot('fogonly',20)
hide(dust)
shot('clearair')
solar()
# Storm and night
bg.inputs[0].default_value=(.22,.31,.47,1)
sun.data.energy=.2
drops=Batch();flakes=Batch()
for j in range(3300):
    a,b,c=u(-11,11),u(-16,7),u(.9,10)
    drops.add([(a,b,c),(a+.01,b,c),(a+.101,b,c+.32),(a+.092,b,c+.32)],[(0,1,2,3)],white)
    flakes.cone(a,b,c,.022,.053,white,5,.013)
rain=drops.obj();snow=flakes.obj()
hide(snow)
shot('rain')
hide(rain)
show(snow)
shot('snow')
hide(snow)
bg.inputs[0].default_value=(.012,.025,.089,1)
sun.data.energy=0
shot('night')
a=Batch()
for _ in range(1300):
    xx,zz=u(-172,110),u(14,86)
    a.box(xx,175,zz,.28,.15,u(.12,.38),glow)
stars=a.obj()
shot('stars')
solar((-6,3,7),1.35,(.42,.61,1))
shot('moon')
hide(stars)
solar()
bg.inputs[0].default_value=(.42,.69,1.15,1)
# WATER
hide(lake)
view((-13,-9,4),(-6,1,.65),47)
water=mat((.12,.51,.5),.05)
t=water.node_tree;link=t.links.new
t.nodes.remove(t.nodes['Principled BSDF'])
glass=t.nodes.new('ShaderNodeBsdfGlass')
glass.inputs['IOR'].default_value=1.333
glass.inputs['Roughness'].default_value=.022
through=t.nodes.new('ShaderNodeBsdfTransparent')
mix=t.nodes.new('ShaderNodeMixShader')
mix.inputs[0].default_value=.22
link(glass.outputs[0],mix.inputs[1]);link(through.outputs[0],mix.inputs[2])
link(mix.outputs[0],t.nodes['Material Output'].inputs[0])
absorb=t.nodes.new('ShaderNodeVolumeAbsorption')
absorb.inputs[0].default_value=(.03,.86,.89,1)
absorb.inputs[1].default_value=.48
link(absorb.outputs[0],t.nodes['Material Output'].inputs['Volume'])
x,y=np.meshgrid(np.linspace(-28,3,300),np.linspace(-23,28,426))
def sea_mesh(x,y,z):
    # Connect seafloor to displaced water surface to close absorption volume.
    rows,cols=x.shape
    a=(np.arange(rows-1)[:,None]*cols+np.arange(cols-1)).ravel()
    f=np.stack([a,a+1,a+1+cols,a+cols],axis=1).tolist()
    v=np.stack([x,y,z],axis=-1).reshape(-1,3).tolist()
    k=np.arange(x.size).reshape(x.shape)
    edge=np.r_[k[0,:-1],k[:-1,-1],k[-1,:0:-1],k[:0:-1,0]]
    n=len(v);v.extend([[v[j][0],v[j][1],-20] for j in edge])
    f.extend([[j,n+i,n+(i+1)%len(edge),edge[(i+1)%len(edge)]] for i,j in enumerate(edge)])
    f.append(list(range(len(v)-1,n-1,-1)))
    return mesh(v,f,water,smooth=True)
flat=sea_mesh(x,y,x*0)
a=Batch()
for xx,yy in [(-8,-2.5),(-8.67,.35),(-8.9,3.8)]:
    a.cone(xx,yy,-3,.18,4,wood,12,.18)
    for k in range(7):a.cone(xx,yy,-1.7+.4*k,.192,.15,white if k<6 else roof,12,.192)
for i in range(270):
    xx,yy=u(-15,-4),u(-7,10)
    if xx<shore(yy):a.stone(xx,yy,ground(xx,yy),u(.06,.32),pick(rocks))
posts=a.obj()
absorb.inputs[1].default_value=0
mix.inputs[0].default_value=1
shot('unbent')
mix.inputs[0].default_value=.22
shot('refract',18)
absorb.inputs[1].default_value=.58
shot('lagoon',20)
view((-15,-5,1.8),(-5,5,1.4),42)
shot('reflected')
mix.inputs[0].default_value=1
shot('unreflected')
mix.inputs[0].default_value=.22
view((-13,-9,4),(-6,1,.65),47)
hide(flat)
r=np.sqrt((x+10.2)**2+(y+2.6)**2)
ring=sea_mesh(x,y,.055*np.sin(14*r)*np.exp(-.59*r*r))
shot('ripple',20)
hide(ring)
w=(x-shore(y))
front=np.sin(w*4.3+y*.17)
surge=sea_mesh(x,y,.114*front*np.exp(-.12*(w+1)**2))
shot('surf',20)
a=Batch()
for _ in range(4800):
    yy=u(-7,8)
    d=-.17*yy/4.3+.36-1.46*pick([1,1,1,2,2,3])+u(-.12,.13)
    xx=shore(yy)+d
    zz=.114*sin(d*4.3+yy*.17)*exp(-.12*(d+1)**2)
    a.cone(xx,yy,zz-.025,u(.014,.059),u(.04,.081),white,5,.013)
foam=a.obj()
shot('foam',18)
hide(foam,surge)
show(flat)
view((-12,-5,-.51),(-8,3,-.88),35)
absorb.inputs[1].default_value=.12
shot('submerged')
absorb.inputs[1].default_value=.43
sc=t.nodes.new('ShaderNodeVolumeScatter')
sc.inputs[0].default_value=(.66,.89,.86,1)
sc.inputs[1].default_value=.31
add=t.nodes.new('ShaderNodeAddShader')
link(sc.outputs[0],add.inputs[0])
link(absorb.outputs[0],add.inputs[1])
link(add.outputs[0],t.nodes['Material Output'].inputs['Volume'])
shot('underfog',24)
t.nodes.remove(add)
t.nodes.remove(absorb)
t.nodes.remove(sc)
view((-11,-4,5),(-8,-1,-1),48)
shot('plainfloor')
# A projected light pattern gives a controllable caustic approximation.
t=sand.node_tree;link=t.links.new
vor=t.nodes.new('ShaderNodeTexVoronoi')
vor.feature='DISTANCE_TO_EDGE'
link(t.nodes.new('ShaderNodeNewGeometry').outputs['Position'],vor.inputs['Vector'])
vor.inputs['Scale'].default_value=1.22
ramp=t.nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color=(.54,.99,1,1)
ramp.color_ramp.elements[1].color=(0,0,0,1)
ramp.color_ramp.elements[1].position=.09
link(vor.outputs[0],ramp.inputs[0])
ps=t.nodes['Principled BSDF'].inputs
link(ramp.outputs[0],ps['Emission Color'])
ps['Emission Strength'].default_value=2.1
shot('caustic')
ps['Emission Strength'].default_value=0
hide(flat,posts)
view((-19,-6,2.4),(-4,12,1),43)
sea.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.073
def swell(x,y,z,name):
    ob=grid(x,y,z,sea,smooth=True)
    shot(name)
    hide(ob)
swell(x,y,0*x,'calm')
a=x*.54+y*1.8
b=x*2.18-y*.44
swell(x-.07*np.cos(a)-.11*np.cos(b),y-.28*np.cos(a)+.03*np.cos(b),.31*np.sin(a)+.128*np.sin(b),'gerstner')
fy,fx=np.meshgrid(np.fft.fftfreq(len(y),.12),np.fft.fftfreq(x.shape[1],.104),indexing='ij')
k=np.hypot(fx,fy)
spectrum=np.exp(-.06/(k*k+.002))*(.15+abs(fx+fy)/(k+.01))/(k*k+.01)
ocean=np.fft.ifft2(np.fft.fft2(np.random.default_rng(42).standard_normal(x.shape))*spectrum).real
swell(x,y,ocean*.22/np.std(ocean),'fft')
show(lake)
# GRASS
hide(flowers,yardrocks,frames)
view((.85,-6.8,2.65),(-1.7,-1.7,1.66),50)
rgb=[(.043,.115,.014),(.21,.41,.035),(.34,.52,.08),(.57,.62,.12)]
bladeMats=[mat(c) for c in rgb]
def grassplot(mode):
    rng=random.Random(301)
    a=Batch()
    for _ in range(5800):
        xx,yy=rng.uniform(-4,1.6),rng.uniform(-5.4,-.92)
        z0=ground(xx,yy)-.055
        if mode=='row' and abs(xx+.8)>.25:continue
        h=rng.uniform(.28,.65)
        lean=rng.uniform(-.13,.14)
        if mode=='gust':lean+=h*(.67+.27*sin(xx*2+yy))
        if mode=='trail':lean+=(.55 if xx>-.8 else -.55)*exp(-((xx+.8)/.43)**2)
        theta=rng.random()*pi
        if mode=='trail':h*=1-.76*exp(-((xx+.8)/.47)**2)
        v=[(xx+cos(theta)*.036*w*(1-t)+lean*t*t,yy+sin(theta)*.036*w*(1-t)+t*.05,z0+t*h) for t in (0,.5,1) for w in (-1,1)]
        a.add(v,[(0,1,3,2),(2,3,4)],rng.choice(bladeMats))
    return a.obj()
shot('lawn')
for mode in ['row','still','gust','trail']:
    if targets and mode not in targets:continue
    plot=grassplot(mode)
    shot(mode)
    hide(plot)
show(frames,flowers,yardrocks)
view()
def gust(ob,amount,first):
    for p in ob.data.vertices:
        x,y,z=p.co
        dz=max(0,z-ground(x,y))
        if first:p.co.x+=amount*dz*dz*.059
        else:p.co.x+=amount*(dz**1.25)*.37
gust(frames,1,True)
shot('pinewind')
show(flags)
for p in flags.data.vertices:
    if p.co.z>3 and p.co.x>-2.99:p.co.x+=.22*(5-p.co.z)
shot('breeze')
hide(flags)
hide(frames)
a=Batch()
for xx,yy in [(-1,1.2),(1,3.8),(2,-2.5),(-1,-5)]:
    a.pine(xx,yy,ground(xx,yy)-.1,4.35,pines[0])
badTrees=a.obj()
shot('blocked')
hide(badTrees)
view((-10,-7,4.65),(-3,4,.65),47)
shot('bank')
a=Batch()
for _ in range(780):
    yy=u(-5,9)
    xx=shore(yy)+u(-.3,1)
    a.cone(xx,yy,ground(xx,yy)-.05,.034,u(.45,1.08),pick(bladeMats),4,.006,.19)
reed=a.obj()
shot('reeds')
hide(reed)
hide(shoreline)
shot('barebank')
show(shoreline)
wet=mat((.078,.075,.061),.075)
for ma in rocks:
    t=ma.node_tree; link=t.links.new
    sep=t.nodes.new('ShaderNodeSeparateXYZ')
    link(t.nodes.new('ShaderNodeNewGeometry').outputs['Position'],sep.inputs[0])
    ramp=t.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position=.39
    ramp.color_ramp.elements[1].position=.84
    ramp.color_ramp.elements[0].color=(.05,.062,.047,1)
    p=t.nodes['Principled BSDF']
    ramp.color_ramp.elements[1].color=p.inputs[0].default_value
    link(sep.outputs[2],ramp.inputs[0])
    link(ramp.outputs[0],p.inputs[0])
    link(sep.outputs[2],p.inputs['Roughness'])
shot('wet')
for ma in rocks:
    t=ma.node_tree
    t.nodes['Color Ramp'].color_ramp.elements[0].color=(.65,.53,.30,1)
    t.links.remove(t.nodes['Principled BSDF'].inputs['Roughness'].links[0])
shot('embedded')
clear((.31,.41,.075),sand)
shot('oneground')
# MORE
clear((.65,.53,.30),sand)
view()
hide(frames)
for m in rocks:
    p=m.node_tree.nodes['Principled BSDF']
    ramp=m.node_tree.nodes['Color Ramp']
    m.node_tree.links.remove(p.inputs[0].links[0])
# Heat shimmer on an invisible wavering interface
view((5,-13,3.8),(2,2,2.1),54)
shot('coolair')
heat=mat((1,1,1))
t=heat.node_tree
dist=t.nodes.new('ShaderNodeBsdfRefraction')
dist.inputs['IOR'].default_value=1.055
dist.inputs['Roughness'].default_value=0
n=t.nodes.new('ShaderNodeTexNoise')
n.inputs['Scale'].default_value=7
n.inputs['Detail'].default_value=1.5
bump=t.nodes.new('ShaderNodeBump')
bump.inputs['Distance'].default_value=.072
t.links.new(t.nodes.new('ShaderNodeNewGeometry').outputs['Position'],n.inputs[0])
n.inputs['Scale'].default_value=2.2
t.links.new(n.outputs[0],bump.inputs['Height'])
t.links.new(bump.outputs[0],dist.inputs['Normal'])
t.links.new(dist.outputs[0],t.nodes['Material Output'].inputs[0])
hot=mesh([(.1,-2,.7),(5.5,-2,.7),(4.9,-2,4.2),(.8,-2,4.2)],[(0,1,2,3)],heat)
hot.visible_shadow=False
shot('shimmer')
hide(hot)
# Hillside and trail
view((15,-18,11),(-2,5,2),39)
hide(path,yardrocks,flowers,props)
shot('lowhill')
for v in terrain.data.vertices:
    x,y,z0=v.co
    v.co.z+=3.8*exp(-((x-2)**2+(y+4)**2)*.11)
shot('highhill')
for v in terrain.data.vertices:
    x,y,z0=v.co
    v.co.z-=3.8*exp(-((x-2)**2+(y+4)**2)*.11)
show(path,yardrocks,flowers,props)
# Physically scattered shafts through an overhead slatted aperture
solar((-6,4.2,6),35,(1,.68,.32))
sun.data.angle=.008
bg.inputs[0].default_value=(.043,.061,.14,1)
view((8,-13,4),(-1,.9,2),39)
a=Batch()
for j in range(13):a.box(-15+j*2.64,0,9,1.92,36,.2,wood)
slats=a.obj()
slats.visible_camera=False
slats.rotation_euler.z=.575
shot('slats')
show(dust)
shot('beams',24)
hide(slats,dust)
# Current map represented by tracer paths
solar()
bg.inputs[0].default_value=(.42,.69,1.15,1)
view((-13,-1,7),(-13,0,0),43)
a=Batch()
a.stone(-13,0,-.18,.79,rocks[1])
islet=a.obj()
for mode in ['straight','current']:
    a=Batch()
    for i in range(-9,10):
        for j in range(-10,11):
            yy=j*.24+.05*sin(13*i)
            xx=i*.35
            def flow(x,y):return x+(.89*exp(-y*y*.79-abs(x)*.57)*(1 if x>=0 else -1) if mode=='current' else 0)
            a.add([(-13+flow(xx,yy),yy,.025),(-13+flow(xx,yy)+.043,yy,.025),(-13+flow(xx,yy+.17)+.02,yy+.17,.025)],[(0,1,2)],white)
    stream=a.obj()
    shot(mode)
    hide(stream)
# LAST
hide(islet)
view((-1,-8,3.8),(1,0,3.2),56)
# Pivot rig with three hinged foliage clusters
a=Batch()
root=(-.2,-1,float(ground(-.2,-1)))
a.cone(*root,.158,3.1,wood,10,.065)
trunk=a.obj()
branches=[]
for j,d in enumerate([1,-1,1]):
    a=Batch()
    a.cone(0,0,0,.071,1.49,wood,7,.035)
    for k in range(32):
        a.stone(u(-.33,.33),u(-.22,.22),u(1.09,1.64),u(.13,.36),pick(pines))
    obj=a.obj()
    obj.location=(root[0],root[1],root[2]+.83+j*.96)
    obj.rotation_euler.y=d*(1.09-.12*j)
    branches.append(obj)
shot('hinge')
for obj in branches:obj.rotation_euler.y+=.39
shot('tilted')
hide(*branches,trunk)
view((.85,-6.8,2.65),(-1.7,-1.7,1.66),76)
plot=grassplot('still')
s.cycles.use_denoising=False
shot('onesample',1)
shot('coverage',32)
s.cycles.use_denoising=True
hide(plot)
view((2,-12,4),(-1,1,3.4),56)
a=Batch()
a.pine(-1,0,1.18,4.2,pines[1])
real=a.obj()
shot('pine3d')
hide(real)
# A flat geometric cutout stands in for a camera-facing texture card.
a=Batch()
a.add([(-1.15,0,1.16),(-.85,0,1.16),(-.85,0,2.3),(-1.15,0,2.3)],[(0,1,2,3)],wood)
for j in range(4):
    z0=1.18+(.15+.16*j)*4.2
    r=(.246-.034*j)*4.2
    a.add([(-1-r,-.07-j*.011,z0),(-1+r,-.07-j*.011,z0),(-1,-.07-j*.011,z0+(.43-.02*j)*4.2)],[(0,1,2)],pines[1])
flatpine=a.obj()
shot('pineflat')
hide(flatpine)
a=Batch()
a.pine(-1,0,1.18,4.2,pines[0])
dither=a.obj()
def stipple(material,flip):
    t=material.node_tree
    n=t.nodes.new('ShaderNodeTexWhiteNoise')
    t.links.new(t.nodes.new('ShaderNodeTexCoord').outputs['Window'],n.inputs[0])
    snap=t.nodes.new('ShaderNodeVectorMath')
    snap.operation='SNAP'
    snap.inputs[1].default_value=(.004,.006,1)
    t.links.new(t.nodes.new('ShaderNodeTexCoord').outputs['Window'],snap.inputs[0])
    t.links.new(snap.outputs[0],n.inputs[0])
    threshold=t.nodes.new('ShaderNodeMath')
    threshold.operation='GREATER_THAN'
    threshold.inputs[1].default_value=.5
    t.links.new(n.outputs[0],threshold.inputs[0])
    mix=t.nodes.new('ShaderNodeMixShader')
    t.links.new(threshold.outputs[0],mix.inputs[0])
    t.links.new(t.nodes.new('ShaderNodeBsdfTransparent').outputs[0],mix.inputs[1+flip])
    t.links.new(t.nodes['Principled BSDF'].outputs[0],mix.inputs[2-flip])
    t.links.new(mix.outputs[0],t.nodes['Material Output'].inputs[0])
show(flatpine)
for j,obj in enumerate([flatpine,dither]):
    m=obj.data.materials[1].copy()
    obj.data.materials[1]=m
    stipple(m,j)
shot('crossfade')
# END
