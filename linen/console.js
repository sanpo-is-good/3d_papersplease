function listen(id,x,y,w,h){
 hitAreas.push({id,x:x-w*.5,y:y-h*.5,w,h})
}
const contains=(a,[x,y])=>a&&x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h
function hit(p){return hitAreas.findLast(a=>contains(a,p))?.id||''}
function seen(id){return !panel&&hit(pointer)===id}
// While a paper or the logbook is open, the line is paused.
function paperCard(x,y,w,h){frameBox(x,y,w,h,true)}
function sheetButton(key,x,y,w,h,text,live=true,active=false,fontSize=21){
 let hot=live&&zone(key,x,y,w,h)
 let c=!live?'#b5adbd':hot?plum:active?black:purple
 corners(x-w*.5,y-h*.5,w,h,c,3)
 bit(text,x,y,fontSize,live?paper:gloom,'center',w-13)
}
function metric(i,n){
 let q=duration(i,n)
 return ['幅'+radius(n)*2,money(S()?14+n*3:price(n)),n?q.toFixed(2)+'秒':'手動',n?q.toFixed(2)+'秒':'手動',n?q.toFixed(2)+'秒':'手動',belt(n).toFixed(2)+'秒',ceil(growTime(n))+'秒',n?q.toFixed(2)+'秒':'手動'][i]
}
function iconArt(i,x,y){
 at(x,y,0,()=>{
 if(i===0){token(-1,0,1,50,0,false)}
 if(i===1){
 for(let j=0;j<3;j++){oval(0,11-j*10,20,10,'#b38146',sep,2);oval(0,7-j*10,20,9,'#e8c67e',sep,1.4)}
 written('¥',0,-12,18,'#7a4629','center',mono,true)
 }
 if(i===2)token(13,0,-1,60,.1,false)
 if(i===3){oval(0,0,22,22,'#932d23','#c18c3b',3);written('封',0,-1,23,cream,'center',sans,true)}
 if(i===4){
 box(-19,-14,38,29,'#39463e',3,sep,2);box(-25,9,50,10,'#ede1c6',2,sep,1.85)
 for(let m of [-9,9])bolt(m,-2,.82)
 }
 if(i===5){gear(-8,2,18,.28,'#665032');gear(14,-12,12,1,'#38403b')}
 if(i===7){oval(0,0,21,20,'#eacba2','#433426',2);box(-22,-6,44,12,brass(-22,44),2,sep,1);floret(0,0,6,'#edd4b2')}
 if(i===8){draw('M-25 0 Q0 -30 25 0 Q0 30 -25 0','#eed3a6','#482e23',2);oval(0,0,11,11,'#534737');oval(-3,-3,3,3,'#caa973')}
 if(i===6)flower(0,0,22,1)
 })
}
function shopPage(){
 const k='#0d0a19'
 written('設備改良',238,111,38,k,'left',sans,true)
 written('残高　'+money(state.cash),1035,110,28,'#991831','right',sans,true,373)
 sheetButton('openlog',494,110,127,49,'夜勤簿',true,false,19)
 sheetButton('spindle',642,110,134,49,'歯車 '+tiny(drive().stock),true,true,19)
 sheetButton('dismiss',1155,110,117,52,'戻 る')
 line([[224,146],[1220,146]],'#503e30',2.5)
 for(let i=0;i<8;i++){
  let y=176+i*57,[label,,,limit,explain]=units[i],n=L(i),done=n>=limit,can=affordable(i)
  if(i%2===0)box(224,y-28,990,56,'#554c9217')
  iconArt(i,262,y)
  written(label,296,y-1,22,k,'left',sans,true,146)
  written('Lv.'+n,447,y,16,'#815637','left',mono,true)
  written(explain,520,y,18,k,'left',sans,false,285)
  let s=metric(i,n)
  written(s+(done?'':' → '+metric(i,n+1)),928,y,17,'#692c20','center',sans,true,206)
  sheetButton('buy'+i,1128,y,161,49,done?'上 限':money(cost(i)),can,can,20)
  line([[224,y+28],[1214,y+28]],'#41336871',1)
 }
 let color='#392d49'
 let capacity=isFinite(autoTime())?'１分あたり 約'+tiny(floor(60/autoTime()))+'人':'洗浄ロボ・化粧ヘッド・選品爪・押印機を揃えると留守中も稼働。'
 if(S())capacity='　選品爪は通達の私品だけを選び、花と名写しは人に任せます。'
 written('自動運転　'+capacity,243,651,19,color,'left',sans,true,714)
 sheetButton('toggle',1124,652,170,46,state.auto?'自動　入':'自動　切',true,false,18)
 line([[224,684],[1214,684]],'#302947',1.4)
 if(S()){
  txt('押印機は通達と故人の願いの両方が満たされるまで待機します。',244,716,20,nightInk,'left',919,true)
  txt('設備費は生活費と同じ手当から差し引かれます。今夜の住費は 12 円です。',244,759,18,redInk)
  return
 }
 written('引き継ぎ　'+tiny(state.run)+' 人',243,718,23,k,'left',sans,true)
 written('引継印  '+tiny(state.badge)+'　　基本手当 ×'+(1+state.badge*.5).toFixed(1),243,756,18,color,'left',sans,true,328)
 written('100人から。手当残高と設備を戻し、',596,716,18,k,'left',sans)
 written('引継印１個ごとに基本手当を＋50％。',596,751,18,k,'left',sans)
 sheetButton('graduate',1097,735,229,61,resetArmed&&canReset()?'もう一度押して確定':canReset()?'引継印 ＋'+medals():'あと '+(100-state.run)+' 人',canReset(),canReset(),19)
}
function guidePage(){
 let k='#150d20'
 bit('第七納棺室',250,115,34,k)
 sheetButton('ticket',331,115,169,49,'納棺票',true,true,18)
 written('夜 勤 の 手 引 き',645,115,24,'#851632','center',sans,true)
 sheetButton('spindle',953,115,185,51,'歯車改良',true,false,19)
 sheetButton('dismiss',1143,115,133,51,'再 開')
 line([[232,156],[1210,156]],'#302947',2)
 let list=[
 ['清拭','台の白布を取って灰を拭い、蛇口の下ですすぐ。','水の中で布をこすり、白くなったら手を離します。壁時計の赤い弧が残り時間です。'],
 ['化粧','赤い化粧箱を開く。上段は白粉、下段は頬紅。','両頬に色をのせます。左の口紅は朱、右は葡萄。花印は下側の頬へ。色の順は納棺票に。'],
 ['選品','左右へ見回す。納棺票で品の絵を押すと振り向く。','品をつかむと棺へ戻ります。棺の中へ置く。置いた品は押して返却、ドラッグで移動。'],
 ['花壇','後ろの窓辺。苗に水をやり、咲いた花を摘む。','苗を押すと成長が早まります。票に描かれた花と同じ色なら、手当が増えます。'],
 ['搬送','右下の「封」か Enter で、右へ送ります。',''+(S()?'奥のロボットから設備を購入。足元の手紙は、封をした後でも夜勤簿から読めます。':'奥のロボットから設備を購入。手で５回品を合わせると、Ｆで５人を自動で送れます。')+'']
 ]
 list.forEach(([t,a,b],i)=>{
 let y=212+85*i
 iconArt([0,7,2,6,3][i],274,y)
 written(t,327,y,22,'#851632','left',sans,true)
 written(a,420,y-16,21,k,'left',sans,true,760)
 written(b,420,y+17,17,'#534532','left',sans,false,767)
 line([[237,y+40],[1202,y+40]],'#88643a6b',1.24)
 })
 written('Ｂ 歯車で改良　Ｔ 納棺票　Ｕ 設備　Ａ 自動　Ｈ 手引き　← → 見回す　０ 正面',721,629,18,k,'center',sans,true)
 sheetButton('audio',336,696,184,54,state.mute?'音を出す':'音を消す')
 sheetButton('openlog',560,696,184,54,'夜勤簿')
 sheetButton('openup',780,696,185,54,'設備改良')
 if(S())sheetButton('rule',957,696,140,54,'日 報')
 else sheetButton('erase',957,696,140,54,resetArmed?'本当に消す':'自由勤務初期化',true,!!resetArmed,16)
 sheetButton('title',1122,696,161,54,'表紙へ',true,false,19)
 written(disk?'自動保存中　／　手引きを開くと一時停止します':'この環境では自動保存できません',245,759,16,k,'left',sans,true)
 written('納棺　Make an Angel　原画　@Hiruxhell',1188,759,16,k,'right',serif)
}
function ledgerPage(){
 let k='#150d20',n=state.archive.length
 written('夜 勤 簿',245,110,35,k,'left',sans,true)
 sheetButton('openup',462,110,127,49,'設備改良',true,false,19)
 written('累計 '+tiny(state.total)+' 人　　献花 '+tiny(state.flowers)+' 輪　　手当 '+money(state.cash),806,110,20,'#8a1937','center',sans,true,518)
 sheetButton('dismiss',1150,109,127,50,'戻 る')
 line([[225,150],[1215,150]],'#6f5336',1.7)
 line([[717,172],[717,765]],'#9061398b',1.5)
 written('直近の伝票',460,195,22,k,'center',sans,true)
 if(!state.recent.length)written('まだ最初の夜が始まったばかり。',465,389,18,'#6f5641')
 state.recent.slice(0,7).forEach(([id,ids],j)=>{
 let p=profile(id),y=262+j*74
 written(p.name,249,y-10,21,k,'left',sans,true,153)
 written(p.trait,250,y+15,16,'#8a1937','left',serif)
 ids.forEach((id,j)=>token(id,438+j*56,y,53,.04,false))
 line([[242,y+36],[687,y+36]],'#83674f73')
 })
 written('届いた手紙　'+n+' / '+letters.length,961,195,22,k,'center',sans,true)
 if(!n){written('まだ手紙は届いていない。',960,414,20,'#6f5641');return}
 subPage=clamp(subPage,0,n-1)
 let i=state.archive[subPage],[num,title,to,note,sign]=letters[i]
 at(957,409,-.027,()=>{
 shadow(12,4,'#1c0f1459')
 box(-208,-153,416,306,paper,0,'#5b456e');resetShadow()
 for(let i=0;i<5;i++)box(-185,-54+i*42,371,1,'#4862674c')
 floret(165,-113,15,'#c13148')
 written(title,-176,-111,25,k,'left',sans,true)
 written(to,-176,-73,19,k,'left',serif)
 note.split('\n').slice(0,2).forEach((str,j)=>written(str,-176,-25+42*j,18,k,'left',sans,false,352))
 written(sign,171,84,20,k,'right',sans,true)
 written('No.'+String(num).padStart(5,'0'),-171,121,16,'#884430','left',mono)
 })
 sheetButton('read',959,610,212,53,state.opened.includes(i)?'読み返す':'開　封',true,!state.opened.includes(i))
 sheetButton('older',822,700,126,48,'‹　前',subPage>0)
 written((subPage+1)+' / '+n,957,700,18,k,'center',sans)
 sheetButton('newer',1093,700,126,48,'次　›',subPage<n-1)
}
function readLetter(i){
 let [num,title,to,body,sign]=letters[i]
 frameBox(243,78,954,715,true)
 strip(301,145,248,title)
 type('B    /    NO. '+cut(num),1136,145,22,purple,'right')
 box(301,196,834,3,black)
 bit(to,324,252,25,black)
 body.split('\n').forEach((s,j)=>{
  bit(s,321,338+52*j,27,black,'left',799)
  box(312,362+52*j,802,1,'#8c80a1')
 })
 bit(sign,1090,640,27,black,'right')
 for(let k=0;k<63;k++)box(298+13*k,700,5,5,purple)
 txt(S()?'封筒のふちに磁気テープが縫い込んである。':'折り目が二つ。',305,744,19,plum)
 caret(1112,746,black,.88,true)
}
let paperBackdrop
function menus(){
 if(!paperBackdrop)paperBackdrop=surface(W,H,()=>{box(0,0,W,H,'#05090cc9');paperCard(197,54,1046,751)})
 g.drawImage(paperBackdrop,0,0)
 if(panel==='shop')shopPage()
 else if(panel==='record')ledgerPage()
 else guidePage()
 
}
