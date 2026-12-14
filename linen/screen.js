// The 2D pass contains text, controls and the supplied, unaltered Rima portrait only.
const black='#0e0c1a',paper='#fff2e4',lav='#c3b8da',tangerine='#ff5149',gloom='#302947',purple='#574d7e',plum='#8a1937'
const redInk=plum,nightInk=black,seaInk=purple,glowText=paper,signal=tangerine,mint=lav
const bitFont='"Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans Mono CJK JP","Noto Sans CJK JP",sans-serif'
let bitCache=new Map(),lineID='',lineStart=0,skipPrint=false,nextBit=0,navIndex=-1,lastScene=''
function prepPrint(){bitCache.clear()}
function txt(v,x,y,sz=23,c=paper,align='left',w=1150,b=true,font=bitFont){
 written(v,x,y,sz,c,align,font,b,w)
}
function bit(v,x,y,n=24,c=paper,align='left',w=1260){
 if(!v)return
 let glyph=n>44?21:n>=24?16:17,k=c+'@'+glyph+v
 if(!bitCache.has(k)){
  if(bitCache.size>600)bitCache.delete(bitCache.keys().next().value)
  let a=document.createElement('canvas'),h=a.getContext('2d'),f='bold '+glyph+'px '+bitFont
  h.font=f;a.width=ceil(h.measureText(v).width)+3;a.height=glyph+6
  h.font=f;h.fillStyle=c;h.textBaseline='middle';h.fillText(v,1,round(a.height*.5)-1)
  let d=h.getImageData(0,0,a.width,a.height)
  for(let i=3;i<d.data.length;i+=4)d.data[i]=clamp((d.data[i]-58)*1.52,0,255)
  h.putImageData(d,0,0)
  bitCache.set(k,a)
 }
 let a=bitCache.get(k),t=n/glyph,width=min(w,a.width*t)
 g.save();g.imageSmoothingEnabled=false
 g.drawImage(a,round(x-(align==='center'?width/2:align==='right'?width:0)),round(y-a.height*t/2),round(width),round(a.height*t))
 g.restore()
}
function type(v,x,y,n=18,c=lav,align='left',w=1100){txt(v,x,y,n,c,align,w,true,mono)}
function rowText(a,x,y,step,n,c,w=1150,b=true){a.forEach((v,i)=>txt(v,x,y+step*i,n,c,'left',w,b))}
function zone(id,x,y,w,h){listen(id,x,y,w,h);return !finger&&contains(hitAreas.at(-1),pointer)}
function dim(a=.58){
 box(-sx/unit-1,-sy/unit-1,W+2*sx/unit+2,H+2*sy/unit+2,'rgba(6,3,19,'+a+')')
}
function corners(x,y,w,h,c,t=5){
 box(x+t*2,y,w-t*4,t,c);box(x+t,y+t,w-t*2,t,c);box(x,y+t*2,w,h-t*4,c)
 box(x+t,y+h-2*t,w-t*2,t,c);box(x+t*2,y+h-t,w-t*4,t,c)
}
function frameBox(x,y,w,h,light=false){
 let a=light?black:paper,b=light?paper:black
 corners(x+5,y+7,w,h,black,5)
 corners(x,y,w,h,black,5)
 corners(x+4,y+4,w-8,h-8,paper,5)
 corners(x+8,y+8,w-16,h-16,a,4)
 corners(x+12,y+12,w-24,h-24,b,4)
}
function caret(x,y,c,s=1,down=false){
 at(x,y,down?PI/2:0,()=>{for(let i=0;i<4;i++)box(i*4-8,-11+i*3,4,23-i*6,c)},s)
}
let navList=[]
function menuChoice(id,t,x,y,w=322,enabled=true,sz=26,light=false){
 let hover=enabled&&zone(id,x+w/2,y,w,53)
 if(enabled)navList.push(id)
 let sel=enabled&&(navIndex<0?hover:navList[navIndex]===id)
 let c=enabled?light?black:paper:light?'#91859c':'#837999'
 if(sel)caret(x+11+3*round(sin(8*pulseTime)),y,light?plum:tangerine,.93)
 else if(enabled)box(x+7,y-3,6,6,light?purple:lav)
 bit(t,x+32,y,sz,sel?(light?plum:'#ff8373'):c,'left',w-33)
}
function option(id,t,x,y,w=310,enabled=true,accent=false,sz=24,al='left'){
 if(al==='center'){
  let hot=enabled&&zone(id,x,y,w,57)
  bit(t,x,y,sz,hot?tangerine:enabled?paper:lav,al,w);return
 }
 menuChoice(id,t,x,y,w,enabled,sz)
}
function bar(id,v,x,y,w,active=true,accent=false,fs=22){
 sheetButton(id,x,y,w,56,v,active,accent,fs)
}
function strip(x,y,w,v,c=plum){
 box(x,y-18,w,36,c);txt(v,x+w/2,y,19,paper,'center',w-9)
}
function panelSheet(header,code,side='第七納棺室'){
 dim(.48);frameBox(148,45,1144,790,true)
 strip(192,101,171,side,black);bit(header,193,158,33,black,'left',831)
 type(code,1229,99,21,plum,'right',474)
 box(191,196,1055,4,black)
}
function topTag(v,x=47,y=47,w=215){
 corners(x-10,y-23,w,46,black,4)
 bit(v,x+7,y,20,paper,'left',w-31)
}
function spokenLines(lines,x,y,n=29,dy=48,w=795){
 let id=lines.join('/'),len=id.length
 if(id!==lineID){lineID=id;lineStart=pulseTime;skipPrint=false;nextBit=0}
 let to=skipPrint?len:floor((pulseTime-lineStart)*34)+1
 if(to>=nextBit&&to<len&&!skipPrint){fx('voice',to%4);nextBit=to+3}
 lines.forEach((s,i)=>{
  if(to>0)bit(s.slice(0,to),x,y+dy*i,n,black,'left',w)
  to-=s.length+1
 })
 return to>=-1
}
function turnSpeech(id){
 if((id==='intro'||id==='wake'||(id==='close'&&['answer','heard'].includes(folio)))&&lineID&&!skipPrint&&(pulseTime-lineStart)*34+1<lineID.length){
  skipPrint=true;return
 }
 handleStory(id)
}
function speech(who,lines,choices=[],next=null,face=true){
 let x=face?513:224,y=choices.length?503:566,w=face?878:992,h=832-y
 if(face){
  // One draw at fixed aspect. No filters, masks, retouching, animation or colour changes.
  image(A.rima,226,447,1536,864)
 }
 frameBox(x,y,w,h,true)
 if(face){
  path([[x+10,y+59],[x-30,y+93],[x+11,y+110]],black)
  path([[x+18,y+59],[x-17,y+91],[x+18,y+107]],paper)
 }
 let labelW=max(122,who.length*24+47)
 corners(x+4,y-54,labelW,62,black,5);corners(x+9,y-49,labelW-10,52,paper,4)
 bit(who,x+4+labelW*.5,y-23,23,black,'center',labelW-20)
 let done=spokenLines(lines,x+47,y+61,29,47,w-83)
 if(next){
  zone(next,x+w/2,y+h/2,w,h)
  if(face)zone(next,236,525,428,664)
  if(done)caret(x+w-46,y+h-39+round(3*sin(pulseTime*5)),black,.98,true)
 }
 if(choices.length){
  let yy=y+h-66
  for(let j=0;j<choices.length;j++){
   let [tag,str]=choices[j]
   menuChoice(tag,str,x+43+j*(w-70)/2,yy,(w-80)/2,true,25,true)
  }
 }
}
function titleView(){
 let dx=sx/unit,dy=sy/unit
 box(-dx,-dy,665+dx,H+2*dy,grad(-dx,0,665,0,'#090716cb','#09071666','#09071600'))
 box(89,127,205,42,tangerine)
 bit('第 七 納 棺 室',192,149,23,black,'center',196)
 bit('ふたり分の朝',87,252,93,black,'left',618)
 bit('ふたり分の朝',81,246,93,'#c92f3f','left',618)
 bit('ふたり分の朝',76,239,93,paper,'left',618)
 type('0 7     /     0 6 : 4 0',91,324,21,lav)
 let y=storySlot?394:466
 let opts=[]
 if(storySlot)opts.push(['resume','つづき　'+labelNight(storySlot.story.d)])
 opts.push(['start','はじめから'],['continueFree','自由勤務'])
 if(meta.pages.length)opts.push(['chapters','夜を選ぶ'])
 if(meta.outcomes.length)opts.push(['library','結末　'+meta.outcomes.length+'/6'])
 frameBox(77,y,375,64*opts.length+49)
 opts.forEach(([id,v],i)=>menuChoice(id,v,114,y+56+64*i,309,true,28))
 let yy=808
 bit('自死と死別を扱う物語です',82,yy,18,lav,'left',426)
 frameBox(956,753,421,93)
 menuChoice('slow',meta.slow?'ゆっくり':'速さ　普通',987,800,196,true,21)
 menuChoice('muted',meta.mute?'音　切':'音　入',1200,800,142,true,21)
 if(confirmId==='start'){
  hitAreas=[];navList=[];dim(.56)
  frameBox(264,300,914,266)
  bit('今の七夜の記録に、上書きする？',330,380,30,paper)
  bit('結末と自由勤務の記録は残ります。',330,428,21,lav)
  menuChoice('cancel','戻る',330,502,267);menuChoice('start','はじめから',668,502,370)
 }
}
function shelfView(){
 let ch=cover==='chapters'
 dim(.42);frameBox(188,79,1064,720)
 bit(ch?'どの夜からやり直す？':'朝の記録',259,158,36)
 bit(ch?'その夜から先の進行を上書きします。':'見つけた結末を読み返せます。',261,215,22,lav)
 for(let i=0;i<(ch?7:6);i++){
  let y=293+i*68,id=ch?'rewind'+i:'mem'+i,on=ch?!!meta.pages[i]:meta.outcomes.includes(i)
  type(cut(i+1),261,y,23,tangerine)
  menuChoice(id,on?(ch?nights[i].title:results[i][0]):'・・・・・・',349,y,417,on)
  if(confirmId===id)bit('もう一度押すと確定',795,y,21,tangerine)
 }
 menuChoice('title','戻る',1026,721,181)
}
function introView(){
 const j=S().intro,s=prologue[j]
 topTag('１２月　／　午前  6:39',50,50,267)
 speech(s[0],s.slice(1),[],'intro',true)
 topTag('序章を飛ばす',1195,50,189);zone('briefSkip',1275,50,196,56)
}
function timeViewPage(){
 let s=S()
 dim(.37)
 speech('交代のベル',['お疲れさん。あとはこっちでやるよ。','……残るの？　リマ、待ってるんだろ。','残業すると、今夜は１枠になるよ。'],[['retire','引き継いで帰る'],['overtime','残業する　＋'+(s.slow?66:40)+' 秒']],null,false)
}
const shortTalk=str=>{
 const out=[]
 for(let line of str.replace(/^「|」$/g,'').split('\n')){
  while(line.length>26){
   const sample=line.slice(0,26)
   let cut=max(...['。','、','？','！'].map(c=>sample.lastIndexOf(c)))+1
   if(cut<10)cut=25
   out.push(line.slice(0,cut));line=line.slice(cut)
  }
  out.push(line)
 }
 return out
}
function flatView(){
 let s=S(),n=night(),canHear=state.archive.includes(s.d),h=s.hours
 if(folio==='talk'){
  speech('リマ',n.talk,[['yes',n.reply[0]],['no',n.reply[1]]]);return
 }
 if(folio==='answer'){speech('リマ',shortTalk(answerPage),[],'close');return}
 if(folio==='radio'){tuning();return}
 if(folio==='heard'){
  let a=tapes[watching]
  frameBox(531,87,798,277)
  type('SIDE B    /    '+nights[watching].band+' kHz',585,139,22,tangerine)
  bit(a[0],585,191,29)
  rowText(a.slice(1,3),587,248,46,22,lav,708)
  speech('リマ',shortTalk(a[3].replace('リマ','')),[],'close')
  return
 }
 if(folio==='notes'){
  dim();frameBox(270,67,900,748)
  bit('テープを聴き直す',345,145,31)
  for(let i=0;i<7;i++){
   let y=246+i*62;type('0'+(i+1),344,y,24,tangerine)
   menuChoice('heard'+i,s.heard.includes(i)?tapes[i][0]:'・・・・・・',438,y,606,s.heard.includes(i))
  }
  menuChoice('close','戻る',931,737,200);return
 }
 if(!folio&&h&&!s.shared)zone('talk',234,532,424,676)
 if(h&&canHear&&!s.heardNow)zone('radio',328,422,185,176)
 let extra=!!(s.infra||s.repaired),hh=extra?374:316,py=452-hh
 frameBox(970,py,409,hh)
 let y=py+54
 menuChoice('talk',s.shared?'リマと話した':'リマと話す',1007,y,329,h&&!s.shared,24)
 menuChoice('radio',!canHear?'録音なし':s.heardNow?'録音を聴いた':'封筒の録音を聴く',1007,y+64,329,h&&canHear&&!s.heardNow,24)
 menuChoice('casual',s.homeWork?'内職を終えた':'内職をする',1007,y+128,329,h&&!s.homeWork,24)
 if(extra)menuChoice('mend',s.repaired?'修理した':'配電盤を直す',1007,y+185,329,h&&s.infra&&!s.repaired,23)
 menuChoice('sleep','ふたりで寝る',1007,py+hh-54,330,true,25)
 let body=shortTalk(s.shared?n.answer[s.words[s.d]]:homeGreeting())
 speech('リマ',body,[],null,true)
 if(h&&!s.shared)zone('talk',932,641,749,106)
 frameBox(43,37,471,86)
 menuChoice('log','夜勤簿',68,80,128,true,20)
 menuChoice('notes','録音',220,80,141,!!s.heard.length,20)
 menuChoice('title','表紙',381,80,118,true,20)
}
function tuning(){
 let k=clamp(1-abs(radioDial-night().band)/30)
 dim(.31)
 frameBox(179,282,1086,341)
 type('07    AM',258,349,24,tangerine)
 bit('受信中',442,348,23)
 type(cut(radioDial)+' kHz',1152,349,33,k>.9?tangerine:paper,'right')
 let pts=R(321,i=>[300+i*2.625,548+sin(i*.26+pulseTime*9)*sin(i*.045)*k*34+sin(i*i*2.4+pulseTime*28)*(1-k)*25])
 line(pts,lav,2)
 for(let i=0;i<=100;i++){
  let x=300+i*8.4
  if(i%10===0)type(i,x,411,16,lav,'center')
  box(x,438,i%5?1:2,i%10?(i%5?15:25):43,paper)
 }
 let u=300+radioDial*8.4,v=300+night().band*8.4
 caret(v,497,tangerine,1.1,false);box(u-2,399,5,176,tangerine)
 zone('dial',720,488,884,192)
 option('minus','−',251,480,68,true,false,36,'center');option('plus','＋',1192,480,68,true,false,29,'center')
 frameBox(181,658,1081,156,true)
 bit('リマ',237,704,23,plum)
 bit('針を '+night().band+' kHz に合わせて。……うん、ゆっくり。',238,761,26,black,'left',730)
 menuChoice('close','やめる',1032,755,183,true,23,true)
}
function sleepView(){
 let s=S()
 dim(.06+.36*ease((pulseTime-fadeTime)/2.36))
 let voice=nightClosing()
 speech('リマ',shortTalk(voice),[],'wake',false)

}
function lastView(){
 let s=S()
 frameBox(580,60,808,391)
 bit('６時３９分',635,119,28)
 bit('まもなく始発放送が始まります。',636,183,22,lav)
 box(630,221,700,3,purple)
 menuChoice('transmit','名前を伏せて、記録を流す',625,266,705)
 menuChoice('obey','公社の接続を承認する',625,328,705)
 if(canLeave())menuChoice('escape','リマと海に行く',625,392,708,true,24)
 speech('リマ',['……あと一分。',s.words[5]===1?'切符は持ってきた。でも、まだ間に合う。':s.words[5]===0?'名前は伏せるって、昨日約束したよね。':'マイク、つながってるよ。','どうしよっか。'])
}
function endView(){
 let archive=mode()==='epilogue',k=archive?pageNo:S().outcome,res=results[k],s=S()
 let end=res.slice(1)
 if(k===0&&(archive?meta.lines?.[k]?.[0]:s.words[0])===1)end[4]='机に、角のない丸いパン。リマが半分に割って、私の皿にのせた。'
 if(k===3&&(archive?meta.lines?.[k]?.[2]:s.words[2])===1)end[2]='海は、私があの日まねたお風呂の音より、ずっと低かった。'
 dim(.32)
 frameBox(99,221,1240,544)
 bit(res[0],168,300,39,paper)
 type('END   '+cut(k+1)+' / 06',1261,301,25,tangerine,'right')
 rowText(end,165,397,51,26,paper,1092)
 if(archive){menuChoice('library','記録へ',1027,699,215);return}
 if(!s.part)menuChoice('final','綴じる',1027,699,215)
 else{
  menuChoice('title','表紙へ',1027,697,223)
  topTag('納棺　Make an Angel　原画　@Hiruxhell',110,812,529)
 }
}
function ghostView(){
 let s=S(),a=s.ghost,p=profile(a.id),r=s.rows.at(-1),x=719+sin(ts*1.85)*7,y=288+sin(ts*1.24)*8
 box(-sx/unit,504,W+2*sx/unit,388+sy/unit,black)
 bit('……ねえ。聞こえる？',720,554,23,lav,'center')
 txt(p.name,720,615,45,paper,'center',542,true)
 txt((r.ok?'公社は受理した。':'規程との相違。')+(r.unmet.length?'　棺に残らなかったもの　'+r.unmet.map(t=>items[t]).join('・'):'　違う人の記憶が混ざっている。'),720,677,22,mint,'center')
 type('00:'+cut(ceil(a.life)),720,99,26,signal,'center')
 if(s.remaining>=recallCost())zone('call',722,336,440,406)
 option('call',knowsName(a.id)?'「'+familyLine[a.id][1]+'」と呼ぶ　−3 秒':'名前を呼ぶ　−8 秒',283,771,421,s.remaining>=recallCost(),true,26)
 option('abandon','次へ進む　停電 ＋1',797,771,408,true,false,24)
 if(s.remaining<recallCost())txt('持ち時間が足りない',471,822,19,signal,'center')
}
function storyDraw(){
 let m=mode()
 if(m==='title')titleView()
 else if(m==='chapters'||m==='library')shelfView()
 else if(m==='intro')introView()
 else if(m==='brief')daySheet()
 else if(m==='report')payView()
 else if(m==='timeout')timeViewPage()
 else if(m==='home')flatView()
 else if(m==='sleep')sleepView()
 else if(m==='last')lastView()
 else if(m==='end'||m==='epilogue')endView()
 else if(m==='haunt')ghostView()
}
function ticketPage(){
 let s=S(),c=current,p=c.p,ae=s&&deltaMark(p),active=s?.trace&&dutyFor(p).taken.length
 panelSheet('納棺票　'+p.name+'　'+p.age+' 歳','Nº  '+String(p.id+1).padStart(5,'0'),p.trait)
 if(ae)strip(887,154,164,'△ 重複登録')
 strip(201,246,130,'化　粧',seaInk)
 p.recipe.forEach((v,j)=>{
  const x=361+j*254
  if(j>0)txt('→',x-57,245,23,purple)
  if(v<2)for(let u=0;u<6;u++)box(x+u%3*18,228+floor(u/3)*18,16,16,(u<3)===(v===0)?pressedColors[u]:'#d0c6bf',2,black,.76)
  if(v===2||v===3){
   for(let b=0;b<2;b++){
    let color=b===v-2?(v===2?'#d32831':'#962754'):'#d4c8c9'
    draw('M'+(x+9+b*22)+' 245v-16l13 -5v21z',color,black,.6)
    box(x+7+b*22,245,17,19,b===v-2?black:'#cabfc2',2)
   }
  }
  if(v===4)floret(x+22,244,22,plum,6)
  txt(pigments[v],x+72,245,24,nightInk,'left',110,true)
 })

 strip(201,333,130,'私　品')
 ;[...p.need,21+p.bloom].forEach((k,j)=>{
  let x=j===p.need.length?1097:469+j*302
  let active=zone('look'+k,x,361,244,161)
  if(active)box(x-120,280,240,160,'#7164ad32',7)
  if(j===p.need.length)box(913,295,1,128,'#42335c66')
  token(k,x-54,349,104,-.05,false)
  txt(items[k],x+8,331,22,nightInk,'left',136,true)
  txt(placed(k)?'棺の中':bayLabel(k),x+8,371,18,placed(k)?redInk:seaInk,'left',135,true)
 })
 txt('「'+p.note+'」',199,463,25,nightInk,'left',1048,true)
 box(199,506,1043,1,'#271d37')
 strip(201,551,129,'通　達')
 rowText(s?night().order:['票の私品をすべて入れる。花は自由。'],357,550,39,22,nightInk,862,true)
 if(active){
  let value=c.traced?1:pressTrack?.value||0
  box(209,631,661,87,'#81759833',2,seaInk)
  box(215,636,649*value,77,'#d0486077')
  txt(c.traced?'複写済　　'+p.name:'名写し　　左端から右端へなぞる　→　−5 秒',536,674,22,seaInk,'center',635,true)
  if(!c.traced)zone('copy',538,675,682,100)
  else strip(733,674,116,'照合可')
 }else{
  txt(s&&dutyFor(p).taken.length?'薄紙の端に、誰かが爪で引いた一本の線。':'花と私品は別に数える。',205,681,20,seaInk)
 }
 if(familyFor())bar('tvloc',knowsName(p.id)?'面会回線をもう一度':'面会中　右のテレビ',1117,659,231,true,false,19)
 bar('dismiss','閉じる',1117,730,231,true,true)

}
function visitorPage(){
 let p=current.p,[who,call,...lines]=familyFor()
 dim(.35)
 frameBox(440,40,560,429)
 image(familyImage(p.id),720,256,524,393)
 frameBox(129,493,1182,330,true)
 bit(p.name+'の'+who,192,548,24,plum)
 rowText(lines,192,604,43,24,black,1036)
 txt('「'+call+'」と呼び戻す時間　８秒 → ３秒',192,764,20,plum)
 menuChoice('dismiss','切る',1117,764,148,true,22,true)
}
