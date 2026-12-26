import sys; sys.path.insert(0,'/tmp/bl'); from lib import *; import box
EL=math.radians(38); W_,H_,PX=4.5,3.6,150; T='/tmp/bl/kt/'; os.makedirs(T,exist_ok=True)
def sc(spp=56,w=W_,h=H_,cx=0):
    box.sc(w,h,PX,spp); dim(); box.cm(w,h,.45,cx)
C0='#3a1a10'
def dim():
    for o in bpy.context.scene.objects:
        if o.type=='LIGHT' and o.location.y>4: o.data.energy=70; o.location=(-2.5,5,8)
def swap(m):
    for o in bpy.context.scene.objects:
        if o.type in('MESH','CURVE') and o.data.materials and o.data.materials[0].name.startswith('S'): o.data.materials.clear(); o.data.materials.append(m)
def drops(cx,cy,n,rx,ry,z,seed=4):
    m=mat('dr','#2a120a',.22,coat=.9,coatr=.04); random.seed(seed)
    for i in range(n):
        a=random.random()*6.28; r=math.sqrt(random.random()); x,y=cx+rx*r*math.cos(a),cy+ry*r*math.sin(a); zz=z+.20*(1-r*r)*(.5+random.random()*.5)
        o=lathe([(0,0),(.10,0),(.115,.025),(.10,.065),(.055,.10),(.022,.135),(0,.15)],24,m,'d'); o.location=(x,y,zz); o.rotation_euler=(random.random()*.9-.45,random.random()*.9-.45,random.random()*6); k=.8+random.random()*.3; o.scale=(k,k,k)
# 1 base (open box with crinkled gold paper) and lid
for nm,f in(('base',0),('lid',1)):
    sc(); m=box.leather('l',C0)
    if f: box.lid(3,2,m)
    else:
        W,H=3.36,2.36; t=.09; h=.72; rbox((W+2*t,H+2*t,.12),(0,0,.06),m,.05); g=box.gold()
        for s in(-1,1): rbox((W+2*t,t,h),(0,s*(H/2+t/2),h/2),m,.035); rbox((t,H+2*t,h),(s*(W/2+t/2),0,h/2),m,.035); rbox((W+2*t+.012,.03,.035),(0,s*(H/2+t),h-.10),g,.012); rbox((.03,H+2*t+.012,.035),(s*(W/2+t),0,h-.10),g,.012)
        rbox((W,H,.05),(0,0,.20),mat('tray','#c99a45',.38,metal=1,bump=14,bumpk=.10),.02)
    shoot(T+nm+'.png')
# 2 silicone mould with six domes + chocolate drops
sc(); m=mat('sil','#e889a8',.42,sss=.5,sssr=(1,.5,.5),scale=.1,coat=.15); rbox((1.75,1.25,.10),(-.72,.25,.55),m,.05,seg=5)
for i in range(3):
    for j in range(2):
        o=lathe([(.20,.0),(.235,.03),(.225,.06),(.21,.05)]+[(.21*math.cos(k/10*1.57),.05-.0-.20*math.sin(k/10*1.57)) for k in range(1,11)],48,mat('hole','#b85a7c',.45,sss=.3),'c'); o.location=(-.72+(i-1)*.54,.25+(j-.5)*.56,.59)
drops(.98,.25,62,.55,.42,.42); drops(-.1,-.75,14,.75,.12,.42,8); shoot(T+'mould.png')
# 3 warmer with a candle, a bowl of melted chocolate
sc(); cer=mat('cer','#f4ead9',.25,coat=.8,sss=.1); 
o=lathe([(.62,0),(.66,.02),(.60,.35),(.52,.62),(.50,.66),(.47,.65),(.50,.58),(.56,.33),(.60,.05)],96,cer,'st'); o.location=(-.62,.18,.35)
o=lathe([(0,.56),(.30,.56),(.62,.70),(.78,.92),(.80,.97),(.755,.96),(.60,.76),(.30,.64),(0,.63)],96,cer,'bowl'); o.location=(-.62,.18,.35)
ch=mat('mel','#35170b',.07,coat=1,coatr=.01); o=lathe([(0,.875)]+[(x/30*.69,.875+.003*math.sin(x*.35)) for x in range(1,31)],96,ch,'mel'); o.location=(-.62,.18,.35)
for a in(-1.9,-1.2,-.5,.3):
    x,y=math.cos(a)*.80-.62,math.sin(a)*.80+.18
hol=mat('hol','#3a1a10',.8); fl=mat('fl','#ffb54a',.5,emit='#ffb040',emitk=5); sphere((-.62,-.40,.72),1,hol,(.16,.03,.17)); sphere((-.62,-.44,.70),1,fl,(.045,.02,.10))
st=mat('steel','#d9d4cc',.18,metal=1)      # dipping fork with a strawberry
tube([(1.55,-.55,.55),(1.1,-.1,.75),(.75,.25,.95),(.5,.5,1.05)],.028,st)
sb=lathe([(0,0),(.07,.02),(.16,.12),(.20,.26),(.17,.36),(.08,.41),(0,.42)],64,mat('sb','#c3122a',.3,coat=.6,sss=.3,sssr=(1,.2,.1),bump=34,bumpk=.9),'sb'); sb.location=(1.05,.55,.52); sb.rotation_euler=(-1.0,.35,.4); sb2=sb.copy(); sb2.location=(1.42,.32,.50); sb2.rotation_euler=(-1.3,-.4,-.7); bpy.context.collection.objects.link(sb2)
gr=mat('gr','#4f8f35',.6)
for q,(lx,ly,lz) in enumerate(((1.10,.88,.68),(1.33,.66,.64))):
    for k in range(6): a=k/6*6.28; o=sphere((lx+.07*math.cos(a),ly,lz+.07*math.sin(a)),1,gr,(.07,.02,.03),seg=16); o.rotation_euler=(0,-a,0)
ck=mat('ck','#d9a35c',.75,bump=18,bumpk=.5,noise=(5,'#b97a38',.4,.7))
for i in range(4): o=lathe([(0,0),(.27,0),(.30,.03),(.30,.07),(.27,.10),(0,.105)],64,ck,'ck',lambda a:1+.03*math.cos(20*a)); o.location=(.85+.27*i,-.62+.03*i,.40+.06*i); o.rotation_euler=(.35,.25+.05*i,0)
shoot(T+'warmer.png')
# 4 a filling cup: glass/paper cup plus tinted content (smooth sauce, chopped pieces)
def cupsc(spp=56): box.sc(1.5,1.5,170,spp); dim(); box.cm(1.5,1.5,.42)
cupsc(); pc=mat('pc','#f6eedf',.55,sss=.1); lathe([(0,0),(.40,0),(.42,.02),(.53,.62),(.555,.65),(.54,.67),(.515,.65),(.41,.05),(0,.05)],96,pc,'cup'); o=lathe([(.462,.22),(.472,.22),(.508,.42),(.498,.42)],96,box.gold(),'bnd'); shoot(T+'cup.png')
for kind in('sauce','bits'):
    cupsc(); m=mat('S','#d4d4d4',.5,spec=0,sss=.3,sssr=(1,1,1),scale=.08)
    if kind=='sauce': o=lathe([(0,.60)]+[(x/40*.50,.60+.004*math.sin(x*.25)) for x in range(1,41)],96,m,'sa')
    else:
        random.seed(6)
        for i in range(190):
            a=random.random()*6.28; r=.46*math.sqrt(random.random()); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.05+.035*random.random(),location=(r*math.cos(a),r*math.sin(a),.55+.16*(1-(r/.46)**2)*random.random()+.02),rotation=[random.random()*6 for _ in range(3)]); o=bpy.context.object; o.scale=(1,.72,.6); add(o,m,smooth=False)
    shoot(T+kind+'_s.png'); swap(mat('G','#000000',.12 if kind=='sauce' else .35,coat=1 if kind=='sauce' else .3,coatr=.02 if kind=='sauce' else .2)); shoot(T+kind+'_g.png')
print('ALLDONE')
