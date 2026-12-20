"""Offline Indonesian test signals only. No episode text or user audio."""
import ctypes as c, sys, array, math, wave, random
from pathlib import Path
sys.path.insert(0,'.voice-tools')
import espeakng_loader as loader
engine=loader.load_library()
rate=engine.espeak_Initialize(2,0,str(Path(loader.get_data_path()).parent).encode(),0)
assert rate>0
pcm=bytearray()
@c.CFUNCTYPE(c.c_int,c.c_void_p,c.c_int,c.c_void_p)
def collect(ptr,n,events):
    if ptr and n: pcm.extend(c.string_at(ptr,2*n))
    return 0
engine.espeak_SetSynthCallback(collect)
def save(name,data,rate):
    path=Path('assets/audio')/(name+'.wav')
    path.parent.mkdir(exist_ok=True,parents=True)
    with wave.open(str(path),'wb') as w:
        w.setparams((1,2,rate,0,'NONE','NONE'))
        w.writeframes(data)
    print(name,len(data)/(2*rate))
for name,voice,text,speed in [('vokal','id+m3','Uji vokal. a, i, u, e, o.',157),('bibir','id+f3','Bibir menutup. Ma, ba, pa.',157),('gerak','id+m3','Tes gerak. Satu, dua, tiga.',151)]:
    pcm.clear()
    assert engine.espeak_SetVoiceByName(voice.encode())==0
    engine.espeak_SetParameter(1,speed,0)
    parts={'vokal':['Uji vokal.', 'a.', 'i.', 'u.', 'e.', 'o.'], 'bibir':['Bibir menutup.', 'ma.', 'ba.', 'pa.']}.get(name,[text])
    clips=[]
    for part in parts:
        pcm.clear()
        raw=part.encode()
        assert engine.espeak_Synth(raw,len(raw)+1,0,1,0,1,None,None)==0
        samples=array.array('h',pcm)
        while samples and abs(samples[-1])<60:samples.pop()
        assert samples
        clips.append(samples.tobytes())
    save('dialog/'+name,(bytes(int(rate*.128)*2)).join(clips),rate)
engine.espeak_Terminate()
def tone(name,d,fun):
    sr=48000
    vals=array.array('h',(int(20000*max(-1,min(1,fun(i/sr)))) for i in range(int(d*sr))))
    save(name,vals.tobytes(),sr)
sin=lambda x:math.sin(2*math.pi*x)
tone('sfx/pop',.24,lambda t:sin(345*t+1900*t*t)*math.exp(-22*t)*min(1,t*150))
tone('sfx/tick',.36,lambda t:(sin(865*t)+.5*sin(1297*t))*.57*math.exp(-14*t)*min(1,t*200))
notes=[261.63,329.63,392,493.88,440,392,329.63,293.66,220,329.63,392,440,329.63,293.66,246.94,196]
def bg(t):
    u=t%.5
    f=notes[int(t*2)%len(notes)]
    return (.54*sin(f*u)+.19*sin(f*2*u)+.2*sin(f*.5*u))*min(1,u*65)*math.exp(-7*u)*min(1,(.5-u)*30)
tone('bgm/test',10,bg)
