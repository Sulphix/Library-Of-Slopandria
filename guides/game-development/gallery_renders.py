"""Parametric gallery. Closed-form sphere intersections and a six-face reflection probe.
Use Blender as the Python / NumPy host and color-managed JPEG writer."""
import bpy, numpy as np
from pathlib import Path
out=Path(__file__).parent/'images'
scene=bpy.context.scene
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=96
V=lambda *args:np.array(args,dtype='f')
def dot(a,b):return (a*b).sum(-1,keepdims=True)
def unit(a):return a/np.sqrt(dot(a,a)).clip(1e-8)
def save(name,c):
    h,w,_=c.shape
    image=bpy.data.images.new('Gallery',width=w,height=h,float_buffer=True)
    pixels=np.ones((h,w,4),'f')
    pixels[:,:,:3]=c
    image.pixels.foreach_set(np.flipud(pixels).copy().ravel())
    image.save_render(filepath=str(out/('hall-'+name+'.jpg')),scene=scene)
    bpy.data.images.remove(image)
    print(name,flush=True)

# The back wall carries a modular painted mural and narrow vertical lamps.
def wallhit(o,d):
    t=(np.where(d>0,V(4,4,5),V(-4,-5,0))-o)/np.where(abs(d)<1e-8,1e-8,d)
    return o+d*t.min(-1,keepdims=True)
def mural(p,old=False):
    x,y,z=np.split(p,3,-1)
    u=np.where(abs(x)>3.999,y,-x)
    u=np.where(y<-4.999,x,u)
    f=(u+1)%2-1
    gold=V(1,.36,.065)
    blue=V(.025,.31,.388)
    panel=np.where(((u+1)//2)%2==0,gold,blue)
    arch=(f*f+np.maximum(0,z-2.1)**2<.88**2)
    paint=np.where(arch,panel,V(.75,.68,.55))
    # A circular light changes location between two captures.
    disk=((u-(2 if old else 0))**2+(z-1.94)**2<.5**2)&(y>3.99)
    paint=np.where(disk,V(5.5,4.7,2.4),paint)
    paint=np.where(abs(f)>.974,V(3.2,2.6,1.8),paint)
    paint=np.where((z<.15)|(z>3.36),V(.056,.076,.084),paint)
    paint=np.where((z>3.46)&(z<3.51),V(4,3.8,3.1),paint)
    paint=np.where(z>4.999,V(1,1.12,1.3),paint)
    paint=np.where(z<.001,V(.21,.17,.13),paint)
    return paint*(.34+.65*np.minimum(z/2,1))
origin=V(-1.6,-.1,1.4)
def cubemap(size,old):
    faces=[]
    a,b=np.mgrid[:size,:size].astype('f')
    for axis in range(3):
        for side in (-1,1):
            d=np.empty((size,size,3),'f')
            d[:,:,axis]=side
            d[:,:,(axis+1)%3]=(b+.5)*2/size-1
            d[:,:,(axis+2)%3]=(a+.5)*2/size-1
            faces.append(mural(wallhit(origin,d),old))
    return np.array(faces)
def lookup(faces,d):
    axis=abs(d).argmax(-1)
    coord=lambda n:np.take_along_axis(d,((axis+n)%3)[...,None],axis=-1)[...,0]
    ax=coord(0)
    idx=lambda n:((coord(n)/abs(ax)+1)*faces.shape[1]/2).astype(int).clip(0,faces.shape[1]-1)
    return faces[axis*2+(ax>0),idx(2),idx(1)]

h,w=648,960
Y,X=np.mgrid[0:h,0:w].astype('f')
eye=V(.4,-4.75,1.72)
fwd=unit(V(-.064,1,-.093))
right=unit(np.cross(fwd,V(0,0,1)))
up=np.cross(right,fwd)
d=unit(fwd+((X[...,None]-w/2)/754)*right-((Y[...,None]-h/2)/754)*up)
p=wallhit(eye,d)
floor=p[:,:,2:]<.0001
back=mural(p)
tile=np.minimum(abs((p[:,:,0:1]+.5)%1-.5),abs((p[:,:,1:2]+.5)%1-.5))
grout=np.where(tile<.009,.35,1)
rv=d*V(1,1,-1)
# Offset origins avoid the coplanar hit for upward reflection rays.
corrected=wallhit(p+V(0,0,.001),rv)-origin
def reflected(name,tex):
    save(name,np.where(floor,grout*(.055+.59*tex),back))
faces=cubemap(768,False)
reflected('blank',V(.21,.18,.16))
reflected('probe',lookup(faces,rv))
reflected('old',lookup(cubemap(768,True),corrected))
reflected('box',lookup(faces,corrected))

# A group of touching spheres on warm stone. March their analytic signed distances.
balls=[(V(-1.08,.94,1.04),1.04,V(.025,.35,.36)),(V(.7,.44,.74),.74,V(1,.23,.06)),(V(-.14,-.83,.41),.41,V(.96,.75,.39)),(V(1.7,-.04,.36),.36,V(.18,.48,.6))]
def sdf(pos):
    return np.minimum.reduce([np.sqrt(dot(pos-c,pos-c))-r for c,r,_ in balls])
dims=dot(p-eye,d)
n=np.broadcast_to(V(0,0,1),p.shape)
albedo=V(.68,.53,.42)*grout
for c,r,color in balls:
    t=dot(c-eye,d)
    disc=t*t-dot(c-eye,c-eye)+r*r
    hit=t-np.sqrt(disc.clip(0))
    keep=(disc>0)&(hit<dims)
    dims=np.where(keep,hit,dims)
    p=np.where(keep,eye+d*hit,p)
    n=np.where(keep,(p-c)/r,n)
    albedo=np.where(keep,color,albedo)
    floor=floor & ~keep
visible=(p[:,:,2:]<.0001)|(n[:,:,2:]<.99999)
sun=unit(V(-1.2,-.54,1.18))
light=dot(n,sun).clip(0)
shadow=np.ones_like(light)
t=np.full_like(light,.018)
for i in range(28):
    dist=sdf(p+sun*t+n*.002)
    shadow=np.minimum(shadow,10*dist/t).clip(0,1)
    t+=dist.clip(.008,.48)
ao=np.zeros_like(light)
for r in [.07,.16,.34,.62,.9]:
    gap=np.minimum(sdf(p+r*n),p[:,:,2:]+r*n[:,:,2:])
    ao+=np.maximum(0,1-gap/r)*.19
sky=(.31+.11*n[:,:,2:])*V(.82,.92,1.12)
key=light*V(1.6,1.35,1.07)
def display(name,lighting):
    return save(name,np.where(visible,albedo*lighting,back*.48))
display('lit',sky+key)
display('shadow',sky+key*shadow)
display('occluded',sky*(1-ao)**2+key*shadow)
# Vary shading evaluation rate without changing visibility or the silhouette.
full=sky*(1-ao)**2+key*shadow
coarse=full[4::8,4::8].repeat(8,axis=0).repeat(8,axis=1)
display('rate',np.where(abs(X[...,None]-480)>142,coarse,full))
# A one-sample stochastic visibility estimate with two kinds of screen-space noise.
rng=np.random.default_rng(42)
white=rng.random((h//3,w//3))
freq=np.fft.fft2(white)
a,b=np.meshgrid(np.fft.fftfreq(w//3),np.fft.fftfreq(h//3))
high=np.fft.ifft2(freq*np.minimum(1,(a*a+b*b)*5)).real
blue=high.ravel().argsort().argsort().reshape(high.shape)/high.size
for mode,rank in [('white',white),('blue',blue)]:
    sample=rank.repeat(3,0).repeat(3,1)[...,None]
    display(mode,sky*(1-ao)**2+key*shadow*(.15+1.7*(sample<(.48+.25*n[:,:,1:2]))))
# A ground-plane bake. Store occlusion in UV space from the original sphere positions.
def bake(positions):
    by,bx=np.mgrid[:512,:512].astype('f')
    tex=np.ones_like(by)
    for c,r,_ in positions:
        x=(bx+.5)*8/512-4-c[0]
        y=(by+.5)*9/512-5-c[1]
        # Cosine-weighted projected solid angle for a sphere over the floor.
        tex*=1-(r*r*c[2])/(x*x+y*y+c[2]*c[2])**1.5
    return tex
ix=((p[:,:,0]+4)/8*512).astype(int).clip(0,511)
iy=((p[:,:,1]+5)/9*512).astype(int).clip(0,511)
shifted=[(c+V(0,-1.34,0),r,col) if i==1 else (c,r,col) for i,(c,r,col) in enumerate(balls)]
for name,arrangement in [('stale',shifted),('baked',balls)]:
    shade=bake(arrangement)[iy,ix,None]
    display(name,sky*np.where(floor,shade,(1-ao)**2)+key*shadow)
# Estimate a bent normal on the ground using the unblocked hemisphere of a sphere cluster.
ground=p[floor[...,0]]
bent=np.zeros_like(ground)
count=bent[:,:1].copy()
for i in range(72):
    a=2.39996*i
    z=(i+.5)/72
    vec=V(np.cos(a)*np.sqrt(1-z*z),np.sin(a)*np.sqrt(1-z*z),z)
    mask=np.ones_like(count,dtype=bool)
    for c,r,_ in balls:
        to=c-ground
        mask&=(dot(to,to)-dot(to,vec).clip(0)**2>r*r)
    bent+=vec*mask
    count+=mask
def tint(direction):
    u=(direction[:,:1]+1)*.5
    return V(.12,.45,1.25)*(1-u)+V(1.7,.37,.09)*u
for name,axis in [('vertical',V(0,0,1)[None,:]),('bent',unit(bent))]:
    fill=sky*(1-ao)
    fill[floor[...,0]]=tint(axis)*count/72
    display(name,fill+key*shadow*.18)
# Fine machined grooves on the spheres. Use the height gradient for direct light
# and cavity depth to approximate the blocked fraction at grazing angles.
v=p[:,:,2:]*178+np.sin(10*p[:,:,:1])*2
tangent=unit(V(0,0,1)-n*n[:,:,2:])
perturbed=unit(n+tangent*.81*np.sin(v))
ndotl=dot(perturbed,sun).clip(0)
cavity=.5-.5*np.cos(v)
micro=1-.98*cavity*(1-light*.73)
for name,visibility in [('grooves',1),('micro',micro)]:
    display(name,np.where(floor,full,sky*(1-ao)**2+ndotl*shadow*visibility*V(1.6,1.35,1.07)))
# Subpixel variation on a polished finish. Widen the specular lobe with a local
# normal-variance estimate, keeping integrated power approximately constant.
half=unit(sun-d)
nv=unit(n+.075*np.sin(v*2.7)*tangent)
power=800
avg=sum(np.roll(nv,k,axis=0) for k in range(-2,3))/5
variance=1-dot(avg,avg).clip(0,1)
for name,exponent in [('sparkle',power),('smooth',power/(1+power*variance))]:
    specular=dot(nv,half).clip(0,1)**exponent*exponent*.024
    save(name,np.where(visible,albedo*full*.52+np.where(floor,0,specular*shadow),back*.42))
