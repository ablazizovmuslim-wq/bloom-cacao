import bpy, math, random, os, sys, time
from mathutils import Vector, Euler
D=bpy.data; C=bpy.context
def reset(w=600,h=600,spp=64):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=spp; s.cycles.use_denoising=True
    try: s.cycles.denoiser='OPENIMAGEDENOISE'
    except Exception as e: print(e)
    s.cycles.max_bounces=8; s.cycles.transparent_max_bounces=8; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False
    s.render.film_transparent=True; s.render.resolution_x=w; s.render.resolution_y=h; s.render.threads_mode='AUTO'
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    w_=bpy.data.worlds.new('w'); s.world=w_; w_.use_nodes=True
    return s
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def world(col='#6b5a4c',k=.5):
    n=bpy.context.scene.world.node_tree.nodes; bg=n.get('Background') or n.new('ShaderNodeBackground')
    bg.inputs[0].default_value=lin(col); bg.inputs[1].default_value=k
def area(loc,to,size,power,col='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(col)[:3]; l.shape='RECTANGLE'; l.size=size; l.size_y=sy or size
    o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(loc,to,ortho=None,lens=70):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    else: c.lens=lens
    bpy.context.scene.camera=o; return o
def mat(name,col='#ffffff',rough=.35,metal=0,coat=0,coatr=.05,sss=0,sssr=(1,.3,.15),scale=.1,trans=0,ior=1.45,sheen=0,sheencol='#ffffff',spec=.5,emit=None,emitk=0,bump=None,bumpk=.2,noise=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes.get('Principled BSDF')
    I=b.inputs
    def S(n,v):
        if n in I: I[n].default_value=v
        else: print('no input',n)
    c=lin(col) if isinstance(col,str) else col
    S('Base Color',c); S('Roughness',rough); S('Metallic',metal); S('Coat Weight',coat); S('Coat Roughness',coatr); S('Subsurface Weight',sss); S('Subsurface Radius',sssr); S('Subsurface Scale',scale); S('Transmission Weight',trans); S('IOR',ior); S('Sheen Weight',sheen); S('Sheen Tint',lin(sheencol)); S('Specular IOR Level',spec)
    if emit: S('Emission Color',lin(emit)); S('Emission Strength',emitk)
    if noise: # (scale, color2, contrast lo, hi)
        t=nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=noise[0]; t.inputs['Detail'].default_value=6
        r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=noise[2]; r.color_ramp.elements[1].position=noise[3]; r.color_ramp.elements[0].color=c; r.color_ramp.elements[1].color=lin(noise[1])
        nt.links.new(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],I['Base Color'])
    if bump:
        t=nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bump; t.inputs['Detail'].default_value=5
        bn=nt.nodes.new('ShaderNodeBump'); bn.inputs['Strength'].default_value=bumpk; bn.inputs['Distance'].default_value=.03
        nt.links.new(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0],bn.inputs['Height']); nt.links.new(bn.outputs[0],I['Normal'])
    return m
def add(o,m=None,smooth=True,name=None):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if smooth and o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
    if name: o.name=name
    return o
def mesh(name,V,F,m=None,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.update(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return add(o,m,smooth)
def lathe(prof,n=96,m=None,name='lathe',Rf=None):
    V=[];F=[];k=len(prof)
    for i in range(n):
        a=i/n*2*math.pi; f=Rf(a) if Rf else 1
        for r,z in prof: V.append((math.cos(a)*r*f,math.sin(a)*r*f,z))
    for i in range(n):
        j=(i+1)%n
        for q in range(k-1): F.append((i*k+q,j*k+q,j*k+q+1,i*k+q+1))
    o=mesh(name,V,F,m); import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def sphere(loc,r,m,scale=(1,1,1),rot=(0,0,0),seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=r,location=loc,rotation=rot); o=bpy.context.object; o.scale=scale; return add(o,m)
def rbox(size,loc,m,bev=.05,rot=(0,0,0),seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; return add(o,m)
def tube(pts,r,m,name='tube',radii=None,res=12,cyc=False):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=6; cu.resolution_u=res; cu.use_fill_caps=True
    s=cu.splines.new('NURBS' if len(pts)>3 else 'POLY'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=radii[i] if radii else 1
    if s.type=='NURBS': s.order_u=4; s.use_endpoint_u=True; s.use_cyclic_u=cyc
    o=bpy.data.objects.new(name,cu); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o
def disp(o,strength,size,mid=.5,kind='CLOUDS',sub=0):
    if sub: q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=sub
    t=bpy.data.textures.new('t',kind); 
    if hasattr(t,'noise_scale'): t.noise_scale=size
    d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=strength; d.mid_level=mid; return o
def show(only):
    for o in bpy.context.scene.objects:
        if o.type in('MESH','CURVE'): o.hide_render = o not in only
def shoot(path):
    s=bpy.context.scene; s.render.filepath=path; t=time.time(); bpy.ops.render.render(write_still=True); print('SHOT',os.path.basename(path),round(time.time()-t,1),'s',flush=True)
