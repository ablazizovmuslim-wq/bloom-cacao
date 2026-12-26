import sys; sys.path.insert(0,'/tmp/bl'); from lib import *
import numpy as np
EL=math.radians(24); W_,H_,PX=2.75,2.15,190
def sc(spp):
    reset(int(W_*PX),int(H_*PX),spp); world('#8a7868',.22)
    area((-3.2,-4.2,5),(0,0,.4),2.6,300,'#fff2df'); area((4.6,-2.2,2.6),(0,0,.4),1.1,210,'#ffd9a6',5); area((-4.8,1.5,2),(0,0,.4),.9,130,'#ffd2de',5); area((0,3.5,7),(0,0,.4),2.2,60)
    d=10; cam((0,-d*math.cos(EL),.35+d*math.sin(EL)),(0,0,.35),ortho=max(W_,H_))
# outline of a shape as a radius for every angle (angle 0 = +x, front = -y)
def pts2d(id):
    def bez(p0,p1,p2,p3): return [tuple((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d for a,b,c,d in zip(p0,p1,p2,p3)) for t in np.linspace(0,1,60)]
    if id=='heart': return bez((0,-.95),(-.35,-.6),(-1.05,-.25),(-1,.25))+bez((-1,.25),(-.95,.8),(-.3,.95),(0,.5))+bez((0,.5),(.3,.95),(.95,.8),(1,.25))+bez((1,.25),(1.05,-.25),(.35,-.6),(0,-.95))
    if id=='star': return [(math.cos(i/10*2*math.pi+math.pi/2)*(.60 if i%2 else 1.06),math.sin(i/10*2*math.pi+math.pi/2)*(.60 if i%2 else 1.06)) for i in range(11)]
def outline(id):
    if id in('dome','sphere'): return lambda a:1.0
    if id=='gem': return lambda a:1/math.cos(((a+math.pi/8)%(math.pi/4))-math.pi/8)*.97
    if id=='square': return lambda a:.90*(abs(math.cos(a))**5+abs(math.sin(a))**5)**(-1/5)
    if id=='flower': return lambda a:.86+.15*math.cos(6*a+math.pi)
    P=np.array(pts2d(id)); th=np.unwrap(np.arctan2(P[:,1],P[:,0])); r=np.hypot(P[:,0],P[:,1]); g=np.linspace(0,2*math.pi,720,endpoint=False); o=np.argsort(np.mod(th,2*math.pi)); R=np.interp(g,np.mod(th,2*math.pi)[o],r[o],period=2*math.pi)
    k=9 if id=='heart' else 13; R=np.convolve(np.concatenate([R[-k:],R,R[:k]]),np.hanning(2*k+1)/np.hanning(2*k+1).sum(),'same')[k:-k]
    return lambda a:float(np.interp(a%(2*math.pi),g,R,period=2*math.pi))
SH={'dome':(1.0,2),'sphere':(1.02,2),'heart':(.78,2.7),'square':(.68,4.6),'flower':(.74,2.7),'star':(.62,2.3),'gem':(.80,0)}
def topprof(id):
    H,n=SH[id]
    if id=='gem': return [(1,0),(1,.10),(.66,.66),(.60,.70),(0,.70)]
    return [(1,0),(1.0,.05)]+[(max(0,math.cos(i/28*math.pi/2))**(2/n),.05+(H-.05)*math.sin(i/28*math.pi/2)**(2/n)) for i in range(1,29)]
def star(rf,k): return lambda a:rf(a)*k
def topz(id,x,y):
    H,n=SH[id]; rf=outline(id); r=math.hypot(x,y)/rf(math.atan2(y,x))
    if id=='gem': return .70 if r<.60 else .70-(r-.60)/.40*.6
    return .05+(H-.05)*max(0,1-min(1,r)**n)**(1/n)
def body(id,layer,m):
    rf=outline(id); N=360; ob=[]
    if layer in('base','front'):
        o=lathe([(0,0),(.88,0),(.96,.04),(1,.12),(1,.36),(.99,.395),(.945,.40),(.925,.375),(.905,.15),(.84,.10),(0,.10)],N,m,'base',rf)
        if layer=='front':   # only the outer front wall: drawn over the filling when it sits in the cup
            import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); k=math.tan(EL)
            dl=[f for f in bm.faces if f.calc_center_median().y>-.02 or f.normal.dot(Vector((0,-math.cos(EL),math.sin(EL))))<=.02 or (f.calc_center_median().z<.39 and f.calc_center_median().xy.length<.93*rf(math.atan2(f.calc_center_median().y,f.calc_center_median().x)))]
            bmesh.ops.delete(bm,geom=dl,context='FACES'); bm.to_mesh(o.data); bm.free()
        ob.append(o)
    if layer in('cream','jam','syr'):
        kk=1 if layer!='cream' else 0
        o=lathe([(0,0)]+[(x/40*.80,0) for x in range(1,40)]+[(.83,.02),(.885,.07),(.90,.15),(.89,.24),(.85,.31),(.78,.345)]+[(x/48*.78,.35+.010*math.sin(x*.42)) for x in range(47,0,-1)]+[(0,.35)],N,m,layer,rf)
        disp(o,.055 if kk else .035,.24 if kk else .42); s=o.modifiers.new('s','SMOOTH'); s.factor=.5; s.iterations=8; ob.append(o)
        if kk:
            random.seed(3)
            for i in range(80 if layer=='jam' else 0):
                a=random.random()*6.283; e=random.random()<.35; r=(.90 if e else .86*math.sqrt(random.random()))*rf(a); z=.08+.2*random.random() if e else .355
                q=sphere((math.cos(a)*r,math.sin(a)*r,z),.021,m,(1,.6,.6),(random.random()*3,0,random.random()*6),12)
            for a,l in((-2.25,.12),(-1.80,.22),(-1.05,.26),(-.72,.10)):
                r=rf(a)*.90; x,y=math.cos(a)*r,math.sin(a)*r; tube([(x*.97,y*.97,.22),(x*1.02,y*1.02,.10),(x*1.02,y*1.02,-l*.5),(x*1.02,y*1.02,-l)],.045,m,radii=[1,1.05,.7,1.05]); sphere((x*1.02,y*1.02,-l),.056,m,(1,1,1.25),seg=20)
    if layer=='top':
        o=lathe(topprof(id),(8 if id=='gem' else N),m,'top',rf if id!='gem' else (lambda a:1.05))
        if id=='gem':
            for p in o.data.polygons: p.use_smooth=False
            b=o.modifiers.new('b','BEVEL'); b.width=.018; b.segments=3
        ob.append(o)
    if layer in('dust','air'):
        random.seed(8 if layer=='dust' else 21); H,_=SH[id]; n=95 if layer=='dust' else 60
        for i in range(n):
            if layer=='dust':
                a=random.random()*6.283; r=rf(a)*(.62 if id!='gem' else .55)*math.sqrt(random.random()); x,y=math.cos(a)*r,math.sin(a)*r; loc=(x,y,topz(id,x,y)*1.0+.012); s=.018+.030*random.random()**2
            else:
                x=(random.random()-.5)*2.1; loc=(x,(random.random()-.5)*1.1,.35+(random.random()-.5)*.62*(1-abs(x)*.35)); s=.024+.055*random.random()**2
            if i%4==3:   # flakes
                q=4; V=[((a_/q-.5)*s*4,(b_/q-.5)*s*3,.5*s*math.sin(a_*1.7+i)*math.cos(b_*1.3)+random.random()*.3*s) for a_ in range(q+1) for b_ in range(q+1)]; F=[(a_*(q+1)+b_,(a_+1)*(q+1)+b_,(a_+1)*(q+1)+b_+1,a_*(q+1)+b_+1) for a_ in range(q) for b_ in range(q)]
                o=mesh('f',V,F,m,smooth=False); o.location=loc; o.rotation_euler=[random.random()*(1.2 if layer=='dust' else 6) for _ in range(3)]
            else:
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=s,location=loc,rotation=[random.random()*6 for _ in range(3)]); o=bpy.context.object; o.scale=(1,.72,.62); add(o,m,smooth=False); disp(o,s*.5,.05)
    return ob
def smat(layer):
    if layer in('jam','syr'): return mat('S','#cfcfcf',.5,spec=0,sss=.6,sssr=(1,1,1),scale=.14)
    if layer=='cream': return mat('S','#dedede',.6,spec=0,sss=.35,sssr=(1,1,1),scale=.12,bump=5,bumpk=.35)
    return mat('S','#d6d6d6',.6,spec=0)
def gmat(layer):
    r,c,cr={'jam':(.05,1,.02),'syr':(.04,1,.01),'cream':(.38,.25,.2),'dust':(.35,.3,.2),'air':(.35,.3,.2)}.get(layer,(.18,1,.03)); return mat('G','#000000',r,spec=.5,coat=c,coatr=cr,bump=(None if layer not in('cream',) else 5),bumpk=.35)
def maskmat(kind):
    m=bpy.data.materials.new('M'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); out=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission'); nt.links.new(em.outputs[0],out.inputs[0]); tc=nt.nodes.new('ShaderNodeTexCoord'); rp=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(rp.outputs[0],em.inputs[0]); e=rp.color_ramp.elements
    if kind=='splash':
        vo=nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=5.5; no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=13; mx=nt.nodes.new('ShaderNodeMath'); mx.operation='MULTIPLY_ADD'; mx.inputs[1].default_value=.42
        for x in(vo,no): nt.links.new(tc.outputs['Object'],x.inputs['Vector'])
        nt.links.new(no.outputs[0],mx.inputs[0]); nt.links.new(vo.outputs['Distance'],mx.inputs[2]); nt.links.new(mx.outputs[0],rp.inputs[0]); e[0].position=.40; e[0].color=(1,1,1,1); e[1].position=.425; e[1].color=(0,0,0,1)
    if kind=='marble':
        wv=nt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value=1.5; wv.inputs['Distortion'].default_value=9; wv.inputs['Detail'].default_value=3; wv.inputs['Detail Scale'].default_value=1.3; nt.links.new(tc.outputs['Object'],wv.inputs['Vector']); nt.links.new(wv.outputs[1],rp.inputs[0]); e[0].position=.58; e[0].color=(0,0,0,1); e[1].position=.86; e[1].color=(1,1,1,1)
    if kind=='ombre':
        sx=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'],sx.inputs[0]); nt.links.new(sx.outputs[2],rp.inputs[0]); e[0].position=.05; e[0].color=(0,0,0,1); e[1].position=.72; e[1].color=(1,1,1,1)
    return m
if __name__=='__main__':
    O='/tmp/bl/bn/'; os.makedirs(O,exist_ok=True); ids=sys.argv[1].split(',')
    for id in ids:
        for layer in ('base','front','cream','jam','syr','top','dust'):
            sc(40); m=smat(layer); body(id,layer,m); shoot(f'{O}{id}_{layer}_s.png')
            g=gmat(layer)
            for o in bpy.context.scene.objects:
                if o.type in('MESH','CURVE'): o.data.materials.clear(); o.data.materials.append(g)
            shoot(f'{O}{id}_{layer}_g.png')
            if layer=='dust':
                mm=mat('mir','#ffffff',.28,metal=1)
                for o in bpy.context.scene.objects:
                    if o.type in('MESH','CURVE'): o.data.materials.clear(); o.data.materials.append(mm)
                shoot(f'{O}{id}_{layer}_mir.png')
            if layer=='top':
                bpy.context.scene.cycles.samples=12
                for k in('splash','marble','ombre'):
                    mm=maskmat(k)
                    for o in bpy.context.scene.objects:
                        if o.type=='MESH': o.data.materials.clear(); o.data.materials.append(mm)
                    shoot(f'{O}{id}_{layer}_{k}.png')
                bpy.context.scene.cycles.samples=40; mm=mat('mir','#ffffff',.22,metal=1)
                for o in bpy.context.scene.objects:
                    if o.type=='MESH': o.data.materials.clear(); o.data.materials.append(mm)
                shoot(f'{O}{id}_{layer}_mir.png')
    if 'dome' in ids: 
        sc(40); m=smat('air'); body('dome','air',m); shoot(O+'air_s.png'); g=gmat('air')
        for o in bpy.context.scene.objects:
            if o.type in('MESH','CURVE'): o.data.materials.clear(); o.data.materials.append(g)
        shoot(O+'air_g.png'); mm=mat('mir','#ffffff',.28,metal=1)
        for o in bpy.context.scene.objects:
            if o.type in('MESH','CURVE'): o.data.materials.clear(); o.data.materials.append(mm)
        shoot(O+'air_mir.png')
    print('ALLDONE')
