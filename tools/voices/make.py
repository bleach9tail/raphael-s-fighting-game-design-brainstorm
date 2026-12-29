# Records every line of lines.txt with Kokoro (open voice model, Apache 2.0) and packs them into one sound file for the game.
# python3 make.py <folder with model.onnx, tok.json and voices/> <work folder> [only,these,ids]     then: python3 make.py pack <work folder> <assets folder>
import sys,os,json,subprocess,re
HERE=os.path.dirname(os.path.abspath(__file__))
# voice: a mix of Kokoro voices, speed, pitch, and how the room sounds
HALL='aecho=0.9:0.55:37|61|97|149:0.16|0.12|0.10|0.07'
V={'n':({'bm_george':.6,'am_fenrir':.4},.86,.93,'bass=g=4:f=130,'+HALL),
   'm':({'am_onyx':.5,'bm_lewis':.5},.88,.94,'bass=g=2:f=150'),
   't':({'am_puck':.7,'bm_fable':.3},1.04,1.0,''),
   'a':({'af_heart':1},1.0,1.0,''),
   'b':({'am_michael':.7,'bm_daniel':.3},1.0,.97,''),
   'c':({'am_puck':.6,'am_echo':.4},1.08,1.08,''),
   'd':({'bm_fable':.5,'bm_lewis':.5},.86,.96,''),
   'e':({'bf_emma':.7,'bf_isabella':.3},1.0,1.0,'')}
def lines():
    for l in open(HERE+'/lines.txt'):
        l=l.strip()
        if l and l[0]!='#':yield l.split('|',2)
def record(kit,out,only):
    import numpy as np,onnxruntime as rt,soundfile as sf
    from phonemizer.backend.espeak.wrapper import EspeakWrapper
    import espeakng_loader
    from phonemizer import phonemize
    EspeakWrapper.set_library(espeakng_loader.get_library_path())
    getattr(EspeakWrapper,'set_data_path',lambda p:None)(espeakng_loader.get_data_path())
    o=rt.SessionOptions();o.intra_op_num_threads=int(os.environ.get('THREADS','2'))
    s=rt.InferenceSession(kit+'/model.onnx',o,providers=['CPUExecutionProvider']);tok=json.load(open(kit+'/tok.json'))['model']['vocab'];names=[i.name for i in s.get_inputs()]
    B={}
    def voice(n):
        if n not in B:B[n]=np.fromfile(f'{kit}/voices/{n}.bin',dtype=np.float32).reshape(-1,1,256)
        return B[n]
    os.makedirs(out,exist_ok=True)
    for i,v,t in lines():
        if only and i not in only:continue
        mix,speed,pitch,room=V[v];us=v in'abct'
        # [Fafnir](FAHV-neer) is read the way it is spelled in the round brackets
        plain=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',r'\2',t)
        ph=phonemize(plain,language='en-us' if us else 'en-gb',backend='espeak',strip=True,preserve_punctuation=True,with_stress=True)
        ph=''.join(c for c in ph.replace('ʲ','j').replace('r','ɹ').replace('x','k').replace('ɬ','l').replace('ɐ','ə') if c in tok)
        ids=[0]+[tok[c] for c in ph]+[0];st=sum(k*voice(n)[min(len(ids)-2,509)] for n,k in mix.items()).astype(np.float32)
        a=s.run(None,{names[0]:np.array([ids],dtype=np.int64),names[1]:st,names[2]:np.array([speed],dtype=np.float32)})[0].reshape(-1)
        sf.write(f'{out}/{i}.raw.wav',a,24000)
        f=[f'asetrate={int(24000*pitch)}','aresample=24000'] if pitch!=1 else []
        f+=['silenceremove=start_periods=1:start_threshold=-46dB','areverse','silenceremove=start_periods=1:start_threshold=-46dB','areverse','apad=pad_dur=0.25']+([room] if room else [])+['loudnorm=I=-17:TP=-1.5:LRA=9','aresample=24000']
        subprocess.run(['ffmpeg','-y','-v','error','-i',f'{out}/{i}.raw.wav','-af',','.join(f),'-ac','1',f'{out}/{i}.wav'],check=True);os.remove(f'{out}/{i}.raw.wav')
def pack(work,assets):
    import wave
    # a click at 0.1 s: every browser adds its own bit of silence, and the game measures it with this click
    click=bytearray(int(.5*24000)*2);click[4800:4804]=b'\xff\x6f\xff\x6f';P={};at=.5;L=[bytes(click)];gap=.12
    for i,v,t in lines():
        w=wave.open(f'{work}/{i}.wav');d=w.getnframes()/w.getframerate();P[i]=[round(at,3),round(d,3),re.sub(r'\[([^\]]+)\]\([^)]+\)',r'\1',t)];L.append(w.readframes(w.getnframes())+b'\0\0'*int(gap*24000));at+=len(L[-1])/2/24000
    o=wave.open(work+'/all.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(24000);o.writeframes(b''.join(L));o.close()
    subprocess.run(['ffmpeg','-y','-v','error','-i',work+'/all.wav','-c:a','libmp3lame','-b:a','48k','-ac','1',assets+'/voice.mp3'],check=True)
    json.dump(P,open(assets+'/voice.json','w'),ensure_ascii=False,separators=(',',':'));print(len(P),'lines,',round(at),'seconds,',os.path.getsize(assets+'/voice.mp3')//1024,'KB')
if sys.argv[1]=='pack':pack(sys.argv[2],sys.argv[3])
else:record(sys.argv[1],sys.argv[2],set(sys.argv[3].split(',')) if len(sys.argv)>3 else None)
