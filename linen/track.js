// One physical carrier. Swap the work only in the empty interval, beyond the two openings.
let carrier,beltTexture,rollers=[],letterModel,slideX=0,bulbs=[],deckShadows=[],rollerStrip,axisHint
const transportLength=1792
function stripArt(){
 return surface(1024,880,(_,w,h)=>{
 box(0,0,w,h,tone(0,h,'#111316','#242625','#3b3d37','#222825','#31322e','#0f1314'))
 for(let i=0;i<128;i++){
 let x=i*8;box(x,0,2,h,'#030706b6');box(x+2,0,1,h,'#dddbb454')
 }
 for(let i=0;i<4;i++){
 let x=i*256
 box(x,0,6,h,'#0e0d0b');box(x+6,0,2,h,'#665e4a')
 for(let z of [20,h-20]){
  line([[x,z],[x+256,z]],'#ac762d',5)
  for(let j=0;j<2;j++)path([[x+82+j*34,z-14],[x+102+j*34,z-14],[x+119+j*34,z],[x+102+j*34,z+14],[x+82+j*34,z+14],[x+98+j*34,z]],'#ebb642')
 }
 for(let j of [1,-1])for(let k=0;k<2;k++)at(x+138,h/2+j*285,0,()=>{
 let dx=40*k;line([[dx-40,-39],[dx,0],[dx-40,39]],'#dfb459cb',14)
 })
 for(let j=0;j<21;j++){let y=30+41*j;oval(x+12,y,4,4,'#0b0d09');box(x+11,y-2,4,2,'#b9986c')}
 }
 grime(w,h,.47);grainMap(16)
 })
}
function buildLine(p){
 let track=block(p,0,0,-62,2390,446,37,black3,4)
 beltTexture=map3(stripArt());beltTexture.wrapS=THREE.RepeatWrapping;beltTexture.repeat.x=4
 const top=mesh3(p,new THREE.PlaneGeometry(2048,424),new THREE.MeshStandardMaterial({map:beltTexture,roughness:.94,emissive:'#0c0a06'}),0,0,-41.6)
 top.userData.animate=true
 for(let j of [1,-1]){
 let y=j*212
 block(p,0,y,-46,2110,10,15,edge3,2)
 block(p,0,y,-40,2110,6,8,tin,1.5)
 for(let x=-800;x<=800;x+=64){
 let m=disk3(p,x,y,-41,8,18,smoked);m.rotation.x=0
 ring(p,x,y+j*10,-41,6,1.7,edge3).rotation.x=PI/2
 }
 }
 for(let s of [-1,1]){
 let x=s*743
 for(let j of [-1,1]){
 block(p,x,j*298,-25,43,159,340,smoked,2)
 block(p,x-s*23,j*222,57,12,21,216,edge3)
 }
 block(p,x,0,164,42,456,25,smoked,3)
 block(p,x-s*25,0,158,8,453,6,copper3)
 block(p,x,0,-89,49,441,74,black3)
 for(let i=0;i<6;i++){
 let z=-12+32*i
 block(p,x-s*22,235,z,6,32,17,'#b68747').rotation.x=.32
 }
 }
 let plate=surface(512,68,()=>{
 box(0,0,512,68,'#151718',4,'#665844',4)
 written('搬 送　　０７　　　  ▶　▶　▶',254,35,33,'#eab959','center',sans,true)
 wear(0,0,512,68,157);grainMap(12)
 })
 label(p,plate,0,205,-34,178,23)
}
function moveLine(){
 let out=0,travel=0,old=stamped&&!switched
 if(stamped){
  let t=old?clamp((closing-.295)/.33):clamp((closing-.64)/.36)
  let progress=old?t*t*(1.54-.54*t):1-(1-t)**2*(1+.60*t)
  out=(old?progress:progress-1)*transportLength
  travel=(old?progress:progress+1)*transportLength
 }
 slideX=out
 carrier.position.x=out
 carrier.visible=abs(out)<1340&&mode()!=='haunt'&&!(S()&&(state.id>=night().ids[1]||S().ghost)&&switched)
 beltTexture.offset.x=-(conveyorOffset+travel)/512
 boxLid.visible=old
 if(old){
 let t=1-ease(closing/.25)
 boxLid.position.set(0,486*t,96+348*t)
 boxLid.rotation.x=-.23*t
 }
}
function makeEnvelope(){
 letterModel=group3(carrier,392,13,28);letterModel.rotation.z=.139
 shade(letterModel,2,-4,-6,152,108)
 block(letterModel,0,0,-1,91,57,4,'#bc915d',1)
 let cover=surface(364,228,()=>{
 box(0,0,364,228,'#ddc696')
 line([[0,228],[180,90],[364,228]],'#886035',3)
 path([[0,0],[182,146],[364,0]],'#f2dcb1','#634430',3)
 oval(183,134,27,25,'#8c2017','#431a11',4)
 floret(183,134,15,'#d29047',6)
 written('七',311,194,31,'#76301b','center',serif,true)
 flecks(0,0,364,228,3304);grainMap(9)
 })
 label(letterModel,cover,0,0,1.4,91,57)
}
let vines=[],roseLamps=[],growLamp,growGlow
const patchPos=i=>[-96+108*i,-156,139]
function buildGarden(p){
 let base=group3(p,12,-156,121)
 // A short brass fitting bolts to the back edge as soon as the first lamp is purchased.
 growLamp=group3(base,0,62,94)
 for(let x of [-149,149]){
 block(growLamp,x,0,-17,6,8,122,edge3,1)
 bolt3(growLamp,x,0,49,.7)
 block(growLamp,x,0,41,12,15,15,smoked,2)
 }
 block(growLamp,0,0,43,293,12,12,brass3,2)
 block(growLamp,0,-4,43,288,8,9,unlit('#fff2aa'),1.5)
 for(let x of [-65,65])block(growLamp,x,0,43,4,18,14,smoked,1)
 growGlow=lightCard(growLamp,0,-20,29,370,93,'#eabe61')
 batch(growLamp)
 let bed=group3(base,0,0,0)
 block(bed,0,0,-2,334,112,32,'#734229',4)
 block(bed,0,0,14,328,108,9,'#1f140c',3)
 for(let s of [-1,1]){
 block(bed,0,s*55,18,337,7,14,edge3,2)
 block(bed,s*166,0,18,7,111,14,edge3,2)
 }
 for(let i=0;i<3;i++){
 let [x,y]=patchPos(i),dx=x-12
 for(let j=0;j<43;j++){
 let a=rng(-52,52),b=rng(-49,49)
 ball(bed,dx+a,b,19,rng(2,7),rng(3,8),rng(3,6),pick(['#513623','#35241b','#29190f','#453124']))
 }
 let stem=group3(base,dx,0,20)
 pipe(stem,[[0,0,0],[-3,1,14],[0,3,34]],1.6,'#64944d')
 for(let j=0;j<7;j++){
 let l=group3(stem,0,0,4+j*2.4)
 l.rotation.z=j*2.4
 let leaf=ball(l,10,0,5,13.8,5.3,2.13,j%2?'#5b9044':'#37603a');leaf.rotation.y=-.46
 pipe(l,[[0,0,0],[11,0,7.7],[20,0,10]],.43,'#b9b261',5)
 }
 let bud=group3(stem,0,3,31)
 ball(bud,0,0,3,6,6,11,'#809249')
 ball(bud,0,0,10,4.9,4.9,6,['#f9e7c1','#ee534c','#aa89cd'][i])
 let drops=group3(base,dx,0,20)
 for(let j=0;j<8;j++)ball(drops,rng(-16,16),rng(-16,16),0,1.65,1.65,3.66,unlit('#87b6bd'))
 vines.push({stem,bud,drops})
 let light=ball(bed,dx,-56,25,3.6,3.6,1.3,unlit('#ae742f'))
 roseLamps.push(light)
 }
}
function updateGarden(){
 growLamp.visible=L(6)>0;growGlow.material.opacity=.23+L(6)*.024
 for(let i=0;i<3;i++){
 let {stem,bud,drops}=vines[i],p=state.garden[i],spray=ts-watering[i],full=p>=1
 stem.scale.set(1.06+.92*p,1.06+.92*p,.72+2.3*p)
 stem.rotation.y=.05*sin(ts*1.53+i*2)
 bud.visible=!full;bud.scale.setScalar(p)
 roseLamps[i].material.color.set(full?'#fff1a3':L(6)?'#f78c37':'#625139')
 drops.visible=spray<.5
 if(drops.visible)drops.children.forEach((d,j)=>{d.position.z=166*(1-clamp(spray*3-j*.066))})
 }
}
