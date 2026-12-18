"""Blender 5.3. Optional subsets after -- are studio, relief, props, geometry, sampling, aa and cards."""
import bpy, sys, random
import numpy as np
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
out=Path(__file__).parent/'images'
run=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
def selected(name): return not run or name in run
def setup():
    global s,cam,cream,brass,ink,paint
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
    s.cycles.samples=12
    s.cycles.use_denoising=True
    s.cycles.use_adaptive_sampling=False
    s.view_settings.look='AgX - Medium High Contrast'
    s.world=bpy.data.worlds.new('Studio')
    s.world.color=(.20,.26,.38)
    bpy.ops.object.camera_add()
    cam=s.camera=bpy.context.object
    cream=mat((.72,.59,.41))
    brass=mat((.68,.37,.09),.27,1)
    ink=mat((.016,.031,.036),.33,.25)
    paint=mat((.014,.205,.17),.33,.15)

def render(name):
    if '--only' in run and name not in run[run.index('--only')+1:]: return
    s.render.filepath=str(out/('mat-'+name+'.jpg'))
    bpy.ops.render.render(write_still=True)

def aim(o,pos,target):
    o.location=pos
    o.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
def view(pos,target,lens):
    aim(cam,pos,target)
    cam.data.lens=lens
def lamp(pos,power,size,rgb=(1,.87,.68),target=(0,0,.8),y=None):
    bpy.ops.object.light_add(type='AREA')
    o=bpy.context.object
    aim(o,pos,target)
    o.data.size=size
    o.data.energy=power
    o.data.color=rgb
    if y:
        o.data.shape='RECTANGLE'
        o.data.size_y=y
    else: o.data.shape='DISK'
    return o
def bs(m): return m.node_tree.nodes.get('Principled BSDF')
def put(m,socket,val):
    if isinstance(val,bpy.types.NodeSocket): m.node_tree.links.new(val,socket)
    else: socket.default_value=val
def surface(m,k,v): put(m,bs(m).inputs[k],v)
def mat(c,r=.6,metal=0):
    m=bpy.data.materials.new('Finish')
    m.use_nodes=True
    surface(m,'Base Color',(*c,1))
    surface(m,'Roughness',r)
    surface(m,'Metallic',metal)
    return m
def node(m,t,inputs=None):
    n=m.node_tree.nodes.new('ShaderNode'+t)
    for k,v in (inputs or {}).items(): put(m,n.inputs[k],v)
    return n
def noise(m,scale,coord=None):
    n=node(m,'TexNoise',{'Scale':scale,'Detail':5,'Roughness':.65})
    if coord is not None: put(m,n.inputs[0],coord)
    return n.outputs[0]
def ramp(m,x,a,b,c=(0,0,0),d=(1,1,1)):
    n=node(m,'ValToRGB',{0:x})
    start,end=n.color_ramp.elements
    start.position=a
    end.position=b
    start.color=(*c,1)
    end.color=(*d,1)
    return n.outputs[0]
def bump(m,x,d,strength=.65):
    surface(m,'Normal',node(m,'Bump',{'Height':x,'Distance':d,'Strength':strength}).outputs[0])
def assign(o,m):
    if o.data.materials: o.data.materials[0]=m
    else: o.data.materials.append(m)
    return o
def bevel(o,r):
    b=o.modifiers.new('Rounded edge','BEVEL')
    b.segments=5
    b.width=r
    b.harden_normals=True
def box(pos,size,m,r=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    o=assign(bpy.context.object,m)
    o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if r: bevel(o,r)
    return o
def cyl(pos,r,h,m,b=0,n=96):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=pos)
    o=assign(bpy.context.object,m)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    if b: bevel(o,b)
    return o
def mesh(v,f,m):
    data=bpy.data.meshes.new('Study')
    data.from_pydata(v,[],f)
    o=bpy.data.objects.new('Study',data)
    s.collection.objects.link(o)
    return assign(o,m)
def smooth(o,sub=0):
    for p in o.data.polygons: p.use_smooth=True
    if sub: o.modifiers.new('Subdivide','SUBSURF').render_levels=sub

if selected('studio'):
    setup()
    view((.68,-6.2,2.52),(0,0,1.10),57)
    box((0,0,-.1),(20,20,.2),ink)
    back=mat((.018,.075,.09))
    box((0,2.3,1),(18,.2,9),back)
    for i in range(-23,24): cyl((.17*i,2.2,1),.084,8,back,0,20)
    cyl((0,0,.10),1.14,.2,ink,.05)
    cyl((0,0,.208),1.08,.025,brass,.008)
    cyl((0,0,.238),1.04,.04,ink,.013)
    lamp((-3,-3,4),440,2.5,y=1.6)
    lamp((3,.75,2),270,.55,(.58,.81,1),y=3.0)
    lamp((-.75,1.4,2.85),360,1.2,(1,.55,.3))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.935,segments=160,ring_count=96,location=(0,0,1.19))
    sphere=bpy.context.object
    smooth(sphere)
    def show(m,name):
        assign(sphere,m)
        render(name)
    copper=mat((.75,.34,.145),.31,1)
    show(copper,'copper')
    surface(copper,'Anisotropic',.93)
    show(copper,'brushed')
    surface(copper,'Anisotropic',0)
    surface(copper,'Roughness',.8)
    bs(copper).distribution='GGX'
    show(copper,'ggx')
    bs(copper).distribution='MULTI_GGX'
    show(copper,'multiscatter')
    surface(copper,'Roughness',ramp(copper,noise(copper,4),.45,.55,(.09,)*3,(.86,)*3))
    show(copper,'roughness')
    textile=mat((.175,.012,.014),.85)
    bump(textile,noise(textile,175),.004)
    show(textile,'fabric')
    surface(textile,'Sheen Weight',.95)
    surface(textile,'Sheen Tint',(.97,.37,.22,1))
    surface(textile,'Sheen Roughness',.55)
    show(textile,'velvet')
    shell=mat((.012,.025,.038),.17)
    surface(shell,'IOR',1.45)
    show(shell,'shell')
    surface(shell,'Thin Film Thickness',520)
    surface(shell,'Thin Film IOR',2.2)
    show(shell,'film')
    s.cycles.samples=22
    glass=mat((.68,.95,.93),.055)
    show(glass,'solid')
    surface(glass,'Transmission Weight',1)
    show(glass,'glass')
    surface(glass,'Roughness',.36)
    show(glass,'frosted')
    sphere.hide_render=True
    bpy.ops.mesh.primitive_monkey_add(location=(0,0,1.16))
    bust=bpy.context.object
    bust.rotation_euler[2]=-.4
    bust.scale=(.92,)*3
    smooth(bust,2)
    wax=mat((.96,.29,.098),.39)
    assign(bust,wax)
    render('clay')
    surface(wax,'Subsurface Weight',1)
    surface(wax,'Subsurface Scale',.52)
    render('wax')

def bitmap(m,pixels,coord=None,nearest=False):
    h,w=pixels.shape[:2]
    buf=np.ones((h,w,4),dtype='f')
    buf[:,:,:3]=pixels if pixels.ndim==3 else pixels[:,:,None]
    im=bpy.data.images.new('Generated study map',width=w,height=h,float_buffer=True)
    im.colorspace_settings.name='Non-Color'
    im.pixels.foreach_set(buf.ravel())
    im.update()
    tex=node(m,'TexImage')
    tex.image=im
    tex.interpolation='Closest' if nearest else 'Linear'
    if coord is not None: put(m,tex.inputs[0],coord)
    return tex
def plane(m,size=6):
    bpy.ops.mesh.primitive_plane_add(size=size)
    return assign(bpy.context.object,m)
def terrain(h,m):
    n=h.shape[0]
    axis=np.linspace(-3,3,n)
    x,y=np.meshgrid(axis,axis)
    v=np.stack([x,y,h],axis=-1).reshape(-1,3)
    idx=np.arange(n*n).reshape(n,n)[:-1,:-1].reshape(-1,1)
    faces=idx+np.array([0,1,n+1,n])
    o=mesh(v.tolist(),faces.tolist(),m)
    return o
def blend(m,f,a,b):
    return node(m,'MixRGB',{0:f,1:a,2:b}).outputs[0]

if selected('relief'):
    setup()
    view((3.3,-4.7,3.8),(0,0,.08),63)
    lamp((-3.9,1,1.9),600,.95)
    lamp((3,1,4),260,3,(.51,.79,1))
    coord=((np.arange(1024)+.5)/1024-.5)*6
    x,y=np.meshgrid(coord,coord)
    def stones(x,y):
        a,b=x/.74,y/.53
        a+=.5*(np.floor(b)%2)
        dx,dy=(a%1-.5)*.74,(b%1-.5)*.53
        r=(np.abs(dx/.347)**6 +np.abs(dy/.244)**6)**(1/6)
        height=np.clip((1-r)*7,0,1)**.56
        value=.7+.21*np.sin(np.floor(a)*732+np.floor(b)*126)
        return height*value,value
    height,value=stones(x,y)
    def paver(m,h,values):
        # Encode actual tangent-space normals from the sampled surface slopes.
        dy,dx=np.gradient(h,.005859375)
        vectors=np.dstack((-dx*.105,-dy*.105,np.ones_like(h)))
        vectors/=np.linalg.norm(vectors,axis=2,keepdims=True)
        col=bitmap(m,(.13+np.minimum(h*3,.75))*values).outputs[0]
        col=ramp(m,col,0,.77,(.033,.028,.022),(.68,.365,.162))
        detail=noise(m,145)
        albedo=blend(m,ramp(m,detail,.15,.86),(.068,.063,.05,1),col)
        surface(m,'Base Color',albedo)
        tex=bitmap(m,vectors*.5+.5).outputs[0]
        normal=node(m,'NormalMap',{'Color':tex}).outputs[0]
        return albedo,normal
    stone=mat((.5,.3,.2))
    tile=plane(stone)
    col,norm=paver(stone,height,value)
    render('printed')
    surface(stone,'Normal',norm)
    render('normals')
    # Precompute the first intersection for this camera by marching into a height field.
    t=np.zeros_like(height)
    for i in range(1,38):
        h,_=stones(x+(x-3.3)*t,y+(y+4.7)*t)
        t+=(h<(1-i/38))*(.21/3.8/38)
    hp,vp=stones(x+(x-3.3)*t,y+(y+4.7)*t)
    pom=mat((.5,.3,.2))
    _,npom=paver(pom,hp,vp)
    surface(pom,'Normal',npom)
    assign(tile,pom)
    render('parallax')
    assign(tile,stone)
    covered=(.48,.295,.084,1)
    weight=(x+y*.3+.45*np.sin(3*y)+.55)
    basic=bitmap(stone,np.clip(weight,0,1)).outputs[0]
    dirt=blend(stone,noise(stone,77),(.04,.02,.004,1),covered)
    surface(stone,'Base Color',blend(stone,basic,col,dirt))
    render('blend')
    seams=bitmap(stone,np.clip((weight+.82-height*1.6)*2,0,1)).outputs[0]
    surface(stone,'Base Color',blend(stone,seams,col,dirt))
    render('seams')
    surface(stone,'Base Color',col)
    tile.hide_render=True
    clay=mat((.48,.205,.087),.66)
    bump(clay,noise(clay,134),.018)
    for name,n,k in [('plane',41,0),('coarse',41,.13),('tiles',401,.13),('micro',501,.13)]:
        xx,yy=np.meshgrid(*([np.linspace(-3,3,n)]*2))
        hh,_=stones(xx,yy)
        relief=hh*k
        if name=='micro': relief+=.007*np.sin(110*xx+np.sin(27*yy))+.008*np.sin(71*yy+np.sin(49*xx))
        obj=terrain(relief,clay)
        smooth(obj)
        render(name)
        obj.hide_render=True
    obj.hide_render=False
    wet=mat((.035,.10,.118),.044)
    lamp((-3.3,4.7,3.77),380,1.6,(.62,.79,1),y=3)
    render('dry')
    pool=plane(wet)
    pool.location.z=.085
    render('wet')
    pool.hide_render=True
    obj.hide_render=True
    # Sparse painted weights and a denser mesh make the interpolation visible.
    earth=mat((.65,.42,.3))
    hills=terrain(.095*np.sin(xx*2+yy)*np.cos(yy*2),earth)
    smooth(hills)
    vals=hills.data.attributes.new('coverage','FLOAT','POINT')
    vals.data.foreach_set('value',np.clip(.46+.62*np.cos(xx*2-yy*1.8)+.38*np.sin(yy*4),0,1).astype('f').ravel())
    weight=node(earth,'Attribute')
    weight.attribute_name='coverage'
    soil=blend(earth,noise(earth,62),(.1,.022,.005,1),(.73,.38,.16,1))
    moss=blend(earth,noise(earth,108),(.007,.03,.004,1),(.19,.29,.04,1))
    surface(earth,'Base Color',soil)
    bump(earth,noise(earth,134),.02)
    render('soil')
    surface(earth,'Base Color',blend(earth,weight.outputs['Fac'],soil,moss))
    render('growth')

def op(m,kind,a,b):
    n=node(m,'Math',{0:a,1:b})
    n.operation=kind
    return n.outputs[0]
def field(m,axis,coord='Generated'):
    return node(m,'SeparateXYZ',{0:node(m,'TexCoord').outputs[coord]}).outputs[axis]
def mix_surface(m,a,b,weight):
    other=node(m,'BsdfPrincipled',{'Base Color':(*a,1),'Roughness':b})
    mixed=node(m,'MixShader',{0:weight,1:bs(m).outputs[0],2:other.outputs[0]})
    put(m,m.node_tree.nodes.get('Material Output').inputs[0],mixed.outputs[0])
def props_stage():
    setup()
    view((3.45,-6.1,3.8),(0,0,.92),56)
    floor=mat((.285,.233,.15),.76)
    bump(floor,noise(floor,235),.018)
    box((0,0,-.21),(18,18,.4),floor)
    box((0,3.8,1),(24,.2,9),mat((.075,.102,.128)))
    lamp((-3.9,-2.5,4.7),580,2.1)
    lamp((3.4,1.3,4),525,2.3,(.65,.85,1),y=1.2)
    lamp((-.3,3.1,2.9),150,1.4,(1,.59,.22))
if selected('props'):
    props_stage()
    red=mat((.54,.081,.017),.33,.3)
    steel=mat((.21,.23,.23),.24,.81)
    body=box((0,0,.8),(2.85,1.85,1.4),red,.10)
    lid=box((0,0,1.696),(2.85,1.85,.32),red,.10)
    for x in (-1.10,1.10):
        for y in (-.68,.68):
            cyl((x,y,.06),.16,.135,ink,.028)
    box((0,0,1.51),(2.8,1.80,.05),ink,.024)
    render('blank')
    for x in (-.94,.94):
        for z,h in ((.8,1.408),(1.696,.328)):
            box((x,0,z),(.23,1.875,h),ink,.039)
        box((x,-.958,1.392),(.31,.084,.61),steel,.026)
        box((x,-1.02,1.435),(.18,.061,.30),brass,.019)
        for z in (1.14,1.64): cyl((x,-1.007,z),.027,.023,ink,.005,8).rotation_euler[0]=pi/2
        for y in (-.68,-.36,0,.36,.68): cyl((x,y,1.87),.033,.018,steel,.006)
    for x in (-.44,.44): box((x,0,1.94),(.11,.18,.28),steel,.044)
    box((0,0,2.056),(.99,.201,.162),ink,.055)
    render('case')
    # A thin raised band is fitted around a chamfered case using a matching footprint.
    stripe=box((0,0,.53),(2.86,1.86,.241),cream,.10)
    render('stripe')
    bpy.ops.object.text_add(location=(0,-.929,.968),rotation=(pi/2,0,0))
    mark=assign(bpy.context.object,cream)
    mark.data.body='A  0 7'
    mark.data.align_x='CENTER'
    mark.data.align_y='CENTER'
    mark.data.size=.46
    mark.data.extrude=.002
    for x in (-.54,-.48,-.41,-.39,-.35,-.28,-.225,-.13,-.09,.025,.129,.182,.21,.25,.30,.34,.45,.54):
        box((x,-.93,.755),(.012+abs(sin(x*34))*.022,.006,.062),cream)
    render('decal')
    # Exposed rims: procedural mask built from the rounded box coordinates.
    for obj in [body,lid]:
        clone=red.copy()
        assign(obj,clone)
        dist=[op(clone,'MULTIPLY',op(clone,'MINIMUM',field(clone,d),op(clone,'SUBTRACT',1,field(clone,d))),obj.dimensions[d]) for d in range(3)]
        distances=[op(clone,'ADD',dist[i],dist[(i+1)%3]) for i in range(3)]
        edge=op(clone,'MINIMUM',op(clone,'MINIMUM',*distances[:2]),distances[2])
        flake=op(clone,'ADD',edge,op(clone,'MULTIPLY',noise(clone,23),.44))
        chips=op(clone,'LESS_THAN',flake,.31)
        under=node(clone,'BsdfPrincipled',{'Base Color':(.49,.51,.5,1),'Roughness':.36,'Metallic':.8})
        mix=node(clone,'MixShader',{0:chips,1:bs(clone).outputs[0],2:under.outputs[0]})
        put(clone,clone.node_tree.nodes.get('Material Output').inputs[0],mix.outputs[0])
    render('worn')
    for obj in [body,lid]:
        clone=obj.data.materials[0]
        patina=ramp(clone,noise(clone,9),.43,.57,(.42,.09,.019),(.092,.044,.014))
        surface(clone,'Base Color',patina)
        surface(clone,'Roughness',.76)
        bump(clone,noise(clone,80),.034)
    render('aged')
    for obj in [body,lid]:
        clone=obj.data.materials[0]
        height=field(clone,2)
        mask=ramp(clone,op(clone,'ADD',op(clone,'MULTIPLY',height,.66),noise(clone,12)),.61,.80,(1,1,1),(0,0,0))
        mix_surface(clone,(.024,.016,.009),.91,mask)
    render('dirty')
    for obj in [body,lid]: assign(obj,red)
    red.roughness=.38
    up=node(red,'SeparateXYZ',{0:node(red,'NewGeometry').outputs['Normal']}).outputs[2]
    cover=op(red,'GREATER_THAN',up,noise(red,23))
    mix_surface(red,(.94,.96,1),.85,cover)
    render('snow')
    assign(body,paint)
    assign(lid,paint)
    coord=node(paint,'TexCoord').outputs['Generated']
    wave=node(paint,'TexWave',{'Vector':coord,'Scale':7,'Distortion':9,'Detail':4})
    wave.bands_direction='Z'
    surface(paint,'Base Color',ramp(paint,wave.outputs[0],.2,.95,(.156,.056,.013),(.47,.205,.048)))
    bump(paint,wave.outputs[0],.004)
    render('wood')

if selected('geometry'):
    props_stage()
    view((3.0,-6.8,3.8),(0,0,1.05),56)
    drum=cyl((0,0,.98),.965,1.92,paint,.065,16)
    for p in drum.data.polygons: p.use_smooth=False
    render('facets')
    for p in drum.data.polygons: p.use_smooth=len(p.vertices)==4
    render('smooth')
    drum.hide_render=True
    panel=box((0,0,1),(2.6,1.76,1.93),paint)
    smooth(panel)
    b=panel.modifiers.new('Edges','BEVEL')
    b.segments=2
    b.width=.21
    render('pinch')
    panel.modifiers.new('Broad faces','WEIGHTED_NORMAL')
    render('weighted')
    panel.hide_render=True
    # Colored ceramic fragments and a stone body share projections across faces.
    rock=mat((.28,.19,.075),.61)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1.23,location=(0,0,.88))
    o=assign(bpy.context.object,rock)
    for v in o.data.vertices:
        x,y,z=v.co
        f=1+.09*sin(4*x-5*y)+.084*sin(4*y+z*2)+.032*sin(11*x+17*z)
        v.co=(x*f*1.12,y*f,max(-.89,z*f))
    smooth(o)
    render('stone')
    d=o.modifiers.new('Simplify','DECIMATE')
    d.ratio=.013
    render('decimate')
    o.modifiers.clear()
    local=node(rock,'TexCoord').outputs['Generated']
    zz=node(rock,'SeparateXYZ',{0:local}).outputs[2]
    masked=op(rock,'LESS_THAN',op(rock,'ADD',zz,noise(rock,10)),.88)
    green=blend(rock,noise(rock,81),(.007,.036,.009,1),(.22,.38,.023,1))
    surface(rock,'Base Color',blend(rock,masked,(.28,.19,.075,1),green))
    bump(rock,op(rock,'MULTIPLY',masked,noise(rock,98)),.044)
    render('moss')
    floor=bpy.data.objects.get('Cube')
    assign(floor,cream)
    for socket in ('Base Color','Normal'):
        for link in list(bs(rock).inputs[socket].links): rock.node_tree.links.remove(link)
    surface(rock,'Base Color',(.28,.19,.075,1))
    render('rockbase')
    base=ramp(rock,op(rock,'ADD',zz,op(rock,'MULTIPLY',.15,noise(rock,9))),.12,.36,(.72,.59,.41),(.28,.19,.075))
    surface(rock,'Base Color',base)
    render('merged')
    sample=mat((.12,.21,.23),.6)
    assign(o,sample)
    uv=node(sample,'TexCoord').outputs['Generated']
    xx,yy=np.meshgrid(*([np.arange(512)/512]*2))
    t=np.cos(xx*2*pi*9)*np.cos(yy*2*pi*9)
    tile=bitmap(sample,np.where(t>.1,.86,.21),uv)
    surface(sample,'Base Color',ramp(sample,tile.outputs[0],.22,.84,(.04,.114,.111),(.85,.51,.28)))
    render('top')
    tile.projection='BOX'
    tile.projection_blend=.28
    render('tri')
    o.hide_render=True
    # Assemble modular buildings and far-field proxies.
    view((5.5,-8.4,4.8),(0,0,1.0),60)
    wall=mat((.77,.49,.24))
    lip=mat((.56,.084,.025))
    def tower(x,y,detail=False):
        box((x,y,.85),(1.29,1.48,1.7),wall,.032)
        box((x,y,1.74),(1.38,1.57,.14),lip,.032)
        if detail:
            for z in [.54,1.24]:
                for a in [-.36,0,.36]:
                    box((x+a,y-.75,z),(.216,.04,.39),ink,.016)
                    box((x+.65,y+a,z),(.04,.216,.39),ink,.016)
            box((x+.33,y+.28,2.13),(.23,.27,.68),lip,.03)
            box((x+.33,y+.28,2.49),(.31,.37,.09),ink,.015)
            cyl((x-.27,y-.38,1.99),.121,.47,steelblue,.01)
            cyl((x-.27,y-.38,2.23),.171,.054,ink,.01)
    steelblue=mat((.23,.38,.44),.35,.8)
    tower(0,0)
    render('unit')
    def group():
        return [v for v in s.objects if v.type=='MESH' and not v.hide_render and v.location.z>0 and v.location.y<3]
    for v in group(): v.hide_render=True
    tower(0,0,True)
    render('tower')
    for x in (-1.36,1.36): tower(x,0,True)
    render('street')
    view((6.8,-11.2,6.6),(0,.7,1),48)
    render('near')
    for x in (-2.72,-1.36,0,1.36,2.72): tower(x,2,True)
    render('block')
    for v in group(): v.hide_render=True
    for y,width in [(0,4.02),(2,6.74)]:
        box((0,y,.85),(width,1.48,1.7),wall,.032)
        box((0,y,1.74),(width+.09,1.57,.14),lip,.032)
    render('proxy')

if selected('sampling'):
    setup()
    view((.7,-4.8,4.4),(0,0,.03),58)
    lamp((-3.9,1,3.8),460,2.1)
    wall=mat((.31,.27,.15),.9)
    tile=plane(wall,11)
    rng=np.random.default_rng(42)
    axis=np.arange(1280)/1280
    x,y=np.meshgrid(axis,axis)
    def grain(u,v):
        return .5+.21*np.sin(2*pi*(2*u+np.sin(2*pi*(v-u))))+.14*np.cos(2*pi*(3*u+v))+.13*np.cos(2*pi*(8*v+np.cos(8*pi*u)))
    def illustrate(a,name,sharp=False):
        texture=bitmap(wall,a,nearest=sharp).outputs[0]
        surface(wall,'Base Color',ramp(wall,texture,.12,.87,(.016,.063,.071),(.79,.52,.23)))
        render(name)
    u,v=x*10,y*10
    repeat=grain(u,v)
    illustrate(grain(u%1*.73,v%1*.78),'seams-open')
    illustrate(repeat,'repeat')
    offset=np.zeros_like(u)
    weighted=np.zeros_like(u)
    stamps=repeat.copy()
    for i in range(2,9):
        for j in range(2,9):
            a,b=rng.uniform(-1,1,2)
            wt=np.exp(-3.4*((u-i)**2+(v-j)**2))
            offset+=wt*grain(u+a,v+b)
            weighted+=wt
            for _ in range(4):
                cx,cy=i+rng.uniform(-.45,.45),j+rng.uniform(-.45,.45)
                stamps[(u-cx)**2+(v-cy)**2<rng.uniform(.003,.035)]=rng.uniform(.05,.4)
    illustrate(stamps,'stamps')
    illustrate(offset/np.maximum(weighted,1e-8),'offset')
    lowmap=repeat.reshape(40,32,40,32).mean(axis=(1,3))
    illustrate(lowmap,'coarse-map')
    detail=lowmap.repeat(32,axis=0).repeat(32,axis=1)
    detail[384:768,512:768]=repeat[384:768,512:768]
    illustrate(detail,'local-map')
    stripe=np.where((np.floor(u*10)+np.floor(v*10))%2,.86,.12)
    high=repeat*.63+.37*stripe
    view((0,-4,1.31),(0,0,.03),55)
    illustrate(high,'nearest',True)
    # Choose from a small bank of prefiltered levels by distance along the plane.
    filtered=high.copy()
    for k,start in [(4,.42),(8,.51),(16,.65),(32,.79)]:
        n=len(axis)//k
        low=high.reshape(n,k,n,k).mean(axis=(1,3)).repeat(k,axis=0).repeat(k,axis=1)
        w=np.clip((y-start)*20,0,1)
        filtered=filtered*(1-w)+low*w
    illustrate(filtered,'mips')
    trim=mat((.23,.27,.46))
    lamp((1,-3,4),390,2.4)
    view((4,-6,3.2),(0,0,.96),54)
    assign(tile,ink)
    beam=box((0,0,.88),(3.43,1.96,1.76),trim,.025)
    render('beam')
    z=field(trim,2)
    bands=node(trim,'ValToRGB',{0:z})
    bands.color_ramp.interpolation='CONSTANT'
    bands.color_ramp.elements[0].color=(.05,.072,.16,1)
    for pos,c in [(.05,(.87,.4,.06)),(.088,(.05,.072,.16)),(.12,(.23,.27,.46)),(.78,(.05,.072,.16)),(.82,(.87,.4,.06)),(.86,(.05,.072,.16)),(.92,(.87,.4,.06)),(.95,(.05,.072,.16))]:
        bands.color_ramp.elements.new(pos).color=(*c,1)
    surface(trim,'Base Color',bands.outputs[0])
    render('trim')
    beam.hide_render=True
    card=box((0,0,1.04),(2.34,.016,1.92),trim)
    card.rotation_euler[2]=-.72
    render('fixed')
    card.rotation_euler[2]=.588
    render('billboard')

# A small triangle rasterizer, independent of the Cycles studies above. Render a
# three-dimensional rail crossing at fixed locations within each pixel. Flat
# shading deliberately separates geometric coverage from texture filtering.
if selected('aa'):
    def rgb(h): return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],dtype='f')
    dark=rgb('132e35')
    pine=rgb('12464b')
    bright=rgb('ffbd4c')
    red=rgb('e84d25')
    pale=rgb('fff1ce')
    triangles=[]
    def quad(a,b,c,d,col,car=False):
        for v in [(a,b,c),(a,c,d)]:
            triangles.append((np.array(v,dtype='f'),col,car))
    def block3(x,y,z,w,d,h,col,car=False):
        x1,x2=x-w/2,x+w/2
        y1,y2=y-d/2,y+d/2
        z1,z2=z-h/2,z+h/2
        quad((x1,y1,z2),(x2,y1,z2),(x2,y2,z2),(x1,y2,z2),np.minimum(col*1.22,1),car)
        quad((x1,y1,z2),(x2,y1,z2),(x2,y1,z1),(x1,y1,z1),col,car)
        quad((x2,y1,z1),(x2,y2,z1),(x2,y2,z2),(x2,y1,z2),col*.67,car)
    # Viaduct deck, piers, handrails and wires.
    block3(0,0,-.8,46,3.8,.61,dark)
    for x in range(-18,20,5):
        block3(x,0,-3.6,.89,2.4,5,pine)
        block3(x,0,-1.34,2,3.2,.51,dark)
    for y in [-1.77,1.77]:
        for x in np.arange(-15,15,.53):
            block3(x,y,-.04,.059,.059,1.09,dark)
        for z in [.48,.16]:
            block3(0,y,z,44,.075,.065,dark)
    for x in [-9,-3.9,5.1,13]:
        block3(x,1.61,2.26,.12,.17,5.56,pine)
        block3(x,0,4.87,.14,4,.1,pine)
    for z in [4.57,4.86]:
        block3(0,0,z,40,.045,.045,dark)
    # Tram car and wheels move as a group.
    for x in [-2.4,2.4]:
        block3(x,0,-.23,.86,1.96,.5,dark,True)
    block3(0,0,1.17,6.83,1.92,2.42,red,True)
    block3(0,0,2.46,7,2.08,.22,dark,True)
    block3(0,0,.62,6.85,1.95,.16,bright,True)
    block3(-.25,0,2.7,3.6,1.47,.36,pine,True)
    for x in np.arange(-2.77,3,.925):
        block3(x,-.97,1.54,.72,.036,.89,dark,True)
        block3(x-.17,-1,1.54,.035,.038,.87,bright,True)
    block3(3.43,0,1.54,.07,1.66,.94,dark,True)
    for y in [-.61,.61]: block3(3.47,y,.58,.1,.34,.32,pale,True)
    camera=Vector((7,-12,5))
    target=Vector((0,0,.48))
    rot=np.asarray((target-camera).to_track_quat('-Z','Y').to_matrix())
    def raster(width,dx=0.,dy=0.,move=0.):
        ht=width*27//40
        x,y=np.meshgrid((np.arange(width)+.5+dx)/width,(np.arange(ht)+.5+dy)/ht)
        output=rgb('fce4a8')+(rgb('e7794e')-rgb('fce4a8'))*y[:,:,None]**1.5
        output[((x-.78)**2+(.675*(y-.74))**2)<.099**2]=pale
        for offset,scale,color in [(.5,.14,'e49865'),(.42,.12,'b96548'),(.29,.095,'556864')]:
            terrain=offset+scale*np.cos(11*x+offset*11)+.038*np.sin(31*x)+.016*np.cos(52*x)
            output[y<terrain]=rgb(color)
        z=np.full((ht,width),np.inf)
        ids=np.zeros_like(z)
        for xyz,col,car in triangles:
            if car: xyz=xyz+[move,0,0]
            p=(xyz-np.asarray(target))@rot
            u,v=(p[:,:2]*(width/14)+[width/2-.5-dx,ht/2-.5-dy]).T
            xmin=max(0,int(np.floor(u.min())))
            xmax=min(width,int(np.ceil(u.max()))+1)
            ymin=max(0,int(np.floor(v.min())))
            ymax=min(ht,int(np.ceil(v.max()))+1)
            if xmax<=xmin or ymax<=ymin: continue
            b,c=u[1:]-u[0]
            d,e=v[1:]-v[0]
            den=b*e-c*d
            if abs(den)<1e-8: continue
            yy,xx=np.ogrid[ymin:ymax,xmin:xmax]
            a1=((xx-u[0])*e-(yy-v[0])*c)/den
            a2=((yy-v[0])*b-(xx-u[0])*d)/den
            a0=1-a1-a2
            depth=-(a0*p[0,2]+a1*p[1,2]+a2*p[2,2])
            sl=np.s_[ymin:ymax,xmin:xmax]
            draw=(a0>=0)&(a1>=0)&(a2>=0)&(depth<z[sl])
            z[sl][draw]=depth[draw]
            output[sl][draw]=col
            ids[sl][draw]=car
        return output,ids
    def save(name,col):
        # Display magnified samples without browser resampling the small grid.
        h,w=col.shape[:2]
        factor=960//w
        buffer=np.ones((648,960,4),dtype='f')
        buffer[:,:,:3]=col.repeat(factor,axis=0).repeat(factor,axis=1)
        result=bpy.data.images.new('Rail crossing '+name,width=960,height=648)
        result.pixels.foreach_set(buffer.ravel())
        result.file_format='JPEG'
        result.filepath_raw=str(out/('mat-aa-'+name+'.jpg'))
        result.save()
        bpy.data.images.remove(result)
    current,car=raster(240)
    save('raw',current)
    four=[raster(240,a,b)[0] for a in [-.25,.25] for b in [-.25,.25]]
    save('msaa',sum(four)/4)
    # Interleave four time-separated sample positions for a static camera
    # and stationary car. No proprietary reconstruction model is used.
    fine=np.zeros((324,480,3))
    for k,color in enumerate(four):
        fine[k%2::2,k//2::2]=color
    save('interleave',fine)
    save('shift',four[0])
    save('full',raster(960)[0])
    # Synthesize an intermediate pose from object motion and two endpoint
    # masks. Restore background samples from the opposite frame when possible.
    a,am=raster(480,move=-1)
    b,bm=raster(480,move=1)
    velocity=np.rint(rot[0,:2]*480/14).astype(int)[::-1]
    middle=np.where((am>0)[:,:,None],b,a)
    for endpoint,mask,direction in [(a,am,1),(b,bm,-1)]:
        shifted=np.roll(endpoint,direction*velocity,axis=(0,1))
        use=np.roll(mask,direction*velocity,axis=(0,1))>0
        middle[use]=shifted[use]
    save('mix',(a+b)*.5)
    save('interpolated',middle)
    # Plane of motion is parallel to the X axis, so screen displacement is
    # constant over every visible tram surface in this orthographic view.
    history=[]
    corrected=[]
    for j in range(8):
        distance=-j*.125
        past,oldcar=raster(240,(j+.5)/8-.5,((j*5%8)+.5)/8-.5,distance)
        history.append(past)
        offset=np.rint(rot[0,:2]*distance*240/14).astype(int)
        idx=(-offset[1],-offset[0])
        warped=np.roll(past,idx,axis=(0,1))
        valid=(np.roll(oldcar,idx,axis=(0,1))>0)&(car>0)
        aligned=past.copy()
        aligned[valid]=warped[valid]
        invalid=((oldcar>0)|(car>0))&~valid
        aligned[invalid]=current[invalid]
        corrected.append(aligned)
    save('ghost',np.mean(history,axis=0))
    save('temporal',np.mean(corrected,axis=0))
    # Spatial filter: compare horizontal and vertical contrasts and blend
    # along the lower-contrast axis. No vendor-specific algorithm is used.
    luma=current@np.array([.2126,.7152,.0722])
    dx=np.abs(np.roll(luma,1,1)-np.roll(luma,-1,1))
    dy=np.abs(np.roll(luma,1,0)-np.roll(luma,-1,0))
    hsum=np.roll(current,1,1)+np.roll(current,-1,1)
    vsum=np.roll(current,1,0)+np.roll(current,-1,0)
    along=np.where((dx>dy)[:,:,None],vsum,hsum)
    filtered=np.where((np.maximum(dx,dy)>.14)[:,:,None],current*.57+along*.215,current)
    save('spatial',filtered)

if selected('cards'):
    # Two captures at exact cells of an octahedral direction grid. Temporary
    # images stay linear so the final display transform runs once throughout.
    from tempfile import TemporaryDirectory
    setup()
    cam.data.type='ORTHO'
    cam.data.ortho_scale=5.1
    key=lamp((-3,-4,6),720,3.8)
    rim=lamp((2.8,1.7,5.1),410,2.1,(1,.56,.27))
    tree=[]
    bark=mat((.135,.045,.02))
    foliage=[mat(c) for c in [(.72,.18,.018),(.92,.34,.023),(.74,.081,.017),(.94,.49,.06)]]
    rng=random.Random(631)
    def twig(a,b,r):
        delta=Vector(b)-Vector(a)
        bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=r,radius2=r*.66,depth=delta.length,location=(Vector(a)+Vector(b))*.5)
        part=assign(bpy.context.object,bark)
        part.rotation_euler=delta.to_track_quat('Z','Y').to_euler()
        tree.append(part)
    twig((0,0,-.05),(.14,.02,1.29),.165)
    twig((.14,.02,1.29),(-.11,.03,2.45),.109)
    for i,(x,y,z,sz) in enumerate([(-.84,.15,1.65,.55),(-.52,.42,2.03,.51),(-.18,-.07,2.50,.54),(.61,.39,2.16,.52),(.75,-.53,1.48,.46),(.17,.61,1.87,.52),(-.44,-.32,2.21,.45),(1.05,.17,1.85,.44)]):
        start=(.1,.02,z*.48)
        midway=(.65*x,.68*y,z*.68)
        tip=(x,y,z)
        twig(start,midway,.081)
        twig(midway,tip,.059)
        for k in range(13):
            pos=(x+rng.uniform(-.68,.68)*sz,y+rng.uniform(-.68,.68)*sz,z+rng.uniform(-.32,.39)*sz)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=sz*rng.uniform(.44,.8),location=pos)
            crown=assign(bpy.context.object,foliage[(i+rng.choice([0,0,1]))%4])
            crown.scale[2]=.75
            for vert in crown.data.vertices: vert.co*=rng.uniform(.9,1.085)
            tree.append(crown)
    center=Vector((0,0,1.51))
    def camera_direction(u,v):
        # Decode an upper hemisphere texel on an 8-step octahedral grid.
        direction=Vector((u,v,8-abs(u)-abs(v))).normalized()
        aim(cam,center+direction*8,center)
    captures=[]
    with TemporaryDirectory(dir=out.parent) as work:
        s.render.film_transparent=True
        s.render.image_settings.file_format='OPEN_EXR'
        s.render.image_settings.color_mode='RGBA'
        for i,coords in enumerate([(0,-6),(4,-2)]):
            camera_direction(*coords)
            path=Path(work)/('view'+str(i)+'.exr')
            s.render.filepath=str(path)
            bpy.ops.render.render(write_still=True)
            image=bpy.data.images.load(str(path))
            image.pack()
            captures.append(image)
        s.render.film_transparent=False
        s.render.image_settings.file_format='JPEG'
        s.render.image_settings.quality=93
        floor=mat((.128,.261,.183))
        box((0,0,-.14),(30,30,.25),floor)
        cyl((0,0,.005),1.31,.1,paint,.044)
        cyl((0,0,.071),1.20,.06,cream,.027)
        for i in range(26):
            a=i*2*pi/26
            r=rng.uniform(.43,1.09)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,location=(r*cos(a),r*sin(a),.12),radius=rng.uniform(.051,.12))
            obj=assign(bpy.context.object,foliage[i%4])
            obj.scale[2]=.27
        render('tree-model')
        for o in tree: o.visible_camera=False
        sheet=mat((0,0,0))
        tex=node(sheet,'TexImage')
        emission=node(sheet,'Emission',{0:tex.outputs['Color']})
        mix=node(sheet,'MixShader',{0:tex.outputs['Alpha'],1:node(sheet,'BsdfTransparent').outputs[0],2:emission.outputs[0]})
        put(sheet,sheet.node_tree.nodes.get('Material Output').inputs[0],mix.outputs[0])
        card=plane(sheet,5.1)
        card.scale.y=648/960
        # The card stands forward of the base to avoid clipping on the far side.
        card.location=center+Vector((4,-2,2)).normalized()*2
        card.rotation_euler=cam.rotation_euler
        for kind in ('shadow','diffuse','glossy','transmission','volume_scatter'):
            setattr(card,'visible_'+kind,False)
        for capture,filename in zip(captures,['tree-fixed','tree-angle']):
            tex.image=capture
            render(filename)
    props_stage()
    view((1.83,-5.58,2.73),(0,0,.91),53)
    # A single 2x2 atlas with three sign faces and spare space.
    x,y=np.meshgrid(*([np.linspace(-1,1,512)]*2))
    atlas=np.empty((1024,1024,3),dtype='f')
    red=(.75,.032,.018)
    cream=(.98,.86,.54)
    teal=(.014,.146,.149)
    square=np.maximum(abs(x),abs(y))
    ring=x*x+y*y
    for i,col in enumerate((red,teal,(.96,.47,.02),teal)):
        a,b=i%2,i//2
        part=atlas[512*b:512*(b+1),512*a:512*(a+1)]
        part[:]=col
        part[(square>.843)&(square<.9)]=cream
        if i==0: part[(ring<.42)&(ring>.26)|(abs(y)<.119)&(abs(x)<.57)]=cream
        if i==1: part[((abs(y)<.115)&(x>-.57)&(x<.37))|((x>.09)&(abs(y)+x<.629))]=cream
        if i==2: part[((abs(y)<.111)&(abs(x)<.59))|((abs(x)<.111)&(abs(y)<.59))]=teal
    signs=[]
    sign=mat((.01,.44,.28))
    tex=bitmap(sign,atlas)
    surface(sign,'Base Color',tex.outputs[0])
    for i in range(3):
        x=(i-1)*1.21
        cyl((x,.074,.65),.058,1.3,ink,.01)
        cyl((x,0,.063),.31,.137,brass,.03)
        box((x,0,1.31),(1.044,.111,1.044),ink,.037)
        face=plane(sign,1)
        face.location=(x,-.057,1.31)
        face.rotation_euler[0]=pi/2
        for uv in face.data.uv_layers.active.data: uv.uv*=.5
        signs.append(face)
    render('atlas-one')
    for i,face in enumerate(signs):
        for uv in face.data.uv_layers.active.data: uv.uv+=Vector((.5*(i%2),.5*(i//2)))
    render('atlas-many')
