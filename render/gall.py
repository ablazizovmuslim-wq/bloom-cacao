import sys; sys.path.insert(0,'/tmp/bl'); import girl; from lib import *
J=[]
for n,(e,m) in enumerate((('open','smile'),('closed','smile'),('open','talk'))): J.append((f'idle{n}','idle',e,m,(0,0),0,.05))
for n,(e,m) in enumerate((('open','open'),('closed','open'),('open','smile'))): J.append((f'point{n}','point',e,m,(-.7,.1),0,.06))
for n,(e,m) in enumerate((('open','smile'),('closed','smile'),('open','talk'))): J.append((f'think{n}','think',e,m,(.5,.55),0,-.07))
for n in range(5): J.append((f'wave{n}','wave','open','open',(0,0),(-.25+n*.125),.05))
for n in range(5): J.append((f'cheer{n}','cheer','happy','open',(0,0),(-.25+n*.125),(-.05+.025*n)))
for name,p,e,m,l,t,ti in J:
    girl.stage(480,600,56); girl.build(p,e,m,l,t,ti); shoot(f'/tmp/bl/gf/{name}.png')
print('ALLDONE')
