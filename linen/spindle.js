// Each physical contact can turn the wheel only once per ticket.
// phase is not tied to the animation frame rate. One revolution cuts one new cog.
function newSpindle(){
 return {stock:0,spent:0,revs:0,peak:0,slots:[0,0,0,0,0,0],snap:true,feed:true}
}
const drive=()=>state.spindle??=newSpindle()
const stageLv=k=>drive().slots[k]
const upgrades=[
 ['二枚がけ',1,2,5,'布の幅を広げる。',l=>'幅 ×'+(1.28**l).toFixed(2)],
 ['色差し',2,2.25,3,'化粧箱が次の色を用意する。',l=>['手動','最初の色','全色','全色・広い筆'][l]],
 ['巻き取り',2,2,4,'品を一度押すと棺に置く。ドラッグも可。',l=>l?'自動 ×'+(1+.2*(l-1)).toFixed(1):'手動'],
 ['歯切り盤',2,1.9,10,'同じ手数で削り出す歯車を増やす。',l=>'歯車 ×'+(1.34**l).toFixed(2)],
 ['早送り',2,2,7,'搬送と機械の仕事をまとめて速める。',l=>'速度 ×'+(1.23**l).toFixed(2)],
 ['小型発電機',4,2,10,'勤務中、手を離しても歯車が増える。',l=>l?(1.82**(l-1)*.055).toFixed(2)+' 個/秒':'停止中']
]
const cogPrice=i=>ceil(upgrades[i][1]*upgrades[i][2]**stageLv(i))
const canTune=i=>stageLv(i)<upgrades[i][3]&&drive().stock>=cogPrice(i)
const flySpeed=()=>pow(1.23,stageLv(4)),gainPerSec=()=>stageLv(5)?.055*pow(1.82,stageLv(5)-1):0
const slingSpeed=()=>1+max(0,stageLv(2)-1)*.2
let beats=0,lastBeat=-99,blinkAt=-99,dialForce=0,teethAngle=0,bursts=[],sparkle=[],paidAt=-99,payStamp='',cogRow=-1,echoTime=0,cogInfo=''
function clearDrive(){
 drumSpeed=drumAngle=0;impactAt=-6;lastBeat=blinkAt=paidAt=-99;beats=dialForce=0;bursts=[];sparkle=[];cogRow=-1
}
function changeGear(i){
 if(!canTune(i))return
 let s=drive(),fee=cogPrice(i)
 s.stock-=fee;s.spent+=fee;s.slots[i]++
 if(i===1){s.feed=true;if(current.clean&&!current.finished){current.tint=stepFor();current.pan=panDefault(current.tint)}}
 if(i===2)s.snap=true
 cogRow=i;cogInfo=upgrades[i][4];echoTime=pulseTime
 fx('latch',min(stageLv(i),5))
 save()
}
function turnSpindle(val,allow=true){
 let a=drive()
 a.revs+=val
 if(a.revs>=15){
  let n=floor(a.revs/15)
  a.stock+=n;a.revs-=n*15
  if(allow){if(ts-blinkAt>.18)fx('cog');blinkAt=ts}
  dirty=true
 }
}
function hitNote(event,x,y,auto=false){
 if(stamped||cover||mode()!=='work')return
 let c=current
 if(c.paid.includes(event))return
 c.paid.push(event)
 let clean=event[0]==='w',kind=event[0],duet=kind==='s'
 let m=ts-lastBeat
 beats=auto?1:m<=2.4?min(5,beats+1):1
 lastBeat=ts
 drive().peak=max(beats,drive().peak)
 let bonus=duet?5:kind==='f'?3:0
 let val=(auto?1:beats)+bonus
 turnSpindle(val*pow(1.34,stageLv(3)))
 dialForce=min(23,dialForce+3.15+beats*.83)
 if(!auto)fx('run',beats-1)
 dirty=true
 if(Number.isFinite(x)&&Number.isFinite(y)){
  let pos=toScreen([x,y])
  if(atDesk())bursts.push({kind,x:pos[0],y:pos[1],start:ts,beats})
 }
}
function sealTurn(correct,accepted=correct){
 if(correct)hitNote('stamp',null,null,!current.manual)
 paidAt=ts;payStamp=accepted?'受理':'減給'
}
function clockDrive(dt){
 if(mode()!=='work'||panel||cover)return
 let t=ts-lastBeat
 if(t>2.4)beats=0
 teethAngle+=dt*(dialForce+min(2,gainPerSec()*2))
 dialForce*=exp(-5.85*dt)
 if(gainPerSec()>0)turnSpindle(gainPerSec()*15*dt,gainPerSec()<.55)
 bursts=bursts.filter(b=>ts-b.start<.42);sparkle=sparkle.filter(b=>ts-b.start<.29)
}
function dustTrail(x,y,X,Y,r){
 let d=hypot(x-X,y-Y)
 if(!atDesk()||d<2||d>950)return
 let n=min(24,ceil(d/12))
 for(let i=0;i<n;i++){
  let k=(i+.5)/n,offset=(sin(x*18.04+i*4.9)+sin(y*1.24+i*6.5))*.475
  sparkle.push({x:lerp(X,x,k)-(y-Y)*offset*r/d,y:lerp(Y,y,k)+(x-X)*offset*r/d,t:ts,w:1.1+abs(cos(x+i))*2.8})
 }
 if(sparkle.length>96)sparkle.splice(0,sparkle.length-96)
}
function touchEcho(){
 if(focus<.65&&atDesk())for(let p of sparkle){
  let t=clamp((ts-p.t)/.29),[x,y]=toScreen([p.x,p.y])
  opacity((1-t)*.83,()=>box(x,y-t*4,p.w+1,p.w,paper))
 }
 for(let o of bursts){
  let t=clamp((ts-o.start)/.42)
  if(o.kind==='w'&&(focus>.55||bathCam>.09))continue
  let r=o.kind==='w'?34:o.kind==='p'?24:30
  at(o.x,o.y,0,()=>opacity(.91*(1-t),()=>{
   for(let k=0;k<7;k++){
    let n=k*2.4+o.x/68,v=r*(.67+ease(t))*(1+sin(k*38)*.21)
    let X=cos(n)*v,Y=sin(n)*v*.73-9*t
    if(o.kind==='w'){box(X,Y,3.5,3.5,paper)}
    else line([[X,Y],[X+cos(n)*(8-4*t),Y+sin(n)*(8-4*t)]],k%3?paper:tangerine,2.7)
   }
  }))
 }
}
function spindleMark(x,y,r,theta,c=paper,hub=black){
 at(x,y,theta,()=>{
  for(let i=0;i<8;i++){box(-2.8,-15,5.6,5,c);g.rotate(PI/4)}
  oval(0,0,12,12,c);oval(0,0,6,6,hub)
 },r/15)
}
function spindleSheet(){
 let s=drive()
 panelSheet('道具の改良','07   /   '+tiny(s.stock)+'  PCS','工作室')
 spindleMark(993,154,21,pulseTime,purple,paper)
 bit('歯車　'+tiny(s.stock),1033,155,26,black,'left',211)
 for(let i=0;i<upgrades.length;i++){
  let [name,,,limit,detail,show]=upgrades[i],n=stageLv(i),y=241+i*72,done=n===limit
  if(i%2===0)box(192,y-34,1049,68,'#47387313')
  if(i===cogRow&&pulseTime-echoTime<.63)box(192,y-34,1049,68,'#ff513644')
  bit(name,209,y-8,23,black,'left',189)
  for(let l=0;l<limit;l++)box(211+l*16,y+17,12,5,l<n?plum:'#beb2bf')
  txt(detail,419,y,19,black,'left',379)
  bit(show(n)+(done?'':' → '+show(n+1)),813,y,18,purple,'left',241)
  bar('gear'+i,done?'上限':'＋　'+tiny(cogPrice(i))+' 枚',1144,y,165,canTune(i),true,20)
 }
 box(190,647,1055,3,black)
 txt('２.４秒以内に次の手を決めると最大５倍。目盛りが一周するたび、歯車が１枚。',199,690,21,plum,'left',1043)
 bar('openup','設備',280,761,166)
 if(stageLv(1))bar('feed','色差し '+(s.feed?'入':'切'),490,761,189,true,s.feed,20)
 if(stageLv(2))bar('snap','巻き取り '+(s.snap?'入':'切'),716,761,206,true,s.snap,20)
 bar('dismiss','戻る',1137,761,189,true,true)
}
