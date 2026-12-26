# packs the welcome-clip pictures into light webp files (site/img/r/i_*.webp)
import sys; sys.path.insert(0,'/tmp/bl')
import numpy as np, cv2, os
from PIL import Image
from comp import L, lin, out
T='/tmp/bl/in/'; O=sys.argv[1]+'/'
def sv(im,n,q=82): im.save(O+n+'.webp',quality=q,alpha_quality=88,method=6); print(n,im.size,os.path.getsize(O+n+'.webp')//1024,'KB')
for n,p,q in(('i_sp','all',76),('i_sf','fr',74)):
    f=[Image.open(f'{T}sp_{p}_{i:02d}.png').convert('RGBA') for i in range(14)]; W=Image.new('RGBA',(760*7,1200))
    for i,x in enumerate(f): W.paste(x,(760*(i%7),600*(i//7)))
    sv(W,n,q)
def lay(n,tint,k=1.25,gk=1,tint2=None):
    S,a=L(T+n+'_s.png'); G,_=L(T+n+'_g.png'); c=lin(tint)[None,None]
    if tint2: M=np.asarray(Image.open(T+'b_top_splash.png').convert('L')).astype(float)[...,None]/255; c=c*(1-M)+lin(tint2)*M
    return out(S[...,None]*c*k+G[...,None]*gk,a)
sh='#3b2216'
sv(lay('b_base',sh,gk=.85),'i_base'); sv(lay('b_front',sh,gk=.85),'i_front'); sv(lay('b_cream','#c3d99a'),'i_cream'); sv(lay('b_jam','#b3123b'),'i_jam')
top=lay('b_top','#c2185b',tint2='#f0cd80'); top.alpha_composite(lay('b_dust','#c4143c')); sv(top,'i_top',84)
sv(Image.open(T+'bx_base.png').convert('RGBA'),'i_box'); sv(Image.open(T+'bx_lid.png').convert('RGBA'),'i_lid'); sv(lay('bx_rib','#e9bd62',1.35,.8),'i_rib')
K=['rasp','pist','bean','alm','petal1','petal2','leaf','drop']; W=Image.new('RGBA',(2048,512))
for i,k in enumerate(K):
    im=Image.open(f'{T}it_{k}.png').convert('RGBA'); W.paste(im,(256*i,0)); a=np.asarray(im).astype(np.float32); a[...,:3]*=a[...,3:]/255; b=cv2.GaussianBlur(cv2.resize(a,(150,150),interpolation=cv2.INTER_AREA),(0,0),5.5); b[...,:3]/=np.maximum(b[...,3:],1)/255
    t=Image.new('RGBA',(256,256)); t.paste(Image.fromarray(np.clip(b,0,255).astype('uint8'),'RGBA').resize((190,190),Image.BICUBIC),(33,33)); W.paste(t,(256*i,256))
sv(W,'i_it',80); sv(Image.open(T+'drip.png').convert('RGBA'),'i_drip',80)
