import {readFileSync} from 'node:fs';
const b=readFileSync(process.argv[2]);
const begin=b.indexOf('data')+8;
const frames=[];
let peak=0;
for(let i=begin;i+3200<=b.length;i+=3200){
  let energy=0;
  for(let j=i;j<i+3200;j+=2){
    const x=b.readInt16LE(j)/32768;
    peak=Math.max(peak,Math.abs(x));
    energy+=x*x;
  }
  if(Math.sqrt(energy/1600)>.005)frames.push((i-begin)/3200);
}
const onset=frames.filter((n,i)=>!i||frames[i-1]<n-1);
console.log('dBFS peak',20*Math.log10(peak),'active onsets',onset);
if(![21,76,131,211,257,317,363,418].every(f=>onset.some(n=>Math.abs(n-f)<=1)))process.exitCode=1;
