import sys; sys.path.insert(0,'/tmp/bl'); from lib import *
EL=math.radians(44); W_,H_,PX=4.3,3.0,170; T='/tmp/bl/br/'; os.makedirs(T,exist_ok=True)
def sc(spp):
    reset(int(W_*PX),int(H_*PX),spp); world('#a8937e',.32); area((-3.6,-4.4,5),(0,0,0),3,420,'#fff1dd'); area((5,-2,3),(0,0,0),1.3,240,'#ffd8a4',5); area((0,5,6),(0,0,0),3,90)
    cam((0,-12*math.cos(EL),12*math.sin(EL)),(0,0,0),ortho=max(W_,H_))
def bar(m):
    rbox((3.9,2.5,.22),(0,0,.11),m,.07,seg=6)
    for i in range(4):
        for j in range(3):
            o=rbox((.90,.74,.26),((i-1.5)*.945,(j-1)*.80,.26),m,.10,seg=6)
def scatter(kind):
    random.seed({'pista':2,'bodom':12,'malina':23,'mayiz':34,'atirgul':45,'oltin':56}[kind]); n={'pista':54,'bodom':22,'malina':48,'mayiz':26,'atirgul':20,'oltin':22}[kind]; P=[]
    for t in range(4000):
        if len(P)>=n: break
        x,y=(random.random()-.5)*3.4,(random.random()-.5)*2.1; d={'bodom':.36,'atirgul':.36,'mayiz':.3}.get(kind,.17)
        if all((x-a)**2+(y-b)**2>d*d for a,b in P): P.append((x,y))
    M={'pista':lambda:mat('p','#8fa63c',.6,sss=.2,noise=(7,'#6a4634',.52,.7),bump=14,bumpk=.4),'bodom':lambda:mat('b','#ad6532',.55,noise=(9,'#84431c',.4,.65),bump=26,bumpk=.5),'malina':lambda:mat('m','#c2183f',.5,sss=.4,sssr=(1,.2,.2),bump=22,bumpk=.7),
       'mayiz':lambda:mat('z','#3a1420',.42,coat=.4,bump=9,bumpk=1.0),'atirgul':lambda:mat('a','#e0718f',.6,sss=.3,sheen=.6,noise=(3,'#f3b3c3',.4,.7)),'oltin':lambda:mat('o','#f1c662',.2,metal=1,bump=9,bumpk=.7)}[kind]()
    inn=mat('in','#f0dcb4',.6) if kind=='bodom' else mat('in2','#c9d46a',.6,sss=.3) if kind=='pista' else None
    for i,(x,y) in enumerate(P):
        z=.40; rz=random.random()*6.28; k=.8+random.random()*.5
        if kind=='bodom':
            half=i%3==0; o=sphere((x,y,z+.05),1,inn if half else M,(.115*k,.21*k,.065*k),seg=32); o.rotation_euler=(random.random()*.4,random.random()*.5,rz)
            if half: q=sphere((x,y,z+.03),1,M,(.122*k,.217*k,.055*k),seg=32); q.rotation_euler=o.rotation_euler
        elif kind=='mayiz': o=sphere((x,y,z+.05),1,M,(.10*k,.15*k,.07*k),seg=32); o.rotation_euler=(random.random()*.4,random.random()*.4,rz); disp(o,.05,.05)
        elif kind in('pista','malina'):
            whole=kind=='pista' and i%5==0
            if whole: o=sphere((x,y,z+.05),1,M,(.075*k,.13*k,.06*k),seg=28); o.rotation_euler=(.2,.3,rz)
            else:
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=.05*k+.03*random.random(),location=(x,y,z+.04),rotation=[random.random()*6 for _ in range(3)]); o=bpy.context.object; o.scale=(1,.75,.62); add(o,(inn if (kind=='pista' and i%3==0) else M),smooth=(kind=='pista')); disp(o,.05,.06)
        elif kind=='atirgul':
            n_=10; V=[];F=[]; L=.20*k
            for a in range(n_+1):
                for b in range(n_+1): u=a/n_; v=(b/n_-.5)*2; w=max(0,math.sin(math.pi*min(1,u*.82+.12)))**.7; V.append((v*w*L*.75,(u-.5)*L*2,.10*L*(v*v*4+(u-.5)**2*7)+.015*math.sin(5*v+i)))
            for a in range(n_):
                for b in range(n_): q=a*(n_+1)+b; F.append((q,q+1,q+n_+2,q+n_+1))
            o=mesh('pt',V,F,M); o.location=(x,y,z+.02); o.rotation_euler=(random.random()*.5-.25,random.random()*.7-.35,rz); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.008; q=o.modifiers.new('u','SUBSURF'); q.render_levels=q.levels=1
        else:
            n_=5; s=.05+.07*random.random(); V=[((a/n_-.5)*s*2.4,(b/n_-.5)*s*2,.45*s*math.sin(a*1.6+i)*math.cos(b*1.2)+random.random()*.25*s) for a in range(n_+1) for b in range(n_+1)]; F=[(a*(n_+1)+b,(a+1)*(n_+1)+b,(a+1)*(n_+1)+b+1,a*(n_+1)+b+1) for a in range(n_) for b in range(n_)]
            o=mesh('f',V,F,M,smooth=False); o.location=(x,y,z+.05); o.rotation_euler=(random.random()-.5,random.random()-.5,rz)
m=(sc(48),mat('S','#d6d6d6',.6,spec=0))[1]; bar(m); shoot(T+'bar_s.png'); g=mat('G','#000000',.2,coat=1,coatr=.05,bump=40,bumpk=.02)
for o in bpy.context.scene.objects:
    if o.type=='MESH': o.data.materials.clear(); o.data.materials.append(g)
shoot(T+'bar_g.png')
for k in('pista','bodom','malina','mayiz','atirgul','oltin'): sc(64); scatter(k); shoot(T+k+'.png')
print('ALLDONE')
