import torch,sys,wave,numpy as np
torch.set_num_threads(2)
M=torch.package.PackageImporter('/tmp/v/cis.pt').load_pickle('tts_models','model'); M.to('cpu')
def say(t,spk,ssml=False):
    a=M.apply_tts(**({'ssml_text':t} if ssml else {'text':t}),speaker=spk,sample_rate=48000); return a.numpy()
def save(a,p):
    w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes()); w.close()

# ---- gen ----
import sys,json,re,os,subprocess
from silero_stress import load_accentor
acc=load_accentor(); OUT=sys.argv[1]; only=sys.argv[2:] 
NUM={'uz':{'6':'олти','9':'тўққиз','12':'ўн икки'},'ru':{'6':'шесть','9':'девять','12':'двенадцать'}}
PAIR=[("o'",'ў'),("g'",'ғ'),('sh','ш'),('ch','ч'),('ya','я'),('yo','ё'),('yu','ю'),('ye','е')]
ONE=dict(zip("abdefghijklmnopqrstuvxyz","абдефгҳижклмнопқрстувхйз"))
def uz(t):
    t=t.lower().replace('ʻ',"'").replace('‘',"'"); t=re.sub(r'(\d+) talik',lambda m:NUM['uz'][m[1]]+'talik',t); t=t.replace('bon-bon','bonbon'); o='';i=0
    while i<len(t):
        for a,b in PAIR:
            if t.startswith(a,i): o+=b;i+=len(a);break
        else:
            c=t[i]; o+='э' if c=='e' and (i==0 or not t[i-1].isalpha() and t[i-1] not in "'ʼ") else 'ъ' if c in "ʼ’'" else ONE.get(c,c); i+=1
    return o
FIX={'uz':[('ваууу','вау')],'ru':[('вау','в+ау'),(' шт.',' штук'),('шоколатье','шоколать+е')]}
def speak(lg,t):
    t=re.sub(r'[^\w\s.,!?:;—\-ʻʼ‘’\']','',t).strip(); t=re.sub(r'\s+',' ',t)
    if lg=='uz': s=uz(t)
    else:
        s=re.sub(r'\b(6|9|12)\b',lambda m:NUM['ru'][m[1]],t); s=s.replace(' шт.',' штук.').replace('Шоколатье','шоколатье')
    for a,b in FIX[lg]: s=s.replace(a,b)
    if lg=='ru':
        s=acc(s)
    s=s.replace(' — ',', ').replace('—',', ').replace(':',','); s=re.sub(r'\s+,',',',s)
    if s[-1] not in '.!?': s+='.'
    return s
if __name__=='__main__':
    L=json.load(open('/tmp/v/lines.json')); log={}
    for lg,key,t,h in L:
        if only and key not in only: continue
        os.makedirs(f'{OUT}/{lg}',exist_ok=True); s=speak(lg,t); a=say(s,'uzb_saida' if lg=='uz' else 'ru_saida'); save(a,'/tmp/v/x.wav')
        f=f'{OUT}/{lg}/{h}.mp3'; af="silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.10,areverse,asetrate=48000*1.05,aresample=48000,atempo=0.985,highpass=f=90,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=120:makeup=1.6,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=24000"
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/v/x.wav','-af',af,'-ac','1','-c:a','libmp3lame','-b:a','48k','-write_xing','0',f],check=True)
        d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout); log[f'{lg}/{h}']=[key,t,s,round(d,2)]
    json.dump(log,open('/tmp/v/log.json','w'),ensure_ascii=False,indent=0); print(len(log),'files', round(sum(v[3] for v in log.values())),'s')

# ---- list for site/js/voices.js ----
# import json; L=json.load(open('/tmp/v/log.json')); o={'uz':[],'ru':[]}
# for k,v in L.items():
#     lg,h=k.split('/'); 
#     if not h.startswith('w_'): o[lg].append(f'{h}:{round(v[3]*10)}')
# open('/home/claude/bloom-cacao/site/js/voices.js','w').write('/* the sentences that have a recording in site/voice/<lang>/<id>.mp3 and their length in 1/10 s (made by render/voice.py) */\nwindow.BC_VOICES={uz:"'+' '.join(sorted(set(o['uz'])))+'",ru:"'+' '.join(sorted(set(o['ru'])))+'"};\n')
# print({k:len(set(v)) for k,v in o.items()})
