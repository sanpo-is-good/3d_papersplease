// Letterpress layout. The picture is a second camera on the same city as the title.
const clippings=[
 ['七番線の朝、配給を待つ社宅街','眠る権利をすべての家庭に','配給所では、枕を二つ受け取る世帯が長い列を作った。接続口は世帯ごとに一つ。コードの分岐は各自で行う。','朝六時四十分、定時に接続'],
 ['夜間相談局の向かい、交換局屋上から','深夜の応答、待ち時間ゼロ','昨晩、呼出音が鳴り終わる前に返事があったと市民から投書が届いた。窓口では、今後も人員を増やす予定はないという。','眠りの時間にも相談を'],
 ['社員寮の掲示板、通達は毎朝届く','給与は家族名義で支給へ','遺族から返却された職員証は今後、各区の係が一括で預かる。番号は欠番にせず、次の朝礼から読み上げる。','欠員なし、公社が発表'],
 ['今季配給された二人用の寝台','社宅、写真の提出相次ぐ','写真店の店主は、焼き増すたびに椅子が一つずつ増えていくと語った。公社は、現像液の配給先を調査する。','印刷の誤りと公社説明'],
 ['家庭用端末の時刻は六時三十九分','勤務の終わりはどこに','退勤した娘が、眠ったまま何度も相づちを打っていた。母親がその声を録音したテープは、審査の対象にならなかった。','遺族が記録の開示を要求'],
 ['海岸線の始発、七番踏切付近','始発を一分繰り下げ','切替試験で途切れた通話の再接続は行わない。駅の窓口では、海岸線の切符を今夜に限り二枚ずつ発券する。','明け方、全戸の枕が鳴る'],
 ['時報が止まった朝の七番線','氏名欄を廃止','本紙は今号をもって読者欄を休止します。お預かりした手紙は封を開けず、お名前の記された宛先へお返しします。','本日の朝刊は一面のみ']
]
let newsCache=null
function newsPhoto(d){
 let c=sets.city??=seeded(3215,trainLine),lens=c.eye.clone()
 lens.aspect=1.51;lens.position.set([129,305,23,314,-123,39,153][d],-1250,299+d*8)
 lens.lookAt(145+(d%3)*93,360,360);lens.fov=35;lens.updateProjectionMatrix()
 let a
 if(d>=2&&d<=4){
  let home=sets.home??=seeded(1813,roomForTwo)
  let [pos,aim,angle]=[
   [[335,89,513],[580,580,453],34],
   [[-235,-566,759],[129,284,307],36],
   [[-207,-169,428],[-399,136,326],29]
  ][d-2]
  lens.position.set(...pos);lens.lookAt(...aim);lens.fov=angle;lens.updateProjectionMatrix()
  a=still3(home.s,lens,764,508)
 }else{
  let pos=c.train.position.clone()
  c.train.position.set(1040-d*164,975+d*16,0)
  a=still3(c.s,lens,764,508)
  c.train.position.copy(pos)
 }
 const ctx=a.getContext('2d'),img=ctx.getImageData(0,0,764,508),b=img.data
 for(let y=0;y<508;y++)for(let x=0;x<764;x++){
  let k=(x+y*764)*4
  let light=(b[k]*.38+b[k+1]*.46+b[k+2]*.16)/255
  let h=cos((x+y)*1.22)*.21+cos((x-y)*1.22)*.21
  let ink=clamp((light**.71+h+rng(-.12,.12)-.5)*5+.5)
  b[k]=38+ink*195;b[k+1]=33+ink*195;b[k+2]=38+ink*177
 }
 ctx.putImageData(img,0,0)
 return a
}
function printIssue(day){
 const n=nights[day],clip=clippings[day],photo=newsPhoto(day),k='#1a171e',rubric='#88212c',stock='#eae2d5'
 return surface(2560,1592,()=>{
  g.scale(2,2)
  const rule=(x,y,w,h=1,col=k)=>box(x,y,w,h,col)
  const jp=(s,x,y,sz,w,c=k,al='left',bold=true,f=serif)=>written(s,x,y,sz,c,al,f,bold,w)
  box(0,0,1280,796,tone(0,796,'#eee8de','#ebe4d8','#dbd3c6'))
  rule(37,28,1206,3);rule(37,151,1206,6);rule(37,162,1206,1)
  jp('連邦暦  八十七年',42,63,19,262,k,'left',true,sans)
  jp('十二月'+['一','二','三','四','五','六','七'][day]+'日',39,112,42,270)
  rule(309,43,1,94)
  jp('七 區 日 報',623,89,88,524,k,'center')
  rule(942,43,1,94)
  jp('第 '+(31947+day)+' 号',979,59,19,205,k,'left',true,sans)
  jp('七区印刷労働組合',978,92,22,239)
  jp('発行　公共通信局',979,122,17,239,k,'left',false)
  at(1191,60,-.068,()=>{box(-48,-17,96,34,null,1,rubric,2);jp('夜 勤 版',0,0,19,90,rubric,'center')})
  rule(899,177,2,501);rule(905,177,1,501)
  jp(n.head,37,220,54,838)
  rule(39,269,831,1)
  g.drawImage(photo,40,292,391,260)
  box(40,292,391,260,null,0,k,1.5)
  jp('▲  '+clip[0],41,575,16,388,k,'left',true,sans)
  rule(39,596,390,1)
  jp(clip[3],40,637,29,389)
  rule(448,289,1,383)
  // Short columns run right to left. Keep Japanese punctuation with the preceding character.
  let cols=[]
  for(let a of [n.news.join(''),clip[2]]){
   let l='　'+a
   while(l.length){
    let count=16
    if('。、「」'.includes(l[count]||'　'))count++
    cols.push(l.slice(0,count));l=l.slice(count)
   }
  }
  const vertical=(str,x,y,sz,step,b=false)=>{
    Array.from(str).forEach((z,j)=>{
     let small='。、「」'.includes(z),bar=z==='ー'
     if(bar){line([[x,y+j*step-sz*.4],[x,y+j*step+sz*.4]],k,1.4);return}
     if(z==='「'||z==='」'){at(x,y+j*step,PI/2,()=>jp(z,0,0,sz,sz,k,'center',b));return}
     jp(z,x+(small?sz*.51:0),y+step*j-(small?sz*.43:0),sz,sz,k,'center',b)
    })
  }
  vertical(clip[1],842,302,31,min(36,340/(clip[1].length-1)),true)
  rule(806,289,1,383)
  let gap=min(36,334/cols.length)
  cols.forEach((l,j)=>vertical(l,784-gap*j,302,20,22.2))
  rule(937,187,281,44,k)
  jp('夜 勤 者 通 達',1078,208,23,251,stock,'center')
  jp('第七納棺室',937,269,26,193)
  jp(labelNight(day),1218,270,17,89,rubric,'right')
  rule(937,295,280,1)
  let y=335
  for(let [i,a] of n.order.entries()){
   jp('一二'[i],936,y,22,25,rubric)
   let l=a
   while(l){
    let n='、。'.includes(l[10]||'　')?11:10
    jp(l.slice(0,n),970,y,21,246,k,'left',false,sans)
    l=l.slice(n);y+=33
   }
   y+=12
  }
  y=max(y,507)
  rule(937,y-12,281,1)
  jp('欄 外',937,y+12,18,100,rubric)
  let remark=n.tip
  for(let j=0;remark;j++){jp(remark.slice(0,15),937,y+43+26*j,17,282,k,'left',false);remark=remark.slice(15)}
  rule(38,691,1205,3);rule(38,698,1205,1)
  jp('社 告',43,737,21,98,rubric)
  rule(135,718,1,40)
  jp(n.slogan,166,738,24,667)
  rule(38,769,1205,1)
  for(let x=633;x<650;x++)rule(x,0,1,796,'rgba(49,28,31,'+(.085*(1-abs(639-x)/11))+')')
  rule(641,0,2,796,'#fff9e751')
  flecks(0,0,1280,796,77035,.93);grainMap(9)
 })
}
function daySheet(revisit=false){
 const s=S()
 if(!newsCache||newsCache.day!==s.d)newsCache={day:s.d,leaf:seeded(187+s.d,()=>printIssue(s.d))}
 dim(.68)
 g.save();shadow(22,13);box(99,34,1262,801,'#b6ad9e');box(82,48,1260,803,'#77747a');resetShadow()
 g.drawImage(newsCache.leaf,80,42,1280,796);g.restore()
 function inkChoice(id,v,x,w){
  let hot=zone(id,x,779,w+16,82)
  navList.push(id)
  let selected=hot||navIndex===navList.length-1
  written(v,x,779,23,selected?plum:'#191720','center',serif,true,w)
  if(selected)line([[x-w*.43,799],[x+w*.43,799]],plum,2)
 }
 if(revisit&&quotaMet())inkChoice('retire','朝番に引き継ぐ',974,203)
 inkChoice(revisit?'dismiss':'brief',revisit?'戻る　→':'入室する　→',1207,191)
}
function payView(){
 let s=S(),a=s.change+s.bonus,net=state.cash-bills(),w='#fff'
 box(-sx/unit-3,-sy/unit-3,W+sx*2/unit+6,H+sy*2/unit+6,'#000')
 function lineOf(v,x,y,n=21,align='left',font=serif){written(v,x,y,n,w,align,font,false,554)}
 function amount(value,y){lineOf(value+' 円',1009,y,21,'right')}
 function action(id,str,x,y,width,align='left'){
  let hot=zone(id,align==='left'?x+width*.5:x,y,width,63)
  navList.push(id)
  lineOf(str,x,y,22,align)
  if(hot||navIndex===navList.length-1)line([[x-24,y],[x-11,y]],w,1.4)
 }
 lineOf(labelNight(s.d)+'　　　勤務手当',720,112,22,'center')
 lineOf('＋ '+a+' 円',720,211,66,'center')
 const opening=s.openingCash??(state.cash-a),spent=opening+a-state.cash
 const start=spent?285:323,gap=spent?48:54
 lineOf('繰越金',432,start);amount(opening,start)
 lineOf('本日の手当',432,start+gap);amount('＋ '+a,start+gap)
 if(spent){lineOf('設備費',432,381);amount('− '+spent,381)}
 lineOf('住居費',432,431);amount('− 12',431)
 action('food',(s.food?'●':'○')+'　食費',432,485,572)
 amount(s.food?'− 12':'0',485)
 action('heat',(s.heat?'●':'○')+'　暖房費',432,539,572)
 amount(s.heat?'− 8':'0',539)
 box(431,592,578,1,w);lineOf(net<0?'未払い':'残金',432,644,24);amount(net,644)
 action('home','帰宅する　→',656,767,191)
}
