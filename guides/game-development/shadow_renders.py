"""An orthographic 3D rasterizer for the guide. Blender provides NumPy and a JPEG output device.
Run with blender -b --python shadow_renders.py. No source frames or textures required."""
import bpy
import numpy as np
from pathlib import Path
from math import sin,cos,pi
out=Path(__file__).parent/'images'
s=bpy.context.scene
s.view_settings.view_transform='Standard'
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality=96
H,W=648,960
D=np.float32
def unit(a):
    v=np.array(a,dtype=D)
    return v/np.linalg.norm(v)
def basis(eye):
    z=unit(eye)
    x=unit(np.cross([0,0,1],z))
    return np.array([x,np.cross(x,z),z],dtype=D)
eye=basis((6,-11,8))
sun=basis((-1,-.66,1.08))
origin=np.array([.22,.04,.68],D)
clay='#d45b35'
peach='#f7bc84'
ivory='#ffefd6'
ink='#153537'
door='#117969'
lemon='#ffb42c'
faces=[]
def quad(v,color):
    v=np.array(v,D)
    normal=unit(np.cross(v[1]-v[0],v[2]-v[0]))
    col=(np.array(list(bytes.fromhex(color[1:])),D)/255)**2.2
    faces.append((v,normal,col))
def box(x,y,z,w,d,h,c):
    a=x-w/2
    b=y-d/2
    e=x+w/2
    f=y+d/2
    top=z+h
    pts=[(a,b),(e,b),(e,f),(a,f)]
    quad([(u,v,top) for u,v in pts],c)
    for i,(u,v) in enumerate(pts):
        j,k=pts[(i+1)%4]
        quad([(u,v,z),(j,k,z),(j,k,top),(u,v,top)],c)
def tower(x,y,z,r,h,c,ratio=1,n=14):
    def pt(i,k):
        a=i*2*pi/n
        radius=r*(ratio if k else 1)
        return (x+cos(a)*radius,y+sin(a)*radius,z+k*h)
    for i in range(n):
        quad([pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1)],c)
        quad([pt(i,1),pt(i+1,1),(x,y,z+h)],c)
# Sunlit terrace with a terracotta awning, pots and a slatted pergola.
box(0,0,-.25,28,28,.25,peach)
for i in range(13):
    for j in range(11):
        box((i-6)*.8,(j-5)*.8,0,.79,.79,.012,['#f5cb91','#efbf88','#f2c88c'][(i*71+j*53)%3])
box(-1,2.4,0,4.4,2.5,2.56,ivory)
box(-1,2.4,2.56,4.55,2.65,.094,clay)
for i in range(26):
    box(-3.16+.173*i,2.42,2.65,.15,2.73,.058,clay)
box(-1.9,1.122,.02,1.07,.08,1.91,ink)
for i in range(7):
    box(-2.31+i*.137,1.064,.05,.13,.057,1.81,door)
tower(-1.6,.982,.92,.05,.065,lemon)
for j in range(3):
    box(-1.89,1.05-.21*j,.02,1.26,.27,.12*(3-j),ivory)
box(-.12,1.124,.98,1.17,.09,.93,ink)
for x in [-.73,-.12,.49]:
    box(x,1.062,.975,.064,.05,.985,door)
box(-.12,1.066,1.44,1.29,.055,.052,door)
box(-.12,1.035,.924,1.46,.325,.103,clay)
for x in [-.97,.73]:
    for j in range(8):box(x,1.062,1.01+.12*j,.34,.086,.102,door)
# The distant edge has thin uprights and rails.
for i in range(13):box(1.46+i*.29,1.73,.04,.055,.055,.96,ink)
box(3.21,1.73,.98,3.8,.098,.091,clay)
for x in [-.96,1.72]:
    for y in [-1.4,.84]:
        box(x,y,.012,.123,.123,2.27,clay)
        box(x,y,.012,.25,.25,.244,ivory)
    box(x,-.29,2.28,.185,2.72,.126,clay)
for j in range(10):
    box(.38,-1.59+.292*j,2.403,3.14,.085,.118,clay)
def potted(x,y,z,k):
    tower(x,y,z,.192*k,.483*k,clay,1.35)
    tower(x,y,z+.442*k,.275*k,.096*k,peach)
    tower(x,y,z+.538*k,.214*k,.009*k,ink)
    for a in range(6):
        tower(x+.1*k*cos(a*1.04),y+.1*k*sin(a*1.04),z+.53*k,.095*k,(.39+.14*sin(a*4))*k,[door,'#66a54f',ink][a%3],.1,7)
    tower(x,y,z+.54*k,.103*k,.656*k,door,.15,7)
for x,y,k in [(-1.35,-1.52,1.14),(-1.92,-1.45,.7),(.82,.47,1.18),(2.62,-.51,1.26),(3.1,-.67,.76),(-2.76,.66,.92)]:
    potted(x,y,.012,k)
for i in range(3):
    box(-.12,-.49+.146*i,.545,1.27,.138,.071,door)
for x in [-.62,.38]:
    for y in [-.45,-.23]:box(x,y,.012,.077,.077,.545,ink)
for x,y in [(-3.48,-.64),(2.02,2.51),(3.13,2.92),(-3.71,1.76)]:
    tower(x,y,0,.13,.7,ink)
    for j in range(4):tower(x,y,.55+j*.53,.57-.087*j,.92,door if j%2 else '#256343',.085,9)
def raster(M,w,h,span,materials=False):
    depth=np.full((h,w),-100.,D)
    if materials:
        rgb=np.zeros((h,w,3),D)
        norm=np.zeros_like(rgb)
    for v,n,c in faces:
        if M[2]@n<=.0001:continue
        vs=(v-origin)@M.T
        vs[:,0:2]=vs[:,0:2]*(w/span)+[w/2,h/2]
        for j in range(1,len(vs)-1):
            p=vs[[0,j,j+1]]
            a,b=np.maximum(0,np.floor(p[:,:2].min(axis=0)).astype(int))
            e,f=np.minimum([w,h],np.ceil(p[:,:2].max(axis=0)).astype(int))
            if a>=e or b>=f:continue
            u,vv=p[1]-p[0],p[2]-p[0]
            det=u[0]*vv[1]-u[1]*vv[0]
            if abs(det)<.00001:continue
            x=np.arange(a,e,dtype=D)+.5-p[0,0]
            y=np.arange(b,f,dtype=D)[:,None]+.5-p[0,1]
            r=(x*vv[1]-y*vv[0])/det
            t=(y*u[0]-x*u[1])/det
            zz=p[0,2]+u[2]*r+vv[2]*t
            part=depth[b:f,a:e]
            use=(r>=-1e-5)&(t>=-1e-5)&(r+t<=1.00001)&(zz>part)
            part[use]=zz[use]
            if materials:
                rgb[b:f,a:e][use]=c
                norm[b:f,a:e][use]=n
    if materials:return depth,rgb,norm
    return depth
span=8.6
depth,rgb,norm=raster(eye,W,H,span,True)
Y,X=np.mgrid[:H,:W].astype(D)
world=(np.stack([(X+.5-W/2)*span/W,(Y+.5-H/2)*span/W,depth],axis=-1)@eye)
sx,sy,sz=np.moveaxis(world@sun.T,2,0)
ldot=np.maximum(norm@sun[2],0)
def lightmap(res,offset=.003,filter_count=1,soft=False):
    zmap=raster(sun,res,res,12)
    xf=sx*(res/12)+res*.5
    yf=sy*(res/12)+res*.5
    def read(dx,dy):
        return zmap[(yf+dy).astype(np.int32).clip(0,res-1),(xf+dx).astype(np.int32).clip(0,res-1)]
    center=read(0,0)
    if filter_count==1:return (center<=sz+offset).astype(D)
    if soft:
        # Use a blocker search to estimate the local penumbra width.
        accum=np.zeros_like(sz)
        count=np.zeros_like(sz)
        for t in range(16):
            delta=read(4.5*cos(t*2.4),4.5*sin(t*2.4))-sz
            blocker=delta>.12
            accum+=delta*blocker
            count+=blocker
        radius=(accum/np.maximum(count,1)*1.45).clip(.62,5.5)
    else: radius=1.6
    total=np.zeros_like(sz)
    for j in range(filter_count):
        a=j*2.39996
        r=radius*((j+.5)/filter_count)**.5
        # Compare with estimated receiver depth at each tap to avoid self-shadowing on slopes.
        u,v=r*cos(a),r*sin(a)
        slope=-(norm@sun[0]*u+norm@sun[1]*v)/np.maximum(.3,ldot)
        total+=(read(u,v)<=sz+offset+slope*(12/res))
    return total/filter_count

def horizon(steps,extent):
    # Screen-space horizon sampling. For each azimuth, find the highest visible occluder.
    total=np.zeros_like(depth)
    for k in range(16):
        a=pi*k/8
        highest=total*0
        for radius in np.geomspace(2,extent,steps):
            dx,dy=round(radius*cos(a)),round(radius*sin(a))
            dp=np.roll(depth,(-dy,-dx),(0,1))-depth
            vector=(eye[0]*dx+eye[1]*dy)*span/W
            top=norm@vector+(norm@eye[2])*dp
            distance=np.sqrt(dp**2+(dx*dx+dy*dy)*(span/W)**2)
            contribution=np.maximum(top/distance-.03,0)*np.maximum(1-distance/(extent*.022),0)
            contribution[(X+dx<0)|(X+dx>=W)|(Y+dy<0)|(Y+dy>=H)]=0
            highest=np.maximum(highest,contribution)
        total+=highest
    return np.exp(-2.05*total/16)
def render(name,visibility,occ=1):
    image=bpy.data.images.new('Patio',width=W,height=H,float_buffer=True)
    pixels=np.empty((H,W,4),D)
    diffuse=ldot*visibility
    ambient=(.175+.11*norm[:,:,2])*occ
    pixels[:,:,:3]=rgb*(np.expand_dims(ambient,-1)*[.68,.81,1.03]+np.expand_dims(diffuse,-1)*[1.04,.92,.76])
    pixels[:,:,3]=1
    image.pixels.foreach_set(np.flipud(pixels).copy().ravel())
    image.save_render(filepath=str(out/('patio-'+name+'.jpg')),scene=s)
    bpy.data.images.remove(image)
    print('Rendered',name,flush=True)

fine=lightmap(1536,.012)
rough=lightmap(152,.114)
smooth=lightmap(152,.114,48)
ao=horizon(6,43)
render('sun',1,ao)
render('sharp',fine,ao)
render('coarse',rough,ao)
render('filtered',smooth,ao)
render('penumbra',lightmap(320,.085,64,True),ao)
render('acne',lightmap(320,0),ao)
render('bias',lightmap(320,.054),ao)
render('offset',lightmap(320,.26),ao)
render('open',fine)
render('narrow',fine,horizon(4,14))
render('broad',fine,horizon(7,86))
band=((Y-240)/150).clip(0,1)
render('split',np.where(Y>315,fine,rough),ao)
render('blended',fine*band+rough*(1-band),ao)
