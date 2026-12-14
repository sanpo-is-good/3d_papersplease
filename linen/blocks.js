// Objects in the two additional sets are modelled in local XYZ, with Z up.
// A small shared set of pigments, flat face light and hard shadows.
const K='#0d0b18',D='#211c35',V='#393557',P='#58517d',J='#857ea2',N='#b7a9bb',Z='#ffe6cf',B='#ca2937',X='#ff493e',F='#ff946f'
const sets={},flatPaint=new Map()
function enamel(c){
 if(c?.isMaterial)return c
 if(flatPaint.has(c))return flatPaint.get(c)
 let a=unlit(c,{side:THREE.DoubleSide})
 a.onBeforeCompile=sh=>{
 sh.vertexShader='varying vec3 no;\n'+sh.vertexShader.replace('#include <project_vertex>','no=normalize(mat3(modelMatrix)*normal);\n#include <project_vertex>')
 sh.fragmentShader='varying vec3 no;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
 float f=dot(normalize(no),normalize(vec3(.64,-.48,.76)));
 outgoingLight*=f>.63?1.12:f>.17?.79:f>-.36?.48:.23;
 #include <opaque_fragment>`)
 }
 flatPaint.set(c,a)
 return a
}
function bx(q,x,y,z,w,d,h,c,r=0){return block(q,x,y,z,w,d,h,enamel(c),r)}
function ell(q,x,y,z,w,d,h,c){return ball(q,x,y,z,w,d,h,enamel(c))}
function cyl(q,x,y,z,r,h,c,b=r,s=16){return disk3(q,x,y,z,r,h,enamel(c),b,s)}
function rod(q,pts,c=K,r=2,k=16){return pipe(q,pts,r,enamel(c),k)}
function plate3(q,x,y,z,w,h,back,s,c=Z,rot=0){
 let a=surface(512,max(68,round(512*h/w)),(_,u,v)=>{
  box(0,0,u,v,back)
  box(7,7,u-14,v-14,null,0,c,3)
  written(s,u*.5,v*.47,v*.64,c,'center',sans,true,u-42)
 })
 let v=label(q,a,x,y,z,w,h)
 v.rotation.set(turn,rot,0);return v
}
function stove(q,x,y,z,r,c){let v=cyl(q,x,y,z,r,5,c,r,32);v.rotation.x=0;return v}
function beadLight(c){return unlit(c,{side:THREE.DoubleSide})}
function scene3(c){
 let s=new THREE.Scene();s.background=new THREE.Color(c)
 let eye=new THREE.PerspectiveCamera(39,vw/vh,3,15500);eye.up.set(0,0,1)
 return {s,eye,root:group3(s)}
}
function trainLine(){
 const {s,eye,root:q}=scene3('#f94036')
 const light=beadLight(Z),red=beadLight(X),copper=beadLight(F),sky=beadLight('#ed3936')
 // A slow train on a viaduct cuts the disc of the morning sun.
 stove(q,1940,5840,1420,887,light)
 for(let i=0;i<13;i++)bx(q,rng(-260,2310),5810,rng(713,2100),rng(380,2210),8,rng(3,34),sky)
 for(let j=0;j<3;j++){
  let y=4660-1180*j
  for(let i=-9;i<=10;i++){
   let w=rng(221,601),x=i*427+rng(-113,113),z=rng(230,982)-j*104,ink=[P,V,D][j],lit=j?N:'#bc6685'
   if(abs(x-y*.34)<635)z*=.58
   bx(q,x,y,z-1019,w,456,2040,ink)
   bx(q,x-39,y,z+57,w*.42,260,129,ink)
   bx(q,x+43,y,z+146,8,10,335,ink)
   for(let l=0;l<9;l++){
    let t=z-55-l*91
    bx(q,x,y-237,t,w+23,36,12,ink)
    for(let a=0;a<4;a++)if(rng()<.60)bx(q,x-w*.4+w*.244*a,y-232,t-34,w*.135,9,38,rng()<.3?lit:j?P:J)
   }
  }
 }
 // Elevated line and platforms.
 let bridge=group3(q,250,1069,0);bridge.rotation.z=-.104
 for(let x=-2100;x<2260;x+=480){
  bx(bridge,x,0,-534,155,263,936,K)
  bx(bridge,x,0,-194,268,282,166,D)
  bx(bridge,x-89,-143,438,13,14,817,D)
  bx(bridge,x-89,-142,837,184,23,17,D)
  bx(bridge,x-109,-151,431,11,8,812,K)
  rod(bridge,[[x-90,-144,791],[x+154,-144,755],[x+390,-144,791]],K,3)
 }
 for(let z of [-11,21,51])bx(bridge,0,0,z,4850,294,25,K)
 bx(bridge,0,0,-69,4850,310,118,V)
 for(let x=-2230;x<2110;x+=79){
  bx(bridge,x,-162,-68,9,11,96,D).rotation.y=.64
  bx(bridge,x+42,-162,-68,9,11,96,D).rotation.y=-.64
 }
 bx(bridge,0,-168,-12,4850,15,11,X)
 for(let y of [-154,116])bx(bridge,0,y,75,4850,6,9,K)
 for(let i=0;i<5;i++)rod(q,[[-2566,720,764+i*9],[364,798,559+i*26],[1736,872,744+i*23]],D,2)
 const train=group3(s,0,1069,0);train.rotation.z=-.104
 for(let i=0;i<6;i++){
  let car=group3(train,i*652,0,0)
  bx(car,0,0,177,639,175,174,V,17)
  bx(car,0,-91,125,633,8,45,B)
  bx(car,0,-98,101,621,12,11,X)
  bx(car,0,-97,197,624,11,85,K)
  for(let x=-272,l=0;x<=300;x+=68,l++){
   bx(car,x,-104,197,50,6,63,(i+l)%9===3?J:light)
   if(l%4===1||l%4===2)bx(car,x,-106,132,1.7,1,91,K)
   if((l+i*3)%4===0)ell(car,x,-108,173,11,5,22,D)
  }
  bx(car,0,0,269,360,122,13,P)
  if(!i)bx(car,-322,-43,147,15,54,21,light)
  for(let x of [-216,216])stove(car,x,-62,89,24,K)
 }
 // The right-hand telephone exchange, roof water tower and metal fire escapes.
 let high=group3(q,990,393,0);high.rotation.z=-.257
 bx(high,0,33,114,472,358,1497,D)
 bx(high,-141,-165,327,139,85,964,V)
 for(let j=0;j<10;j++){
  let z=810-j*116
  bx(high,0,-142,z,461,74,17,K)
  for(let k=0;k<6;k++)bx(high,-174+67*k,-148,z-48,46,12,56,(j+k*2)%5===1?red:P)
  for(let k=0;k<9;k++)bx(high,-210+k*53,-194,z+21,5,9,58,K)
  bx(high,0,-196,z+52,448,13,6,K)
 }
 for(let k of [0,1,2]){
  let x=30+k*48
  rod(high,[[x,-175,-221],[x,-179,257],[x+41,-181,311],[x+41,-181,896]],V,k?8:15)
 }
 bx(high,-260,-219,412,152,55,550,K,6)
 bx(high,-260,-248,412,138,6,536,red)
 bx(high,-260,-253,412,127,5,524,K)
 for(let i=0;i<4;i++){
  let a=surface(176,176,()=>{written('共眠公社'[i],88,83,146,i===0?Z:X,'center',sans,true)})
  label(high,a,-260,-259,599-i*121,122,122).rotation.x=turn
 }
 for(let x of [-182,20,99])bx(high,x,105,935,5,5,240,K)
 cyl(high,-53,-27,938,87,142,D)
 for(let z of [871,956,1008])cyl(high,-53,-27,z,94,15,K)
 // Railings, insulators and the foreground hand-set signals.
 for(let [x,y,w] of [[-787,-86,911],[-654,9,818],[-867,130,1095]]){
  bx(q,x,y,260,w,619,1561,K)
  for(let j=0;j<10;j++){
   bx(q,x,y-330,j*101-290,w+24,88,15,D)
   bx(q,x+w/2+4,y-297,j*99-252,8,43,48,(j%4===2)?B:V)
  }
 }
 let pole=group3(q,-194,-317,0)
 cyl(pole,0,0,287,19,1541,K,28)
 for(let z of [482,560,588,645]){
  bx(pole,0,0,z,237,19,12,K)
  for(let a of [-92,-36,43,95]){
   cyl(pole,a,0,z+20,6,38,K)
   for(let t=0;t<3;t++)cyl(pole,a,0,z+14+7*t,11,4,D)
  }
 }
 for(let i=0;i<10;i++){
  if(i%2===0)continue;let z=516+i*16
  rod(q,[[-653,-329,z+174],[-183,-325,z],[240,-213,z-57-i*3],[658,-82,z+48]],i%3?K:D,i%3===1?2.4:1.6,34)
 }
 for(let i=0;i<3;i++)rod(q,[[-115,-328,609+i*13],[-28,-309,475+i*21],[347,131,566+i*17],[782,206,744+i*21]],K,1.5,38)
 for(let j=0;j<4;j++){
  let x=375+73*j
  cyl(q,x,-197,73,5,640,D)
  cyl(q,x,-196,366,7,7,K)
 }
 let crossing=group3(q,304,-395,0)
 cyl(crossing,0,0,19,12,543,K)
 for(let j=0;j<7;j++)cyl(crossing,0,0,j*31,12.6,13,F)
 bx(crossing,0,0,268,20,15,150,K).rotation.y=-.8
 bx(crossing,0,1,268,20,15,150,K).rotation.y=.8
 for(let x of [-34,34]){
  stove(crossing,x,-14,183,36,K)
  stove(crossing,x,-19,183,26,D)
 }
 let lights=[-1,1].map(d=>stove(s,d*34+304,-419,183,21,red))
 for(let x=-750;x<850;x+=49)bx(q,x,-475,-120,7,7,449,K)
 for(let z of [108,84,-16,-78,-144])bx(q,0,-475,z,1750,11,7,K)
 bx(q,0,-486,1,1733,37,18,D)
 // Signals recede down the street.
 for(let a=0;a<5;a++){
  let x=322-a*134,y=343-47*a
  bx(q,x,y,-113,27,61,391,K)
  bx(q,x,y,82,53,70,14,D)
 }
 batch(q);batch(train)
 return {s,eye,train,lights}
}
function renderOutside(dt){
 const m=mode(),inside=['intro','home','sleep','last'].includes(m)||m==='end'&&[0,2].includes(S().outcome)
 let a=inside?(sets.home??=seeded(1813,roomForTwo)):(sets.city??=seeded(3215,trainLine))
 const cam=a.eye,t=pulseTime
 cam.aspect=vw/vh
 let off=pointer[0]<0?0:clamp((pointer[0]-720)/720,-1,1)
 if(inside)flatCamera(a,dt,m,off)
 else{
  let dx=m==='title'?0:m==='end'?200:-88
  cam.position.set(dx+off*8+sin(t*.37)*5,-1340,333+cos(.27*t)*3)
  cam.lookAt(41+dx,390,349);cam.fov=2*Math.atan(.345*viewportRatio)*180/PI
  let x=1596-((t+1.4)*298)%7240
  a.train.position.set(x,1069-x*.104,0)
  a.lights.forEach((o,i)=>o.visible=(floor(t*1.58)%2)===i)
 }
 cam.updateProjectionMatrix()
 postFX.uniforms.setID.value=inside?2:1
 postFX.uniforms.iris.value=inside&&m==='sleep'?.72:1
 postFX.uniforms.time.value=t
 renderer.setRenderTarget(frameTex);renderer.render(a.s,cam);renderer.setRenderTarget(null)
 renderer.render(postFX.scene,postFX.eye)
}
function roomForTwo(){
 const {s,eye,root:q}=scene3(K),burn=beadLight(X),milk=beadLight(Z),fire=beadLight(F)
 const shade=beadLight(D),dark=beadLight(K),blush=beadLight('#eeb5a4')
 // Timber, skirting and plaster with a cut-out window.
 bx(q,0,10,-17,1580,1700,34,D)
 for(let j=-6;j<6;j++)for(let i=-5;i<5;i++)bx(q,146*i+73,145*j,0,144,143,3,(i+j)%2?P:D)
 for(let i of [-1,1]){
  bx(q,i*728,-40,410,30,1540,896,i===1?P:V)
  bx(q,i*706,-40,43,29,1520,83,D)
 }
 bx(q,292,673,419,854,30,882,J)
 bx(q,-652,673,418,148,30,882,P)
 bx(q,-361,673,134,458,32,265,P)
 bx(q,-364,673,800,460,30,310,V)
 for(let x of [-692,-115,380,690])bx(q,x,652,362,9,12,732,P)
 bx(q,0,644,34,1440,37,67,K)
 let sash=group3(q,-356,656,452)
 for(let z of [-189,190]){
  bx(sash,0,0,z,491,77,29,D)
  bx(sash,0,-40,z+6,492,8,9,N)
 }
 for(let x of [-229,-10,227])bx(sash,x,0,0,23,53,375,D)
 bx(sash,0,5,58,468,41,14,D)
 bx(sash,0,-12,51,468,7,5,J)
 bx(sash,0,-22,-190,491,117,20,K)
 let skyline=group3(q,-370,824,420)
 bx(skyline,0,678,50,2800,14,890,beadLight('#cd4157'))
 stove(skyline,89,563,121,118,milk)
 for(let i=-9;i<=7;i++){
  let z=rng(-37,115)
  bx(skyline,i*113,234,z-254,106,125,511,i%2?V:D)
  for(let j=0;j<7;j++)for(let k=0;k<3;k++)if(rng()<.68)bx(skyline,i*113-28+k*27,169,z-j*31-27,14,8,21,rng()<.42?blush:P)
  if(i%4===2)bx(skyline,i*113,157,z+32,9,9,105,D)
 }
 for(let n=0;n<5;n++)rod(q,[[-930,742,541+13*n],[-301,772,463+n*21],[520,740,586+n*9]],K,1.8)
 cyl(q,-193,744,489,12,583,K)
 bx(q,-210,724,596,182,19,11,K)
 // Shaped curtain folds with a narrow light-facing edge.
 let rail=group3(q,-357,564,684)
 rod(rail,[[-321,0,0],[0,0,-4],[315,0,0]],D,6)
 for(let d of [-1,1]){
  for(let j=0;j<6;j++){
   let x=(201+j*16)*d,l=497+rng(-13,19)
   ring(rail,x,-1,-5,8,2,enamel(J)).rotation.y=turn
   let u=new THREE.PlaneGeometry(30,l,6,16),p=u.attributes.position
   for(let k=0;k<p.count;k++){
    let t=.5-p.getY(k)/l,a=p.getX(k)
    p.setXYZ(k,x+a+d*(27*sin(PI*t)-19*t),4+13*sin(a*.151)+10*sin(7*t+j*.5),-12-l*t+2*cos(.15*a))
   }
   u.computeVertexNormals();mesh3(rail,u,enamel(j%3?V:P))
  }
 }
 // Live rain on the exterior side of the window.
 let drops=group3(s,-361,692,462)
 for(let j=0;j<39;j++)bx(drops,rng(-216,216),0,rng(-180,180),1.7,2,rng(5,22),j%3?J:N).rotation.y=-.14
 // Metal headboard and a pair of shared pillows. Rounded cloth is built from a mesh.
 let bed=group3(q,184,137,0);bed.rotation.z=-.023
 bx(bed,0,70,101,716,746,124,V,17)
 bx(bed,0,70,175,720,757,114,N,26)
 bx(bed,0,72,139,735,762,17,D,7)
 for(let x of [-339,339]){
  for(let y of [-274,411])cyl(bed,x,y,104,19,202,D)
  cyl(bed,x,449,206,15,405,K)
  ell(bed,x,449,410,19,19,23,P)
 }
 for(let i=-5;i<=5;i++)cyl(bed,i*58,451,306,6,135,D)
 rod(bed,[[-339,451,366],[-277,451,383],[1,451,390],[277,451,383],[339,451,366]],K,12)
 for(let d of [-1,1]){
  let pillow=group3(bed,d*171,309,251);pillow.rotation.z=d*.073;pillow.rotation.x=.29
  bx(pillow,0,0,-6,326,194,53,J,25)
  bx(pillow,0,0,4,324,196,55,Z,27)
  bx(pillow,-118*d,0,6,7,196,53,P,3)
  bx(pillow,-108*d,0,6,3,196,54,B,1.4)
  for(let h=0;h<3;h++)rod(pillow,[[d*138,69-12*h,27],[d*122,61-h*14,32],[d*95,48-h*16,32]],N,1.22)
  rod(bed,[[d*273,369,271],[d*303,428,306],[d*276,463,366],[d*136,493,282],[d*97,544,392],[d*64,622,415]],K,4)
 }
 let quilt=new THREE.PlaneGeometry(860,681,94,68),p=quilt.attributes.position
 for(let k=0;k<p.count;k++){
  let x=p.getX(k),y=p.getY(k),u=max(0,abs(x)-327),v=max(0,-y-272)
  let ridge=7*cos(x*.058+y*.008)+4*cos(x*.09-y*.036)+9*cos(y*.027)+17*exp(-((y-288)**2)/659)
  let h=274+ridge-1.63*(u+v)+16*cos(x*.018)+25*exp(-((x+116)**2)/27950)
  p.setXYZ(k,x-Math.sign(x)*u*.65,y-108+v*.58+7*cos(x*.035),h)
 }
 quilt.computeVertexNormals()
 let m=map3(surface(640,544,()=>{
  box(0,0,640,544,'#a2324b')
  for(let x=-1;x<11;x++)for(let y=0;y<9;y++){
   if((x+y)%2===0)box(x*64,y*64,64,64,'#d64346')
   if(x%2)box(x*64+14,y*64,13,64,'#42263c8a')
   if(y%2)box(x*64,y*64+34,64,13,'#54254077')
   line([[x*64+2,y*64+2],[x*64+62,y*64+2],[x*64+62,y*64+63]],'#442237',2)
  }
  for(let [w,z,c] of [[61,0,'#f2cec4'],[8,48,V],[4,37,B],[4,86,Z]])box(0,z,640,w,c)
 }))
 mesh3(bed,quilt,new THREE.MeshStandardMaterial({map:m,roughness:1,side:THREE.DoubleSide}))
 // Outlets for the dream service directly over the pillows.
 let jack=group3(q,170,624,437)
 bx(jack,0,0,0,221,45,87,V,6);bx(jack,0,-24,2,209,6,69,P,3)
 for(let d of [-1,1]){
  stove(jack,d*64,-34,-3,24,K)
  stove(jack,d*64,-41,-3,15,D)
  stove(jack,d*22,-32,-2,6,d>0?milk:burn)
 }
 plate3(jack,0,-2,74,142,39,D,'共 眠　０７')
 for(let a of [1,-1])rod(q,[[170+36*a,645,470],[170+36*a,644,546],[319+4*a,644,562+6*a],[451+7*a,644,591+8*a],[464+7*a,644,771]],D,5.4)
 // Bedside cabinet with a stepped clock-radio, lamp and stack of cassettes.
 let side=group3(q,-382,248,0)
 bx(side,0,0,131,276,310,233,D,7)
 for(let j=0;j<2;j++){
  bx(side,0,-151,95+j*91,258,19,77,P,4);bx(side,0,-164,108+j*91,64,9,12,K,3)
 }
 bx(side,0,0,251,297,319,24,V,4)
 let deck=group3(side,-13,-56,271);deck.rotation.z=-.055
 bx(deck,0,0,42,202,119,92,V,12);bx(deck,0,-62,57,184,11,44,K,4)
 plate3(deck,32,-71,56,101,35,K,'06:39',X)
 for(let j=0;j<9;j++)bx(deck,-79+7*j,-70,56,3,5,32,P)
 for(let j=0;j<6;j++)bx(deck,30+j*10,-68,19,7,8,12,j?N:X)
 for(let j=0;j<2;j++)stove(deck,-66+j*34,-68,18,12,J)
 bx(deck,0,0,91,58,22,11,B,4)
 let lamp=group3(side,-64,84,268)
 cyl(lamp,0,0,9,55,18,D,62);cyl(lamp,0,0,97,7,190,V)
 cyl(lamp,0,0,191,49,84,B,91,16)
 cyl(lamp,0,0,151,91,8,fire)
 ell(lamp,0,0,149,33,31,32,milk)
 for(let j=0;j<4;j++)bx(side,66,72,275+j*14,96,63,14,[J,V,N,B][j],3).rotation.z=rng(-.17,.14)
 // A note, two printed tickets, a key and an uneven row of books.
 let board=group3(q,584,612,496);board.rotation.y=-.033
 bx(board,0,0,0,193,34,232,D,4);bx(board,0,-18,0,177,5,212,P)
 for(let j=0;j<5;j++){
  let post=group3(board,rng(-54,54),-26-j*5,rng(-67,67));post.rotation.y=rng(-.34,.25)
  bx(post,0,0,0,64,3,73,j%3?N:Z);stove(post,0,-4,25,4,B)
  for(let k=0;k<4;k++)bx(post,-3,-3,9-k*9,43-k*4,2,2,V)
 }
 let wall=group3(q,618,205,0)
 bx(wall,0,0,132,181,201,237,D);bx(wall,0,0,253,201,218,16,P)
 for(let i=0;i<6;i++)bx(wall,12,3,270+i*17,113,84,17,[P,N,B][i%3]).rotation.z=sin(i)*.22
 cyl(wall,-43,-57,300,28,86,N)
 for(let i=0;i<3;i++)cyl(wall,-60+i*16,-56,366,4,105,[X,Z,V][i]).rotation.y=(i-1)*.24
 // Laundry drying alongside the window, and the lead coiled under the sill.
 for(let j=0;j<3;j++)rod(q,[[-565,614,217-j*13],[-408,574,155-j*15],[-313,616,229],[-214,591,201-j*11],[-124,612,338]],D,3)
 for(let k=0;k<4;k++)bx(q,-17+k*19,617,561,31,23,158,[P,V,D,K][k])
 const hl=new THREE.HemisphereLight(0xfff0ed,0x9983bb,1.27);hl.position.set(0,-250,910);s.add(hl)
 at3(s,new THREE.PointLight(0xffbaab,118000,1210,2),-346,61,531)
 batch(q)
 return {s,eye,drops,milk,burn,fire}
}
function flatCamera(a,dt,m,off){
 let cam=a.eye,t=pulseTime,asleep=m==='sleep',light=S()?.heat!==false&&!asleep
 let u=asleep?ease((t-fadeTime)*.62):0
 let radio=folio==='radio'||folio==='heard',detail=m==='intro'&&(S().intro===2||S().intro===3)||m==='last'
 let x=radio?-40:asleep?358:detail?355:-297
 let y=radio?-736:asleep?-623:detail?-938:-1135
 let z=radio?536:asleep?491:detail?418:538
 cam.position.set(x+off*20+sin(t*.36)*6,y+113*u,z-90*u)
 cam.lookAt(radio?-409:asleep?133:detail?-86:19,radio?233:275,radio?287:asleep?310:detail?369:332)
 cam.fov=2*Math.atan((radio?.32:asleep?.35:detail?.356:.368)*viewportRatio)*180/PI
 a.milk.color.set(light?Z:J);a.fire.color.set(light?F:V)
 a.drops.children.forEach((o,i)=>{o.position.z=177-((67*i+t*(91+i%5*24))%349)})
}
// The contact sheet on the tickets is rendered once from the actual shelf meshes.
function still3(s,cam,w,h){
 const target=new THREE.WebGLRenderTarget(w,h)
 target.texture.colorSpace=THREE.SRGBColorSpace
 let prev=renderer.getRenderTarget()
 renderer.setRenderTarget(target);renderer.render(s,cam)
 let pix=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(target,0,0,w,h,pix)
 renderer.setRenderTarget(prev);target.dispose()
 return surface(w,h,ctx=>{
  const img=ctx.createImageData(w,h)
  for(let i=0;i<h;i++)img.data.set(pix.subarray(i*w*4,(i+1)*w*4),(h-i-1)*w*4)
  ctx.putImageData(img,0,0)
 })
}
function ticketModels(){
 let s=new THREE.Scene(),cam=new THREE.OrthographicCamera(-400,400,400,-400,.1,2800)
 s.background=new THREE.Color('#5e537d')
 let items3=rack.concat([21,22,23,-1])
 cam.position.set(0,-990,0);cam.up.set(0,0,1);cam.lookAt(0,0,0)
 for(let [j,id] of items3.entries()){
  let root=group3(s),obj=id===-1?wipe3.clone():parcels.get(id).pivot.clone()
  root.add(obj);root.rotation.x=-.40
  if(id!==-1)obj.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(V3(0,0,1),stations.get(id).side*turn))
  let bounds=new THREE.Box3().setFromObject(root,true),size=bounds.getSize(V3()),c=bounds.getCenter(V3())
  let m=119/max(size.x,size.z)
  root.scale.setScalar(m)
  root.position.set(-320+(j%5)*160-c.x*m,0,320-floor(j/5)*160-c.z*m)
 }
 let f=new THREE.HemisphereLight(0xfff8ff,0xb1aacf,1.9);f.position.set(0,-60,30);s.add(f)
 at3(s,new THREE.DirectionalLight(0xffede7,2.2),-43,-90,89)
 let atlas=still3(s,cam,800,800)
 items3.forEach((id,j)=>{tokens[id]=surface(160,160,()=>{
  box(0,0,160,160,K);g.drawImage(atlas,(j%5)*160,floor(j/5)*160,160,160,4,4,152,152)
 })})
}
function familyImage(id){
 if(screenCache[id])return screenCache[id]
 let [who]=familyLine[id],dad=who==='父',old=who!=='姉'
 let s=new THREE.Scene(),cam=new THREE.OrthographicCamera(-181,181,134,-134,.4,1000)
 cam.position.set(0,-412,51);cam.up.set(0,0,1);cam.lookAt(0,0,0)
 s.background=new THREE.Color(P)
 let q=group3(s,0,0,21)
 for(let x of [-161,-117,117,161])bx(q,x,72,0,39,15,331,V)
 q.rotation.z=id%2?.19:-.14
 ell(q,0,4,-123,118,61,76,D)
 cyl(q,0,1,-53,27,79,J)
 for(let h of [-1,1])bx(q,h*27,-33,-71,36,39,76,old?J:V,5).rotation.y=h*.67
 ell(q,0,12,18,68,59,79,D)
 if(old&&!dad)ell(q,4,35,79,39,31,34,V)
 if(!old)ell(q,0,30,-45,76,57,103,K)
 ell(q,0,-20,6,51,45,65,N)
 for(let k of [-1,1]){
  ell(q,51*k,-13,1,10,13,18,J)
  if(!dad)ell(q,k*52,-26,17,11,27,old?49:89,D).rotation.y=k*-.17
  bx(q,k*23,-64,11,20,6,3,K).rotation.y=-k*.073
  bx(q,k*24,-65,23,23,4,3,V).rotation.y=k*.09
  if(id%2||dad)ring(q,k*22,-68,9,15,1.65,enamel(D),26).rotation.x=turn
 }
 if(id%2||dad)bx(q,0,-69,12,15,3,2,K)
 ell(q,-1,-64,-4,3,6,8,J)
 bx(q,0,-64,-21,17,3,2,D)
 ell(q,-19,-35,57,50,34,25,D).rotation.y=-.32
 ell(q,38,-35,53,28,29,20,D).rotation.y=.48
 let a=still3(s,cam,432,320)
 s.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
 return screenCache[id]=surface(432,320,()=>{
  g.drawImage(a,0,0)
  box(0,252,432,68,K)
  bit(profile(id).name+'の'+who+'　／　面会',216,284,27,paper,'center',406)
  for(let j=0;j<320;j+=3)box(0,j,432,1,'#02001677')
 })
}
let specter,wires=[]
function ghostModel(){
 camera.parent||room.add(camera)
 specter=group3(camera,0,59,-474)
 specter.rotation.x=-turn
 let dark=beadLight('#05030b'),chalk=beadLight('#fff9e3'),blood=beadLight('#ff4a59')
 ell(specter,0,6,3,57,51,71,dark)
 ell(specter,0,-20,-9,46,41,51,beadLight('#292037'))
 ell(specter,0,8,-153,109,46,94,dark)
 cyl(specter,0,-3,-52,21,69,dark)
 for(let k of [-1,1]){
  ell(specter,k*47,-15,-37,16,37,110,dark).rotation.y=-k*.091
  ell(specter,k*21,-59,-7,7.6,4.7,3.1,chalk).rotation.y=-.18*k
  ell(specter,k*21,-63,-7,2,1.8,3.2,dark)
  rod(specter,[[22*k,-61,-10],[24*k,-58,-20],[20*k,-53,-31],[18*k,-49,-36]],blood,.37)
 }
 for(let i=-5;i<=5;i++)ell(specter,i*8,-45,28+4*cos(2*i),9,18,29,dark)
 ell(specter,0,-56,-30,4,2,1,beadLight(J))
 seeded(1773,()=>{
  for(let i=0;i<54;i++){
   let k=i%2?1:-1,x=k*rng(20,47),f=rng(36,89)
   let obj=rod(specter,[[x,11,38],[k*53,1,16],[k*f,rng(-20,21),-32],[k*(f+15),11,-74],[k*(f+54),4,-128],[k*rng(57,186),33,-253]],i%8?dark:beadLight(P),rng(.45,3.3))
   wires.push(obj)
  }
 })
}
function ghostPose(){
 if(mode()==='haunt'&&!specter)ghostModel()
 if(!specter)return
 specter.visible=mode()==='haunt'
 if(!specter.visible)return
 specter.rotation.y=.055*cos(ts*1.64)
 specter.rotation.z=.10*sin(ts*2.34)
 specter.position.y=54+sin(ts*2.2)*3
 for(let [i,o] of wires.entries())o.rotation.y=sin(i*18+ts*1.8)*.127
}
