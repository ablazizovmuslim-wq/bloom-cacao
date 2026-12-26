from PIL import Image
import os,sys
S='/home/claude/bloom-cacao/site/img/r/'; os.makedirs(S,exist_ok=True); B='/tmp/bl/'
def sv(im,n,q=82): im.save(S+n+'.webp',quality=q,method=6,alpha_quality=88); print(n,im.size,os.path.getsize(S+n+'.webp')//1024,'KB')
def gray(p,size=None):
    i=Image.open(p).convert('RGBA'); i=i.resize(size,Image.LANCZOS) if size else i; g=i.convert('RGB').convert('L'); return Image.merge('RGBA',(g,g,g,i.getchannel('A')))
def row(ims):
    w=Image.new('RGBA',(sum(i.width for i in ims),ims[0].height)); x=0
    for i in ims: w.paste(i,(x,0)); x+=i.width
    return w
what=sys.argv[1]
if what in('girl','all'):
    for n,k in(('idle',3),('point',3),('think',2),('wave',5),('cheer',5)):
        sv(row([Image.open(f'{B}gf/{n}{i}.png').convert('RGBA').crop((0,30,480,600)).resize((396,470),Image.LANCZOS) for i in range(k)]),'g_'+n,84)
if what in('box','all'):
    for n in('32','33','43'):
        for p in('std','premium'): 
            for k in('base','lid'): sv(Image.open(f'{B}bx/{k}_{n}_{p}.png').convert('RGBA'),f'{k}_{n}_{p}')
        sv(row([gray(f'{B}bx/rib_{n}_s.png'),gray(f'{B}bx/rib_{n}_g.png')]),f'rib_{n}',86)
    for k in('pista','bodom','malina','asal','qora','oq','moviy'): sv(Image.open(f'{B}bx/bb_{k}.png').convert('RGBA').resize((200,200),Image.LANCZOS),'bb_'+k)
if what in('bar','all'):
    sv(row([gray(B+'br/bar_s.png'),gray(B+'br/bar_g.png')]),'bar',86)
    for k in('pista','bodom','malina','mayiz','atirgul','oltin'): sv(Image.open(f'{B}br/{k}.png').convert('RGBA'),'t_'+k)
if what in('kit','all'):
    for k in('base','lid','mould','warmer'): sv(Image.open(f'{B}kt/{k}.png').convert('RGBA'),'k_'+k)
    sv(Image.open(B+'kt/cup.png').convert('RGBA'),'k_cup'); 
    for k in('sauce','bits'): sv(row([gray(f'{B}kt/{k}_s.png'),gray(f'{B}kt/{k}_g.png')]),'k_'+k,86)
if what in('bon','all'):
    Z=(418,326)
    for id in('dome','sphere','heart','square','flower','star','gem'):
        if not os.path.exists(f'{B}bn/{id}_dust_mir.png'): continue
        A=Image.new('RGBA',(Z[0]*6,Z[1]*7))
        for r,(l,ps) in enumerate((('base','sg'),('front','sg'),('cream','sg'),('jam','sg'),('syr','sg'),('top',('s','g','mir','splash','marble','ombre')),('dust',('s','g','mir')))):
            for c,p in enumerate(ps): A.paste(gray(f'{B}bn/{id}_{l}_{p}.png',Z),(c*Z[0],r*Z[1]))
        sv(A,'bn_'+id,80)
    sv(row([gray(f'{B}bn/air_{p}.png',Z) for p in('s','g','mir')]),'bn_air',82)
