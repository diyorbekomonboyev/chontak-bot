# Ovoz bo'laklarini sahnalarga joylaydi, musiqani gap paytida pasaytiradi; vaqt xaritasini (chiqish -> sahna) v3.html ga yozadi
import numpy as np,wave
R=44100;T=14.6;n=int(R*T);t=np.arange(n)/R
X=[(0,0),(1.65,2.35),(2.1,2.9),(2.5,3.2),(3.6,4.7),(3.75,5.4),(3.9,6.3),(4.0,6.7),(5.0,8.3),(5.3,8.9),(5.6,9.5),(6.9,10.9),(9.55,14.2),(9.9,14.8),(11.15,16.8),(14.6,20)]
s=open('v.html').read().replace("window.JAMI=20","window.JAMI=14.6")
a="window.kadr=t=>{";assert s.count(a)==1
s=s.replace(a,"const XR="+str([list(x) for x in X])+";window.kadr=v=>{let i=XR.findIndex(x=>x[0]>v);if(i<0)i=XR.length-1;const [a0,b0]=XR[i-1],[a1,b1]=XR[i],t=b0+(b1-b0)*(v-a0)/(a1-a0);")
open('v3.html','w').write(s)
out=lambda v:float(np.interp(v,[x[1] for x in X],[x[0] for x in X]))
w=wave.open('ovoz.wav');v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
G=np.zeros(n)
for a,b,p in ((0,1.45,.1),(1.6,2.41,1.72),(2.48,4.405,2.7),(4.405,5.43,5.2),(5.54,7.42,6.98),(7.5,8.7,9.72),(8.86,9.58,11.35),(9.72,10.919,12.25)):
    x=v[int(a*R):int(b*R)].copy();f=int(.012*R);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);i=int(p*R);G[i:i+len(x)]+=x
o=np.zeros(n);rg=np.random.default_rng(1)
def add(a,x):
    a=int(a*R);x=x[:max(0,n-a)];o[a:a+len(x)]+=x
y=np.arange(int(.3*R))/R;q=np.arange(int(.24*R))/R
kick=.5*np.exp(-y*14)*np.sin(2*np.pi*(48*y+5*(1-np.exp(-y*35))));hat=.05*np.exp(-y*70)*rg.standard_normal(len(y));clap=.13*np.exp(-y*28)*rg.standard_normal(len(y))
N=[220,174.61,261.63,196];b=0;i=0
while b<T-1:
    if b>=1.5 or i%2==0: add(b,kick)
    if b>=1.5:
        add(b+.25,hat)
        if i%2: add(b,clap)
        f=N[(i//4)%4]
        for j,m in enumerate((1,1.5,2,1.5) if i%2 else (1,2,1.5,2)): add(b+j*.125,.11*np.exp(-q*14)*np.sin(2*np.pi*f*2*m*q))
        add(b,.16*np.exp(-q*6)*np.sin(2*np.pi*f/2*q))
    b+=.5;i+=1
e=np.abs(G);k=int(.12*R);e=np.convolve(e>.02,np.ones(k)/k,'same');k=int(.25*R);d=1-.62*np.minimum(1,np.convolve(e,np.ones(k)/k,'same')*1.6)
o*=d
z=np.arange(int(.45*R))/R;p=np.arange(int(.14*R))/R;h=np.arange(int(.7*R))/R
for x in (2.3,10.75,14.05,16.7): add(out(x)-.05,.11*np.sin(np.pi*z/.45)**2*np.convolve(rg.standard_normal(len(z)),np.ones(9)/3,'same'))
for x in (4.7,5.4,8.3,8.9,9.5): add(out(x),.2*np.exp(-p*32)*np.sin(2*np.pi*(700*p+2500*p*p)))
for x,f in ((14.85,1318),(15,1760)): add(out(14.85)+(x-14.85),.17*np.exp(-h*7)*np.sin(2*np.pi*f*h))
o*=.5*np.minimum(1,(T-t)/.8);m=np.tanh((G*1.0+o)*1.05)
g=wave.open('aralash.wav','wb');g.setnchannels(1);g.setsampwidth(2);g.setframerate(R);g.writeframes((m/np.abs(m).max()*.93*32767).astype('<i2').tobytes());g.close()
