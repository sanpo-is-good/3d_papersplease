const key='dawn.free.1'
const units=[
 ['清拭布',16,1.91,6,'一度に拭ける幅を広げる'],
 ['契約単価',24,1.94,23,'基本の手当を増やす'],
 ['選品爪',44,2.46,7,'棚から指定の品をつかんで置く'],
 ['押印機',52,2.55,7,'朱印を押すピストンを取り付ける'],
 ['洗浄ロボ',12,2.48,8,'水とスポンジで灰を洗い流す'],
 ['搬送モーター',40,2.29,7,'ベルトと蓋を速くする'],
 ['育成灯',18,2.15,8,'開花を早め、花の手当を増やす'],
 ['化粧ヘッド',30,2.15,7,'伝票に合わせて色と道具を替える']
]
const startState=()=>({spindle:newSpindle(),cash:0,total:0,run:0,id:0,chain:0,maxChain:0,badge:0,lev:units.map(()=>0),mute:false,hints:true,saved:date(),auto:true,job:null,recent:[],power:0,fast:0,garden:[1,.7,.37],flowers:0,archive:[],opened:[]})
let state=startState(),disk=true,dirty=false
let lastSave=0,current,stamped=false,closing=0,arrived=-8,ts=0,moveDuration=0,conveyorOffset=0,switched=false,justPaid=0
let hand=null,pointer=[-200,-200],keyHeld=false,panel='',subPage=0,info='',infoTo=0,visible=true,offlineReport=null
let lastFrame=0,away=0,hitAreas=[],resetArmed=0,practice=0,botJob=null,watering=[-1,-1,-1],activeMail=-1
const L=i=>state.lev[i],cost=i=>ceil(units[i][1]*units[i][2]**L(i)),price=(l=L(1))=>round(16*1.45**l*(1+state.badge*.5))
const radius=(l=L(0))=>round([51,75,108,149,212,291,415][l]*1.28**stageLv(0)),growTime=(l=L(6))=>38*.79**l
const duration=(i,l=L(i))=>l?([0,0,2.14,.68,2.94,0,0,2.01][i]||1)*.73**(l-1)/flySpeed():Infinity
const belt=(l=L(5))=>max(.59,(.95+1.74*.73**l)/flySpeed())
const autoTime=()=>duration(2)*1.92+duration(3)+duration(4)+duration(7)*2.08+belt()
const autoOn=()=>state.auto&&isFinite(autoTime()),rush=()=>state.fast>0
const autoWorks=i=>rush()||(state.auto&&L(i)>0)
const affordable=i=>L(i)<units[i][3]&&state.cash>=cost(i)
const available=()=>units.some((_,i)=>affordable(i))
const canReset=()=>state.run>=100
const medals=()=>floor(sqrt(state.run/100))
const memo=(s,t=1.45)=>{info=s;infoTo=ts+t}
function save(){
 if(!current||cover)return
 const c=current
 state.job=stamped||c.p.id!==state.id?null:{linen:c.linen,rinse:c.rinse,pan:c.pan,blush:c.blush,paid:[...c.paid],done:c.patches.map(p=>p.done),strokes:c.clean?[]:c.strokes,step:c.step,cheeks:[...c.cheeks],tint:c.tint,placed:c.placed.map(({id,x,y})=>({id,x,y})),age:c.age,manual:c.manual,traced:!!c.traced}
 state.saved=date()
 if(S())storySlot=copyState(state);else freeSlot=copyState(state)
 try{localStorage.setItem(S()?storyKey:key,JSON.stringify(state));disk=true}catch(e){disk=false}
 lastSave=now();dirty=false
}
function upgrade(i){
 if(!affordable(i)){memo('手当が足りません');return}
 state.cash-=cost(i);state.lev[i]++;fx('upgrade');save()
}
function graduate(){
 if(!canReset()||stamped)return
 state.badge+=medals();state.run=0;state.chain=0;state.cash=0;state.lev.fill(0)
 state.auto=true;state.power=state.fast=0;resetArmed=0;panel='';keyHeld=false;fx('upgrade');botJob=null;save()
}
function pullLever(){
 if(S()||rush()||stamped)return
 if(state.power<5){memo('あと '+(5-state.power)+' 回、手で品を合わせると５人を連送');fx('tap');return}
 state.fast=5;state.power=0;infoTo=0;info='';fx('upgrade');save()
}
function grow(dt){
 for(let i=0;i<3;i++)state.garden[i]=min(1,state.garden[i]+dt/growTime())
}
function water(i){
 if(stamped||ts-watering[i]<.39)return
 watering[i]=ts;state.garden[i]=min(1,state.garden[i]+.22)
 fx('water');dirty=true
 memo(state.garden[i]===1?items[21+i]+'が咲いた。棺へ運べます':'水をやる　・　開花まで '+ceil((1-state.garden[i])*growTime())+' 秒',.84)
}
function archive(i){
 if(i>=0&&!state.archive.includes(i))state.archive.push(i)
}
function score(chain,speed=false){
 return round(price()*(1+min(chain,20)*.035)*(speed?1.25:1))
}
function offline(seconds){
 if(S()||seconds<=0)return
 grow(min(seconds,28800))
 if(!autoOn())return
 let cycles=floor(min(seconds,28800)/autoTime())
 if(cycles<1)return
 turnSpindle(cycles*9+gainPerSec()*15*min(seconds,28800),false);let pay=0,n=min(20,cycles)
 for(let i=0;i<n;i++)pay+=score(state.chain+i+1)
 pay+=(cycles-n)*score(20)
 letters.forEach(([id],i)=>{if(id>state.id&&id<=state.id+cycles)archive(i)})
 for(let j=max(0,cycles-40);j<cycles;j++){let p=profile(state.id+j);state.recent.unshift([p.id,p.need])}
 state.recent=state.recent.slice(0,40)
 state.id+=cycles;state.fast=max(0,state.fast-cycles);state.chain+=cycles;state.maxChain=max(state.maxChain,state.chain)
 state.cash+=pay;state.run+=cycles;state.total+=cycles;state.job=null
 offlineReport={total:cycles,pay}
}
function soot(c){
 c.patches=[]
 c.dirt=surface(934,344,()=>{
  g.translate(467,172)
  seeded(7139+c.p.id*138,()=>{
   const x0=[-299,-149,-40,109,267]
   for(let i=0;i<x0.length;i++){
    let x=x0[i]+rng(-19,19),y=(i===0?-12:i===1?5:-4)+rng(-7,9),w=rng(43,64),h=i===0?29:i===1?rng(34,47):rng(20,28)
    let samples=R(21,j=>{let a=.4+j*2.4,l=sqrt(j/21);return [x+cos(a)*w*l*.85,y+sin(a)*h*l*.79,0]})
    let a={x,y,w,h,samples,done:false};c.patches.push(a)
    at(x,y,rng(-.073,.073),()=>{
     glow(0,0,w*1.24,'#44382ed9',h*1.37)
     glow(w*.02,-1,w*1.2,'#1a191bbb',h*1.36)
     for(let k=0;k<55;k++){
      let j=rng(0,T),r=rng(.2,1.02),xx=cos(j)*r*w*.79,yy=sin(j)*r*h*.75
      glow(xx,yy,rng(3,16),pick(['#130f16d9','#211e22ce','#302623a9','#6b5a4395','#201a19be']),rng(3,15))
     }
     for(let k=0;k<194;k++){
      let t=rng(0,T),r=rng(.05,1.26)
      oval(w*cos(t)*r,h*sin(t)*r,rng(.4,4.5)*(1.31-r*.63),rng(.4,2.8),k%17?(k%4?'#1f1a20d6':'#4835319d'):'#c294647e',null,1,t)
     }
     for(let j=0;j<20;j++){
      let u=rng(-w,w),v=rng(-h,h)
      line([[u,v],[u+rng(4,18),v+rng(-3,2)]],j%3?'#261a1887':'#85624488',rng(.2,2.4))
     }
    })
   }
  })
 })
 c.rag=c.dirt.getContext('2d');c.rag.resetTransform()
}
function clearPatch(c,i,show=true){
 const p=c.patches[i];if(p.done)return
 p.done=true;let h=c.rag
 h.clearRect(467+p.x-p.w*1.47,172+p.y-p.h*1.61,3.1*p.w,3.22*p.h)
 if(show){
 fx('grain',i);hitNote('w'+i,p.x,p.y,botJob?.kind===4||keyHeld)
  }
}
function scrub(point,prev=point,byHand=true,r=radius(),restore=false){
 let c=current
 if(c.clean||stamped||!point)return
 let [x,y]=point,[x0,y0]=prev||point,u=x-x0,v=y-y0,den=u*u+v*v
 let h=c.rag;c.update=true
 h.save();h.globalCompositeOperation='destination-out';h.lineWidth=r*2;h.lineCap='round'
 h.beginPath();h.moveTo(467+x0,172+y0);h.lineTo(467+x,172+y);h.stroke()
 h.beginPath();h.arc(x+467,y+172,r,0,T);h.fill();h.restore()
 let active=false
 c.patches.forEach((p,j)=>{
 if(p.done)return
 let n=0
 for(let s of p.samples){
 if(!s[2]){
 let a=s[0]-x0,b=s[1]-y0,t=den>0?clamp((a*u+b*v)/den):0
 if((a-t*u)**2+(b-t*v)**2<r*r){s[2]=1;active=true}
 }
 n+=s[2]
 }
 if(n>=p.samples.length*.78)clearPatch(c,j,!restore)
 })
 if(!restore&&(!den||den>.01)){
 if(active||den>1){
  c.strokes.push([round(x),round(y),round(x0),round(y0),round(r)])
  if(c.strokes.length>900)c.strokes.splice(0,100)
 }
 if(active){
 dustTrail(x,y,x0,y0,r)
 if(byHand)c.touched=true
 fx('rub',2);dirty=true
 }
}
 if(c.patches.every(p=>p.done)){
  c.clean=true;c.step=0;c.tint=-1
  c.linen=keyHeld?'paint':byHand?'bath':autoWorks(7)?'paint':'case'
  if(stageLv(1)&&drive().feed){c.tint=stepFor(c);c.pan=panDefault(c.tint)}
  c.flash=ts;infoTo=0
  if(c.linen==='bath')c.wipeEnd=[x,-y,figureZ(x,-y)+9]
  
  if(!c.touched&&byHand)c.touched=true
  if(byHand)resetView()
  if(!restore){fx('ready');dirty=true}
 }
}
// Work in the curved figure's local XY plane. The swept touch area is independent of frame rate.
const cheekPoints=[[-281,11],[-281,-33]], lipPoint=[-269,-12.6]
const blossomPoint=[-279,11]
const stepFor=(c=current)=>c.p.recipe[c.step]??-1
function create(id){
 const p=profile(id),c={p,linen:'rack',pan:-1,blush:-1,rinse:0,washX:0,washY:0,faucet:false,wrung:-10,returned:-10,rustle:-1,lastMistake:-1,lifted:-10,paid:[],strokes:[],powderAt:[-10,-10],cheeks:[false,false],finished:false,update:true,age:0,step:0,tint:0,clean:false,placed:[],manual:false,autoPos:null,flash:-2,lastStep:-2,made:-2,lastTouch:-2}
 soot(c);return c
}
function queue(){
 hand=null;heldItem=null;botJob=null;stamped=false;closing=0;current=create(state.id);practice=0
 let d=state.job,c=current
 if(!d)return
 c.strokes=(d.strokes||[]).slice(-900)
 for(let [x,y,a,b,r] of c.strokes)scrub([x,y],[a,b],false,r,true)
 d.done?.forEach((v,j)=>{if(v)clearPatch(c,j,false)})
 c.clean=c.patches.every(p=>p.done);c.step=c.clean?d.step:0;c.flash=-3
 c.finished=c.step===c.p.recipe.length;c.cheeks=d.cheeks||[false,false]
 c.linen=d.linen||(c.clean?'paint':c.strokes.length?'held':'rack')
 c.pan=d.pan??-1;c.blush=d.blush??-1;c.rinse=d.rinse??0
 c.tint=d.tint??-1;c.age=d.age||0;c.manual=!!d.manual;c.paid=d.paid||[];c.traced=!!d.traced;c.placed=d.placed.map(v=>({...v,since:-1}))
}
function useTint(i,pan=panDefault(i)){
 if(!current.clean||current.finished||stamped||autoWorks(7))return
 current.pan=pan;current.tint=i;infoTo=0;fx(i<2?'dab':'uncap');dirty=true
}
function applyMakeup(point,previous=point,automatic=false){
 let c=current,type=stepFor()
 if(!c.clean||c.finished||!point||stamped||!automatic&&(ts-c.flash<.37||ts-c.lastStep<.12))return
 if(!automatic&&(c.linen!=='paint'||type!==c.tint)){
  if(!automatic&&ts-c.lastMistake>.42){fx('dry');c.lastMistake=ts}
  return
 }
 let [x,y]=point,[a,b]=previous||point,dx=x-a,dy=y-b,k=dx*dx+dy*dy
 function near([u,v],r){let t=k?clamp(((u-a)*dx+(v-b)*dy)/k):0;return hypot(u-a-dx*t,v-b-dy*t)<r*(stageLv(1)===3?1.4:1)}
 let ok=false
 if(type<2){
 cheekPoints.forEach((q,i)=>{
  if(!c.cheeks[i]&&near(q,20)){
   c.cheeks[i]=true;c.blush=automatic?panDefault(type):c.pan;c.powderAt[i]=ts;c.lastTouch=ts
   c.update=dirty=true;fx('puff',i);hitNote('p'+i,...q,automatic||keyHeld);infoTo=0
  }
 })
 ok=c.cheeks.every(Boolean)
 }else if(near(type===4?blossomPoint:lipPoint,18)){
 ok=true;hitNote('m'+type,...(type===4?blossomPoint:lipPoint),automatic||keyHeld);fx(type===4?'place':'rouge')
 }
 if(!ok)return
 c.step++;if(stageLv(1)>=2&&drive().feed&&stepFor()>=0){c.tint=stepFor();c.pan=panDefault(c.tint)}c.lastStep=c.lastTouch=ts;c.update=dirty=true;infoTo=0
 if(c.step===c.p.recipe.length){c.finished=true;c.made=ts}
}
const placed=id=>current.placed.find(v=>v.id===id)
const missing=()=>current.p.need.filter(i=>!placed(i))
const extra=()=>current.placed.filter(v=>v.id<21&&!current.p.need.includes(v.id))
const solved=()=>current.finished&&!missing().length&&!extra().length
const canStamp=()=>!stamped&&!heldItem&&(S()?current.finished:solved())
const slots=[[-130,92],[145,66],[-287,111],[-136,-84],[170,-47],[306,48],[24,81],[-295,-91],[20,-61]]
function targetPoint(id,point=null){
 let [a,b]=point||slots[id>=21?2+(id-21):max(0,current.p.need.indexOf(id))]
 let far=([x,y])=>current.placed.every(o=>o.id===id||hypot(o.x-x,o.y-y)>55)
 if(far([a,b]))return [a,b]
 return slots.filter(far).sort(([x,y],[u,v])=>hypot(x-a,y-b)-hypot(u-a,v-b))[0]||[a,b]
}
function place(id,point=null,manual=true,fromHand=false){
 if(stamped||(!rack.includes(id)&&!(id>=21&&id<24))||id>=21&&state.garden[id-21]<1)return false
 const c=current,old=placed(id)
 if(!old&&c.placed.length>=8){memo('ひとつ元に戻してください');return false}
 const [x,y]=targetPoint(id,point),item={id,x,y,since:ts,fall:manual?(fromHand?.145:heldItem?.snap?.245/slingSpeed():.21):0,reel:!!heldItem?.snap,landed:false}
 if(old)Object.assign(old,item)
 else c.placed.push(item)
 c.manual||=manual&&c.p.need.includes(id)
 if(!old&&(id>=21||c.p.need.includes(id)))hitNote((id>=21?'f':'i')+id,x,-y,!manual)
 if(manual)fx('lift',id)
 if(id===6&&!old&&manual&&(c.p.mail===0||state.opened.includes(0)))fx('tape')
 dirty=true;infoTo=0
 if(!S()&&extra().length&&manual)memo('「'+items[extra()[0].id]+'」を元に戻す')
 return true
}
function putBack(id){
 if(stamped)return
 current.placed=current.placed.filter(v=>v.id!==id)
 fx('tap');dirty=true;infoTo=0
}
function seal(manual=true){
 if(stamped)return
 if(!canStamp()){if(manual){memo(nextStep());fx('tap')}return}
 if(S()){sendCase();return}
 let c=current,rapid=rush();sealTurn(true)
 state.chain++;state.maxChain=max(state.chain,state.maxChain)
 let extraPay=0
 for(let {id} of c.placed)if(id>=21){
 state.garden[id-21]=0;state.flowers++
 extraPay+=round(price()*(id-21===c.p.bloom?1:.45)*(1+L(6)*.44))
 }
 archive(c.p.mail)
 justPaid=score(state.chain,c.manual&&c.age<13)+extraPay
 state.cash+=justPaid;state.total++;state.run++;state.id++
 if(rapid)state.fast--
 else if(c.manual)state.power=min(5,state.power+1)
 state.recent.unshift([c.p.id,c.placed.map(v=>v.id)])
 state.recent=state.recent.slice(0,40)
 moveDuration=rapid?1.09:belt();switched=false;stamped=true;closing=0
 hand=null;botJob=null;infoTo=0;fx('press');save()
}
function tick(dt){
 ts+=dt;grow(dt);clockDrive(dt);laundryTick(dt)
 for(let item of current.placed)if(item.landed===false&&ts>=item.since+item.fall){
   item.landed=true
   if(item.reel)impactAt=ts
   fx('land',item.id)
 }
 if(infoTo<ts)info=''
 if((dirty&&now()-lastSave>1280)||now()-lastSave>13000)save()
 if(stamped){
 let old=closing;closing=clamp(closing+dt/moveDuration)
 if(old<.249&&closing>=.249)fx('close')
 if(old<.313&&closing>=.313)fx('roll')
 if(!switched&&closing>=.63){
 current=create(state.id);switched=true;practice=0
 }
 if(closing>=1){
 conveyorOffset+=2*transportLength;stamped=false;closing=0;arrived=ts;dirty=true;fx('tap')
 if(S()){afterBelt();return}
 if(current.p.mail>=0)memo('足元に、封筒がある',2.25)
 else if(state.total===1)memo('奥のロボットで、洗浄を自動化できます',2.5)
 }
 return
 }
 let c=current;c.age+=dt;c.autoPos=null
 if(heldItem){
 if(heldItem.snap&&!hand&&abs(angleFix(camPan))<.045&&ts-heldItem.start>.29){
 let id=heldItem.id,from=parcels.get(id).outer.position.clone()
 if(place(id))placed(id).from=from
 heldItem=null;return
 }
 if(heldItem.drop&&abs(angleFix(camPan))<.025&&ts-heldItem.start>.36)dropIn(heldItem.drop);return}
 if(botJob||!hand&&!keyHeld)runMachine(dt)
 if(botJob||stamped)return
 if(!keyHeld){practice=0;return}
 if(c.clean&&c.linen!=='paint'){c.linen='paint';c.faucet=false;c.rinse=1}
 if(!c.clean)c.linen='held'
 let old=practice;practice+=dt
 if(!c.clean){
 let q=t=>[-390+min(1,t*1.15)*788,-4]
 scrub(q(practice),q(old),true)
 if(!c.clean)c.autoPos=q(practice)
 if(c.clean||practice>=.9)practice=0
 }else if(!c.finished&&ts-c.flash>.46){
 let t=stepFor();c.tint=t;c.pan=panDefault(t)
 let pt=t<2?cheekPoints[c.cheeks[0]?1:0]:t===4?blossomPoint:lipPoint
 c.autoPos=pt
 if(practice>.325){applyMakeup(pt,null,true);practice=0}
 }
}
