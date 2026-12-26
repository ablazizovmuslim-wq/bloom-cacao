# the same tinting that the browser will do
import numpy as np, sys
from PIL import Image
def lin(h): h=h.lstrip('#'); c=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def L(p): a=np.asarray(Image.open(p).convert('RGBA')).astype(float)/255; g=a[...,:3].mean(-1); return np.where(g<=.04045,g/12.92,((g+.055)/1.055)**2.4),a[...,3]
def out(c,a): c=np.clip(c,0,1); s=np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055); return Image.fromarray((np.dstack([s,a])*255).astype('uint8'),'RGBA')
def layer(id,l,tint,O='/tmp/bl/bn/',k=1.25,gk=1.0):
    S,a=L(f'{O}{id}_{l}_s.png' if l!='air' else O+'air_s.png'); G,_=L(f'{O}{id}_{l}_g.png' if l!='air' else O+'air_g.png'); return out(S[...,None]*lin(tint)*k+G[...,None]*gk,a)
if __name__=='__main__':
    W=Image.new('RGBA',(1500,900),(24,16,12,255)); id=sys.argv[1]
    sh='#3b2216'; h=Image.open(f'/tmp/bl/bn/{id}_top_s.png').size
    y=[470,330,190,20,-120]
    def stack(x,ys,top):
        for l,t,yy in(('base',sh,ys[0]),('cream','#cfe0b0',ys[1]),('jam','#b3123b',ys[2]),('front',sh,ys[0]),('top',top,ys[3]),('dust','#c2185b',ys[3])): W.alpha_composite(layer(id,l,t),(x,max(0,yy))) if yy>=0 else None
    stack(0,[480,370,260,90],'#c2185b'); stack(500,[300,283,250,238],'#3b2216'); 
    W.alpha_composite(layer(id,'air','#e6c277'),(1000,0)); W.alpha_composite(layer(id,'cream','#b98a5a'),(1000,300)); W.alpha_composite(layer(id,'jam','#d9a52b'),(1000,480))
    W.convert('RGB').save('/tmp/bl/cv.png'); print(h)
