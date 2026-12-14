// Miniatures from the original room rebuilt at shelf scale.
function smallModel(q,i){
 const leather='#6e4035',night='#17131e',ebony='#291e29',steel='#88959a',poppy='#cb4541',oat='#efcca0',ink='#2f1922'
 const root3=(p,x=0,y=0,z=0,r=0)=>{let a=group3(p,x,y,z);a.rotation.y=r;return a}
 const mesh=(p,geo,m,...xyz)=>mesh3(p,geo,m,...xyz)
 const make=(w,h,f)=>surface(w,h,f),star=(ctx,x,y,r,c)=>path(R(10,j=>[x+sin(T*j/10)*r*(j%2?.39:1),y-cos(T*j/10)*r*(j%2?.39:1)]),c)
 const rect=(ctx,...a)=>box(...a),txt=(ctx,x,y,t,n,k)=>written(t,x,y,n,k)
 const cube=block,bubble=ball,beam=(p,a,b,w,c)=>pipe(p,[a,b],w,c,2)
 const drum=(p,x,y,z,r,h,m,r0=r,n=20)=>mesh3(p,new THREE.CylinderGeometry(r,r0,h,n),m,x,y,z)
 const ring3=(p,x,y,z,r,t,k,horiz=true)=>{let o=ring(p,x,y,z,r,t,k);if(horiz)o.rotation.x=PI/2;return o}
 const label3=(p,x,y,z,w,h,k,horiz=false,ang=0)=>{
 let a=k.isMaterial?mesh3(p,new THREE.PlaneGeometry(w,h),k,x,y,z):label(p,k,x,y,z,w,h)
 a.rotation.x=horiz?-PI/2:0;a.rotation.z=ang;return a
 }
function plush(q,kind){
 const cat=kind===1,rabbit=kind===0,c=cat?'#3e3548':rabbit?'#fff1cf':'#d78e53',light='#f9e7cc',black='#140e20'
 q.rotation.y+=.41;q.scale.setScalar(.925)
 bubble(q,0,.248,0,.219,.26,.201,c)
 bubble(q,0,.244,.119,.174,.22,.11,cat?'#f0bc99':light)
 bubble(q,0,.524,0,.265,.236,.23,c)
 for(let m of [-1,1]){
  if(rabbit){
   bubble(q,m*.113,.796,-.036,.066,.211,.082,c).rotation.z=-m*.195
   bubble(q,m*.123,.817,.009,.043,.147,.051,'#d38a7d').rotation.z=-m*.195
  }else if(cat){
   let o=mesh(q,new THREE.ConeGeometry(.131,.295,4),c,.152*m,.706,0);o.rotation.z=-m*.22
   bubble(q,.152*m,.698,.062,.064,.076,.017,'#ce887b').rotation.z=-m*.22
  }else{bubble(q,m*.199,.69,0,.09,.09,.078,c);bubble(q,m*.199,.69,.054,.056,.06,.034,'#9d5746')}
  bubble(q,m*.121,.102,.133,.109,.105,.144,c)
  bubble(q,m*.195,.234,.063,.079,.128,.078,c).rotation.z=m*.405
  bubble(q,m*.11,.542,.215,.026,.033,.023,cat?'#f3b856':black)
  bubble(q,m*.11-.009,.555,.235,.009,.009,.009,light)
  if(!cat)bubble(q,.161*m,.486,.174,.044,.016,.026,'#f09c8b')
  if(cat)for(let i of [-1,1])beam(q,[.14*m,.479+.01*i,.195],[.284*m,.494+i*.039,.18],.005,light)
  bubble(q,m*.062,.333,.19,.071,.048,.029,cat?'#df5252':'#b12e45').rotation.z=.44*m
 }
 bubble(q,0,.485,.221,.096,.074,.044,light);bubble(q,0,.506,.263,.026,.016,.008,black)
 beam(q,[0,.49,.267],[0,.458,.267],.005,black)
 if(rabbit||cat){
  let rear=root3(q,0,.215,-.19,PI)
  label3(rear,0,0,.019,.119,.112,make(192,184,c=>{
    rect(c,0,0,192,184,'#e7d6b7',8,ink,5);c.setLineDash([6,6]);rect(c,11,12,170,161,null,4,'#904248',4);txt(c,96,89,rabbit?'みお':'すず',59,'#86444b')
  }))
 }
 ring3(q,0,.355,0,.181,.019,poppy);bubble(q,0,.335,.213,.035,.036,.025,'#ffc247')
}
function cupMini(q){
 drum(q,0,.184,0,.208,.358,'#51b3ac',.185)
 ring3(q,0,.366,0,.197,.018,'#faebcf')
 drum(q,0,.367,0,.183,.012,'#91502f')
 ring3(q,.191,.195,0,.124,.032,'#7ecdc6',false)
 let l=root3(q,0,.184,0,.51)
 label3(l,0,0,.2,.246,.155,make(192,112,c=>{star(c,96,57,41,'#ffeab2');star(c,149,29,11,'#ffeab2')}))
}
function parcel(q,i){
 if(i===5)return cupMini(q)
 if(i>=13&&i<=15)return plush(q,i-13)
 if(i===16){
  for(let k of [1,-1])bubble(q,k*.062,.172,0,.157,.18,.198,'#ec4330')
  beam(q,[0,.293,0],[.033,.421,-.031],.016,leather)
  bubble(q,.118,.397,-.026,.123,.016,.06,'#91c85f').rotation.z=.34
  bubble(q,-.024,.262,.168,.035,.045,.013,'#ffc897')
  return
 }
 if(i===17){
  for(let j=0;j<4;j++){cube(q,0,.058+j*.11,0,.564,.11,.423,['#bb474c','#425576','#a57162','#719381'][j],.021).rotation.y=j*.124
   cube(q,.015,.061+j*.11,0,.562,.074,.415,'#eed2a1',.011).rotation.y=j*.124}
  label3(q,-.099,.452,-.052,.23,.126,mat3(oat),true,.36);return
 }
 if(i===18){
  q.rotation.y+=.39;cube(q,0,.175,0,.561,.339,.233,'#9ab2ab',.051)
  cube(q,0,.166,.014,.565,.215,.236,'#253345',.025)
  cube(q,-.125,.352,0,.18,.054,.156,ebony,.02)
  drum(q,.184,.362,-.006,.048,.045,poppy)
  for(let [r,z,c] of [[.149,.138,'#28212c'],[.127,.178,'#d6bf97'],[.109,.214,night],[.07,.23,'#376875']]){
   drum(q,.036,.167,z,r,.057,c).rotation.x=PI/2
  }
  bubble(q,.007,.197,.265,.025,.015,.01,'#cffbff');cube(q,-.166,.23,.137,.11,.051,.018,'#ffcc89')
  return
 }
 if(i===19){
  for(let j of [-1,1]){cube(q,.108*j,.1,0,.214,.19,.48,'#efe1cf',.073)
   cube(q,.108*j,.108,.085,.221,.191,.043,'#963845',.009)}
  return
 }
 if(i===20){
  drum(q,0,.29,0,.154,.56,'#b24054',.142);drum(q,0,.58,0,.151,.074,steel)
  drum(q,0,.652,0,.159,.096,'#f0c080');ring3(q,0,.059,0,.139,.016,oat)
  label3(root3(q,0,.272,0,.7),0,0,.151,.18,.194,make(180,194,g=>{rect(g,0,0,180,194,'#efd8b6',25);star(g,90,87,51,'#b64a46')}));return
 }

}
 if([5,13,14,15,16,17,18,19,20].includes(i)){
  parcel(q,i)
  q.rotation.x=([13,14,15].includes(i)?.36:i===18?.28:i===20?.18:PI/2)
  if([13,14,15,18].includes(i))q.rotation.y*=.3
  return
 }
 if(i===1){
 ring(q,-.22,0,0,.134,.036,brass3)
 block(q,.133,0,0,.5,.082,.045,brass3)
 for(let j=0;j<4;j++)block(q,.146+j*.062,-.06,0,.047,j===2?.14:.19,.045,copper3)
 ring(q,-.326,.124,.03,.13,.012,tin)
 return
 }
 if(i===2){
 ring(q,0,.277,.06,.068,.017,copper3)
 disk3(q,0,.243,.06,.032,.067,copper3).rotation.x=0
 disk3(q,0,0,.05,.219,.108,brass3)
 ring(q,0,0,.105,.201,.023,brass3)
 label(q,surface(270,270,()=>{
  oval(135,135,132,132,'#ded2a9','#442413',7)
  for(let j=0;j<12;j++)at(135,135,j*T/12,()=>box(-3,96,6,19,'#4c3822'))
  line([[43,190],[135,135],[106,204]],'#271f1b',12)
  oval(135,135,9,9,'#953925')
 }),0,0,.108,.395,.395)
 return
 }
 if(i===6){
 block(q,0,0,.04,.86,.561,.093,'#232125',.023)
 label(q,surface(510,330,()=>{
 box(0,0,510,330,'#37253e',14,'#19121d',8)
 box(23,22,464,209,'#d79589',15,'#20161e',6);box(41,42,428,54,'#eedec5',5)
 written('B    AM  6 : 40',226,68,39,'#241a23','center',mono,true)
 box(33,161,437,30,'#bd4a44')
 box(70,105,370,109,'#180f22',53)
 for(let x of [133,377]){
 oval(x,157,43,43,'#d2c6aa')
 at(x,157,0,()=>{for(let j=0;j<8;j++){g.rotate(T/8);box(-6,21,12,17,'#3b2f35')}})
 oval(x,157,21,21,'#201621')
 }
 box(215,140,80,33,'#a08983')
 for(let x of [35,475])bolt(x,289,2.1)
 }),0,0,.088,.853,.553)
 return
 }
 if(i===8||i===0){
 block(q,0,0,0,.55,.673,.031,i===8?'#ded2b8':'#79a097',.012)
 label(q,surface(280,336,()=>{
 box(0,0,280,336,'#d7c7a6')
 if(i===0){box(0,0,280,67,'#327472');written('職 員 証',140,33,33,'#f4e6bc');box(27,103,94,124,'#7b8e81');oval(74,155,27,34,'#c8ae91');oval(74,125,28,24,'#4a393a')
 for(let j=0;j<4;j++)box(140,118+j*32,113,6,'#553f33')
 box(18,264,240,35,'#386154')
 }else{
 box(18,15,244,242,tone(18,242,'#67818a','#edac77','#574551'))
 oval(195,77,28,28,'#f7e2a9');path([[18,190],[78,123],[165,176],[207,128],[262,173],[262,256],[18,256]],'#3c4550')
 for(let x of [80,127]){oval(x,176,24,27,'#201e2a');oval(x,250,31,56,'#201e2a')}
 written('6 : 40',146,291,30,'#564036')
 }
 }),0,0,.016,.54,.65)
 return
 }
 if(i>=21){
 let tone=['#ffedc7','#f55a4b','#a28bc7'][i-21]
 for(let m=0;m<2;m++)for(let k=0;k<13;k++){
 let a=(k+m*.48)*T/13,r=m?.106:.16
 let b=ball(q,sin(a)*r,cos(a)*r,.035+m*.068,.056,.134-m*.04,.035,m?tone:new THREE.Color(tone).multiplyScalar(.79).getHex())
 b.rotation.order='ZXY';b.rotation.z=-a;b.rotation.x=m?.54:.18
 }
 ball(q,0,0,.143,.083,.083,.051,'#bd7223')
 for(let j=0;j<17;j++)ball(q,.057*sin(j*2.4),.057*cos(j*2.4),.177,.015,.015,.015,brass3)
 }
}
let parcels=new Map()
function createPiece(id){
 let outer=group3(room),pivot=group3(outer),model=group3(pivot)
 smallModel(model,id);batch(model)
 let b=new THREE.Box3().setFromObject(model),size=b.getSize(V3()),center=b.getCenter(V3())
 model.position.set(-center.x,-center.y,-b.min.z)
 let scale=(id>=21?49:id===1?59:id===2?54:56)/max(size.x,size.y)
 pivot.scale.setScalar(scale)
 let sh=shade(outer,0,-4,-.65,84,71,.89)
 let spec=stations.get(id)
 pivot.quaternion.copy(spec.mount);pivot.scale.setScalar(scale*spec.m)
 let bound=new THREE.Box3().setFromObject(pivot),off=bound.getCenter(V3()).multiplyScalar(-1)
 off.z=-bound.min.z
 spec.pos.add(off)
 let mid=bound.getCenter(V3()).add(spec.pos)
 spec.mid=mid;spec.size=bound.getSize(V3())
 parcels.set(id,{outer,pivot,sh,h:size.z*scale,scale,spec})
}
function renderPieces(){
 for(let [id,{outer,pivot,sh,h,scale,spec}] of parcels){
 const isFlower=id>=21,slot=placed(id),moving=heldItem?.id===id,held=moving||hand?.carry&&hand.item===id
 const job=botJob?.kind===2&&botJob.id===id?botJob:null
 const hover=!heldItem&&!hand&&!stamped&&!finger&&seen('piece'+id)
 const waiting=placedFocus===id&&ts-turnClock<2.3
 outer.visible=!isFlower||state.garden[id-21]>=1||slot!=null
 if(!outer.visible)continue
 let p=spec.pos.clone(),m=spec.m,rot=spec.mount.clone()
 sh.visible=false
 if(held){
  let where=heldScreen()
  let u=ray(where).ray
  let d=atDesk()?655:568
  let dst=u.at(d,V3()),mix=moving?ease((ts-heldItem.start)/.27):1
  dst.z-=h*.6
  p=moving?heldItem.from.clone().lerp(dst,mix):dst
  const spin=angleFix(camPan)
  rot.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.59,0,-spin-.16,'ZXY')),mix)
  m=lerp(m,1.38,mix)
 }else if(job&&job.t>=.26&&job.t<.76){
   let pos=botPosition(job)
   let f=ease((job.t-.26)/.20)
   p=pos.clone();p.z-=h
   rot.slerp(new THREE.Quaternion(),f);m=lerp(m,1,f)
 }else if(slot){
   let fall=slot.fall||0,f=fall?ease((ts-slot.since)/fall):1
   let target=V3(slot.x+slideX,slot.y,restHeight(slot))
   p=(slot.from||target).clone().lerp(target,f)
   p.z+=(slot.reel?44:25)*sin(f*PI)
   m=lerp(1.32,isFlower?.94:.9,f)
   rot.setFromEuler(new THREE.Euler(.48*(1-f),0,sin(id+47)*.28))
   sh.visible=true;sh.position.set(0,-3,20.1+nearFold(slot.x,slot.y)-p.z)
   sh.rotation.z=0;sh.scale.setScalar(1);sh.material.opacity=.82
 }else{
   if(hover||waiting){
    let f=hover?1:sin(ease((ts-turnClock-.3)/1.8)*PI)*.72
    p.addScaledVector(V3(-sin(spec.side*turn),-cos(spec.side*turn),.31),f*13)
    m*=1+.03*f
   }
   if(![0,1,2,6,8,21,22,23].includes(id)){
    sh.visible=true
    sh.position.set(spec.mid.x-p.x,spec.mid.y-p.y,spec.mid.z-p.z-spec.size.z/2+1)
    sh.scale.set(spec.m,spec.m,.9);sh.material.opacity=.93
   }
 }
 outer.position.copy(p)
 pivot.scale.setScalar(scale*m);pivot.quaternion.copy(rot)
 if(slot&&!held&&!job)settleMotion(id,ts-slot.since-(slot.fall||0),outer.position,pivot)
 }
 letterModel.visible=current.p.mail!==-1
}
function restHeight(slot){return max(20+nearFold(slot.x,slot.y),figureZ(slot.x,slot.y)+3)}
