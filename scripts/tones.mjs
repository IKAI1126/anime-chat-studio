// Original short bell tones and a brushed paper movement. No external samples.
import {writeFileSync} from 'node:fs';
const sr=48000, tau=2*Math.PI;
function sound(name,hz,second,tail=.42,sweep=0){
  const n=Math.ceil(sr*tail), buffer=Buffer.alloc(n*2+44);
  buffer.write('RIFF'); buffer.writeUInt32LE(36+2*n,4); buffer.write('WAVEfmt ',8);
  buffer.writeUInt32LE(16,16);buffer.writeUInt16LE(1,20);buffer.writeUInt16LE(1,22);
  buffer.writeUInt32LE(sr,24);buffer.writeUInt32LE(sr*2,28);buffer.writeUInt16LE(2,32);
  buffer.writeUInt16LE(16,34);buffer.write('data',36);buffer.writeUInt32LE(n*2,40);
  let seed=234,lp=0;
  const bell=(t,f,k)=>t<0?0:(1-Math.exp(-900*t))*Math.exp(-k*t)*
    (Math.sin(tau*f*t)+.16*Math.sin(tau*f*2.006*t)+.1*Math.sin(tau*f*3*t)*Math.exp(-35*t));
  for(let i=0;i<n;i++){
    const t=i/sr;
    seed=seed*16807%2147483647;
    lp=.69*lp+.31*(seed/1073741824-1);
    const noise=lp*Math.sin(Math.PI*t/tail)**3;
    const v=sweep?noise*.38+.13*bell(t,hz+sweep*t,16):
      .32*bell(t,hz,24)+.225*bell(t-.058,second,16)+lp*.2*Math.exp(-90*t);
    buffer.writeInt16LE(Math.round(32767*v*Math.min(1,(n-i)/480)),44+2*i);
  }
  writeFileSync('public/'+name+'.wav',buffer);
}
sound('ming',830.61,1244.51);
sound('wang',659.25,987.77);
sound('send',987.77,739.99);
sound('open',310,0,.18,630);
sound('close',490,0,.26,-660);
