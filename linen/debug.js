function capture(){
 let shot=surface(cv.width,cv.height),r=shot.getContext('2d')
 r.drawImage($('world'),0,0,cv.width,cv.height);r.drawImage(cv,0,0)
 return shot.toDataURL('image/jpeg',.96).split(',')[1]
}
window.test={capture,get ready(){return ready},get snap(){return {id:state.id,panel,ts,age:current.age,focus,clean:current.clean,cheeks:current.cheeks,finished:current.finished,step:current.step,tint:current.tint,placed:current.placed,ok:solved(),stamped,closing,slideX,patches:current.patches.map(t=>t.done),hits:hitAreas.map(t=>[t.id,...viewXY(t.x+t.w/2,t.y+t.h/2)]),points:cheekPoints.concat([lipPoint]).map(p=>viewXY(...toScreen(p))),target:current.p.need,lev:state.lev,cash:state.cash,bot:botJob}},get c(){return current},get st(){return state},get room(){return room},screen:(x,y)=>viewXY(...toScreen([x,y])),draw:renderFrame,go:openPanel,process:tick,upgrade,seal,place,applyMakeup,scrub,activate,queue,water,useTint,offline,pullLever}
window.press=(s,x,y,k=0)=>({down,move,up}[s]?.({pointerId:222,clientX:x,clientY:y,button:k,preventDefault(){}}))
test.orbit=(x,y,z)=>{camTargetX=x;camTargetY=y;camTargetScale=z}
test.aim=(a,t=0,z=1)=>{camTargetX=camPan=a;camTargetY=camTilt=t;camTargetScale=camScale=z}
Object.assign(test,{handleStory,mode,advanceTime,timeStep,show:renderOverlay,getState:()=>[mode(),panel,folio,heldItem?.id,camPan,S()?.d,S()?.remaining,hand?.id,focus],beginShift,setDay,firstNight,profile,dutyFor,judge,traceName,decode,lookFor,openLetter,reply,goHome,report,title,cutTo,settleGhost,canStamp,ward:()=>[camPan,camTargetX],press:window.press,game:()=>S(),toView:viewXY,point:toScreen,dropIn,turnBy,turnTo,carryItem,meta})
function finishTowel(){
 if(!current.clean||current.linen!=='bath')throw Error('cloth not ready for washing')
 current.faucet=true;hand={id:11,soap:true}
 for(let k=0;k<25;k++)timeStep(.1)
 hand=null;timeStep(1.05)
 if(current.linen!=='case')throw Error('did not rinse and return')
 soapDown({},'case');timeStep(.55)
}
Object.assign(test,{finishTowel,pickTowel})
test.checkRoutes=()=>{
 const assert=(v,name)=>{if(!v)throw Error(name+' ['+[state.id,mode(),panel,folio,current.step,current.clean,current.placed.map(x=>x.id),S()?.remaining]+']')}
 const step=handleStory
 function tend(){
  const c=current
  assert(!c.clean,'dirty')
  pickTowel();for(const pt of c.patches)scrub([pt.x-60,pt.y],[pt.x+60,pt.y])
  assert(c.clean,'unwashed');finishTowel()
  timeStep(.51)
  for(let t of c.p.recipe){
   useTint(t)
   if(t<2){applyMakeup(cheekPoints[0]);applyMakeup(cheekPoints[1])}
   else applyMakeup(t===4?blossomPoint:lipPoint)
   timeStep(.24)
  }
  assert(c.finished,'makeup')
 }
 function dispatch(rule=true,carbon=true){
  const c=current,s=S(),p=c.p
  if(p.mail>=0)openLeaf(p.mail)
  let {need,bloom,taken}=dutyFor(p)
  if(rule!=='omit'){
   if(carbon&&taken.length){assert(s.trace,'unknown');traceName();assert(c.traced,'trace')}
   for(let id of rule?need:p.need)assert(place(id),'place')
   if(bloom!=null){
    for(let q=0;q<6&&state.garden[bloom-21]<1;q++){timeStep(.4);water(bloom-21)}
    assert(place(bloom),'flower')
   }
  }
  const r=judge(c)
  if(rule===true&&carbon)assert(r.ok&&r.peace,'wrong duty')
  if(!rule&&taken.length)assert(!r.ok&&r.peace,'family')
  seal();assert(stamped,'stamp')
  timeStep(1.84);assert(switched,'movement');timeStep(1.24)
  return r
 }
 const rows=[]
 for(const k of [0,1,2,3,4,5]){
  firstNight()
  for(let j=0;j<prologue.length;j++)step('intro')
  for(let d=0;d<7;d++){
   let s=S()
   assert(mode()==='brief'&&s.d===d,'brief')
   step('brief')
   if(k===5||k===4&&d>1){
    timeStep(400);assert(mode()==='timeout','no time')
    if(d===0){step('overtime');assert(s.overtime,'overtime');timeStep(90)}
    else step('retire')
   }else for(let j=0;j<totalTonight();j++){
    assert(mode()==='work','work')
    const p=current.p
    tend()
    let r=dispatch(k===4||k===2&&d===0&&j===0?'omit':k===3?false:true,k===0||k===1)
    if(!r.peace){
     assert(mode()==='haunt','ghost')
     if(k===4)timeStep(17)
     else step('call')
    }
   }
   assert(mode()==='report','no report')
   const before=state.cash,spent=bills();step('home')
   assert(state.cash===before-spent,'bills')
   if(k===0||k===3||k===4&&d===0){
    step('talk');assert(folio==='talk','no talk')
    step(d%2?'yes':'no');step('close')
   }
   if(k===0){
    step('radio');assert(folio==='radio','radio')
    radioDial=night().band;advanceTime(.6);assert(folio==='heard','no audio');step('close')
    assert(!s.hours,'slots')
   }else if(k===3||k===1)step('casual')
   else if(k===4&&d===0)step('mend')
   assert(mode()==='home','not home')
   step('sleep');assert(mode()==='sleep','not sleep')
   step('wake')
  }
  let s=S()
  if(mode()==='last')step(k===0||k===1?'transmit':k===2?'obey':'escape')
  assert(mode()==='end'&&s.outcome===k,'outcome '+k+' actual '+s.outcome)
  if(k===0)assert(state.total===24&&s.named===24&&state.archive.length===7&&s.heard.length===7&&s.bond===7&&s.caseErrors===0,'perfect')
  rows.push([k,results[k][0],state.total,s.named,s.recovered,s.infra,state.cash,s.bond,s.heard.length])
  step('final');step('title')
 }
 assert(meta.outcomes.length===6,'shelf')
 step('chapters');step('rewind3');step('rewind3')
 assert(mode()==='brief'&&S().d===3&&meta.pages.length===4,'rewind')
 step('title');step('continueFree');assert(!S(),'free')
 for(let i=0;i<5;i++){
  tend();for(let id of current.p.need)place(id)
  seal();timeStep(3)
 }
 assert(state.power===5,'lever')
 pullLever();for(let i=0;i<1000&&state.total<10;i++)timeStep(.05)
 assert(state.total===10,'rush')
 timeStep(3)
 for(let i of [2,3,4,7])upgrade(i)
 assert(autoOn(),'automation')
 let active=new Set()
 for(let j=0;j<2500&&state.total<16;j++){timeStep(.052);if(botJob)active.add(botJob.kind)}
 assert(active.size===4&&state.total===16,'robot')
 timeStep(3);offline(100);assert(state.total>16,'offline')
 let total=state.total
 title();step('resume');assert(S()&&S().d===3&&mode()==='brief','separate')
 return {rows,devices:[...active],total}
}
test.spindle=()=>({beats,stock:drive().stock,revs:drive().revs,slots:drive().slots,radius:radius(),belt:belt(),gain:gainPerSec(),auto:drive().snap})
test.upgrades=()=>{
 const verify=(v,msg)=>{if(!v)throw Error(msg+JSON.stringify(test.spindle()))}
 firstNight();setDay(0);beginShift()
 let old=radius()
 pickTowel();scrub([-360,-4],[381,-4])
 verify(current.clean&&beats===5&&drive().stock===1,'first five')
 let earned=drive().stock;save();title();handleStory('resume')
 verify(earned===drive().stock&&current.clean,'reload')
 changeGear(0);verify(radius()>old&&drive().stock===0,'cloth')
 changeGear(0);verify(stageLv(0)===1&&drive().stock===0,'price gate')
 finishTowel();useTint(0);timeStep(.69);applyMakeup(cheekPoints[0]);applyMakeup(cheekPoints[1]);timeStep(.33);useTint(2);applyMakeup(lipPoint)
 timeStep(.34);place(13);let credit=drive().revs
 putBack(13);place(13);verify(drive().revs===credit,'no double credit')
 seal();timeStep(3);verify(drive().stock>=1,'paid')
 let slow=belt()
 drive().stock=120;changeGear(1);changeGear(1);changeGear(2);changeGear(3);changeGear(4);changeGear(5)
 verify(belt()<slow&&gainPerSec()>0,'speed')
 pickTowel();scrub([-361,-4],[381,-4]);finishTowel();timeStep(.7);verify(current.tint===1,'feed')
 applyMakeup(cheekPoints[0],cheekPoints[1]);verify(current.tint===3,'lip tint')
 applyMakeup(lipPoint,null,true);timeStep(.74)
 carryItem(6);heldItem.snap=true;camPan=0;timeStep(.5)
 verify(!!placed(6),'magnet');let st=drive().stock;timeStep(20);verify(drive().stock>st,'passive')
 save();title();handleStory('resume');verify(!!placed(6)&&stageLv(1)===2,'saved equipment')
 return test.spindle()
}
test.feedback=()=>({winder:reelBox.base.visible,rotation:reelBox.drum.rotation.z,shadow:placementShadow.visible,greeting:mode()==='home'?homeGreeting():null})
// Start with the empty free-shift ledger. Buy every part with the preceding shifts' proceeds.
test.longShift=()=>{
 const verify=(v,m)=>{if(!v)throw Error(m+' '+JSON.stringify([state.total,state.cash,state.lev,current.p.id,botJob]))}
 title();loadMode(startState(),'free')
 for(let j=0;j<5;j++){
  pickTowel();scrub([-392,-4],[390,-4]);finishTowel();timeStep(.65)
  for(let p of current.p.recipe){
    useTint(p)
    if(p<2)applyMakeup(cheekPoints[0],cheekPoints[1])
    else applyMakeup(p===4?blossomPoint:lipPoint)
    timeStep(.27)
  }
  for(let id of current.p.need)place(id)
  seal();timeStep(3)
 }
 verify(state.power===5,'charge')
 pullLever()
 for(let i=0;i<800&&state.total<10;i++)timeStep(.1)
 timeStep(3)
 verify(state.total===10,'burst')
 for(let k of [4,7,2,3])upgrade(k)
 for(let k of [2,4,3])changeGear(k)
 verify(autoOn()&&stageLv(2)>0,'purchase')
 for(let i=0;i<14000&&state.total<100;i++){
  timeStep(i%3?.092:.17)
  if(state.total===99)verify(!canReset(),'premature')
 }
 timeStep(3)
 verify(canReset()&&state.total===100&&state.archive.length===8,'hundred')
 let retained=drive().stock,cash=state.cash
 graduate()
 verify(price()===24&&state.lev.every(n=>!n)&&drive().stock===retained&&stageLv(2)===1&&state.badge===1,'carry')
 title();handleStory('continueFree')
 verify(state.run===0&&state.total===100&&state.badge===1,'reload')
 return {cases:state.total,cashBefore:cash,gears:drive().stock,letters:state.archive.length,priceAfter:price(),badge:state.badge}
}
