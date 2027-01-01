# Nega kerak videosi tovushi
import numpy as np,wave
R=44100;T=21;n=int(R*T);t=np.arange(n)/R;o=np.zeros(n);g=np.random.default_rng(3);Y=lambda d:np.arange(int(d*R))/R
def add(a,x):
    a=int(a*R);x=x[:max(0,n-a)];o[a:a+len(x)]+=x
def bell(a,f,v=.2,d=.7): y=Y(d);add(a,v*np.exp(-y*6)*(np.sin(2*np.pi*f*y)+.45*np.sin(2*np.pi*2*f*y)+.2*np.exp(-y*9)*np.sin(2*np.pi*4.1*f*y)))
def bas(a,f,v=.24): y=Y(.3);add(a,v*np.exp(-y*8)*np.sin(2*np.pi*f*y))
def shoq(a,v=.05): y=Y(.09);x=np.diff(g.standard_normal(len(y)+1));add(a,v*np.exp(-y*45)*x)
def kick(a,v=.4): y=Y(.28);add(a,v*np.exp(-y*14)*np.sin(2*np.pi*(48*y+5*(1-np.exp(-y*35)))))
def boom(a,v=.3): y=Y(.9);x=np.convolve(g.standard_normal(len(y)),np.ones(14)/6,'same');add(a,v*np.exp(-y*6)*x);z=Y(.8);c=g.standard_normal(len(z))*(g.random(len(z))>.985);add(a+.12,v*1.1*np.exp(-z*3)*c)
p=Y(.14);pop=lambda a,v=.24:add(a,v*np.exp(-p*32)*np.sin(2*np.pi*(700*p+2500*p*p)))
H=lambda k:440*2**(k/12)
def ritm(a,b,q,bass,kuy,v=.17):
    i=0
    while a+i*q<b-.05:
        z=a+i*q;shoq(z,.045);shoq(z+q/2,.03);f=bass[(i//4)%len(bass)];bas(z,H(f) if i%2==0 else H(f)*1.5)
        if i%2==0: kick(z,.36)
        for j in (0,.5):
            n_=kuy[int((i+j)*2)%len(kuy)]
            if n_ is not None: bell(z+j*q,H(n_),v,.45)
        i+=1
for a,k in ((.25,0),(.55,3),(.85,7),(1.5,7),(1.8,8),(2.1,10)): bell(a,H(k),.2,.6);bas(a,H(k-24),.2)
ritm(2.7,4.7,.25,[-24,-24],[0,None,4,7,None,4,0,None])
for i,k in enumerate((3,2,0,-2,-4)): bell(4.9+i*.3,H(k-5),.24,.9);bas(4.9+i*.3,H(k-29),.25)
y=Y(1.2);add(4.9,.12*np.sin(np.pi*y/1.2)*np.sin(2*np.pi*(900*y-280*y*y)))
for a in (6.5,6.9): kick(a,.5)
M1=[0,None,3,5,7,None,5,3,5,None,3,0,-2,None,0,None,0,None,3,5,7,None,10,7,5,None,7,5,3,None,0,None]
ritm(7.5,17.3,.27,[-24,-24,-28,-26],M1)
for a in (7.9,8.5,9.1,9.7,10.3,11,12.8,13.9,15): pop(a)
y=Y(.3);add(17.15,.1*np.sin(np.pi*y/.3)*np.sin(2*np.pi*(400*y+1600*y*y)))
for k,f in enumerate((0,3,7,12)): bell(17.5+k*.09,H(f+3),.18,1.2)
ritm(18,20.3,.27,[-21,-26],[3,None,7,10,12,None,10,7])
for k,f in enumerate((3,7,10,15)): bell(20.35+k*.04,H(f),.13,.7)
o*=np.minimum(1,(T-t)/.35);m=np.tanh(o*1.3);f=wave.open('tovush.wav','wb');f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes((m/np.abs(m).max()*.9*32767).astype('<i2').tobytes());f.close()
