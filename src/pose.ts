import type {Story} from './story';

// Perspective projection of the phone plane. The same homography is used for CSS
// compositing and the offline checks of the reading area in camera coordinates.
export function pose(frame:number,story:Story){
  const t=frame/story.cfg.fps;
  const u=frame/story.duration;
  const s=Math.sin;
  const lift=Math.pow(Math.max(0,1-t/.59),3);
  const drop=Math.pow(Math.min(1,Math.max(0,(frame-story.exit)/story.cfg.fps/.84)),2);
  let reply=0;
  for(const r of story.rows){
    const dt=(frame-r.start)/story.cfg.fps;
    if(r.mine && dt>-.16 && dt<.56)reply+=s(Math.PI*(dt+.16)/.72)**2;
  }
  const cx=892+10*s(t*1.18)+4*s(t*2.33)+43*lift+29*drop;
  const cy=540+7*s(t*1.64)+2*s(t*3.21)+162*lift+79*drop+3*reply;
  const zoom=1.005+story.cfg.pushIn*u-.058*lift-.025*drop;
  const deg=Math.PI/180;
  const ax=deg*(21+1.2*s(.84*t)+4*lift-.6*reply);
  const ay=deg*(12+1.3*s(.93*t+.9)-1.3*reply);
  const roll=deg*(-7.2+.47*s(1.22*t)+.18*s(2.81*t)-3*lift+1.3*drop);
  const c=Math.cos;
  const p=s(ay)/4200, q=-c(ay)*s(ax)/4200;
  const a=zoom*c(roll)*c(ay)+cx*p;
  const b=zoom*s(roll)*c(ay)+cy*p;
  const d=zoom*(c(roll)*s(ay)*s(ax)-s(roll)*c(ax))+cx*q;
  const e=zoom*(s(roll)*s(ay)*s(ax)+c(roll)*c(ax))+cy*q;
  const tx=cx-500*a-1050*d,ty=cy-500*b-1050*e,w=1-500*p-1050*q;
  return {
    matrix:'matrix3d('+[a,b,0,p,d,e,0,q,0,0,1,0,tx,ty,0,w].join(',')+')',
    project:(x:number,y:number)=>[(a*x+d*y+tx)/(p*x+q*y+w),(b*x+e*y+ty)/(p*x+q*y+w)],
    flex:.12*s(t*1.63)-.08*s(t*2.4)-.95*reply,
    reflection:22*s(t*.93+.9)+88*lift-29*reply,
  };
}
