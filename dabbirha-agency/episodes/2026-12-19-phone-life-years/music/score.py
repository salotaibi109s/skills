# Original score for «جوالك ياخذ من عمرك»: tension (D minor, clock pulse) -> silence -> hope (D major). 50 s.
import numpy as np, wave
SR=44100; DUR=50.0; N=int(SR*DUR); t=np.arange(N)/SR
out=np.zeros((N,2))
def hz(m): return 440*2**((m-69)/12)
def env(n,a,r):
    e=np.ones(n); a=int(a*SR); r=int(r*SR)
    if a: e[:a]=np.linspace(0,1,a)
    if r: e[-r:]*=np.linspace(1,0,r)
    return e
def add(sig,start,pan=0.0,g=1.0):
    i=int(start*SR); j=min(N,i+len(sig)); s=sig[:j-i]*g
    out[i:j,0]+=s*(1-pan)/1.0; out[i:j,1]+=s*(1+pan)/1.0
def lp(x,a):  # one-pole lowpass
    y=np.empty_like(x); acc=0.0
    for k in range(len(x)): acc+=a*(x[k]-acc); y[k]=acc
    return y
def pad(notes,start,dur,bright=0.06,g=0.05,a=1.2,r=1.5):
    n=int(dur*SR); tt=np.arange(n)/SR; s=np.zeros(n)
    for m in notes:
        for d in (-0.08,0.0,0.08):
            f=hz(m)*2**(d/12); s+=2*((tt*f)%1)-1
    s=lp(s/len(notes)/3,bright)
    add(s*env(n,a,r),start,0,g)
def pluck(m,start,dur=1.2,g=0.06,pan=0.0):
    n=int(dur*SR); tt=np.arange(n)/SR; f=hz(m)
    s=(np.sin(2*np.pi*f*tt)+0.3*np.sin(4*np.pi*f*tt)+0.1*np.sin(6*np.pi*f*tt))*np.exp(-tt*3.2)
    add(s*env(n,0.004,0.05),start,pan,g)
def tick(start,g=0.03,f=3200):
    n=int(0.03*SR); tt=np.arange(n)/SR
    s=np.sin(2*np.pi*f*tt)*np.exp(-tt*220)
    add(s,start,0.3,g)
def beat(start,g=0.22):
    n=int(0.35*SR); tt=np.arange(n)/SR
    f=55*np.exp(-tt*6)+38
    s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*9)
    add(s,start,0,g)
DROP=(24.3,25.0); HOPE=38.2
# --- tension: Dm Bb F A, 2 s per chord, intensity grows
prog=[[50,57,62,65],[46,53,58,62],[41,53,57,60],[45,52,57,61]]
c=0; x=0.0
while x<DROP[0]:
    d=min(2.0,DROP[0]-x)
    pad(prog[c%4],x,d+0.4,bright=0.03+0.03*min(1,x/24),g=0.045+0.03*min(1,x/24),a=0.3,r=0.4)
    c+=1; x+=2.0
# sub drone
n=int(DROP[0]*SR); tt=np.arange(n)/SR
add(np.sin(2*np.pi*hz(38)*tt)*env(n,1.0,0.2)*(0.6+0.4*np.sin(2*np.pi*0.25*tt)),0,0,0.10)
# clock ticks (every 0.5 s) + heartbeat (every 1 s), heartbeat from 4 s
for k in range(int(DROP[0]/0.5)):
    tick(k*0.5,g=0.025+0.02*min(1,k/40),f=3200 if k%2==0 else 2400)
for k in range(4,int(DROP[0])):
    beat(k,g=0.16+0.08*min(1,(k-4)/18)); beat(k+0.22,g=0.09)
# --- after the drop: back in, lower, waiting (25.0 -> 38.2)
x=25.0; c=0
while x<HOPE:
    d=min(2.0,HOPE-x)
    pad(prog[c%4],x,d+0.4,bright=0.035,g=0.05,a=0.15 if c==0 else 0.3,r=0.4); c+=1; x+=2.0
n=int((HOPE-25.0)*SR); tt=np.arange(n)/SR
add(np.sin(2*np.pi*hz(38)*tt)*env(n,0.05,0.4),25.0,0,0.09)
for k in range(int((HOPE-25.0)/1.0)): tick(25.0+k*1.0,g=0.03)
# --- hope: D G Bm A, warm pads + arpeggio, brighter
hp=[[50,57,62,66,69],[43,55,59,62,67],[47,54,59,62,66],[45,52,57,61,64]]
x=HOPE; c=0
while x<DUR-0.1:
    last = x+2.0>=DUR-2.5
    d=(DUR-x) if last else 2.0
    pad(hp[c%4],x,d+0.4,bright=0.09,g=0.06,a=0.6 if c==0 else 0.25,r=d*0.6 if last else 0.4)
    ch=hp[c%4]
    if not last:
        for j,m in enumerate([ch[1]+12,ch[2]+12,ch[3]+12,ch[2]+12]*2):
            pluck(m,x+j*0.25,g=0.05,pan=-0.4 if j%2 else 0.4)
    if last: break
    c+=1; x+=2.0
pluck(74,HOPE,dur=2.5,g=0.08); pluck(81,DUR-4.4,dur=3.5,g=0.06)
# gentle stereo reverb (comb)
for dl,gg in ((0.031,0.35),(0.047,0.3),(0.071,0.25),(0.113,0.2)):
    k=int(dl*SR); out[k:,0]+=out[:-k,1]*gg*0.5; out[k:,1]+=out[:-k,0]*gg*0.5
# master fade
fo=int(1.5*SR); out[-fo:]*=np.linspace(1,0,fo)[:,None]
out/=np.abs(out).max()/0.8
w=wave.open('score.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
