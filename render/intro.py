import sys; sys.path.insert(0,'/tmp/bl'); from lib import *
import numpy as np, ctypes, bon
from skimage.measure import marching_cubes
T='/tmp/bl/in/'; L=ctypes.CDLL('/tmp/bl/sdf.so'); fp=ctypes.POINTER(ctypes.c_float)
def field(lo,hi,d,caps,w,k):
    n=[int((b-a)/d)+1 for a,b in zip(lo,hi)]; o=np.zeros(n,np.float32); c=np.asarray(caps,np.float32).reshape(-1,8); w=np.asarray(w,np.float32)
    L.field(o.ctypes.data_as(fp),*n,*[ctypes.c_float(v) for v in(*lo,d)],c.ctypes.data_as(fp),len(c),w.ctypes.data_as(fp),ctypes.c_float(k)); return o
def surf(o,lo,d,m):
    v,f,_,_=marching_cubes(o,0); v=v*d+np.array(lo); return mesh('s',v.tolist(),f[:,::-1].tolist(),m)
def choc(col='#4b2411'): return mat('ch',col,.13,coat=1,coatr=.03,sss=.05,scale=.05)
ease=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
PARTS=('all','fr')
def splash(only=None,nf=14):
    rnd=random.Random(5); N=15; FG=[dict(a=(i+.5*rnd.random())/N*2*math.pi,l=.25+.6*rnd.random(),t=.30+.22*rnd.random(),v=.8+.7*rnd.random(),r=.055+.05*rnd.random(),o=.35+.35*rnd.random()) for i in range(N)]
    for f in range(nf):
        if only and f not in only: continue
        t=f/(nf-1); g=t**.6; R0=.30+.80*g; free=[]; H=1.12*max(.0,math.sin(math.pi*min(1,(t*.98+.02)**.72)))+.03; R1=R0+.16+.42*H; caps=[]
        for q in FG:
            ca,sa=math.cos(q['a']),math.sin(q['a']); s=ease(0,.4,t)*(1-ease(.72,1,t)); b=(R1*.985*ca,R1*.985*sa,H*.97); ln=q['l']*s; dr=q['o']+t*.5; e=((R1+ln*dr)*ca,(R1+ln*dr)*sa,H+ln*(1-t*.75))
            if s>.02: caps.append((*b,*e,q['r']*.8,q['r']*.42)); caps.append((*e,*[x+1e-3 for x in e],q['r']*(.8+.5*s),q['r']*(.8+.5*s)))
            if t>q['t']:
                u=(t-q['t'])*2.1; r=R1*.9+q['l']*.6+q['v']*u*.8; z=.75+q['l']*.8+q['v']*1.5*u-1.55*u*u; rr=q['r']*1.05
                if z>.24: free.append((r*ca,r*sa,z,r*ca+.02*ca,r*sa+.02*sa,z+.05*(1-u),rr,rr*.8))
        w=(R0,R1,H,.115,.045,1.05+.75*g,.10,N,-FG[0]['a']*N,.10*ease(0,.35,t),.05*(1-t*.6),1)
        lo=(-2.35,-2.35,-.2); hi=(2.35,2.35,2.6); d=.026; o=0
        for part in PARTS:
            o=field(lo,hi,d,caps+(free if part=='all' else []),w,.13)   # loose drops only in the full picture
            reset(760,600,36); world('#8a7868',.22); area((-3.2,-4.2,5),(0,0,.4),2.6,420,'#fff2df'); area((4.6,-2.2,2.6),(0,0,.4),1.1,300,'#ffd9a6',5); area((-4.8,1.5,2),(0,0,.4),.9,190,'#ffd2de',5); area((0,4.5,5),(0,0,.4),3,260,'#ffe2b8')
            EL=bon.EL; D=10; cam((0,-D*math.cos(EL),.98+D*math.sin(EL)),(0,0,.98),ortho=4.75); s=surf(o,lo,d,choc())
            if part=='fr':
                import bmesh; bm=bmesh.new(); bm.from_mesh(s.data); dl=[x for x in bm.faces if x.calc_center_median().y>-R0*.35 or x.calc_center_median().z<.10]; bmesh.ops.delete(bm,geom=dl,context='FACES'); bm.to_mesh(s.data); bm.free()
            shoot(f'{T}sp_{part}_{f:02d}.png')
def bonb():
    bon.PX=330
    for layer in('base','front','cream','jam','top','dust'):
        bon.sc(44); m=bon.smat(layer); bon.body('dome',layer,m); shoot(f'{T}b_{layer}_s.png'); g=bon.gmat(layer)
        def setm(x):
            for o in bpy.context.scene.objects:
                if o.type in('MESH','CURVE'): o.data.materials.clear(); o.data.materials.append(x)
        setm(g); shoot(f'{T}b_{layer}_g.png')
        if layer=='top': bpy.context.scene.cycles.samples=12; setm(bon.maskmat('splash')); shoot(f'{T}b_top_splash.png')
def items(only=None):
    def st(): reset(256,256,72); world('#a8937e',.34); area((-3.2,-4,4.4),(0,0,0),2.4,300,'#fff1dd'); area((4,-2,2),(0,0,0),1.2,170,'#ffd8a4',4); area((-1,4,4),(0,0,0),2.4,150,'#ffdbe4'); cam((0,-9,3.2),(0,0,0),ortho=2.3)
    def rasp():
        m=mat('r','#c4143c',.24,sss=.35,sssr=(1,.2,.2),scale=.12,coat=.5,coatr=.12,noise=(3,'#a00c2c',.35,.7)); n=88; rr=random.Random(4)
        for i in range(n):
            u=1-(i+.5)/n*1.93; a=i*2.39996; r=math.sqrt(1-u*u); k=(.80+.12*u); sphere((math.cos(a)*r*.74*k*1.12,math.sin(a)*r*.74*k*1.12,-u*.86),.155+.02*rr.random(),m,seg=20)
        sphere((0,0,0),.66,mat('i','#7a0c26',.6),(1,1,1.2)); [setattr(o,'rotation_euler',o.rotation_euler) for o in []]
        rot((.5,.35,.2))
    def rot(e):
        from mathutils import Matrix; M=Euler(e).to_matrix().to_4x4(); bpy.context.view_layer.update()
        for o in bpy.context.scene.objects:
            if o.type in('MESH','CURVE'): o.matrix_world=M@o.matrix_world
    def pist(): o=sphere((0,0,0),1,mat('p','#8da43a',.42,coat=.25,sss=.25,sssr=(.6,1,.2),noise=(2.6,'#6b4038',.55,.66),bump=5,bumpk=.5),(.52,.98,.46),seg=64); o.rotation_euler=(.3,.25,.6); disp(o,.10,.5)
    def alm(): 
        o=lathe([(0,-1)]+[(.56*math.sin(math.pi*(i/40))**.8*(1-.28*(i/40)),-1+2*i/40) for i in range(1,40)]+[(0,1)],64,mat('b','#a8622f',.5,noise=(5,'#7e451d',.4,.65),bump=11,bumpk=.7)); o.scale=(1,.6,.95); o.rotation_euler=(.9,.5,.4)
    def bean():
        o=sphere((0,0,0),1,mat('c','#6a3a1f',.5,coat=.25,coatr=.3,noise=(4,'#4a2412',.35,.7),bump=7,bumpk=.7),(1,1,1),seg=96)
        for v in o.data.vertices:
            x,y,z=v.co; k=1-.16*math.exp(-(x/.10)**2)*(z>0); v.co=(x*.56*(1-.12*y),y*.98,z*.42*k)
        o.rotation_euler=(.55,.25,.5)
    def petal(s):
        V=[];F=[];n=26
        for a in range(n+1):
            for b in range(n+1): u=a/n; v=(b/n-.5)*2; w=max(0,math.sin(math.pi*(.015+.97*u**.82)))**.55; V.append((v*w*.86,(u-.5)*1.9,.42*(v*v*.9+(u-.5)**2*2)-.15+.05*math.sin(4*v+s*2)*u+.06*s*math.sin(7*u)*v))
        for a in range(n):
            for b in range(n): q=a*(n+1)+b; F.append((q,q+1,q+n+2,q+n+1))
        o=mesh('pt',V,F,mat('a','#e0567f',.5,sss=.4,sssr=(1,.4,.5),sheen=.7,sheencol='#ffd0dc',noise=(1.6,'#f7b6c6',.42,.72))); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.012; q=o.modifiers.new('u','SUBSURF'); q.levels=q.render_levels=1; o.rotation_euler=(.7,.2,.5) if s<0 else (1.2,-.6,-.7)
    def leaf():
        rr=random.Random(9); n=9; V=[((a/n-.5)*1.7+.12*rr.random(),(b/n-.5)*1.4+.12*rr.random(),.22*math.sin(a*1.3)*math.cos(b*1.1)+.13*rr.random()) for a in range(n+1) for b in range(n+1)]; F=[(a*(n+1)+b,(a+1)*(n+1)+b,(a+1)*(n+1)+b+1,a*(n+1)+b+1) for a in range(n) for b in range(n) if (a-4)**2+(b-4)**2<19+6*rr.random()]
        o=mesh('f',V,F,mat('o','#f3c65c',.2,metal=1,bump=4,bumpk=.5),smooth=False); o.rotation_euler=(.8,.3,.4)
    def dropp(): lathe([(0,-.62)]+[(.60*math.sin(math.pi*(i/40)**.72)**1.05*(1-.12*(i/40)),-.62+1.65*(i/40)**1.12) for i in range(1,40)]+[(0,1.03)],72,choc())
    for k,fn in dict(rasp=rasp,pist=pist,bean=bean,alm=alm,petal1=lambda:petal(1),petal2=lambda:petal(-1),leaf=leaf,drop=dropp).items():
        if only and k not in only: continue
        st(); fn(); shoot(T+'it_'+k+'.png')
def drip():
    rr=random.Random(12); W=9.0; x=-W/2-.3; caps=[(-W,0,.90,W,0,.90,.66,.66)]
    while x<W/2+.4:
        l=(.12+.95*rr.random()**1.7); r=.105+.075*rr.random(); caps.append((x,-.22,.40,x,-.30,.08,r*2.3,r*1.35)); caps.append((x,-.34,.1,x,-.36,-l,r*1.15,r*.72)); caps.append((x,-.36,-l,x,-.36,-l-.03,r*1.12,r*1.12)); x+=.30+.24*rr.random()
    lo=(-W/2-.2,-1.0,-1.45); hi=(W/2+.2,.1,.75); d=.021; o=field(lo,hi,d,caps,[0]*12,.20)
    reset(1800,380,40); world('#8a7868',.25); area((-2,-6,6),(0,0,0),7,900,'#fff0dc',3); area((7,-4,1),(0,0,0),2,300,'#ffcf96',5); area((-7,-3,0),(0,0,0),2,240,'#ffd2de',5)
    cam((0,-10,0-.45),(0,0,-.45),ortho=W); surf(o,lo,d,choc()); shoot(T+'drip.png')
def boxx():
    import box as B
    n=3; w=4.0; h=(n+.8)*math.sin(B.EL)+1.75*math.cos(B.EL)+.1; px=240
    B.sc(w,h,px,44); B.cm(w,h,.55); B.base(3,3,B.leather('l','#6b0f28',True)); shoot(T+'bx_base.png')
    B.sc(w,h,px,44); B.cm(w,h,.55); B.lid(3,3,B.leather('l','#6b0f28',True)); shoot(T+'bx_lid.png')
    B.sc(w,h,px,40); B.cm(w,h,.55); B.two(lambda m:B.ribbon(3,3,m),T+'bx_rib')
if __name__=='__main__':
    if 'frontonly' in sys.argv: PARTS=('fr',); sys.argv.remove('frontonly')
    if 'fullonly' in sys.argv: PARTS=('all',); sys.argv.remove('fullonly')
    for a in sys.argv[1:]:
        k,_,v=a.partition(':'); only=v.split(',') if v else None
        {'splash':lambda:splash([int(x) for x in only] if only else None),'bon':bonb,'items':lambda:items(only),'drip':drip,'box':boxx}[k]()
    print('ALLDONE')
