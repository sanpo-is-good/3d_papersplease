let robot,plunger
const dock=()=>V3(-432,240,90)
const vecMix=(a,b,u,arch=0)=>{let t=ease(u),v=a.clone().lerp(b,t);v.z+=arch*sin(t*PI);return v}
function autoNeed(){
 return (S()?dutyFor(current.p).need:current.p.need).filter(k=>!placed(k))
}
function autoSealOK(){
 if(!canStamp())return false
 if(!S())return true
 // The piston waits for the attendant whenever an instruction needs discretion.
 let r=judge(current)
 return r.ok&&r.peace&&(!current.traced||r.traced)
}
function startJob(kind){
 let c=current,p=autoNeed()[0],time=duration(kind)
 if(rush())time=min(time,[0,0,.6,.35,.91,0,0,.55][kind])
 let job={kind,t:0,time,id:p,paint:stepFor(),apply:false}
 if(kind===2)job.dest=targetPoint(p)
 botJob=job
 fx(kind===4?'water':'tap')
}
function runMachine(dt){
 let c=current
 if(!botJob){
  if(stamped||hand||ts-arrived<.14)return
  if(!c.clean){if(autoWorks(4)&&c.linen!=='held')startJob(4)}
  else if(!c.finished){if(autoWorks(7)&&!washing(c))startJob(7)}
  else if(autoNeed().length&&autoWorks(2))startJob(2)
  else if(autoSealOK()&&autoWorks(3))startJob(3)
  return
 }
 let j=botJob
 if(!autoWorks(j.kind)){botJob=null;return}
 j.t=clamp(j.t+dt/j.time)
 if(j.kind===4){
  if(j.t>=.17&& !c.clean){
   let a=botPosition({...j,t:min(.81,j.t)})
   scrub([a.x,-a.y],j.last||[-375,-4],false)
   j.last=[a.x,-a.y]
  }
 }else if(j.kind===7&&stepFor()===j.paint){
  if(j.paint<2){
   if(j.t>=.32&&!c.cheeks[1])applyMakeup(cheekPoints[1],null,true)
   if(j.t>=.62&&!c.cheeks[0])applyMakeup(cheekPoints[0],null,true)
  }else if(j.t>=.50)applyMakeup(j.paint===4?blossomPoint:lipPoint,null,true)
 }else if(j.kind===2){
  if(j.t>=.26&&!j.grabbed){j.grabbed=true;fx('tap')}
  if(j.t>=.76&&!j.apply){j.apply=true;place(j.id,j.dest,false)}
 }else if(j.kind===3&&j.t>=.84){
  if(autoSealOK()){seal(false);return}else botJob=null
 }
 if(j.t>=1)botJob=null
}
function botPosition(j){
 let park=dock()
 if(!j||j.kind===3)return park
 const t=j.t
 if(j.kind===4){
  let k=ease((t-.17)/.64),x=-377+k*756,y=4+6*sin(k*PI*4),z=figureZ(x,y)
  let wash=V3(x,y,z+8)
  if(t<.17)return vecMix(park,wash,t/.17,106)
  if(t>.81)return vecMix(wash,park,(t-.81)/.19,104)
  return wash
 }
 if(j.kind===7){
 let [x,y]=j.paint<2?[-281,lerp(-33,11,ease((t-.38)/.20))]:j.paint===4?blossomPoint:lipPoint
 let face=V3(x,-y,figureZ(x,-y)+2)
 if(t<.30)return vecMix(park,face,t/.30,94)
 if(t>.68)return vecMix(face,park,(t-.68)/.32,81)
 face.z+=j.paint<2?sin(ease((t-.36)/.26)*PI)*15:0
 return face
 }
 let spot=stations.get(j.id),[a,b]=j.dest,h=parcels.get(j.id).h
 let pinch=spot.mid.clone();pinch.z+=h*.71
 let put=V3(a,b,restHeight({x:a,y:b})+h*.88)
 // The trolley travels around three walls. Never sweep a load across the viewer.
 function railJourney(origin,dest,u){
  let f=ease(u),e=origin.clone(),d=dest.clone()
  let phi=Math.atan2(e.x,e.y-eyeY),theta=Math.atan2(d.x,d.y-eyeY)
  let angle=phi+angleFix(theta-phi)*f
  let radius=lerp(hypot(e.x,e.y-eyeY),hypot(d.x,d.y-eyeY),f)-171*sin(f*PI)
  return V3(sin(angle)*radius,eyeY+cos(angle)*radius,lerp(e.z,d.z,f)+203*sin(f*PI))
 }
 if(t<.26)return railJourney(park,pinch,t/.26)
 if(t<.76)return railJourney(pinch,put,(t-.26)/.5)
 return vecMix(put,park,(t-.76)/.24,117)
}
function buildBot(){
 let enamel=steel('#bec0a5',.69,.15),ironBlue=steel('#3a504e',.42,.29),stripe=steel('#d19842'),hose=steel('#241f1b'),root=group3(room)
 for(let z of [1,32]){
 let shaft=disk3(root,0,240,z,6.4,982,tin);shaft.rotation.z=PI/2
 for(let x of [-483,483])block(root,x,240,z,18,26,57,smoked,4)
 }
 block(root,0,250,-15,988,20,27,black3,3)
 for(let j=0;j<49;j++)block(root,-475+20*j,235,13,7,7,9,edge3)
 let drive=group3(room)
 block(drive,0,0,7,113,64,42,black3,6)
 block(drive,0,0,31,109,59,33,ironBlue,5)
 for(let x of [-42,42]){
 bolt3(drive,x,-17,49,1)
 disk3(drive,x,-32,21,13,13,tin).rotation.x=PI/2
 }
 disk3(drive,0,0,58,31,26,smoked)
 disk3(drive,0,0,78,25,29,enamel)
 disk3(drive,0,0,91,26,9,stripe)
 let head=group3(room)
 let blade=group3(head)
 block(blade,0,0,45,100,74,74,ironBlue,12)
 block(blade,0,-5,50,93,78,63,enamel,11)
 block(blade,0,-39,51,78,22,42,black3,8)
 let lens=group3(blade,0,-52,51);lens.rotation.x=PI/2
 disk3(lens,0,0,0,17,5,smoked)
 ring(lens,0,0,4,14.6,1.9,edge3)
 let eye=disk3(lens,0,0,4,12.4,2,unlit('#ffba4d'))
 let eyeLight=lightCard(blade,0,-58,55,68,64,'#ff9834')
 label(lens,surface(120,120,()=>{
 oval(60,60,50,50,'#040908')
 box(29,53,63,11,'#ffeeb3',4)
 }),0,0,5.2,17,17)
 for(let s of [-1,1]){
  for(let j=0;j<3;j++)block(blade,s*(26+j*4),-50,52,2,2,12,edge3,1)
  disk3(blade,s*48,-1,54,17,13,smoked).rotation.z=PI/2
  let cap=disk3(blade,s*54,-1,54,11,9,copper3);cap.rotation.z=PI/2
  block(blade,s*22,0,11,11,28,27,ironBlue,3)
 }
 let badges=['洗 浄  07','化 粧  07','選 品  07'].map(text=>map3(surface(260,104,()=>{
 box(0,0,260,104,'#8c3d28',9,'#271612',5)
 written(text,130,51,48,'#efd7ac','center',serif,true)
 wear(0,0,256,98,87);grainMap(12)
 })))
 let tag=label(blade,badges[0],0,-15,82,65,26);tag.userData.animate=true
 for(let x of [-34,34])bolt3(blade,x,19,82,.66)
 for(let j=0;j<5;j++)block(blade,-22+j*11,16,82,5,17,2,ironBlue,1)
 let sponge=group3(head)
 block(sponge,0,0,8,89,92,14,'#264748',4)
 block(sponge,0,0,0,86,90,14,'#b5b390',5)
 for(let j=0;j<9;j++)block(sponge,0,-41+j*10,3,87,3,4,edge3,1)
 let drops=group3(head)
 for(let j=0;j<24;j++)ball(drops,0,0,0,1.8,1.9,3.6,unlit(j%3?'#83b9b1':'#becfc3'))
 let pad=group3(head)
 disk3(pad,0,0,6,14,11,smoked)
 let faceTip=disk3(pad,0,0,1,11,6,unlit('#fff4d1'))
 let hooks=[]
 let fork=group3(head)
 block(fork,0,56,22,81,10,9,tin,2)
 for(let x of [-33,33])block(fork,x,56,22,10,16,14,stripe,2)
 for(let s of [-1,1]){
 let jaw=group3(head)
 block(jaw,0,0,3,7,16,36,ironBlue,2)
 block(jaw,-s*3,0,-14,8,18,8,smoked,1)
 block(jaw,0,27,21,6,59,8,tin,1.2)
 block(jaw,0,39,20,9,27,10,ironBlue,2)
 block(jaw,0,55,22,11,16,15,edge3,1)
 let knuckle=disk3(jaw,0,0,18,6,21,brass3);knuckle.rotation.x=PI/2
 hooks.push(jaw)
 }
 let boom=group3(room),end=group3(room)
 function arm(p,n){
  let base=group3(p)
  block(base,0,0,.47,25,24,.87,ironBlue)
  for(let s of [-1,1])block(base,s*11,0,.38,7,32,.65,enamel)
  block(base,0,0,.51,28,34,.08,stripe)
  block(base,0,0,.09,34,39,.06,black3)
  block(base,0,0,.93,32,35,.07,smoked)
  block(base,0,18,.48,7,5,.79,n?copper3:tin)
  for(let s of [-1,1])block(base,s*18.5,0,.5,5,6,.98,black3)
  batch(base)
 }
 arm(boom,0);arm(end,1)
 let elbow=group3(room)
 ball(elbow,0,0,0,23,25,25,smoked)
 for(let s of [-1,1]){
  let m=disk3(elbow,s*20,0,0,21,13,enamel);m.rotation.z=PI/2
  let cap=disk3(elbow,s*28,0,0,11,7,edge3);cap.rotation.z=PI/2
 }
 batch(root);batch(blade);batch(elbow);batch(sponge)
 robot={fork,badges,tag,drive,head,eye,eyeLight,blade,elbow,boom,end,sponge,pad,faceTip,drops,hooks}
 plunger=group3(room,412,-302,16)
 block(plunger,43,0,8,10,29,83,ironBlue,2)
 block(plunger,23,0,49,47,23,12,enamel,3)
 disk3(plunger,0,0,51,15,31,copper3)
 ring(plunger,0,0,62,15.2,1.6,unlit('#b18b43'))
 disk3(plunger,0,0,67,13,2,edge3)
 bolt3(plunger,0,0,69,.92)
 let piston=group3(plunger)
 disk3(piston,0,0,30,7,27,tin);disk3(piston,0,0,15,13,9,smoked)
 plunger.crank=piston
}
function robotPose(){
 const {drive,head,eye,eyeLight,blade,elbow,boom,end,sponge,pad,faceTip,drops,hooks}=robot,j=botJob
 const moving=j&&j.kind!==3,clean=j?.kind===4,grip=j?.kind===2,paint=j?.kind===7
 robot.tag.material.map=robot.badges[paint?1:grip?2:0]
 let pos=botPosition(j)
 let folded=moving?ease(j.t/.18)*ease((1-j.t)/.15):0
 let traveling=grip?ease(j.t/.13)*ease((.68-j.t)/.12):0
 let baseX=lerp(clamp(pos.x+lerp(50,36,folded),-427,427),pos.x,traveling)
 drive.position.set(baseX,lerp(240,pos.y,traveling),traveling*724)
 drive.visible=traveling<.01||traveling>.995
 head.position.copy(pos)
 head.rotation.x=moving?-.17*(1-folded):-.17
 eye.material.color.set(moving?'#8effeb':L(4)&&state.auto?'#76c3ac':'#ffb042')
 eyeLight.material.opacity=moving?.75:.5
 let offset=grip?folded*83:0
 blade.position.y=offset
 robot.fork.visible=!!grip&&folded>.4
 let a=drive.position.clone().add(V3(0,0,94)),b=pos.clone().add(V3(0,12+offset,68))
 let elbowPos=V3((a.x+b.x)*.5+lerp(40,3,folded),lerp(a.y,b.y,.47)+lerp(19,27,folded),max(a.z,b.z)+33+folded*46)
 elbow.position.copy(elbowPos)
 function span(o,v,w){o.position.copy(v);o.quaternion.setFromUnitVectors(V3(0,0,1),w.clone().sub(v).normalize());o.scale.z=v.distanceTo(w)}
 span(boom,a,elbowPos);span(end,elbowPos,b)
 sponge.visible=clean||!moving&&L(4)>0;pad.visible=!!paint;hooks.forEach((o,i)=>{o.visible=!!grip&&folded>.4;o.position.x=(i?1:-1)*(j&&j.t>.26&&j.t<.76?23:36)})
 if(paint)faceTip.material.color.set(tintColors[j.paint])
 drops.visible=clean&&j.t>.17&&j.t<.83
 if(drops.visible)drops.children.forEach((o,i)=>{
 let t=(ts*4.4+i*.384)%1
 o.position.set(-31+cos(i*4)*19-37*t,(i%2?1:-1)*(29+21*t+14*sin(i)),sin(t*PI)*16-7)
 })
 plunger.visible=L(3)>0||rush()||j?.kind===3
 plunger.crank.position.z=j?.kind===3?-15*ease((j.t-.4)/.43):0
}
