# Yangi yil videosi tovushi: sanoq, mushak, "Jingle Bells" (1857, umumiy mulk) ohangi
import numpy as np,wave
R=44100;T=21.5;n=int(R*T);t=np.arange(n)/R;o=np.zeros(n);g=np.random.default_rng(3);Y=lambda d:np.arange(int(d*R))/R
def add(a,x):
    a=int(a*R);x=x[:max(0,n-a)];o[a:a+len(x)]+=x
def bell(a,f,v=.2,d=.7): y=Y(d);add(a,v*np.exp(-y*6)*(np.sin(2*np.pi*f*y)+.45*np.sin(2*np.pi*2*f*y)+.2*np.exp(-y*9)*np.sin(2*np.pi*4.1*f*y)))
def bas(a,f,v=.24): y=Y(.3);add(a,v*np.exp(-y*8)*np.sin(2*np.pi*f*y))
def shoq(a,v=.05): y=Y(.09);x=np.diff(g.standard_normal(len(y)+1));add(a,v*np.exp(-y*45)*x)
def kick(a,v=.4): y=Y(.28);add(a,v*np.exp(-y*14)*np.sin(2*np.pi*(48*y+5*(1-np.exp(-y*35)))))
def boom(a,v=.3): y=Y(.9);x=np.convolve(g.standard_normal(len(y)),np.ones(14)/6,'same');add(a,v*np.exp(-y*6)*x);z=Y(.8);c=g.standard_normal(len(z))*(g.random(len(z))>.985);add(a+.12,v*1.1*np.exp(-z*3)*c)
E,F,G,C,D=659.3,698.5,784,523.3,587.3
A=[(E,1),(E,1),(E,2),(E,1),(E,1),(E,2),(E,1),(G,1),(C,1.5),(D,.5),(E,4)]
B=[(F,1),(F,1),(F,1.5),(F,.5),(F,1),(E,1),(E,1.5),(E,.5),(G,1),(G,1),(F,1),(D,1),(C,4)]
def kuy(a,q,noty,bass,v=.2):
    b=a
    for f,l in noty: bell(b,f,v,.5+.25*l);bell(b,f*2,v*.25,.4);b+=l*q
    k=round((b-a)/q)
    for i in range(k):
        shoq(a+i*q);shoq(a+(i+.5)*q,.035);f=bass[(i//4)%len(bass)];bas(a+i*q,f if i%2==0 else f*1.5)
        if i%2==0: kick(a+i*q)
for i,f in ((0,440),(1,440),(2,554)): y=Y(.3);add(i*.8,.3*np.exp(-y*9)*np.sin(2*np.pi*f*y));kick(i*.8,.5)
for a in (2.45,3.1,3.6,4.4,11,11.5,16.6,16.9): boom(a,.3 if a<3 else .16)
kuy(2.5,.34,A,[130.8]*4)
for i,f in enumerate((622.3,622.3,622.3,587.3,523.3)): bell(8+i*.42,f/2,.24,.9)   # fevral: xuddi shu ohang, g'amgin
y=Y(.7);add(9.95,.16*np.sin(np.pi*y/.7)*np.sin(2*np.pi*(700*y-350*y*y)))
kuy(10.8,.31,A+B,[130.8,130.8,130.8,130.8,174.6,130.8,196,130.8],.21)
p=Y(.14)
for a in (13.5,14.2,15,15.6): add(a,.24*np.exp(-p*32)*np.sin(2*np.pi*(700*p+2500*p*p)))
for k in range(10): bell(16.2+k*.09,523.3*2**(k/6),.07,.3)
for k,f in enumerate((523.3,659.3,784,1046.5)): bell(20.75+k*.05,f,.12,.8)
o*=np.minimum(1,(T-t)/.35);m=np.tanh(o*1.3);f=wave.open('tovush.wav','wb');f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes((m/np.abs(m).max()*.9*32767).astype('<i2').tobytes());f.close()
