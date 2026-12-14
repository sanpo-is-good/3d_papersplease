function nextStep(){return ""}
function onTable(p){
 let [x,y]=rayXY(p,51)
 return atDesk()&&x>-520&&x<519&&y<198&&y> -203
}
function placePoint(p){
 let [x,y]=rayXY(p,35)
 x=clamp(x,-359,369)
 let outside=x< -305?180-(abs(x+305)*.56):178-(x+305)*.104
 let gap=clamp(outside-63,39,113)
 // The near wall hides the lowest part of the cushion. Set items on its raised inner fold.
 let nearGap=max(35,gap-24)
 y=clamp(-y,-nearGap,gap)
 if(y<0&&y>-nearGap*.75)y=-nearGap*.88
 else if(y>=0&&y<gap*.68)y=gap*.78
 if(x< -192){x=max(x,-299);y=y<0?-91:105}
 return [x,y]
}
function mark(id,x,y,z,w,h){
 let pts=[]
 for(let a of [-1,1])for(let b of [-1,1])pts.push(project3(x+w*.5*a,y+h*.5*b,z))
 let xx=pts.map(v=>v[0]),yy=pts.map(v=>v[1])
 let xc=(min(...xx)+max(...xx))*.5,yc=(max(...yy)+min(...yy))*.5
 listen(id,xc,yc,max(49,max(...xx)-min(...xx)),max(49,max(...yy)-min(...yy)))
}
function contacts(){
 if(focus<.23&&!stamped&&bathCam<.18){
 if(atDesk()){
  mark('ticket',-369,-285,-8,204,151)
  mark('spindle',292,-302,-16,105,89)
  if(S())mark('rule',30,326,83,125,144)
  if(!current.clean&&!botJob)mark('towel',restX,basinY,-18,95,113)
  mark('seal',411,-302,8,96,98)
  mark('book',-205,-304,-11,84,104)
  if(!botJob)mark('robot',-432,223,146,128,123)
  if(current.p.mail!==-1)mark('letter',392,13,29,105,69)
  for(let a of current.placed)mark('inside'+a.id,a.x,a.y,restHeight(a)+13,62,61)
 }
 if(familyFor()&&abs(angleFix(camPan-turn))<.69){
  let mid=tubeGlass.getWorldPosition(V3()),[x,y]=project3(...mid.toArray())
  listen('visitor',x,y,221/camScale,153/camScale)
 }
 let dir=camera.getWorldDirection(V3())
 for(let [id,r] of stations){
  if(placed(id)||botJob?.kind===2&&botJob.id===id)continue
  let mid=r.mid.clone()
  if(id>=21&&state.garden[id-21]<1)mid.z=154+74*state.garden[id-21]
  let depth=mid.clone().sub(camera.position).dot(dir)
  if(depth<300)continue
  let [x,y]=project3(...mid.toArray())
  if(x< -sx/unit-40||x>1440+sx/unit+40||y< -sy/unit-30||y>880+sy/unit+30)continue
  let s=vh/unit/(2*depth*Math.tan(camera.fov*PI/360))
  listen('piece'+id,x,y,max(79,(abs(r.side)===1?r.size.y:r.size.x)*s*1.18),max(77,(r.size.z+16)*s))
 }
 }
 paletteHits()
 if(bathCam>.28&&atBath(current)){
  if(current.linen==='case')mark('case',caseX,-305,-11,127,100)
  else{
   mark('bath',basinX,basinY,-24,155,132)
   mark('valve',basinX-55,basinY+45,-2,61,66)
   mark('rack',restX,basinY,-26,101,106)
  }
 }
 if(panel)return
 listen('pause',W+sx/unit-53,-sy/unit+45,89,81)
}
function inkLine(s,x,y,size=20,col=paper,w=818){
 if(!s)return
 let width=min(w,round(s.length*size)+24)
 corners(x-width/2,y-20,width,40,black,4)
 bit(s,x,y,size,col===paper||col===tangerine?col:paper,'center',width-13)
}
function workView(){
 let hw=sx/unit,hh=sy/unit,x=W+hw-53,y=-hh+45
 if(stamped){cv.style.cursor='default';return}
 contacts();touchEcho()
 const wall=nearestSide()
 if(focus<.12&&bathCam<.12&&!heldItem){
  for(let side of [-1,1]){
   const mid=side<0?38-hw:1402+hw
   const over=zone(side<0?'turnLeft':'turnRight',mid,436,78,272)
   if(over||finger)line([[mid-6*side,418],[mid+5*side,436],[mid-6*side,454]],over?'#faf3e3bb':'#ead6bf82',3)
  }
  if(wall){
   const here=zone('return',1339+hw,H+hh-50,186,85)
   let a=1339+hw,b=H+hh-50
   line([[a+14,b-12],[a+14,b+2],[a-14,b+2]],here?paper:'#f1e9e08c',3)
   line([[a-6,b-6],[a-14,b+2],[a-6,b+10]],here?paper:'#f1e9e08c',3)
  }
 }
 let over=hit(pointer)
 for(let j=-1;j<=1;j++)box(x-11,y+j*6,22,2,over==='pause'?paper:'#efdfcd75')
 if(!S()&&state.power>=5&&!heldItem&&!wall){
  let u=1319+hw,v=H+hh-40
  listen('lever',u,v,161,67);for(let i of [-1,1])caret(u+i*10,v,over==='lever'?paper:'#e88071',.94)
 }
 if(heldItem){
  listen('returnItem',1346+hw,H+hh-47,167,80)
  for(let i of [-1,1])line([[1333+hw,H+hh-47-12*i],[1357+hw,H+hh-47+12*i]],'#eee0d5b3',3)
 }
 let tool=toolsGroup.visible&&!current.autoPos&&(!over||hand?.wipe)&&!atBath(current)
 cv.style.cursor=hand?.look||hand?.carry||heldItem||hand?.soap?'grabbing':over?'pointer':tool?'none':wall?'grab':'default'
}
function renderOverlay(){
 g=display;hitAreas=[];navList=[]
 let viewKey=[mode(),panel,folio,confirmId,S()?.intro].join('.')
 if(viewKey!==lastScene){lastScene=viewKey;navIndex=-1;lineID=''}
 const hw=sx/unit,hh=sy/unit
 g.clearRect(-hw-2,-hh-2,W+2*hw+4,H+2*hh+4)
 if(panel){
  if(mode()==='home')dim(.18)
  box(-hw,-hh,W+hw*2,H+hh*2,'#030504a8')
  if(panel==='spindle')spindleSheet()
  else if(panel==='ticket')ticketPage()
  else if(panel==='visitor')visitorPage()
  else if(panel==='rule')daySheet(true)
  else if(panel==='letter')readLetter(activeMail)
  else menus()
 }else if(mode()==='work')workView()
 else storyDraw()
 if(panel||mode()!=='work')cv.style.cursor=hit(pointer)||panel==='letter'?'pointer':'default'
 if(messageTo>pulseTime&&(mode()!=='work'||panel)&&mode()!=='report'){
  box(720-418,82,836,56,'#08100ff2',2)
  inkLine(message,720,110,23,glowText)
 }
}
function renderFrame(dt=0){
 if(['work','haunt'].includes(mode())&&!panel)refreshScene(dt)
 else if(!['work','haunt','report'].includes(mode())&&!panel)renderOutside(dt)
 renderOverlay();handleTime++
}
function advanceTime(dt){
 pulseTime+=dt;roomTone();sinkAudio()
 if(folio==='radio'){
  radioSignal=abs(radioDial-night().band)<=2?radioSignal+dt:0
  if(radioSignal>.47){hand=null;decode()}
 }
 timeStep(dt)
}
function frame(){
 let t=now(),dt=lastFrame?clamp((t-lastFrame)/1000,0,.25):0;lastFrame=t
 if(!ready)return
 if(resetArmed&&now()-resetArmed>5200)resetArmed=0
 if(visible){advanceTime(dt);renderFrame(dt)}
 requestAnimationFrame(frame)
}
async function boot(){
 await Promise.all(Object.keys(rawData).map(async k=>{let a=new Image();a.src='data:image/'+(k==='rima'?'png':'webp')+';base64,'+rawData[k];await a.decode();A[k]=a;delete rawData[k]}))
 await document.fonts.ready;fit();makeTokens();prepPrint();state.mute=meta.mute
 queue();initWorld();ticketModels();$('wait').hidden=true;ready=true;frame()
}
boot().catch(e=>{console.error(e.stack);$('wait').textContent='WebGL 2 対応のブラウザで開いてください。'})
function openPanel(name){
 panel=name;hand=null;keyHeld=false;resetArmed=0;infoTo=0;info='';pressTrack=null
 if(name==='record')subPage=max(0,state.archive.length-1)
 fx('paper');cv.style.cursor='default';save();hitAreas=[]
}
function openLetter(i){
 if(i<0)return
 openLeaf(i);openPanel('letter')
}
function activate(id){
 if(!id)return
 if(id!=='graduate'&&id!=='erase')resetArmed=0
 if(id.startsWith('gear')){changeGear(Number(id.slice(4)));return}
 if(id==='feed'||id==='snap'){drive()[id]=!drive()[id];fx('tap');save();return}
 
 if(id==='lever'&&!S()){if(state.power>=5)openPanel('');pullLever();return}
 if(id==='title'){title();return}
 if(id==='retire'){if(quotaMet())report();return}
 if(id==='tvloc'){
  openPanel('')
  if(current.clean&&!current.finished&&!autoWorks(7)){memo('化粧を終えてから面会する');return}
  turnTo(1);memo('テレビを押すと面会できます',2);return
 }
 if(id.startsWith('look')){
  let k=Number(id.slice(4));openPanel('')
  if(placed(k)){homeView();memo('もう棺に入っている');return}
  if(current.clean&&!current.finished&&!autoWorks(7)){memo('化粧してから取りに行こう');return}
  lookFor(k);memo(items[k]+'　／　'+bayLabel(k),2);return
 }
 if(['shop','record','pause','rule','spindle','ticket'].includes(id))openPanel(id)
 else if(id==='dismiss')openPanel('')
 else if(id==='openup')openPanel('shop')
 else if(id==='openlog')openPanel('record')
 else if(id==='read')openLetter(state.archive[subPage]??-1)
 else if(id==='auto'||id==='toggle'){
 state.auto=!state.auto;if(!state.auto&&!rush())botJob=null;fx('tap');save()
 }else if(id==='audio'){
 meta.mute=state.mute=!state.mute;writeMeta();initSound();fx('place');save()
 }else if(id.startsWith('buy')){
 let i=Number(id.slice(3))
 if(affordable(i))upgrade(i)
 else fx('tap')
 }else if(id==='older'){subPage=max(0,subPage-1);fx('paper')}
 else if(id==='newer'){subPage=max(0,min(state.archive.length-1,subPage+1));fx('paper')}
 else if(!S()&&id==='graduate'&&canReset()){
 if(!resetArmed)resetArmed=now()
 else graduate()
 }else if(id==='erase'&&!S()){
 if(!resetArmed)resetArmed=now()
 else{
 let mute=state.mute;state=startState();state.mute=mute;arrived=ts;watering.fill(-2);queue();openPanel('');resetView()
 }}
}
function resetView(){homeView()}
const heldScreen=()=>hand?.carry?pointer:heldItem?.drop||(!finger&&onTable(pointer)?pointer:[951,639])
function carryItem(id){
 heldItem={id,start:ts,from:parcels.get(id).outer.position.clone(),drop:null}
 homeView();fx('tap')
}
function dropIn(atPoint){
 if(!heldItem)return
 if(!onTable(atPoint)){heldItem.drop=null;return}
 let id=heldItem.id,from=parcels.get(id).outer.position.clone()
 if(place(id,placePoint(atPoint)))placed(id).from=from
 heldItem=null
}
function cancelCarry(){heldItem=null;hand=null;fx('tap')}
function dragDial(){let k=round(clamp((pointer[0]-300)/8.4,0,100));if(abs(radioDial-k)>2)fx('tap');radioDial=k}
function down(e){
 if(!ready||hand)return
 e.preventDefault()
 try{cv.setPointerCapture(e.pointerId)}catch(_){}
 initSound();pointer=relative(e);finger=e.pointerType==='touch';navIndex=-1;offlineReport=null
 let id=hit(pointer)
 if(panel){
  if(panel==='letter'){openPanel('');return}
  if(id==='copy'){
   if(pointer[0]>390){notice('薄紙の左端から右へなぞる');return}
   pressTrack={value:0};hand={id:e.pointerId,trace:true};return
  }
  if(id)activate(id)
  else if(pointer[0]<163||pointer[0]>1277||pointer[1]<46||pointer[1]>829)openPanel('')
  return
 }
 if(mode()!=='work'){
  if(id==='dial'){hand={id:e.pointerId,dial:true};dragDial();return}
  if(id)turnSpeech(id)
  return
 }
 if(stamped)return
 if(heldItem){
  if(e.button>0||id==='returnItem'){cancelCarry();return}
  if(abs(angleFix(camPan))>.025)heldItem.drop=pointer
  else if(onTable(pointer))dropIn(pointer)
  else memo('棺の内側へ')
  return
 }
 if(id==='pause'||id==='rule'||id==='spindle'){openPanel(id);return}
 if(atBath(current)){soapDown(e,id);return}
 if(id==='towel'){
  if(current.linen==='held'){current.linen='rack';fx('fold');save();return}
  pickTowel()
  hand={id:e.pointerId,wipe:true,last:null,stage:-1,pick:true};return
 }
 if(id==='turnLeft'||id==='turnRight'){turnBy(id==='turnLeft'?-1:1);return}
 if(id==='return'){homeView();return}
 if(id==='lever'){pullLever();return}
 if(id==='ticket'){openPanel('ticket');return}
 if(id==='letter'){openLetter(current.p.mail);return}
 if(id==='visitor'&&familyFor()){
  let s=S();s.nicknames??=[];if(!s.nicknames.includes(current.p.id))s.nicknames.push(current.p.id)
  openPanel('visitor');fx('tune');return
 }
 if(id==='book'){openPanel('record');return}
 if(id==='robot'){openPanel('shop');return}
 if(id.startsWith('tint')||id.startsWith('pan')){
  if(id.startsWith('pan')){let index=Number(id.slice(3));useTint(pickTone(index),index)}
  else useTint(Number(id.slice(4)))
  hand={id:e.pointerId,wipe:true,pigment:true,last:null,stage:current.step};return
 }
 if(id==='seal'){seal();return}
 if(id.startsWith('piece')||id.startsWith('inside')){
  let inside=id.startsWith('inside'),item=Number(id.slice(inside?6:5))
  if(botJob?.kind===2&&botJob.id===item)return
  if(item>=21&&state.garden[item-21]<1){water(item-21);return}
  if(!inside)carryItem(item)
  hand={id:e.pointerId,item,start:pointer,inside,dragItem:true,carry:!inside};return
 }
 if((e.button>0||!onTable(pointer)||current.finished||botJob)&&focus<.45){
  hand={id:e.pointerId,look:true,start:pointer,ax:camTargetX,ay:camTargetY};return
 }
 if(!current.finished&&!botJob){
  if(!current.clean&&current.linen!=='held'){current.bob=ts;fx('dry');return}
  let q=touch3(pointer);hand={id:e.pointerId,wipe:true,last:q,stage:current.clean?current.step:-1}
  if(!current.clean)scrub(q)
  else applyMakeup(q)
 }
}
function move(e){
 if(!ready)return
 pointer=relative(e);finger=e.pointerType==='touch';navIndex=-1
 if(!hand||hand.id!==e.pointerId)return
 if(hand.soap){scrubCloth(pointer);return}
 if(hand.trace){
  if(pressTrack)pressTrack.value=max(pressTrack.value,clamp((pointer[0]-269)/556))
  return
 }
 if(hand.dial){dragDial();return}
 if(panel||stamped)return
 if(hand.look){
  camTargetX=hand.ax-(pointer[0]-hand.start[0])*.0027
  camTargetY=clamp(hand.ay-(pointer[1]-hand.start[1])*.001,-.33,.34);return
 }
 if(hand.dragItem){
  if(hypot(pointer[0]-hand.start[0],pointer[1]-hand.start[1])>9)hand.moved=hand.carry=true
  return
 }
 if(hand.wipe){
  if(hand.pick&&!onTable(pointer))return
  if(hand.pigment&&(pointer[1]>575&&pointer[0]>820))return
  let p=touch3(pointer)
  if(!current.clean&&current.linen==='held'){
   scrub(p,hand.last)
  }
  else if(!current.finished&&hand.stage===current.step)applyMakeup(p,hand.last)
  hand.last=p
 }
}
function up(e){
 if(!hand||e.pointerId!==hand.id)return
 move(e);if(!hand)return
 if(hand.soap){if(current.linen==='dry'&&hit(pointer)==='rack')returnLinen();save()}
 else if(hand.trace){
  if(pressTrack?.value>=.89)traceName()
  pressTrack=null
 }else if(hand.dial){
  if(abs(radioDial-night().band)<=2)decode()
 }else if(hand.look){
  if(abs(camTargetX-round(camTargetX/turn)*turn)<.18)camTargetX=round(camTargetX/turn)*turn
  if(abs(camTargetY)<.075)camTargetY=0
 }else if(!panel&&!stamped&&hand.dragItem){
  let id=hand.item
  if(hand.inside){
   if(hand.carry&&onTable(pointer)){let prev=parcels.get(id).outer.position.clone();if(place(id,placePoint(pointer),true,true))placed(id).from=prev}
   else putBack(id)
  }else if(!hand.moved&&heldItem&&stageLv(2)&&drive().snap){heldItem.snap=true;fx('reel',stageLv(2))
  }else if(hand.moved&&heldItem){
   if(abs(angleFix(camPan))>.025||ts-heldItem.start<.36)heldItem.drop=pointer
   else dropIn(pointer)
  }
 }
 hand=null
}
cv.addEventListener('wheel',e=>{
 if(!ready||panel||stamped||mode()!=='work'||heldItem)return;e.preventDefault()
 camTargetScale=clamp(camTargetScale+clamp(e.deltaY*.001,-.16,.16),.64,1.29)
},{passive:false})
function release(){hand=null;keyHeld=false;pressTrack=null;pointer=[-200,-200];cv.style.cursor='default'}
function keyDown(e){
 if(!ready||(e.repeat&&!e.key.startsWith('Arrow'))||e.metaKey||e.ctrlKey||e.altKey)return
 let c=e.key.toLowerCase();initSound();offlineReport=null
 if(c==='m'){activate('audio');return}
 if(navList.length&&!stamped&&(c==='arrowdown'||c==='arrowup')){
   e.preventDefault();navIndex=(navIndex<0?(c==='arrowup'?navList.length-1:0):(navIndex+(c==='arrowup'?-1:1)+navList.length)%navList.length);fx('tap');return
 }
 if(c==='enter'&&navIndex>=0&&navList[navIndex]){
   e.preventDefault();let chosen=navList[navIndex];navIndex=-1
   if(panel)activate(chosen);else handleStory(chosen)
   return
 }
 if(!panel&&mode()!=='work'&&['enter',' '].includes(c)&&['close','intro','wake'].some(v=>hitAreas.some(a=>a.id===v))){
  if(folio==='answer'||folio==='heard'){turnSpeech('close');return}
  if(mode()==='intro'||mode()==='sleep'){turnSpeech(mode()==='sleep'?'wake':'intro');return}
 }
 if(panel){
  if(['escape','h','t','?','enter','l','u','b','n'].includes(c))openPanel('')
  if(panel==='spindle'&&/^[1-6]$/.test(c))changeGear(Number(c)-1)
  if(panel==='shop'&&/^[1-8]$/.test(c))upgrade(Number(c)-1)
  if(panel==='record'&&c==='arrowleft')activate('older')
  if(panel==='record'&&c==='arrowright')activate('newer')
  return
 }
 if(mode()!=='work'){
  if(c==='escape'&&folio)handleStory('close')
  else if(c==='escape'&&cover)handleStory('title')
  else if(folio==='radio'&&(c==='arrowleft'||c==='arrowright'))handleStory(c==='arrowleft'?'minus':'plus')
  else if(c==='enter'&&!folio){
   let id=({intro:'intro',brief:'brief',report:'home',sleep:'wake',end:S()?.part?'title':'final'})[mode()]
   if(id)turnSpeech(id)
  }
  return
 }
 if(stamped)return
 if(heldItem){if(c==='escape')cancelCarry();if(c==='enter'){place(heldItem.id);heldItem=null}return}
 if(c==='escape'||c==='h'||c==='?'){openPanel('pause');return}
 if(c==='u'||c==='l'||c==='t'){openPanel(c==='u'?'shop':c==='l'?'record':'ticket');return}
 if(c==='b'){openPanel('spindle');return}
 if(c==='w'&&current.linen==='rack'){pickTowel();return}
 if(c==='n'&&S()){openPanel('rule');return}
 if(atBath(current)&&c!==' ')return

 if(c==='0'||c==='arrowup'){homeView();return}
 if(c==='arrowdown'){turnTo(2);return}
 if(['q','e','arrowleft','arrowright'].includes(c)){
  e.preventDefault();turnBy(c==='q'||c==='arrowleft'?-1:1);return
 }
 if(c==='f'){pullLever();return}
 if(c==='a'){activate('auto');return}
 if(c===' '&&(!S()||S().slow)){e.preventDefault();keyHeld=true;practice=0;return}
 if(c==='enter'){e.preventDefault();seal()}
 if('12345'.includes(c)&&c.length===1&&current.clean&&!current.finished)useTint(Number(c)-1)
 if(c==='g')for(let i=0;i<3;i++)if(state.garden[i]<1)water(i)
 if(c==='r'&&current.p.mail>=0)openLetter(current.p.mail)
}
function visibility(){
 if(!ready)return
 if(document.hidden){
 visible=false;away=date();release();roomTone();save()
 }else{
 if(away&&!panel&&!cover&&!S()){
 let old=state.id;offline((date()-away)/1000)
 if(old!==state.id)queue()
 }
 visible=true;away=0;lastFrame=now();save()
 }
}
cv.addEventListener('pointerdown',down)
cv.addEventListener('pointermove',move)
cv.addEventListener('pointerup',up)
cv.addEventListener('pointercancel',release)
cv.onpointerleave=()=>{if(!hand)release()}
cv.oncontextmenu=e=>e.preventDefault()
window.addEventListener('keydown',keyDown)
window.addEventListener('keyup',e=>{if(e.key===' ')keyHeld=false})
window.addEventListener('resize',()=>{release();fit();viewSize()})
window.addEventListener('blur',release)
window.addEventListener('pagehide',()=>{if(ready&&visible)save()})
document.addEventListener('visibilitychange',visibility)
