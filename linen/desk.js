import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries as mergeGeo} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {makeCase,nearFold} from './casket.js'

// Local room coordinates in millimetre-like drawing units. Z is vertical.
let room,camera,renderer,cast,postFX,frameTex,sceneRoot,boxLid,patient,skinMap,redButton,focusLamp,propHomes=[],props=[],inlay,form,tagPaper,fanWheel,logbook,rougePot
let minuteHand,minuteAdvance=0
let masks=[],tokenMaps=[],dressing,redHalo,coolHalo,tablePad,drawer,materialLib=new Map()
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z)
function at3(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
const group3=(p,...xyz)=>at3(p,new THREE.Group(),...xyz)
function map3(c){
 let t=new THREE.CanvasTexture(c)
 t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=2
 return t
}
function mat3(a){
 if(a?.isMaterial)return a
 if(materialLib.has(a))return materialLib.get(a)
 const m=new THREE.MeshStandardMaterial({color:a,roughness:.78,metalness:0})
 materialLib.set(a,m);return m
}
const unlit=(color,props={})=>new THREE.MeshBasicMaterial({color,...props})
const steel=(color,roughness=.48,metalness=.29)=>new THREE.MeshStandardMaterial({color,roughness,metalness})
const mesh3=(p,gem,mat,...pos)=>at3(p,new THREE.Mesh(gem,mat3(mat)),...pos)
const block=(p,x,y,z,w,h,d,m,r=0)=>mesh3(p,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z)
function disk3(p,x,y,z,r,h,m,r0=r,s=32){let o=mesh3(p,new THREE.CylinderGeometry(r,r0,h,s),m,x,y,z);o.rotation.x=PI/2;return o}
const ring=(p,x,y,z,r,thick,m,s=40)=>mesh3(p,new THREE.TorusGeometry(r,thick,6,s),m,x,y,z)
function ball(p,x,y,z,a,b,c,m){let o=mesh3(p,new THREE.SphereGeometry(1,14,10),m,x,y,z);o.scale.set(a,b,c);return o}
function pipe(p,points,r,m,segments=20){
 let curve=new THREE.CatmullRomCurve3(points.map(pt=>V3(...pt)))
 return mesh3(p,new THREE.TubeGeometry(curve,segments,r,8,false),m)
}
function label(p,c,x,y,z,w,h,opts={}){
 let m=unlit('#ffffff',{map:c.isTexture?c:map3(c),side:THREE.DoubleSide,alphaTest:.32,...opts})
 return mesh3(p,new THREE.PlaneGeometry(w,h),m,x,y,z)
}
function slab(p,c,x,y,z,w,h,color='#fff'){
 return mesh3(p,new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:map3(c),color,roughness:.93}),x,y,z)
}
function batch(root){
 // Collapse static objects that use the same materials. Small hardware remains modelled, even at close range.
 root.updateWorldMatrix(true,true)
 let undo=root.matrixWorld.clone().invert(),batches=new Map()
 root.traverse(o=>{
 if(!o.isMesh||o.material.transparent||o.userData.animate)return
 let b=batches.get(o.material)||[];b.push(o);batches.set(o.material,b)
 })
 for(let [m,b] of batches){
 if(b.length<2)continue
 let arr=b.map(o=>{
 let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(undo,o.matrixWorld))
 o.removeFromParent();return geo
 })
 mesh3(root,mergeGeo(arr),m)
 }
}
function grainMap(q=8){
 let w=g.canvas.width,h=g.canvas.height,d=g.getImageData(0,0,w,h)
 for(let k=0;k<d.data.length;k+=4){let v=rng(-q,q);d.data[k]+=v;d.data[k+1]+=v;d.data[k+2]+=v}
 g.putImageData(d,0,0)
}
function grime(w,h,scale=1){
 for(let k=0;k<57*scale;k++){
 let x=rng(0,w),y=rng(0,h),r=rng(12,96)
 glow(x,y,r,k%4?'#130d0b66':'#7a452c60',r*1.89)
 for(let i=0;i<107;i++){
 let px=x+rng(-1,1)**3*r,py=y+rng(-1,1)**3*r
 oval(px,py,rng(.4,2.1),rng(.4,4.3),i%4?'#15100c52':'#79593c5b')
 }}
 flecks(0,0,w,h,w*h*.028,1.4)
 wear(0,0,w,h,w*h*.00044)
}
function tiles(){
 return surface(2048,928,(_,w,h)=>{
 box(0,0,w,h,'#0d1415')
 for(let y=0;y<8;y++)for(let x=0;x<16;x++){
 let a=x*128,b=y*128,k=pick(['#465853','#46544f','#43534e','#57635a','#465854','#323c3a','#3e4741'])
 box(a+2,b+2,124,124,tone(b,128,k,'#344641',k),4,'#0c1314',2)
 line([[a+2,b+123],[a+4,b+4],[a+123,b+3]],'#b8c7a370',3)
 line([[a+124,b+5],[a+124,b+125],[a+6,b+125]],'#121a19b4',4)
 if(rng()<.19){
 let l=a+rng(15,110)
 for(let j=0;j<17;j++){let q=l+rng(-10,13);line([[l,b+j*7.4],[q,b+(j+1)*7.4]],'#101319bc',rng(.8,2.8));l=q}
 }
 }
 for(let x=0;x<170;x++){
 let u=rng(0,w),v=floor(rng(0,7))*128
 box(u,v,rng(.8,7),142,tone(v,142,'#131515b5','#30221700'))
 }
 grime(w,h,3);grainMap(15)
 })
}
function benchSurface(){
 return surface(2360,1180,(_,w,h)=>{
 box(0,0,w,h,'#40352c')
 for(let j=0;j<12;j++){
 let y=j*102
 box(0,y,w,99,tone(y,99,'#1d1916','#473632','#3b2923','#574132','#271d1a'))
 box(0,y+2,w,2,'#9c71495e')
 for(let k=0;k<290;k++){
 let u=rng(-155,2240),v=rng(y,y+96)
 line(R(20,i=>[u+i*16,v+2.2*sin((u+i*16)*.041)+rng(-.45,.45)]),k%3?'#140f1057':'#c1875b45',rng(.4,2.1))
 }
 }
 box(233,82,1884,970,'#100e0d',8,'#100c0e',8)
 box(236,82,1878,960,tone(82,951,'#182220','#273632','#263c39','#25352f','#24312d'),6,'#796044',4)
 for(let i=0;i<3;i++)box(242+i*6,89+i*6,1866-i*12,941-i*12,null,5,'#aa895994',i===2?3:1)
 for(let i=0;i<1280;i++){let x=rng(260,2020),y=rng(117,990)
 line([[x,y],[x+rng(-37,60),y+rng(-14,13)]],i%4?'#030a105a':'#998d6f65',rng(.3,1.5))}
 for(let i=0;i<8;i++)oval(rng(170,2280),rng(90,1180),60,61,null,'#96976a33',2.9)
 grime(w,h,2)
 box(0,0,w,h,tone(0,h,'#010304e8','#0d100f2d','#03070727','#0909092b','#0a090997'))
 grainMap(12)
 })
}
let shadeMap
function shade(p,x,y,z,w,h,a=.9){
 if(!shadeMap)shadeMap=map3(surface(256,256,()=>{glow(128,128,130,'#010103ff');glow(128,128,114,'#000000da')}))
 let m=label(p,shadeMap,x,y,z,w,h,{transparent:true,opacity:a,alphaTest:.001,depthWrite:false});m.renderOrder=1;return m
}
function lightCard(p,x,y,z,w,h,c){
 let t=map3(surface(256,256,()=>{glow(128,128,126,c+'86');glow(128,128,86,c+'88');glow(128,128,45,c+'cc')}))
 let f=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}))
 f.scale.set(w,h,1);at3(p,f,x,y,z);return f
}
const smoked=steel('#292827'),edge3=steel('#766244'),copper3=steel('#9f7143'),black3=steel('#141714'),tin=steel('#7e8071'),brass3=steel('#c28e51')
function bolt3(p,x,y,z,s=1){
 disk3(p,x,y,z,4.25*s,2*s,tin,5*s,12)
 block(p,x,y,z+1.26*s,6.2*s,1.36*s,.65*s,black3).rotation.z=rng(-1,1)
}
function rearWall(p){
 let tile=tiles(),rear=slab(p,tile,0,367,182,1580,716)
 rear.rotation.x=PI/2
 block(p,0,352,-34,1498,25,42,black3,3)
 for(let y of [0,1]){
 let z=11+y*25;pipe(p,[[-760,339,z],[0,339,z],[760,339,z]],7,y?smoked:edge3,4)
 for(let x=-700;x<770;x+=155)block(p,x,337,z,10,22,25,black3,3)
 }
 for(let x of [-584,575]){
 let r=abs(x)>550?10:5
 disk3(p,x,342,245,r,638,x>570||x===-555?copper3:smoked)
 for(let z of [-4,118,256,382]){disk3(p,x,342,z,r+3,9,edge3);block(p,x,359,z,31,18,16,black3)}
 }
 for(let j=0;j<2;j++)pipe(p,[[-700,312,305+j*6],[-485,320,258+j*10],[-371,317,290],[-40,318,235+j*8],[247,327,300],[450,298,225+j*11],[591,320,290]],2.6+j*.15,j%3?black3:smoked,63)
 // The rear transom and the lamp are behind the single work table.
 block(p,29,356,378,548,14,238,black3)
 let panes=surface(1060,428,(_,w,h)=>{
  box(0,0,w,h,tone(0,h,'#101c1b','#486260','#233835'))
  for(let j=0;j<32;j++){let x=rng(-50,w),y=rng(160,415);box(x,y,rng(58,167),300,'#101e20');for(let k=0;k<4;k++)if(rng()<.26)box(x+7,y+17*k+5,14,6,'#b3784b')}
  for(let j=0;j<172;j++)box(rng(0,w),rng(0,h),rng(1,3.6),rng(11,130),'#bcc6b41e')
  grime(w,h);grainMap(14)
 })
 label(p,panes,29,345,377,516,206).rotation.x=PI/2
 for(let j=-2;j<=2;j++)block(p,29+j*86,338,377,9,14,223,black3)
 for(let z of [288,347,423])block(p,29,331,z,526,11,9,black3)
 // Uneven industrial fluorescent shade with two warm failing ends.
 for(let x of [-208,208]){
  block(p,x,333,202,20,67,25,smoked,3)
  block(p,x,307,202,25,38,30,black3,2)
  pipe(p,[[x,322,204],[x,323,251],[x+(x<0?-63:63),341,260]],3,black3)
 }
 block(p,0,307,207,436,39,16,smoked,4)
 block(p,0,289,204,444,8,18,black3,3)
 block(p,0,286,200,437,4,2,tin)
 block(p,0,304,192,401,19,22,tin,3)
 let tube=unlit('#f3ffe1')
 for(let j=0;j<2;j++){
  let a=disk3(p,0,289+j*12,187,6,380,tube);a.rotation.z=PI/2
  for(let x of [-191,191]){let base=disk3(p,x,289+j*12,187,7,18,smoked);base.rotation.z=PI/2}
 }
 coolHalo=lightCard(room,0,273,181,664,139,'#bdffe3');coolHalo.material.opacity=.32
 // Caged wall light, enamel junction box and cable.
 let housing3=group3(p,480,341,120);housing3.rotation.x=PI/2
 block(housing3,0,0,3,126,189,31,smoked,6)
 block(housing3,0,0,18,115,175,11,black3,5)
 block(housing3,0,0,22,108,169,5,'#6a3024',4)
 for(let x of [-46,46])for(let y of [-76,76])bolt3(housing3,x,y,25)
 disk3(housing3,0,11,28,46,11,black3)
 disk3(housing3,0,11,37,42,8,copper3)
 let glass=unlit('#f65524')
 ball(housing3,0,11,39,37,37,27,glass)
 ring(housing3,0,11,42,39,4,smoked)
 for(let x=-28;x<36;x+=14){
 let h=sqrt(39**2-x**2)
 pipe(housing3,[[x,11-h,44],[x,11-h*.83,60],[x,11,70-abs(x)*.23],[x,11+h*.83,60],[x,11+h,44]],1.9,black3)
 }
 for(let y of [-19,4,26])pipe(housing3,[[-37,11+y,44],[-28,11+y,61],[0,11+y,71-abs(y)*.18],[28,11+y,61],[37,11+y,44]],1.4,smoked)
 redHalo=lightCard(room,480,261,138,235,236,'#ff5424');redHalo.material.opacity=.68
 pipe(p,[[473,331,4],[466,299,-20],[348,304,-34],[304,337,2],[295,344,153]],4.3,black3)
 buildClock()
 block(p,339,348,101,87,12,108,black3,3)
 let num=surface(217,272,()=>{
 box(0,0,217,272,'#172b29',7,'#857653',10)
 written('第 七 室',108,49,38,'#ccc094','center',serif,true)
 line([[25,83],[192,83]],'#af996a',4);written('07',108,173,127,'#c8b581','center',mono,true)
 grime(217,272,.07);grainMap(18)
 })
 label(p,num,339,339,101,81,102).rotation.x=PI/2
 // Old wall extractor. Motor, arched blades, radial wire cage are separate meshes.
 let vent=group3(p,-429,339,120);vent.rotation.x=PI/2
 block(vent,0,0,0,187,187,26,smoked,6)
 disk3(vent,0,0,15,87,9,black3)
 for(let s of [-1,1])for(let j of [-1,1])bolt3(vent,s*81,j*81,16,1.1)
 fanWheel=group3(room,-429,315,120);fanWheel.rotation.order='XYZ';fanWheel.rotation.x=PI/2
 for(let j=0;j<5;j++){
 let blade=group3(fanWheel);blade.rotation.z=j*T/5
 ball(blade,7,43,0,26,37,4,'#627069').rotation.set(.33,.13,.51)
 }
 for(let i=0;i<5;i++)ring(vent,0,0,33,24+15*i,1.7,i===4?edge3:smoked)
 for(let i=0;i<18;i++){let a=i*T/18
 pipe(vent,[[17*sin(a),17*cos(a),43],[64*sin(a),64*cos(a),34],[85*sin(a),85*cos(a),32]],1.3,black3,5)}
 disk3(vent,0,0,43,16,10,edge3)

}
function buildDesk(){
 const p=group3(room)
 rearWall(p)
 block(p,0,-25,-87,1410,771,80,smoked,4)
 block(p,0,-409,-60,1410,9,22,edge3,2)
 block(p,0,-409,-90,1410,11,36,black3,3)
 for(let i of [-1,1]){
  block(p,i*614,-313,-298,89,105,374,smoked,5)
  block(p,i*614,-313,-399,95,112,28,edge3,4)
 }
 slab(p,benchSurface(),0,-25,-46,1410,771)

 let casket=makeCase()
 carrier=group3(room);carrier.add(casket.body);boxLid=casket.lid
 buildLine(p);makeEnvelope();buildBot();buildPalette();seeded(1234,buildReel)
 seeded(90841,()=>buildStudio(p))
 let clip=group3(p,-369,-285,-14);clip.rotation.z=-.051;clip.rotation.x=.13
 block(clip,0,0,-15,207,158,43,'#31231e',5)
 tagPaper=label(clip,makeTicket(current),0,0,7,206,155)
 tagPaper.userData.animate=true
 let binder=group3(p,-205,-304,-23);binder.rotation.z=.039;binder.scale.setScalar(.82)
 shade(p,-205,-304,-44,148,114)
 block(binder,0,0,-8,97,125,15,'#90765a',3)
 block(binder,-46,0,-3,11,125,25,'#221b17',4)
 for(let j of [-1,1]){
 block(binder,0,0,-6+j*10,103,129,5,'#47312d',3)
 for(let i=0;i<3;i++)block(binder,-46,j*(42-i*6),-4,15,3,26,copper3,1)
 }
 logbook=label(binder,bookCover(),2,0,7,96,124)
 logbook.userData.animate=true
 let b=group3(p,411,-302,-26);b.scale.setScalar(.74)
 shade(p,411,-303,-44,159,143)
 block(b,0,0,0,129,129,23,black3,8);block(b,0,0,12,123,123,7,'#433e32',6)
 block(b,0,0,16,118,118,3,smoked,5)
 for(let x of [-50,50])for(let y of [-50,50])bolt3(b,x,y,19,.91)
 disk3(b,0,0,19,52,5,black3);ring(b,0,0,21,50,2,copper3)
 disk3(b,0,0,24,46,8,edge3);disk3(b,0,0,29,42,5,black3)
 redButton=group3(room,411,-302,-3); redButton.scale.setScalar(.77)
 disk3(redButton,0,0,7,38,18,'#6b1610',39)
 ring(redButton,0,0,16,37,2,'#b42e1a')
 let top=surface(256,256,()=>{
 oval(128,128,127,127,tone(0,255,'#bd4930','#8a1a12','#641911'),'#c58256',4)
 oval(128,128,110,110,null,'#eb966377',3)
 written('封',131,127,126,'#e9b885','center',serif,true)
 flecks(0,0,256,256,3271);wear(0,0,256,256,245);grainMap(19)
 })
 redButton.face=label(redButton,top,0,0,16.3,75,75)
 focusLamp=lightCard(room,411,-302,16,109,119,'#ff4619')
 focusLamp.material.opacity=.01
 batch(p)
 // Detail sheets kept independent for per-person updates.
}
function bookCover(){
 return surface(248,320,()=>{
 box(0,0,248,320,'#322521',7,'#120e0c',6)
 for(let j of [13,19])box(j,j,248-j*2,320-j*2,null,2,'#a07746',2)
 for(let j=0;j<3;j++)written('夜勤簿'[j],129,68+64*j,54,'#e4c794','center',serif,true)
 line([[39,235],[212,235]],'#bc9a62',2)
 written('第七室',127,269,26,'#cfb48e','center',mono,true,166)
 flecks(0,0,248,320,4600);wear(0,0,248,320,180);grainMap(17)
 })
}
