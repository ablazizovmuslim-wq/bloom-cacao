import sys; sys.path.insert(0,'/tmp/bl'); from lib import *
import math
EL=math.radians(38)
def sc(w,h,px,spp):          # ortho camera; px = pixels per unit
    reset(int(w*px),int(h*px),spp); world('#c9b8a6',.42)
    area((-4.5,-5,7),(0,0,0),4,620,'#fff1de'); area((5.5,-2.5,4),(0,0,0),2,300,'#ffdcb0',5); area((-1,6,6),(0,0,0),5,330,'#ffe8ee'); area((0,-8,1.2),(0,0,.2),6,90,'#fff6ea',1.5)
def cm(w,h,cz=0,cx=0):
    d=12; c=cam((cx,-d*math.cos(EL),cz+d*math.sin(EL)),(cx,0,cz),ortho=max(w,h)); return c
def leather(name,col,vel=False):
    return mat(name,col,.85 if vel else .55,coat=0,spec=.3,sheen=1 if vel else .05,sheencol='#e0708c' if vel else '#c98a5a',bump=90,bumpk=.10 if vel else .06)
def gold(): return mat('gold','#e9b954',.24,metal=1,bump=30,bumpk=.03)
def base(cols,rows,m):
    W,H=cols+.36,rows+.36; g=gold(); t=.09; h=.62
    rbox((W+2*t,H+2*t,.12),(0,0,.06),m,.05)
    for s in(-1,1): rbox((W+2*t,t,h),(0,s*(H/2+t/2),h/2),m,.035); rbox((t,H+2*t,h),(s*(W/2+t/2),0,h/2),m,.035)
    for s in(-1,1): rbox((W+2*t+.012,.03,.035),(0,s*(H/2+t+.0),h-.10),g,.012); rbox((.03,H+2*t+.012,.035),(s*(W/2+t),0,h-.10),g,.012)
    rbox((W,H,.05),(0,0,.17),mat('tray','#c99a45',.38,metal=1,bump=14,bumpk=.10),.02)
    cup=mat('cup','#2c140b',.6,spec=.3); 
    for i in range(cols):
        for j in range(rows):
            x,y=i-(cols-1)/2,j-(rows-1)/2
            o=lathe([(0,.21),(.335,.21),(.36,.23),(.455,.45),(.448,.455),(.35,.245),(.33,.225),(0,.225)],120,cup,'cup',lambda a:1+.028*math.cos(30*a)); o.location=(x,y,0)
def lid(cols,rows,m):
    W,H=cols+.36+.30,rows+.36+.30; g=gold(); rbox((W,H,.42),(0,0,.21),m,.07,seg=6)
    for s in(-1,1): rbox((W+.012,.03,.035),(0,s*H/2,.07),g,.012); rbox((.03,H+.012,.035),(s*W/2,0,.07),g,.012)
    # a small gold lotus pressed into the lid, front right corner
    for a,l in((0,.30),(.55,.27),(-.55,.27),(1.08,.22),(-1.08,.22)):
        c=Vector((W/2-.62,-H/2+.42,.425)); d=Vector((math.sin(a),math.cos(a),0)); o=sphere(c+d*l*.5,1,g,(l*.21,l*.52,.018),seg=24); o.rotation_euler=(0,0,-a)
def ribbon(cols,rows,m):
    W,H=cols+.36+.30,rows+.36+.30; z=.43; w=.34
    def band(ax,L):
        V=[];F=[];n=60
        prof=[(-L/2-.012,.0),(-L/2-.012,.36),(-L/2+.03,.42),(-L/2+.09,.436),(L/2-.09,.436),(L/2-.03,.42),(L/2+.012,.36),(L/2+.012,.0)]
        P=[]
        for a,b in zip(prof,prof[1:]):
            for k in range(8): P.append((a[0]+(b[0]-a[0])*k/8,a[1]+(b[1]-a[1])*k/8))
        P.append(prof[-1])
        for p,q in P:
            for k in range(9): u=(k/8-.5)*w; V.append((p,u,q+.004*math.cos(k/8*6.28)) if ax=='x' else (u,p,q+.004*math.cos(k/8*6.28)))
        for i in range(len(P)-1):
            for k in range(8): a=i*9+k; F.append((a,a+1,a+10,a+9))
        o=mesh('band',V,F,m); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.012; s.offset=1
    band('x',W); band('y',H)
    # bow: two big loops, two tails and a knot
    def strip(path,wid,tw=0):
        V=[];F=[];n=len(path)
        for i,p in enumerate(path):
            p=Vector(p); d=(Vector(path[min(i+1,n-1)])-Vector(path[max(i-1,0)])).normalized(); sd=d.cross(Vector((0,0,1))); 
            sd=Vector((0,1,0)) if sd.length<.05 else sd; ww=wid[i]
            up=Vector((-d.y,d.x,0)); up=up.normalized() if up.length>.01 else Vector((0,1,0))
            for k in range(9): u=k/8-.5; V.append(tuple(p+up*u*ww+Vector((0,0,.035*math.cos(u*9)*ww))))
        for i in range(n-1):
            for k in range(8): a=i*9+k; F.append((a,a+1,a+10,a+9))
        o=mesh('strip',V,F,m); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.02; q=o.modifiers.new('u','SUBSURF'); q.levels=q.render_levels=1; return o
    for s in(-1,1):
        for (ang,R,hgt,wd) in ((.10,.98,.80,.52),(.66,.70,.95,.42)):
            pa=[]; n=26
            for i in range(n+1):
                f=i/n; a=f*2*math.pi; rr=R*(.5-.5*math.cos(a)); zz=z+.10+hgt*max(0,.5-.5*math.cos(a))**.5*(.30+.70*math.sin(a/2))*(.35+.65*(1-abs(2*f-1)))*(1 if f<.5 else .55) - (.0 if f<.5 else .06*math.sin(a/2)); pa.append((s*rr*math.cos(ang),(rr*math.sin(ang)+.02),zz))
            wi=[wd*(.34+.66*max(0,math.sin(math.pi*i/n))**.7) for i in range(n+1)]; strip(pa,wi)
        pa=[]; n=16
        for i in range(n+1): f=i/n; pa.append((s*(.05+.62*f),-.05-.80*f+.10*math.sin(f*5)*s*.5,z+.10*(1-f)+.03+.05*math.sin(f*7)**2))
        strip(pa,[.20+.16*(i/n) for i in range(n+1)])
    k=sphere((0,0,z+.17),.17,m,(1.0,.95,.72)); disp(k,.03,.12)
def two(fn,path,spp=40):     # white-diffuse pass and gloss-only pass -> tinted in the browser
    m=mat('S','#d8d8d8',.6,spec=0,sheen=.25); fn(m)
    shoot(path+'_s.png'); b=m.node_tree.nodes['Principled BSDF'].inputs; b['Base Color'].default_value=(0,0,0,1); b['Roughness'].default_value=.30; b['Specular IOR Level'].default_value=.8; b['Coat Weight'].default_value=.35; b['Coat Roughness'].default_value=.12; b['Sheen Weight'].default_value=.4
    shoot(path+'_g.png')
def bb(kind):
    COL=dict(pista='#7d9a35',bodom='#7a4a28',malina='#b5123f',asal='#d79a1e',qora='#26110a',oq='#f0e4cb',moviy='#177f9f')[kind]
    m=mat('sh',COL,.2,coat=1,coatr=.03,sss=.12,scale=.05); R=.40
    if kind in('malina','moviy'):      # splashes
        nt=m.node_tree; b=nt.nodes['Principled BSDF']; vo=nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=13; no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=26; mx=nt.nodes.new('ShaderNodeMath'); mx.operation='MULTIPLY_ADD'; mx.inputs[1].default_value=.3; nt.links.new(no.outputs[0],mx.inputs[0]); nt.links.new(vo.outputs['Distance'],mx.inputs[2]); rp=nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.30; rp.color_ramp.elements[1].position=.33; rp.color_ramp.elements[0].color=lin('#f4d58a' if kind=='malina' else '#f7f0df'); rp.color_ramp.elements[1].color=lin(COL); nt.links.new(mx.outputs[0],rp.inputs[0]); nt.links.new(rp.outputs[0],b.inputs['Base Color'])
    P=[(0,0),(.36,0),(R,.03),(R+.0,.06)]+[(R*max(0,math.cos(i/20*math.pi/2))**.85,.06+.37*math.sin(i/20*math.pi/2)) for i in range(1,21)]; P[-1]=(0,.43)
    lathe(P,96,m,'b'); random.seed(5)
    def ontop(f,n,rmax):
        for i in range(n):
            a=random.random()*6.28; r=rmax*math.sqrt(random.random()); c=min(1,r/R); z=.06+.37*math.sqrt(max(0,1-c**2.35)); f(r*math.cos(a),r*math.sin(a),z)
    def crumb(mm,s0,s1):
        def f(x,y,z):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=s0+random.random()*(s1-s0),location=(x,y,z+.006),rotation=[random.random()*6 for _ in range(3)]); o=bpy.context.object; o.scale=(1,.7,.65); add(o,mm,smooth=False)
        return f
    if kind=='pista': ontop(crumb(mat('p','#93a83f',.6,noise=(14,'#5d3a2a',.5,.7)),.018,.042),46,.24)
    if kind=='bodom': o=sphere((0,0,.455),1,mat('al','#b06a34',.5,bump=30,bumpk=.4,noise=(8,'#8a4c22',.4,.65)),(.105,.19,.055)); o.rotation_euler=(.05,.05,.7)
    if kind=='malina': ontop(crumb(mat('r','#c81f44',.55,sss=.3,bump=30,bumpk=.6),.016,.034),16,.15)
    if kind=='asal':
        h=mat('h','#f0b030',.05,coat=1,trans=.4,sss=.4,sssr=(1,.6,.1)); pts=[]
        for i in range(60): a=i/59*4.2*math.pi; x=-.32+.64*i/59; y=.17*math.sin(a); c=min(1,math.hypot(x,y)/R); pts.append((x,y,.075+.37*math.sqrt(max(0,1-c**2.35))))
        tube(pts,.016,h)
    if kind=='qora': ontop(crumb(mat('g','#edc060',.2,metal=1),.010,.024),14,.13)
    if kind=='oq':
        d=mat('d','#3b1a0e',.25,coat=.8)
        for k in range(6): 
            y0=-.25+.1*k; pts=[]
            for i in range(24): x=-.34+.68*i/23; y=y0+x*.5; c=math.hypot(x,y)/R; 
            pts=[(x,y0+x*.5,.068+.37*math.sqrt(max(0,1-min(1,math.hypot(x,y0+x*.5)/R)**2.35))) for x in [-.34+.68*i/23 for i in range(24)] if math.hypot(x,y0+x*.5)<R*.96]
            if len(pts)>4: tube(pts,.010,d)
if __name__=='__main__':
    what=sys.argv[1]; T='/tmp/bl/bx/'; os.makedirs(T,exist_ok=True)
    if what=='test':
        w,h=4.4,4.4; sc(w,h,110,32); cm(w,h,.3); base(3,3,leather('l','#3a1a10')); shoot(T+'t_base.png')
        sc(w,h,110,32); cm(w,h,.3); lid(3,3,leather('l','#3a1a10')); shoot(T+'t_lid.png')
        sc(w,h,110,32); cm(w,h,.3); ribbon(3,3,mat('rb','#c94b6d',.35,sheen=.5,coat=.3)); shoot(T+'t_rib.png')
        for k in('pista','bodom','malina','asal','qora','oq','moviy'): sc(1.0,1.0,220,40); cm(1,1,.2); bb(k); shoot(T+f'bb_{k}.png')
    if what=='all':
        for cols,rows in((3,2),(3,3),(4,3)):
            w=cols+1.0; h=(rows+.8)*math.sin(EL)+1.75*math.cos(EL)+.1; n=f'{cols}{rows}'; print(n,w,h,flush=True); px=150
            for pk,c,v in(('std','#3a1a10',False),('premium','#6b0f28',True)):
                sc(w,h,px,56); cm(w,h,.55); base(cols,rows,leather('l',c,v)); shoot(T+f'base_{n}_{pk}.png')
                sc(w,h,px,56); cm(w,h,.55); lid(cols,rows,leather('l',c,v)); shoot(T+f'lid_{n}_{pk}.png')
            sc(w,h,px,48); cm(w,h,.55); two(lambda m:ribbon(cols,rows,m),T+f'rib_{n}')
        for k in('pista','bodom','malina','asal','qora','oq','moviy'): sc(1.0,1.0,240,80); cm(1,1,.2); bb(k); shoot(T+f'bb_{k}.png')
        print('ALLDONE')
