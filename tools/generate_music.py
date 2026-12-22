"""Original synthesized arrangements of public-domain traditional songs.
No commercial recordings are used. Each audio file is a short instrumental arrangement.
Sugar Plum tune (traditional score/1892, notes cross-checked against public-domain
Piano Learning arrangement): https://piano.rc-digital.it/en/dance-of-the-sugar-plum-fairy.html
"""
import math, pathlib, re, wave, subprocess, tempfile
import numpy as np
RATE=32000
OUT=pathlib.Path(__file__).resolve().parents[1]/'music'
OUT.mkdir(parents=True,exist_ok=True)
PITCH={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def pitch(n):
    m=re.fullmatch(r'([A-G]#?)([0-8])',n)
    return 12*(int(m[2])+1)+PITCH[m[1]]
def m2f(n):return 440*2**((n-69)/12)
def parse(notes):
    return [(None if token.split(':')[0]=='R' else pitch(token.split(':')[0]),float(token.split(':')[1]) if ':' in token else 1.) for token in notes.split()]
tracks={
'jingle-bells': (118,'bell',4,'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4','C C C C F C G G C C C C F C G C'),
'silent-night': (70,'piano',3,'G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 F5:1.5 D5:.5 B4 C5:3 E5:3 C5 G4 E4 G4:1.5 F4:.5 D4 C4:3','C C C C G G C C F F C C F F C C G G C C C G C'),
'we-wish': (116,'bell',3,'G4 C5 C5 D5 C5 B4 A4:2 A4 A4 D5 D5 E5 D5 C5 B4:2 G4 G4 E5 E5 F5 E5 D5 C5:2 A4 G4 G4 A4 D5 B4 C5:3 G4 C5 C5 C5 B4:2 B4 C5 B4 A4 G4:2 D5 E5 D5 C5 G5 G4:2 G4 A4 D5 B4 C5:3','C C F Dm G G C C Am F G C C G F C G C'),
'deck-halls': (116,'bell',4,'G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 D5:1.5 E5:.5 F5 D5 E5:1.5 F5:.5 G5 D5 E5:.5 F5:.5 G5:.5 A5:.5 B5 C6 B5 A5 G5:2 G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5 D5 C5:2','C C F C C C F C G C G G C C F G C'),
'o-tannenbaum': (96,'piano',3,'G4 C5:1.5 C5:.5 C5 D5 E5:1.5 E5:.5 E5 E5 D5 E5 F5 B4 D5 C5:2 G4 C5:1.5 C5:.5 C5 D5 E5:1.5 E5:.5 E5 E5 D5 E5 F5 B4 D5 C5:2 G5 G5 E5 A5 G5:1.5 G5:.5 F5 F5 F5 D5 G5 F5:1.5 E5:.5 D5 C5:1.5 C5:.5 C5 D5 E5 E5 E5 D5 E5 F5 B4 D5 C5:3','C C C G C C C C G C F C G G C C C G C'),
'joy-to-world': (108,'bell',4,'C6:2 B5:1.5 A5:.5 G5:3 F5 E5:2 D5:2 C5:3 G5 A5:3 A5 B5:3 B5 C6:4 C6:.5 C6:.5 B5:.5 A5:.5 G5:.5 G5:.5 F5:.5 E5:.5 C6:.5 C6:.5 B5:.5 A5:.5 G5:.5 G5:.5 F5:.5 E5:.5 E5:.5 E5:.5 E5:.5 E5:.5 F5 G5 F5:.5 E5:.5 D5:.5 D5:.5 D5:.5 D5:.5 E5 F5 E5:.5 D5:.5 C5 C6 A5 G5 F5 E5 F5 E5 D5 C5:3','C G C F C G C G C C F C G C G C'),
'first-noel': (83,'piano',3,'E4:.5 D4:.5 C4:1.5 D4:.5 E4:.5 F4:.5 G4:3 A4:.5 B4:.5 C5:1.5 B4:.5 A4:.5 G4:.5 A4:3 B4 C5 B4 A4 G4 A4 B4 C5 G4 F4:1.5 E4:.5 D4 C4:3 E4:.5 D4:.5 C4:1.5 D4:.5 E4:.5 F4:.5 G4:3 A4:.5 B4:.5 C5:1.5 B4:.5 A4:.5 G4:.5 A4:3 G4:1.5 G4:.5 G4 G4 E4 D4 C4:3','C C G C F C F G C F G C C C G C F C F G C C G C'),
'sugar-plum': (106,'celesta',2,'R:2 R:2 G5:.5 E5:.5 G5:.75 R:.25 F#5:.5 D#5:.5 E5:.75 R:.25 D5:.5 D5:.5 D5:.75 R:.25 C#5:.5 C#5:.5 C#5:.75 R:.25 C5:.5 C5:.5 C5:.75 R:.25 B4:.5 E5:.25 C5:.5 E5:.25 B4:.5 G5:.5 E5:.5 G5:.75 R:.25 F#5:.5 C5:.5 B4:.75 R:.25 G5:.5 G5:.5 G5:.75 R:.25 F#5:.5 F#5:.5 F#5:.75 R:.25 E5:.5 E5:.5 E5:.75 R:.25 D#5:.5 F#5:.25 E5:.5 F#5:.25 D#5:.5 E5:2','Em Em Em B7 D C#dim C Em Em B7 Em B7 Em B7 Em')
}
chords={'C':['C3','E3','G3'],'G':['G2','B2','D3'],'F':['F2','A2','C3'],'Am':['A2','C3','E3'],'Dm':['D3','F3','A3'],'Em':['E3','G3','B3'],'B7':['B2','D#3','F#3','A3'],'D':['D3','F#3','A3'],'C#dim':['C#3','E3','G3']}
def add(buf,midi,t,d,volume,voice,pan=0):
    if midi is None:return
    start=int(t*RATE);length=min(len(buf)-start,int((d+(.30 if voice in ('bell','celesta','piano') else .12))*RATE))
    if length<=0:return
    a=np.arange(length,dtype=np.float32)/RATE
    f=m2f(midi);attack=np.minimum(a/(.008 if voice!='pad' else .15),1)
    if voice=='piano':
        signal=np.sin(2*np.pi*f*a)+.40*np.sin(2*np.pi*2*f*a)*np.exp(-a*4)+.15*np.sin(2*np.pi*3*f*a)*np.exp(-a*6)
        env=attack*np.exp(-a/(.56+d*.9))*np.exp(-np.maximum(a-d,0)*12)
    elif voice in ('bell','celesta'):
        signal=np.sin(2*np.pi*f*a)+.36*np.sin(2*np.pi*2*f*a)*np.exp(-a*5)+.12*np.sin(2*np.pi*3.01*f*a)*np.exp(-a*8)+.07*np.sin(2*np.pi*4.13*f*a)*np.exp(-a*13)
        env=attack*np.exp(-a/(.34+d*.6))*np.exp(-np.maximum(a-d,0)*8)
    elif voice=='pad':
        signal=np.sin(2*np.pi*f*a)+.16*np.sin(2*np.pi*2*f*a)+.09*np.sin(2*np.pi*(f*.998)*a)
        env=attack*np.minimum(1,np.maximum(d+.12-a,0)/.18)
    else:
        signal=np.sin(2*np.pi*f*a)+.22*np.sin(2*np.pi*2*f*a)
        env=attack*np.exp(-a/(.3+d*.5))*np.exp(-np.maximum(a-d,0)*12)
    sig=signal*env*volume
    buf[start:start+length,0]+=sig*np.sqrt((1-pan)/2);buf[start:start+length,1]+=sig*np.sqrt((1+pan)/2)
def make(key,track):
    tempo,style,measure,notation,harmonies=track;bt=60/tempo;notes=parse(notation);beats=sum(d for _,d in notes)
    intro=0.12;total=intro+beats*bt+1.;buf=np.zeros((int(total*RATE),2),np.float32)
    t=intro
    for i,(note,d) in enumerate(notes):
        add(buf,note,t,d*bt*.91,.38,style,.1)
        if note is not None and i%3==0 and style=='bell':add(buf,note+12,t+.014,d*bt*.5,.045,'celesta',-.4)
        t+=bt*d
    hs=harmonies.split()
    for i in range(math.ceil(beats/measure)):
        ch=chords[hs[min(i,len(hs)-1)]];start=intro+i*measure*bt;length=min(measure,beats-i*measure)*bt
        add(buf,pitch(ch[0]),start,length*.86,.15,'bass',-.15)
        if style=='celesta':
            for k in range(1,measure*2):add(buf,pitch(ch[k%len(ch)])+12,start+k*bt*.5,bt*.31,.065,'piano',-.35)
        else:
            for k,n in enumerate(ch):add(buf,pitch(n)+12,start+k*.015,length*.93,.048,'pad',-.3+k*.3)
            for k in range(1,measure):add(buf,pitch(ch[k%len(ch)])+12,start+k*bt,bt*.7,.07,'piano',-.35)
    # A compact stereo room reverb with fading echoes.
    dry=buf.copy()
    for delay,level in [(0.071,.12),(.139,.08),(.241,.05),(.391,.025)]:
        j=int(delay*RATE);buf[j:]+=dry[:-j,::-1]*level
    edge=min(int(.3*RATE),len(buf)//2);buf[-edge:]*=np.linspace(1,0,edge)[:,None]
    peak=np.max(np.abs(buf));buf=buf*(.78/max(peak,.0001));encoded=np.int16(np.clip(buf,-1,1)*32767)
    with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
        with wave.open(tmp.name,'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(RATE);w.writeframes(encoded.tobytes())
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',tmp.name,'-codec:a','libmp3lame','-b:a','96k',str(OUT/(key+'.mp3'))],check=True)
    print(f'{key}: {total:.1f}s, {(OUT/(key+".mp3")).stat().st_size//1024} KB')
for key,track in tracks.items():make(key,track)

# Original rumba/soukous-inspired festive instrumental, independently composed.
def fiesta():
    tempo=118;bt=60/tempo;beats=64;seconds=beats*bt+.4;buf=np.zeros((int(seconds*RATE),2),np.float32)
    progression=['C','G','Am','F']*4
    riff=[('E5',.5),('G5',.5),('A5',.5),('G5',.5),('E5',.5),('D5',.5),('C5',.5),('D5',.5)]
    for bar,ch in enumerate(progression):
        ns=chords[ch];start=bar*4*bt
        for i in range(8):
            add(buf,pitch(ns[i%3])+24,start+i*.5*bt,.27*bt,.11,'piano',-.45)
        for i,(n,d) in enumerate(riff):
            shift=[0,2,4,0][bar%4]
            add(buf,pitch(n)+shift,start+i*.5*bt,.33*bt,.17,'piano',.25)
        for beat in [0,1.5,2,3.5]:add(buf,pitch(ns[0]) - 12,start+beat*bt,.36*bt,.22,'bass',-.12)
    rng=np.random.default_rng(243)
    for i in range(beats*2):
        when=i*.5*bt;start=int(when*RATE);dur=min(int(.09*RATE),len(buf)-start)
        if dur<=0:break
        t=np.arange(dur)/RATE;noise=rng.normal(0,1,dur)
        shaker=np.diff(noise,prepend=0)*np.exp(-t*55)*(.014 if i%2 else .008)
        if i%4==0: shaker+=np.sin(2*np.pi*(105*t-135*t*t))*np.exp(-t*36)*.13
        if i%4==2: shaker+=noise*np.exp(-t*52)*.035
        buf[start:start+dur,0]+=shaker*.8;buf[start:start+dur,1]+=shaker*.55
    tail=int(.25*RATE);buf[-tail:]*=np.linspace(1,0,tail)[:,None]
    buf*=.78/max(.001,np.max(np.abs(buf)))
    with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
        with wave.open(tmp.name,'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(RATE);w.writeframes(np.int16(buf*32767).tobytes())
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',tmp.name,'-codec:a','libmp3lame','-b:a','96k',str(OUT/'fete-kinshasa.mp3')],check=True)
    print('fete-kinshasa:',round(seconds,1),'s')
fiesta()
