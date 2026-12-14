// Story saves, endless mode and the chapter shelf are deliberately independent.
const storyKey='dawn.story.3',metaKey='dawn.shelf.3'
const readLocal=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(_){return null}}
let meta=readLocal(metaKey)||{outcomes:[],pages:[],slow:false,mute:false}
let storySlot=readLocal(storyKey),freeSlot=readLocal(key)
let cover='title',folio='',pageNo=0,confirmId='',pressTrack=null,answerPage='',radioDial=50,radioSignal=0
let pulseTime=0,fadeTime=0,message='',messageTo=0,choiceNote='',lastShot=-10,watching=-1
const S=()=>state.story,night=()=>nights[S().d],mode=()=>cover||S()?.phase||'work'
const totalTonight=()=>night().ids[1]-night().ids[0]
const writeMeta=()=>{try{localStorage.setItem(metaKey,JSON.stringify(meta))}catch(_){disk=false}}
const labelNight=d=>'第'+'一二三四五六七'[d]+'夜'
const formatTime=v=>cut(floor(ceil(max(0,v))/60))+':'+cut(ceil(max(0,v))%60)
const copyState=a=>JSON.parse(JSON.stringify(a))
const deltaMark=p=>[2,4,16,18,19].includes(p.id)
const quotaMet=()=>S().rows.length>=night().quota
const notice=(s,t=2.3)=>{message=s;messageTo=pulseTime+t}
function clearInput(){
 panel='';folio='';hand=null;keyHeld=false;heldItem=null;pressTrack=null;confirmId='';info='';infoTo=-1;messageTo=0
 hitAreas=[];resetArmed=0;cv.style.cursor='default';lastFrame=now()
}
function cutTo(what){
 clearInput()
 S().phase=what;fadeTime=pulseTime
 if(what!=='haunt')homeView()
 save()
}
function title(){
 if(!cover)save()
 clearInput();clearDrive();cover='title';fadeTime=pulseTime
}
function loadMode(v,kind){
 clearInput()
 clearDrive();cover='';state=v
 state.mute=meta.mute;letters=kind==='free'?longPost:mailBook
 if(!S())offline((date()-state.saved)/1000)
 else offlineReport=null
 watering.fill(-2);queue();homeView();camTargetX=camPan=focus=bathCam=casePan=camTilt=0;camScale=1
 if(S()?.pending)afterBelt()
 if(S()?.phase==='haunt')turnTo(S().ghost.bay)
 if(S()?.phase==='end')markEnd()
 fadeTime=pulseTime;save()
}
function firstNight(){
 let v=startState()
 v.cash=16
 v.story={d:0,phase:'intro',intro:0,slow:meta.slow,named:0,recovered:0,caseErrors:0,infra:0,history:[],heard:[],bond:0,words:[],trace:false,rest:0,unpaid:0,part:0,rows:[],pending:false}
 meta.pages=[];writeMeta();loadMode(v,'story')
}
function setDay(d){
 let s=S(),j=nights[d]
 Object.assign(s,{d,phase:'brief',openingCash:state.cash,credited:0,rows:[],overtime:false,food:true,heat:true,partial:false,ghost:null,receipt:false,homeWork:false,repaired:false,shared:false,heardNow:false,traceLine:0,hours:0,change:0,pending:false,outcome:-1})
 s.duration=s.remaining=max(44,round((j.time+(d===0?16:5)*(j.ids[1]-j.ids[0]))*(s.slow?1.65:1)+s.rest-min(15,s.infra*5)))
 state.id=j.ids[0];state.job=null;state.garden=state.garden.map((n,i)=>min(1,n+.65+L(6)*.1))
 state.auto=state.auto!==false
 queue();cutTo('brief');meta.pages[d]=copyState(state);meta.pages.length=d+1;writeMeta()
}
function beginShift(){
 cutTo('work')
 camPan=camTargetX=camTilt=0;camScale=1;arrived=ts;focus=bathCam=casePan=0

}
function dutyFor(p,d=S()?.d??-1){
 let need=p.need.slice(),bloom=null
 if(d===1&&deltaMark(p))bloom=p.bloom+21
 if(d===2)need=need.filter(id=>id!==0)
 if(d===3)need=need.filter(id=>id!==8)
 if(d===4)need=need.slice(0,1)
 if(d===5&&deltaMark(p)){need=need.slice(-1);bloom=p.bloom+21}
 if(d===6){need=[];bloom=p.bloom+21}
 return {need,bloom,taken:p.need.filter(id=>!need.includes(id))}
}
function judge(c){
 let {need,bloom,taken}=dutyFor(c.p)
 const things=c.placed.map(o=>o.id),petals=things.filter(k=>k>=21),owned=things.filter(k=>k<21)
 const right=(a,b)=>a.length===b.length&&a.every(k=>b.includes(k))
 const order=right(need,owned),flowersOK=bloom==null||right([bloom],petals)
 const peace=right(c.p.need,owned)||!!(c.traced&&order&&taken.length)
 const ok=order&&flowersOK
 let issue=!order?'私品の数・種類が通達と相違':!flowersOK?'指定の花を一輪だけ必要とする':!peace?'公社は受理。私品の記憶が欠落':'照合済'
 if(ok&&peace&&c.traced)issue='複写済'
 const pay=ok?14+3*L(1)+(petals.includes(c.p.bloom+21)?2+L(6):0):3
 return {ok,peace,pay,things,id:c.p.id,issue,traced:!!c.traced,unmet:c.p.need.filter(k=>!owned.includes(k))}
}
function traceName(){
 if(!S()?.trace||current.traced||!dutyFor(current.p).taken.length)return
 if(S().remaining<=5){notice('残り時間が足りない');return}
 S().remaining-=5;current.traced=true;hitNote('iCarbon',null,null)
 fx('press');notice('名前を薄紙に写した　−５秒',1.35);save()
}
function sendCase(){
 let s=S(),c=current,r=judge(c);sealTurn(r.ok&&r.peace,r.ok)
 for(let id of r.things)if(id>=21){state.garden[id-21]=0;state.flowers++}
 if(r.ok){s.credited++;state.chain++}else{state.chain=0;s.caseErrors++}
 if(r.peace)s.named++
 state.maxChain=max(state.maxChain,state.chain)
 archive(c.p.mail);state.recent.unshift([r.id,r.things])
 s.rows.push(r);s.change+=r.pay
 state.cash+=r.pay;justPaid=r.pay;state.total++;state.run++;state.id++
 if(!r.peace){
  let side=stations.get(r.unmet[0]??c.p.need[0])?.side||1
  s.ghost={id:r.id,bay:side,life:16}
 }
 s.flash=r;s.pending=true
 moveDuration=belt();switched=false;stamped=true;closing=0
 hand=null;heldItem=null;botJob=null;keyHeld=false
 infoTo=0;homeView();fx('press');save()
}
function afterBelt(){
 let s=S();s.pending=false
 if(s.ghost){
  cutTo('haunt');turnTo(s.ghost.bay);fx('echo');return
 }
 checkTime()
 if(mode()==='work'){
   save()
 }
}
function settleGhost(recall){
 if(mode()!=='haunt')return
 let s=S(),q=s.ghost
 if(recall&&s.remaining<recallCost()){notice('残り'+recallCost()+'秒が必要です');return}
 let row=s.rows.at(-1)
 if(recall){
   s.remaining-=recallCost();s.recovered++;s.named++;row.rescue=true;fx('warm')
 }else{s.infra++;fx('outage')}
 s.ghost=null;cutTo('work');checkTime()
 if(mode()==='work')memo(recall?profile(q.id).name+' の声を取り戻した':'街灯が一列、消えた',2)
}
function checkTime(){
 let s=S()
 if(!s||s.pending||s.ghost||s.phase!=='work')return
 if(state.id>=night().ids[1])report()
 else if(s.remaining<=0){
   s.remaining=0
   if(!s.overtime){cutTo('timeout');fx('clock')}
   else report()
 }
}
function timeStep(dt){
 let s=S()
 if(cover||panel||folio)return
 if(s?.phase==='haunt'){
  ts+=dt;s.ghost.life=max(0,s.ghost.life-dt)
  if(now()-lastSave>1600)save()
  if(!s.ghost.life)settleGhost(false)
  return
 }
 if(mode()!=='work')return
 if(s&&!stamped){
  let old=s.remaining
  s.remaining=max(0,s.remaining-dt)
  if(old>15&&s.remaining<=15)fx('clock')
  if(s.remaining<=0){checkTime();return}
 }
 tick(dt)
}
function report(){
 let s=S()
 if(s.receipt)return
 botJob=null;s.receipt=true
 s.bonus=quotaMet()?8:0
 state.cash+=s.bonus
 // Housing is charged first. Meals and heat can be put off until tomorrow.
 s.food=state.cash>=24;s.heat=state.cash>=32
 s.partial=state.id<night().ids[1]
 cutTo('report');fx('press')
}
function bills(){return 12+(S().heat?8:0)+(S().food?12:0)}
// A good hand-over before the last quarter of the shift earns a longer evening.
function eveningSlots(){
 let s=S()
 return s.overtime?1:s.partial&&quotaMet()&&s.remaining>=s.duration*.25?3:2
}
function goHome(){
 let s=S()
 state.cash-=bills()
 if(state.cash<0)s.unpaid++
 s.history.push({day:s.d,done:s.rows.length,ok:s.credited,heat:s.heat,food:s.food,earned:s.change+s.bonus,net:state.cash,rows:copyState(s.rows)})
 s.hours=eveningSlots()
 cutTo('home');fx('warm')
}
function hear(){
 let s=S()
 if(s.heardNow||s.hours<1||!state.archive.includes(s.d))return
 radioDial=s.d%2?16:86;radioSignal=0;folio='radio';fx('tune')
}
function decode(){
 let s=S()
 if(s.heardNow||!s.hours)return
 s.heardNow=true;s.hours--;s.heard.push(s.d);s.trace=true;watching=s.d
 folio='heard';fx('tape');save()
}
function enterTalk(){
 if(!S().hours||S().shared)return
 folio='talk';pageNo=0;fx('paper')
}
function reply(i){
 let s=S()
 if(!s.hours||s.shared)return
 s.shared=true;s.bond++;s.hours--;s.words[s.d]=i;folio='answer';answerPage=night().answer[i];fx('warm');save()
}
function workHome(task){
 let s=S()
 if(!s.hours)return
 if(task==='mend'&&s.infra&&!s.repaired){s.infra--;s.repaired=true;s.hours--;notice('窓の外で街灯がついた。');fx('warm')}
 if(task==='casual'&&!s.homeWork){s.homeWork=true;s.hours--;state.cash+=8;notice('部品の袋詰めを終えた。');fx('place')}
 save()
}
function sleepTogether(){
 let s=S()
 s.rest=(s.food?3:-10)+(s.heat?2:-8)+s.hours*6-(s.overtime?6:0)
 cutTo('sleep');fx('sleep')
}
function wake(){
 let s=S()
 if(s.d===6){
  if(s.infra>=3)return reachEnd(4)
  if(state.cash<0)return reachEnd(5)
  cutTo('last');fx('tune')
 }else{setDay(s.d+1);fx('paper')}
}
const publicOK=()=>S().heard.length>=3&&S().bond>=2&&S().named>=12
const canLeave=()=>S().bond>=3&&state.cash>=20
function markEnd(){
 const k=S().outcome
 if(!meta.outcomes.includes(k))meta.outcomes.push(k)
 meta.lines??={};meta.lines[k]=[...S().words];writeMeta()
}
function reachEnd(k){
 if(k===3&&!canLeave())return
 let s=S();s.outcome=k;s.part=0
 if(k===3)state.cash-=20
 cutTo('end');markEnd();fx(k===4?'outage':'sleep')
}
function openLeaf(i){
 if(i<0)return
 archive(i);activeMail=i
 if(!state.opened.includes(i))state.opened.push(i)
 if(S()&&i===2)S().trace=true
 save()
}
function nextIntro(){
 let s=S()
 if(++s.intro>=prologue.length)setDay(0)
 else{fadeTime=pulseTime;save()}
 fx('paper')
}
function startAgain(){cover='';firstNight();fx('warm')}
function handleStory(id){
 if(!id)return
 fx('tap')
 if(id==='title'){title();return}
 if(id==='muted'){activate('audio');return}
 if(cover){
   if(id==='start'){
    if(storySlot&&confirmId!=='start'){confirmId='start';return}
    startAgain()
   }else if(id==='resume'&&storySlot)loadMode(copyState(storySlot),'story')
   else if(id==='slow'){meta.slow=!meta.slow;writeMeta()}
   else if(id==='continueFree')loadMode(freeSlot?copyState(freeSlot):startState(),'free')
   else if(id==='chapters'){cover='chapters';confirmId=''}
   else if(id==='library'){cover='library';confirmId=''}
   else if(id.startsWith('rewind')){
    let k=Number(id.slice(6))
    if(confirmId!==id){confirmId=id;return}
    if(meta.pages[k]){meta.pages.length=k+1;writeMeta();loadMode(copyState(meta.pages[k]),'story')}
   }else if(id.startsWith('mem')){pageNo=Number(id.slice(3));cover='epilogue'}
   else if(id==='cancel')confirmId=''
   return
 }
 let s=S()
 if(id==='close'){folio='';pressTrack=null;return}
 if(id==='overtime'&&s.phase==='timeout'){
  s.overtime=true;s.duration=s.remaining=40*(s.slow?1.65:1);cutTo('work');fx('press');return
 }
 if(id==='retire'){report();return}
 if(id==='briefSkip'){setDay(0);return}
 if(id==='intro'){nextIntro();return}
 if(id==='notes'){folio='notes';return}
 if(id==='brief'){beginShift();return}
 if(id==='call'){settleGhost(true);return}
 if(id==='abandon'){settleGhost(false);return}
 if(id==='heat'||id==='food'){
   let cost=id==='heat'?8:12
   if(!s[id]&&state.cash-bills()<cost){notice('手当が足りません');return}
   s[id]=!s[id];save();return
 }
 if(id==='home'){goHome();return}
 if(id==='talk'){enterTalk();return}
 if(id==='yes'||id==='no'){reply(+(id==='no'));return}
 if(id==='radio'){hear();return}
 if(id==='minus'||id==='plus'){radioDial=clamp(radioDial+(id==='minus'?-1:1),0,100);return}
 if(id.startsWith('heard')){watching=Number(id.slice(5));folio='heard';return}
 if(id==='casual'||id==='mend'){workHome(id);return}
 if(id==='sleep'){sleepTogether();return}
 if(id==='wake'){wake();return}
 if(id==='transmit'){reachEnd(publicOK()?0:1);return}
 if(id==='obey'){reachEnd(2);return}
 if(id==='escape'){reachEnd(3);return}
 if(id==='final'){s.part=1;fadeTime=pulseTime;save();return}
 if(id==='log'){openPanel('record');return}
 if(id==='menu'){openPanel('pause');return}
 if(id==='shop'){openPanel('shop');return}
}
