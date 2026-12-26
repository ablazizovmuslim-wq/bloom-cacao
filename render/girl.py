import sys; sys.path.insert(0,'/tmp/bl'); from lib import *
import numpy as np
from skimage.measure import marching_cubes
# ---------- signed distance helpers (front of the character looks to -y) ----------
def ell(P,c,r): 
    q=(P-np.array(c))/np.array(r); k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/np.array(r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
def sph(P,c,r): return np.linalg.norm(P-np.array(c),axis=-1)-r
def cap(P,a,b,r1,r2=None):
    a=np.array(a,float); b=np.array(b,float); r2=r1 if r2 is None else r2; ab=b-a; t=np.clip(((P-a)@ab)/max(ab@ab,1e-9),0,1); return np.linalg.norm(P-(a+t[...,None]*ab),axis=-1)-(r1+(r2-r1)*t)
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def ss_(a,b,k): h=np.clip(.5-.5*(a+b)/k,0,1); return a*(1-h)+(-b)*h+k*h*(1-h)     # a minus b
def si(a,b,k): return -su(-a,-b,k)
def surf(f,lo,hi,d,m,name,col=None):
    ax=[np.arange(lo[i],hi[i]+d,d) for i in range(3)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); v=f(G)
    if v.min()>0 or v.max()<0: raise Exception(name)
    V,F,_,_=marching_cubes(v,0,spacing=(d,d,d)); V=V+np.array(lo)
    o=mesh(name,V.tolist(),F[:,::-1].tolist(),m)
    if col is not None:
        C_=col(V); a=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([C_,np.ones((len(C_),1))],1).astype(np.float32).ravel())
    s=o.modifiers.new('sm','SMOOTH'); s.factor=.5; s.iterations=3
    return o
def L3(h): return np.array(lin(h)[:3])
def mixc(a,b,t): return a*(1-t[:,None])+b*t[:,None]
def vcol(m):
    nt=m.node_tree; a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'; nt.links.new(a.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); return m
def gs(x,s): return np.exp(-(x/s)**2)

EX,EY,EZ,ER=.37,-.545,.045,.335     # eyes
RES=.014
def build(pose='idle',eyes='open',mouth='smile',look=(0,0),t=0.,tilt=0.):
    skin=vcol(mat('skin',rough=.42,sss=.35,sssr=(1,.35,.2),scale=.09,coat=.12,coatr=.35,spec=.35))
    hairm=mat('hair','#2b150c',.46,coat=.18,coatr=.3,spec=.5,sheen=.25,sheencol='#b5763f'); hb=hairm.node_tree
    wv=hb.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value=17; wv.inputs['Distortion'].default_value=3.2; wv.inputs['Detail'].default_value=3; wv.bands_direction='Y'
    bn=hb.nodes.new('ShaderNodeBump'); bn.inputs['Strength'].default_value=.55; bn.inputs['Distance'].default_value=.03; hb.links.new(wv.outputs[1],bn.inputs['Height']); hb.links.new(bn.outputs[0],hb.nodes['Principled BSDF'].inputs['Normal'])
    white=mat('jacket','#f3e6cf',.75,sheen=.35,bump=60,bumpk=.08); brown=mat('apron','#4a2415',.62,sheen=.5,sheencol='#c98a5a',bump=80,bumpk=.12)
    gold=mat('gold','#e8b651',.22,metal=1); lash=mat('lash','#150a07',.5); brow=mat('brow','#2e180f',.7)
    # ---------------- head ----------------
    op={'smile':0,'open':1,'talk':.55}[mouth]
    MZ=-.47
    def head(P):
        d=ell(P,(0,.10,.32),(.97,.98,.93)); d=su(d,ell(P,(0,-.14,-.22),(.70,.73,.74)),.32)
        d=su(d,sph(P,(0,-.64,-.80),.125),.24)
        X=np.abs(P[...,0:1]); Q=np.concatenate([X,P[...,1:]],-1)
        d=su(d,sph(Q,(.385,-.56,-.27),.265),.24)
        shut=eyes in('closed','happy'); d=ss_(d,ell(Q,(EX,-.93,EZ+(.0 if shut else .035)),(.25,.10,.20) if shut else (.27,.16,.215)),.13)
        d=su(d,ell(P,(0,-.955,-.175),(.072,.085,.062)),.10); d=su(d,cap(P,(0,-.86,.05),(0,-.93,-.15),.03),.12)
        # ears
        d=su(d,ell(Q,(.95,.08,-.10),(.075,.13,.2)),.06)
        # neck
        d=su(d,cap(P,(0,.08,-.7),(0,.10,-1.6),.20,.25),.16)
        w=.235+.03*op
        # lips: a smiling bow; the mouth line is an arc
        zc=lambda x: MZ-.02+ (1.5 if not op else 1.0)*x*x
        zz=P[...,2]-zc(P[...,0]); in_=np.clip(1-(P[...,0]/w)**2,0,1)
        yf=-.845+.55*P[...,0]**2
        up=np.sqrt((zz-.030-.03*op)**2*1.3+(P[...,1]-yf)**2)-.036*np.sqrt(in_)
        lo=np.sqrt((zz+.040+.17*op*np.sqrt(in_))**2+(P[...,1]-yf+.004)**2)-.045*np.sqrt(in_)
        d=np.where(in_>0,su(d,up,.035),d); d=np.where(in_>0,su(d,lo,.035),d)
        if op:
            hole=np.maximum(np.maximum(zz-.028-.03*op, -(zz+.045+.17*op*np.sqrt(in_))),np.maximum(P[...,1]+.55,np.abs(P[...,0])-w*.95)); d=ss_(d,hole,.02)
        else:
            g=np.sqrt((zz)**2+(P[...,1]-yf+.033)**2)-.013*np.sqrt(in_)-.006; d=np.where(np.abs(P[...,0])<w*1.2,ss_(d,g,.02),d)
        return d
    def hcol(V):
        x,y,z=V.T; c=np.tile(L3('#eeb795'),(len(V),1)); ax=np.abs(x)
        c=mixc(c,L3('#e5806f'),.62*gs(np.hypot(ax-.50,(z+.27)*1.25),.24)*(y<-.2)); c=mixc(c,L3('#e08a72'),.35*gs(np.hypot(x,z+.17),.10)*(y<-.7))
        c=mixc(c,L3('#b9684f'),.35*gs(np.hypot(ax-EX,(z-EZ-.20)*1.7),.24)*(y<-.4))
        w=.245+.03*op; zz=z-(MZ-.02+(1.5 if not op else 1.0)*x*x); inn=np.clip(1-(x/w)**2,0,1)**.5
        l=np.clip((.074*inn+.03*op-np.abs(zz-.03*op+.004) if not op else np.maximum(.052*inn-np.abs(zz-.062),.062*inn-np.abs(zz+.045+.17*inn*op)))/.018,0,1)*(y<-.70)
        c=mixc(c,L3('#c4384c'),.92*l); ins=(y>-.785+.3*x*x)&(y<-.5)&(np.abs(x)<w*.93)&(zz<.022+.03*op)&(zz>-.05-.17*op*inn) if op else np.zeros(len(V),bool); c[ins]=L3('#5a1018'); return c
    H=[surf(head,(-1.15,-1.15,-1.65),(1.15,1.2,1.35),RES,skin,'head',hcol)]
    if op:
        teeth=mat('teeth','#fbf6ee',.25,coat=.5); H.append(surf(lambda P:np.maximum(ell(P,(0,-.60,MZ+.02),(.20+.03*op,.20,.075)),P[...,2]-(MZ+.05)),(-.3,-.85,MZ-.1),(.3,-.3,MZ+.12),.012,teeth,'teeth'))
        H.append(sphere((0,-.60,MZ-.17*op),.13,mat('tong','#d2525f',.4,coat=.4,sss=.3),(1.05,1,.5)))
    # ---------------- eyes ----------------
    em=bpy.data.materials.new('eye'); em.use_nodes=True; nt=em.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.08; b.inputs['Coat Weight'].default_value=.12; b.inputs['Coat Roughness'].default_value=.08; b.inputs['Specular IOR Level'].default_value=.2
    tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'],sx.inputs[0]); cx=nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(sx.outputs[0],cx.inputs[0]); nt.links.new(sx.outputs[1],cx.inputs[1]); ln=nt.nodes.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; nt.links.new(cx.outputs[0],ln.inputs[0])
    dv=nt.nodes.new('ShaderNodeMath'); dv.operation='DIVIDE'; dv.inputs[1].default_value=ER; nt.links.new(ln.outputs['Value'],dv.inputs[0]); r=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(dv.outputs[0],r.inputs[0]); cr=r.color_ramp
    st=[(0,'#050201'),(.33,'#050201'),(.37,'#2a1207'),(.50,'#6b3514'),(.60,'#8a4d22'),(.66,'#1d0c05'),(.70,'#1d0c05'),(.735,'#fbf7f2'),(1,'#f1dfd4')]
    cr.elements[0].position=0; cr.elements[0].color=lin(st[0][1]); cr.elements[1].position=1; cr.elements[1].color=lin(st[-1][1])
    for p,c in st[1:-1]: e=cr.elements.new(p); e.color=lin(c)
    nt.links.new(r.outputs[0],b.inputs['Base Color']); nt.links.new(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.12
    hl=mat('hl','#ffffff',.3,emit='#ffffff',emitk=1.6)
    lidm=vcol(mat('lid',rough=.4,sss=.25,sssr=(1,.35,.2),scale=.06,coat=.15,coatr=.3))
    for s in (-1,1):
        c=Vector((s*EX,EY,EZ)); shut=eyes in('closed','happy')
        o=sphere(c,ER*(.9 if shut else 1),em,seg=64); g=Vector((look[0]*.45-s*.03,-1,look[1]*.45)).normalized(); o.rotation_euler=g.to_track_quat('Z','Y').to_euler(); H.append(o)
        if eyes!='happy' and eyes!='closed':
            for (hx,hz,hr) in ((-.085,.085,.052),(.075,-.085,.024),(-.03,.035,.014)):
                q=c+Vector((hx+look[0]*.12,0,hz+look[1]*.12)); dd=math.sqrt(max(ER**2-(q.x-c.x)**2-(q.z-c.z)**2,0)); q.y=c.y-dd-.004; h=sphere(q,hr,hl,(1,.25,1),seg=20); H.append(h)
        # lids as sphere patches; opening: upper / lower curves in angles
        A=1.02
        def vu(u): k=max(0,1-(abs(u)/A)**2.2); return .50*k**.6+.13*(u*s)
        def vl(u): k=max(0,1-(abs(u)/A)**2.4); return -.50*k**.75+.13*(u*s)
        if eyes=='closed': VU=lambda u:-.34*max(0,1-(abs(u)/A)**2)**.8+.10*u*s; VL=lambda u:VU(u)-.012
        elif eyes=='happy': VU=lambda u:.30*max(0,1-(abs(u)/A)**2)**.9-.12+.06*u*s; VL=lambda u:VU(u)-.012
        else: VU,VL=vu,vl
        shut=eyes in('closed','happy'); R=ER-.012 if shut else ER+.012
        pt=lambda u,v,R_:(c.x+R_*math.sin(u)*math.cos(v),c.y-R_*math.cos(u)*math.cos(v),c.z+R_*math.sin(v))
        for up in (1,-1):
            nu,nv=48,14; V=[];F=[]
            for i in range(nu+1):
                u=-1.25+2.5*i/nu; e=VU(max(-A,min(A,u))) if up>0 else VL(max(-A,min(A,u))); V.append(pt(u,e,R-.045)); V.append(pt(u,e,R-.004))
                for j in range(1,nv+1): q=j/nv; V.append(pt(u,e+up*(.03+(1.42-(e*up))*q),R+(.010 if up>0 else .0)*math.sin(min(1,q*4)*math.pi/2)-(.0 if up>0 else .03*q)))
            k=nv+2
            for i in range(nu):
                for j in range(k-1): F.append((i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1))
            o=mesh('lid',V,F,lidm); a=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT')
            base=L3('#eeb795'); sh=L3('#c98068') if up>0 else L3('#e8a688'); cc=[]
            for i in range(nu+1):
                for j in range(k): q=max(0,1-j/6); cc+= list(base*(1-q*.75)+sh*q*.75)+[1]
            a.data.foreach_set('color',cc); H.append(o)
        # lash line + lashes
        us=[-1.0+2.08*i/22 if s>0 else 1.0-2.08*i/22 for i in range(23)]
        P=[pt(u,VU(max(-A,min(A,u)))+.012,R+.012) for u in us]; out=Vector(P[-1]); P.append(tuple(out+Vector((s*.075,.03,.055)))); H.append(tube(P,.019,lash,radii=[.35+.95*(i/23) for i in range(23)]+[.15]))
        for i in range(7,23,3):
            p=Vector(P[i]); f=i/22; e=p+Vector((s*(.02+.075*f),-.055+.03*f,.075+.02*f)); m_=(p+e)/2+Vector((s*.012,-.018,-.008)); H.append(tube([tuple(p),tuple(m_),tuple(e)],.0085,lash,radii=[1,.8,.12]))
        if eyes=='open': 
            P=[pt(u,VL(max(-A,min(A,u)))-.01,R+.006) for u in us[6:]]; H.append(tube(P,.006,mat('ll','#6b3425',.6),radii=[.2]+[1]*(len(P)-2)+[.3]))
        # brow
        lift={'think':.05*s,'cheer':.05}.get(pose,.0); B=[]
        for i in range(9): f=i/8; x=.17+.47*f; z=EZ+.398+.060*math.sin(f*2.6)-.048*f+lift; yb=-math.sqrt(max(.05,1-((x)/.99)**2-((z-.30)/1.0)**2))*.99+.06; B.append((s*x,yb-.045,z))
        H.append(tube(B,.024,brow,radii=[.5,.95,1.1,1.1,1,.9,.7,.45,.1]))
    # ---------------- hair ----------------
    def hair(P):
        X=np.abs(P[...,0:1]); Q=np.concatenate([X,P[...,1:]],-1)
        d=ell(P,(0,.13,.33),(1.035,1.05,1.0)); d=su(d,ell(Q,(.80,.32,-.33),(.24,.48,.50)),.2)
        face=ell(Q,(0,-1.12,-.06),(.90,.90,.92)); face=su(face,ell(Q,(.48,-1.0,-.5),(.52,.80,.75)),.1)
        d=ss_(d,face,.05); part=np.maximum(np.abs(P[...,0])-.012,-(P[...,2]-.6)); d=ss_(d,part-.004,.03)
        d=d+.007*np.sin(38*(P[...,1]*.8+P[...,2]*.45+.35*np.abs(P[...,0]))); return d
    H.append(surf(hair,(-1.25,-1.2,-1.0),(1.25,1.35,1.5),.022,hairm,'hair'))
    for s in (-1,1):   # soft side locks framing the face
        for k,(x0,x1,x2,w) in enumerate(((.05,.58,.93,.085),(.10,.66,.955,.075),(.16,.74,.98,.065))):
            H.append(tube([(s*x0,-.70-.02*k,1.08),(s*x1*.78,-.84,.98),(s*x1*1.08,-.82,.72),(s*x2*.96,-.66,.28),(s*x2*1.01,-.45,-.08),(s*(x2*.985),-.38,-.42+.05*k),(s*(x2*.93),-.42,-.62+.08*k)],w,hairm,radii=[.5,1.1,1.15,1,.75,.5,.06]))
    # ---------------- cap (doʻppi) ----------------
    im=bpy.data.images.load('/tmp/bl/doppi.png'); cm=mat('cap','#ffffff',.7,sheen=.4,bump=120,bumpk=.12); nt=cm.node_tree; tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=im; nt.links.new(tx.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
    def sq(a,k=.13): return 1+k*math.cos(4*a)**2*0+k*(abs(math.cos(2*a))**1.5)*0+k*(1-abs(math.sin(2*a)))*-.0
    n=128; prof=[(.80,0,0),(.812,.02,.02),(.80,.20,.33),(.775,.36,.60),(.74,.41,.68),(.60,.46,.76),(.35,.515,.88),(0,.56,1)]; V=[];F=[];U=[]
    for r_,z,v in prof:
        for i in range(n+1):
            a=i/n*2*math.pi; p=4.0; f=(abs(math.cos(a+math.pi/4))**p+abs(math.sin(a+math.pi/4))**p)**(-1/p); f=1+(f-1)*.42*(1-.0*v); V.append((math.cos(a)*r_*f,math.sin(a)*r_*f,z)); U.append((i/n*4,v))
    m=n+1
    for j in range(len(prof)-1):
        for i in range(n): F.append((j*m+i,j*m+i+1,(j+1)*m+i+1,(j+1)*m+i))
    o=mesh('cap',V,F,cm); uv=o.data.uv_layers.new(name='UVMap')
    for l in o.data.loops: uv.data[l.index].uv=U[l.vertex_index]
    ss=o.modifiers.new('s','SUBSURF'); ss.levels=ss.render_levels=1; o.location=(0,.15,.955); o.rotation_euler=(-.10,0,0); o.scale=(1.06,1.06,1.0); H.append(o)
    e=lathe([(.80,-.02),(.835,0),(.80,.025)],128,gold,'edge',lambda a:1+(((abs(math.cos(a+math.pi/4))**4+abs(math.sin(a+math.pi/4))**4)**(-1/4))-1)*.42); e.location=o.location; e.rotation_euler=o.rotation_euler; e.scale=o.scale; H.append(e)
    for s in (-1,1): H.append(sphere((s*1.0,-.03,-.33),.05,gold)); H.append(sphere((s*1.0,-.035,-.43),.038,mat('ruby','#b3123b',.1,coat=1)))
    for o in H:   # head tilt
        o.parent=None
    hp=bpy.data.objects.new('hp',None); bpy.context.collection.objects.link(hp); hp.location=(0,.1,-1.1)
    bpy.context.view_layer.update()
    for o in H: o.parent=hp; o.matrix_parent_inverse=hp.matrix_world.inverted()
    hp.rotation_euler=(0,tilt,0); hp.location.z-=.17
    # ---------------- braids (follow the head only a little) ----------------
    rib=mat('rib','#b3123b',.35,sheen=.6,coat=.3)
    for s in (-1,1):
        path=[Vector(p) for p in ((s*.90,.10,-.58),(s*1.0,-.05,-.95),(s*.96,-.30,-1.33),(s*.80,-.60,-1.75),(s*.70,-.74,-2.25),(s*.68,-.76,-2.72))]
        def at(f): f=f*(len(path)-1); i=min(int(f),len(path)-2); u=f-i; p0=path[max(i-1,0)]; p1=path[i]; p2=path[i+1]; p3=path[min(i+2,len(path)-1)]; return .5*((2*p1)+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3)
        N=24
        for i in range(N):
            f=i/N; p=at(f); q=at(f+.02); d=(q-p).normalized(); side=d.cross(Vector((0,-1,0))).normalized(); k=1 if i%2 else -1; w=.185*(1-.45*f)
            z=(d*.62+side*(-k)*.62).normalized(); o=sphere(p+side*k*w*.44+Vector((0,-.03,0)),1,hairm,(w*.66,w*.74,w*1.22),seg=32); o.rotation_euler=z.to_track_quat('Z','Y').to_euler()
        p=at(.985); sphere(p,.1,rib,(1,1,.62)); 
        for k in(-1,1): o=sphere(p+Vector((k*.12,-.04,.02)),.1,rib,(1.15,.45,.7)); o.rotation_euler=(0,-k*.35,0)
        tube([tuple(p),tuple(p+Vector((0,-.02,-.16))),tuple(p+Vector((s*.02,0,-.32))),tuple(p+Vector((s*.05,.02,-.46)))],.085,hairm,radii=[.7,1.15,.85,.05])
    # ---------------- body ----------------
    def torso(P):
        X=np.abs(P[...,0:1]); Q=np.concatenate([X,P[...,1:]],-1)
        d=ell(P,(0,.12,-2.02),(.70,.46,.72)); d=su(d,cap(Q,(0,.12,-1.55),(.60,.13,-1.66),.24,.235),.22); d=su(d,ell(P,(0,.12,-2.72),(.58,.42,.55)),.3); d=su(d,ell(P,(0,.12,-3.45),(.80,.55,.62)),.35); d=su(d,ell(Q,(.27,-.22,-2.05),(.27,.22,.26)),.16); return d
    surf(torso,(-1.1,-.75,-4.1),(1.1,.85,-1.2),.03,white,'torso')
    surf(lambda P:np.maximum(np.maximum(torso(P)-.035,np.abs(P[...,0])-np.where(P[...,2]>-2.55,.40+.10*np.clip((-1.72-P[...,2])/.8,0,1),.70)+.0),np.maximum(P[...,2]+1.78,P[...,1]-.08)),(-1.0,-.85,-4.1),(1.0,.2,-1.6),.022,brown,'apron')
    surf(lambda P:np.maximum(torso(P)-.055,np.abs(P[...,2]+2.66)-.055),(-1.0,-.85,-2.8),(1.0,.85,-2.5),.02,gold,'belt')
    for s in (-1,1): tube([(s*.36,-.42,-1.80),(s*.38,-.30,-1.55),(s*.36,-.05,-1.36),(s*.30,.22,-1.36)],.045,brown)
    for s in (-1,1):   # collar
        tube([(s*.0,-.215,-1.50),(s*.14,-.19,-1.42),(s*.27,-.05,-1.36),(s*.30,.14,-1.33),(s*.20,.34,-1.32),(0,.40,-1.32)],.075,white)
    sphere((0,-.30,-1.56),.04,gold)
    # lotus emblem
    for a,l in ((0,.2),(.5,.18),(-.5,.18),(1.0,.15),(-1.0,.15)):
        c=Vector((0,-.515,-2.18)); d=Vector((math.sin(a),0,math.cos(a))); o=sphere(c+d*l*.5+Vector((0,.012*abs(a),0)),1,gold,(l*.23,.018,l*.52),seg=24); o.rotation_euler=(0,a,0)
    # ---------------- arms ----------------
    def hand(W,dr,pn,kind,s):   # W wrist, dr direction of fingers, pn palm normal
        dr=Vector(dr).normalized(); pn=Vector(pn); pn=(pn-dr*pn.dot(dr)).normalized(); sd=dr.cross(pn).normalized()*(1)    # thumb side = sd*s2
        W=Vector(W); f=lambda a,b,c:tuple(W+dr*a+sd*b+pn*c); th=1
        F=[]
        if kind=='open': 
            for b,a,l in ((-.115,.30,.20),(-.04,.33,.25),(.04,.33,.24),(.11,.29,.19)): F.append((f(a-.06,b,0),f(a+l,b*1.55,.01),.047,.038))
            T=[(f(.10,-.13,.02),f(.22,-.26,.04),.05,.045),(f(.22,-.26,.04),f(.33,-.30,.05),.045,.036)]
        elif kind=='point':
            F.append((f(.26,-.10,0),f(.60,-.10,.0),.05,.037))
            for b in (-.02,.055,.12): F+= [(f(.27,b,0),f(.36,b,.07),.05,.048),(f(.36,b,.07),f(.25,b,.13),.047,.042)]
            T=[(f(.12,-.11,.05),f(.24,-.08,.14),.05,.045),(f(.24,-.08,.14),f(.30,.02,.16),.045,.04)]
        elif kind=='fist':
            for b in (-.11,-.035,.04,.11): F+= [(f(.26,b,0),f(.35,b,.07),.052,.05),(f(.35,b,.07),f(.23,b,.13),.049,.044)]
            T=[(f(.12,-.12,.06),f(.25,-.09,.15),.052,.047),(f(.25,-.09,.15),f(.29,.02,.17),.047,.042)]
        else: # cup: holds a bonbon
            for b,a in ((-.12,.28),(-.04,.31),(.04,.31),(.11,.28)): F+= [(f(a-.06,b,0),f(a+.10,b*1.2,.03),.047,.043),(f(a+.10,b*1.2,.03),f(a+.17,b*1.25,.12),.042,.035)]
            T=[(f(.10,-.14,.03),f(.20,-.24,.10),.05,.044),(f(.20,-.24,.10),f(.27,-.24,.18),.044,.036)]
        ax=np.array([dr,sd,pn])
        def hf(P):
            L=(P-np.array(W))@ax.T; d=ell(L,(.17,-.005,0),(.18,.165,.075)); d=su(d,cap(P,tuple(W-dr*.12),f(.06,0,0),.10,.10),.08)
            for a,b,r1,r2 in F: d=su(d,cap(P,a,b,r1,r2),.028)
            for a,b,r1,r2 in T: d=su(d,cap(P,a,b,r1,r2),.04)
            return d
        c=np.array(W+dr*.25); return surf(hf,tuple(c-.55),tuple(c+.55),.014,skin,'hand',lambda V:np.tile(L3('#eeb795'),(len(V),1)))
    def arm(s,E,W,dr,pn,kind):
        S=(s*.66,.12,-1.72); w=np.array(W,float); e=np.array(E,float); u=(w-e)/np.linalg.norm(w-e); end=tuple(w-u*.05)
        surf(lambda P:su(cap(P,S,E,.215,.175),cap(P,E,end,.175,.155),.06)+.006*np.sin(P@np.array((9,14,17)))*np.clip(1-np.linalg.norm(P-e,axis=-1)/.35,0,1),tuple(np.minimum(np.minimum(S,E),W)-.4),tuple(np.maximum(np.maximum(S,E),W)+.4),.026,white,'arm')
        a=Vector(tuple(w-u*.14)); b=Vector(tuple(w-u*.0)); tube([tuple(a),tuple(b)],.175,brown); 
        hand(tuple(w+u*.02),dr,pn,kind,s)
    w=math.sin(t*2*math.pi)
    def hold():   # her left hand (screen right) with a heart bonbon on the palm
        arm(1,(1.02,-.18,-2.42),(.80,-.80,-2.28),(-.35,-.75,.25),(0,.15,1),'cup')
        hb=heart(mat('hb','#a30f2e',.12,coat=1,coatr=.02,sss=.1)); hb.location=(.71,-1.06,-1.98); hb.rotation_euler=(1.42,.0,.12); hb.scale=(.19,.19,.19)
    if pose=='idle': arm(-1,(-1.02,.05,-2.45),(-.72,-.45,-2.75),(.35,-.35,-.1),(0,-.2,-1),'fist'); hold()
    elif pose=='wave': 
        dx=.16*w; arm(-1,(-1.18,-.10,-2.12),(-1.30-dx*.8,-.42,-1.36),(-.10-dx*2.2,-.12,1),(.0,-1,-.05),'open'); hold()
    elif pose=='point': arm(-1,(-1.10,-.25,-2.10),(-1.42,-.72,-1.72),(-.80,-.35,.42),(.1,-.6,-.8),'point'); hold()
    elif pose=='think': arm(-1,(-.98,-.45,-2.42),(-.40,-.98,-1.42),(.35,.10,1),(.2,.9,.1),'point'); arm(1,(1.02,-.10,-2.45),(.25,-.72,-2.52),(-1,-.05,.05),(0,1,.1),'fist')
    elif pose=='cheer':
        u=.10*w; arm(-1,(-1.22,-.05,-1.52+u*.5),(-1.36,-.22,-.72+u),(-.18,-.05,1),(.15,-1,0),'open'); arm(1,(1.22,-.05,-1.52+u*.5),(1.36,-.22,-.72+u),(.18,-.05,1),(-.15,-1,0),'openR')
def heart(m):
    cu=bpy.data.curves.new('h','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=.16; cu.bevel_depth=.30; cu.bevel_resolution=8; cu.resolution_u=24
    s=cu.splines.new('BEZIER'); P=[((0,-.72),(-.25,-.5),(.25,-.5)),((.72,.28),(.72,-.05),(.72,.62)),((0,.34),(.22,.72),(-.22,.72)),((-.72,.28),(-.72,.62),(-.72,-.05))]
    s.bezier_points.add(3)
    for b,(c,l,r) in zip(s.bezier_points,P): b.co=(*c,0); b.handle_left=(*l,0); b.handle_right=(*r,0)
    s.use_cyclic_u=True; o=bpy.data.objects.new('heart',cu); bpy.context.collection.objects.link(o); cu.materials.append(m); return o
def stage(w,h,spp):
    reset(w,h,spp); world('#b9a99a',.55)
    area((-3.2,-5,3.4),(0,0,-.4),2.6,420,'#fff1e2'); area((4,-4,1),(0,0,-.6),3,150,'#ffe3cf'); area((-3.6,3.5,2.6),(0,0,-.2),1.6,330,'#ffd9b0',4); area((3.8,3,2),(0,0,-.2),1.4,330,'#ffc6d8',4)
    cam((0,-15.5,.15),(0,0,-.86),lens=101)
if __name__=='__main__':
    a=dict(x.split('=') for x in sys.argv[1:]); stage(int(a.get('w',560)),int(a.get('h',700)),int(a.get('spp',40)))
    build(a.get('pose','idle'),a.get('eyes','open'),a.get('mouth','smile'),t=float(a.get('t',0)),tilt=float(a.get('tilt',0)),look=tuple(map(float,a.get('look','0,0').split(',')))); shoot(a.get('out','/tmp/bl/g.png'))
