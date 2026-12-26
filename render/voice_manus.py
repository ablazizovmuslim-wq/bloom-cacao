# Shirin's present voice: 12 long recordings made in Manus (ready-made AI voice "Leda"), cut into lines (/tmp/mn/lines/<code>.wav).
# This step evens out the loudness, makes the mp3 files and writes site/js/voices.js.  usage: python voice_manus.py <lines folder> <site folder>
import json,subprocess,sys,os,numpy as np
SRC,SITE=sys.argv[1:3]; M=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'voice_map.json'))); DIR='voice/s2/'; L={'uz':set(),'ru':set()}; FAST={'ru_110':1.25}; lv=[]
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
def loud(x):
    e=(x[:len(x)//2400*2400].reshape(-1,2400)**2).mean(1); return 10*np.log10(e[e>e.max()*.02].mean())
for k,v in M.items():
    x=rd(f'{SRC}/{k}.wav'); g=float(np.clip(-15.6-loud(x),-9,8)); lv.append(loud(x)); f=f'{SITE}/{DIR}{v}.mp3'; os.makedirs(os.path.dirname(f),exist_ok=True); af=f'highpass=f=80,volume={g:.2f}dB,'+(f'atempo={FAST[k]},' if k in FAST else '')+'alimiter=limit=0.84:level=false,aresample=24000'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','48000','-ac','1','-i','-','-af',af,'-c:a','libmp3lame','-b:a','48k','-write_xing','0',f],input=x.tobytes(),check=True); d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout); lg,h=v.split('/')
    if not h.startswith('w_'): L[lg].add(f'{h}:{round(d*10)}')
def fnv(t):      # the same id as in site/js/voice.js
    x=2166136261
    for c in t: x=((x^ord(c))*16777619)&0xffffffff
    o=''
    while x: o='0123456789abcdefghijklmnopqrstuvwxyz'[x%36]+o; x//=36
    return o
import shutil
for lg,t in(('uz','Xush kelibsiz!'),('ru','Добро пожаловать!')):      # the welcome is also a sentence of its own
    a=f'{SITE}/{DIR}{lg}/w_d.mp3'; shutil.copy(a,f'{SITE}/{DIR}{lg}/{fnv(t)}.mp3'); L[lg].add(fnv(t)+':'+str(round(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',a],capture_output=True,text=True).stdout)*10)))
open(f'{SITE}/js/voices.js','w').write('/* the sentences that have a recording in site/voice/s2/<lang>/<id>.mp3 and their length in 1/10 s (made by render/voice_manus.py) */\nwindow.BC_VOICE_DIR="'+DIR+'";\nwindow.BC_VOICES={uz:"'+' '.join(sorted(L['uz']))+'",ru:"'+' '.join(sorted(L['ru']))+'"};\n'); print(len(M),'files, level before',round(min(lv),1),round(max(lv),1),{k:len(v) for k,v in L.items()})
