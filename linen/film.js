// Director's input track. Every pointer action goes through the game's normal hit tests.
const fr=13
let stream=[],lastPt=[-300,-300],oldPt=[0,0]
function filmScript(){
 function hold(t){for(let i=0;i<round(t*fr);i++)stream.push(null)}
 function tween(t,target,evt='move',bend=0,button=0){
  let count=max(1,round(fr*t))
  for(let j=1;j<=count;j++)stream.push([evt,target,j/count,bend,button,j===1])
 }
 const atPos=(x,y)=>()=>[x,y],body=(x,y)=>()=>toScreen([x,y])
 const pt=id=>()=>{let a=hitAreas.find(a=>a.id===id);if(!a)throw Error('no '+id+' '+ts+' '+mode()+' '+panel+' '+current.step+' '+JSON.stringify(hitAreas.map(x=>x.id)));return [a.x+a.w*.5,a.y+a.h*.5]}
 const dn=()=>tween(0,null,'down'),up=()=>tween(0,null,'up')
 const tap=(k,d=.35,h=.05)=>{if(k)tween(d,typeof k==='string'?pt(k):k,'move',8);dn();hold(h);up()}
 const gl=(k,t=.42)=>tween(t,pt(k),'move',15)
 function washAndOpen(pan,k){
  tap('towel',.25)
  tween(.38,body(-369,-4));dn()
  tween(.94,body(361,-4));up();hold(.8)
  tap('valve',.32);hold(.19)
  gl('bath',.31);dn()
  for(let j=0;j<4;j++)tween(.23,atPos(j%2?396:621,528),'move',8)
  up();hold(1.69)
  tap('case',.28);hold(.86)
  tap('pan'+pan,.24)
  tween(.30,body(-281,-33));dn();tween(.35,body(-281,11));up();hold(.13)
  tap('tint'+k,.25);tap(body(-269,-12.6),.39);hold(.79)
 }
 hold(.8);tap('start',.2);hold(1.24);tap('briefSkip',.23);hold(1.56);tap('brief',.28);hold(.52)
 tap('ticket',.26);hold(.86);tap('dismiss',.24)
 washAndOpen(0,2)
 tap('turnLeft',.26);hold(.61);gl('piece13',.28);dn();tween(.68,atPos(506,366),'move',35);up();hold(.47)
 tap('seal',.23);hold(2.82)
 tap('spindle',.3);hold(.34);tap('gear2',.24);hold(.3);tap('dismiss',.23)
 washAndOpen(4,3)
 tap('turnRight',.25);hold(.58);tap('piece6',.29);hold(.71)
 tap('turnRight',.25);hold(.6);tap('piece2',.26);hold(.7)
 tap('seal',.25);hold(4.27);tap('home',.25);hold(1.33)
 tap('talk',.19);hold(1.53);tap('yes',.25);hold(1.18);tap('close',.16);tap('sleep',.19);hold(2.35)
 return stream.length
}
function advance(i,skip=false){
 mm=(i+1)/fr
 let u=stream[i]
 if(u){
  let [e,target,s,bend,button,start]=u
  if(start)oldPt=lastPt
  let p=target?target():lastPt
  lastPt=[lerp(oldPt[0],p[0],ease(s)),lerp(oldPt[1],p[1],ease(s))-sin(PI*s)*bend]
  let [clientX,clientY]=viewXY(...lastPt)
  cv.dispatchEvent(new PointerEvent('pointer'+e,{clientX,clientY,pointerId:1,pointerType:'mouse',button,bubbles:true,buttons:e==='up'?0:1}))
 }
 advanceTime(1/fr)
 if(skip){
  if(!panel&&['work','haunt'].includes(mode())){cameraPose(1/fr);showPalette();handleTime++}
  if(u||stream[i+1])renderOverlay()
  return [mode(),panel,folio,state.total,current.p.id,current.clean,current.step,current.finished,current.placed.map(o=>o.id),stamped,drive().stock,stageLv(2)]
 }
 renderFrame(1/fr)
 if(!stamped&&!hand?.carry&&!hand?.wipe&&cv.style.cursor!=='none'&&!hand?.look&&!heldItem&&mode()!=='sleep'&&mode()!=='haunt'){
  g=display
  at(...pointer,-.1,()=>{shadow(3,2,'#070507aa');draw('M0 0 L2 24 L8 18 L13 28 L18 25 L13 16 L22 16 Z','#efdab5','#181313',1.8)},.82)
 }
 if(i>stream.length-13)box(-40,-40,W+80,H+80,'rgba(1,3,4,'+(1-(stream.length-i-1)/12)+')')
 return capture()
}
async function exportAudio(){
 let b=await audio.startRendering(),data=b.getChannelData(0),s='',ar=new Uint8Array(data.buffer)
 for(let i=0;i<ar.length;i+=16384)s+=String.fromCharCode(...ar.subarray(i,i+16384))
 return btoa(s)
}
window.showcase={filmScript,advance,exportAudio,fr}
