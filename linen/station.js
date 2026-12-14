// Each wall has its own local frame. The working position stays inside the four walls.
const eyeY=-736,sideWidth=927,turn=PI/2
const angleFix=a=>Math.atan2(sin(a),cos(a))
const wallAngles=[0,turn,PI,-turn]
const atDesk=()=>abs(angleFix(camPan))<.64
const worldPoint=(side,x,y,z)=>{
 const a=side*turn,d=sideWidth+y
 return V3(x*cos(a)+d*sin(a),eyeY-x*sin(a)+d*cos(a),z)
}
const wallNames=['納棺台','放送机','窓辺','仕立て台']
const stations=new Map(),sections=[],swaying=[],windowDrops=[]
let heldItem=null,turnClock=-1,turnNotice='',firstView=true,placedFocus=-1
function turnTo(side,tilt=0){
 camTargetX=camPan+angleFix(side*turn-camPan)
 camTargetY=tilt;camTargetScale=1
}
function homeView(){turnTo(0)}
function nearestSide(){return (round(camTargetX/turn)%4+4)%4}
function turnBy(k){turnTo(nearestSide()+k);firstView=false}
function lookFor(id){const a=stations.get(id);if(a){turnTo(a.side);placedFocus=id;turnClock=ts;firstView=false}}
const home=id=>stations.get(id).pos.toArray()
const bayLabel=id=>wallNames[(stations.get(id)?.side+4)%4]||''
function localBay(side){
 let q=group3(room,...worldPoint(side,0,0,0).toArray())
 q.rotation.z=-side*turn
 return q
}
const pinSpot=(side,id,x,y,z,m=1.9,tilt=0,spin=0,roll=0)=>{
 const pos=worldPoint(side,x,y,z)
 let mount=new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt,0,-side*turn+spin,'ZXY')).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0,0,1),-roll))
 stations.set(id,{side,pos,m,mount})
}
// Printed stock, hand-worn lacquer, and stained timber. Model hardware catches separate light.
let oak,walnut,cedar,grainSheet,slate
const umber='#3c251e',enamelDark='#23403b',dove='#c7b096',oxblood='#7d3128'
function stock(t,w=640,h=144,back='#202e29',ink='#ead2a3',sz=70){
 return surface(w,h,()=>{
  box(0,0,w,h,back);box(8,8,w-16,h-16,null,2,ink+'99',3)
  written(t,w/2,h*.49,sz,ink,'center',serif,true,w-42)
  wear(0,0,w,h,w*h*.002);grainMap(15)
 })
}
function printWall(q,img,x,y,z,w,h,light=.86,rot=0){
 let v=label(q,img,x,y,z,w,h,{color:new THREE.Color(light,light*.96,light*.84)})
 v.rotation.order='ZXY';v.rotation.set(PI/2,rot,0);return v
}
function grainWood(c0,c1,c2){
 let tex=surface(800,320,(_,w,h)=>{
  box(0,0,w,h,tone(0,h,c0,c1,c2,c1,c0))
  for(let i=0;i<2450;i++){
   let x=rng(-160,w),y=rng(0,h),b=rng(1,4),u=rng(4,226)
   line(R(12,j=>[x+j*u/11,y+sin(x*.022+y+j*u*.0016)*b]),i%3?'#11081136':'#f39d6427',rng(.3,2.2))
  }
  for(let j=0;j<9;j++){
   let x=rng(0,w),y=rng(0,h)
   for(let i=1;i<8;i++)oval(x,y,6.2*i,.86*i,null,'#160d0d40',.87,.02)
  }
  wear(0,0,w,h,403);grainMap(12)
 })
 return new THREE.MeshStandardMaterial({map:map3(tex),roughness:.82})
}
function plaster(c0,c1,c2){
 return surface(1664,1152,(_,w,h)=>{
  box(0,0,w,h,tone(0,h,c0,c1,c2))
  for(let i=0;i<220;i++){
   let x=rng(-100,w),y=rng(-200,h),r=rng(16,168)
   glow(x,y,r,i%3?'#16150e26':'#d9ab8334',r*1.2)
  }
  for(let x=0;x<w;x+=104){
   box(x,0,2,h,'#19140e3a');box(x+2,0,1,h,'#a99c744a')
   for(let y=0;y<h;y+=72)oval(x+6,y+12,2,1.8,'#0c0f139e')
  }
  for(let j=0;j<9;j++){
   let x=rng(0,w),y=rng(-120,h)
   for(let k=0;k<34;k++){
    let u=x+rng(-6,6),v=y+rng(2,11)
    line([[x,y],[u,v]],'#12131591',2);x=u;y=v
   }
  }
  for(let j=0;j<700;j++){
   let x=rng(0,w),y=rng(-50,820)
   box(x,y,rng(1,7),rng(60,467),tone(y,212,'#120b0526','#200c0700'))
  }
  grime(w,h,2.5);grainMap(17)
 })
}
function rail(q,x,y,z,span,r,mat){let o=disk3(q,x,y,z,r,span,mat,r,14);o.rotation.z=PI/2;return o}
function shadeWall(q,x,y,z,w,h,a=.87){let t=shade(q,x,y,z,w,h,a);t.rotation.x=PI/2;return t}
function peg(q,x,z,y=-20){
 let hook=group3(q,x,y,z)
 let v=disk3(hook,0,0,0,9,5,edge3);v.rotation.x=0
 pipe(hook,[[0,0,0],[0,-12,-12],[0,-21,-10],[0,-24,2]],2.8,brass3,10)
 ball(hook,0,-24,3,4,4,4,brass3)
}
function shelf(q,x,z,w,d=130,y=0){
 block(q,x,y-d/2,z-9,w,d,18,oak,3)
 block(q,x,y-d,z-11,w+4,6,13,cedar,2)
 shadeWall(q,x,y-2,z-48,w*1.55,155,.82)
 for(let s of [-1,1]){
  let a=x+s*(w/2-47)
  block(q,a,y-7,z-64,17,12,100,edge3,2)
  pipe(q,[[a,y-7,z-100],[a,y-38,z-54],[a,y-d+26,z-19]],4.5,edge3)
  for(let b of [-105,-32])bolt3(q,a,y-d-3,z-10,.75)
 }
}
function bureau(q,x,z,w,depth=249,div=3,dark=false){
 const w0=w/div
 block(q,x,-depth/2+4,(z-422)/2,w-14,depth-12,z+389,dark?enamelDark:walnut,6)
 block(q,x,-depth*.5,z-16,w+12,depth,32,dark?slate:oak,5)
 block(q,x,-depth-2,z-20,w+12,7,4,dark?tin:cedar,1.3)
 for(let j=0;j<div;j++){
  let a=x-w/2+w0*(j+.5)
  for(let k=0;k<4;k++){
   let v=z-93-k*116
   block(q,a,-depth+4,v,w0-13,10,106,dark?'#294341':oak,4)
   block(q,a,-depth-4,v+14,73,5,25,edge3,2)
   block(q,a,-depth-8,v+14,57,2,15,'#a18560')
   pipe(q,[[a-36,-depth-4,v-11],[a-33,-depth-19,v-12],[a+33,-depth-19,v-12],[a+36,-depth-4,v-11]],4.2,brass3,10)
  }
 }
}
function pinned(q,x,z,w,h,title,rot=0,y=-11){
 let tex=surface(232,316,()=>{
  box(0,0,232,316,tone(0,317,'#c8ac87','#e2ce9d','#ae906b'))
  written(title,116,35,24,'#49332b','center',serif,true,192)
  for(let j=0;j<10;j++){
   box(18,63+22*j,196,1.2,'#4d35314d')
   if(j<9)box(18,72+22*j,rng(75,187),3.8,j%4?'#281e1c80':'#6c282aa4')
  }
  oval(183,257,19,19,null,'#96362b',3);written('七',183,256,21,'#96362b');wear(0,0,230,309,185);grainMap(13)
 })
 shadeWall(q,x+4,y+2,z-8,w*1.59,h*1.5,.88)
 printWall(q,tex,x,y,z,w,h,.55,rot)
 ball(q,x,y-3,z+h*.43,5,4,5,oxblood)
}
function spines(q,x,y,z,n,height=97){
 for(let j=0;j<n;j++){
  let w=rng(15,29),h=height*rng(.73,1.21),c=pick(['#5d382b','#616249','#7a372e','#2c403c','#4e343b','#313643'])
  block(q,x+w/2,y+39,z+h/2,w,78,h,c,1)
  block(q,x+w/2,y+44,z+h-3,w-3,67,6,'#ab9873')
  block(q,x+w/2,y-.75,z+h*.71,w*.65,1.9,h*.29,'#a69067')
  for(let v of [.12,.2,.9])block(q,x+w/2,y-1,z+h*v,w-1,2,2,edge3)
  x+=w+2
 }
}
function lead(q,pts,c=black3,r=2.7){return pipe(q,pts,r,c,22)}
function pendant(q,x,y,z,colour){
 disk3(q,x,y,(z+921)/2,2.7,921-z,black3)
 disk3(q,x,y,z+59,15,46,copper3)
 disk3(q,x,y,z+37,31,24,smoked,19)
 disk3(q,x,y,z+18,83,31,colour,30)
 ring(q,x,y,z+3,81,3.4,edge3)
 disk3(q,x,y,z+1,72,4,unlit('#f1c68b'))
 ball(q,x,y,z,18,18,21,unlit('#fff3ca'))
 lightCard(q,x,y-23,z-17,233,160,'#ffb360').material.opacity=.41
}
function buildStudio(p){
 oak=grainWood('#512b24','#975b35','#69412f')
 walnut=grainWood('#2a1514','#512a21','#341f1b')
 cedar=grainWood('#6f4326','#b7834b','#975330')
 slate=grainWood('#23453e','#476557','#395951')
 const west=localBay(-1),east=localBay(1),south=localBay(2)
 const bays=[west,east,south]
 const paints=[plaster('#25251e','#617363','#363e36'),plaster('#151925','#3b5a5e','#343530'),plaster('#212326','#446060','#243734')]
 let floor=surface(1320,1536,(_,w,h)=>{
  box(0,0,w,h,'#110e11')
  for(let j=0;j<13;j++)for(let i=0;i<11;i++){
   let x=i*120,y=j*120
   box(x+1,y+1,117,116,(j+i)%2?'#414443':'#222b2a')
   box(x+1,y+1,117,2,'#9b886960')
  }
  grime(w,h,2.8);grainMap(16)
 })
 slab(p,floor,0,-649,-440,1880,2048)
 block(p,0,-647,981,1900,2080,40,'#242725')
 block(p,0,380,272,1868,30,1440,'#26312f')
 for(let a of [-1,1]){
  block(p,a*831,358,250,196,19,1360,walnut)
  block(p,0,345,579,1852,38,42,smoked,4)
 }
 for(let i=0;i<3;i++){
  let q=bays[i]
  let face=slab(q,paints[i],0,1,304,2250,1420);face.rotation.x=PI/2
  block(q,0,-5,-230,2170,18,415,walnut)
  for(let z of [-398,-37,645,879])block(q,0,-12,z,2170,29,32,walnut,5)
  rail(q,0,-24,612,2180,7.4,edge3)
  for(let x=-880;x<=933;x+=174)block(q,x,-25,612,11,39,27,smoked,2)
  for(let s of [-1,1]){
   block(q,s*869,-10,264,49,51,1385,walnut,3)
   for(let x of [762,795])disk3(q,s*x,-44,210,x===762?12:7,1312,x===762?smoked:copper3)
   for(let z of [43,352,589])block(q,s*780,-32,z,79,44,13,smoked)
  }
 }
 buildTailor(west);buildRadio(east);buildWindow(south);buildCorners(west,east,south)
 for(let id of rack.concat([21,22,23]))createPiece(id)
 for(let side of [-1,1,2]){
  const pos=worldPoint(side,side===-1?-134:side===1?134:0,side===2?-325:-312,side===2?410:470)
  const lamp=new THREE.PointLight(side===-1?0xffc081:side===1?0xf3a364:0x9cdcc6,side===-1?190000:side===1?150000:171000,822,1.98)
  at3(room,lamp,...pos.toArray())
 }
 for(let [j,q] of bays.entries()){
  if(j!==2)batch(q)
  else {
   let hide=growLamp.parent;hide.removeFromParent();batch(q);q.add(hide)
   batch(hide.children[1])
  }
  sections.push(q)
 }
}
function studioPose(dt){
 broadcastFrame()
 for(let [j,q] of sections.entries()){
  let a=abs(angleFix(camPan-[-1,1,2][j]*turn))
  q.visible=a<2.47&&focus<.93
 }
 for(let o of swaying)o.rotation.z=.05*sin(ts*.52+o.position.x)
 for(let [j,o] of windowDrops.entries())o.position.z=491-((ts*(13+7*(j%4))+j*27.46)%289)
}
function fabricPanel(q,x,y,z,w,h,col){
 let g=new THREE.PlaneGeometry(w,h,41,20),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  let u=p.getX(i)/w+.5,v=p.getY(i)/h+.5,a=u*PI*11+sin(v*4)*.53,t=sin(a)+cos(a*2)*.37
  p.setXYZ(i,x+p.getX(i)*(1-.21*v),y+12*t,z+p.getY(i)+(1-v)*t*6)
 }
 g.computeVertexNormals()
 let cloth=surface(332,614,(_,w,h)=>{
 box(0,0,w,h,col)
 for(let i=0;i<w;i+=3)box(i,0,1,h,'#24101747')
 for(let i=0;i<h;i+=3)box(0,i,w,1,'#cdb69b21')
 for(let i of [543,551,592,597])box(0,i,w,3,'#dfbe896f')
 wear(0,0,w,h,237);grainMap(16)
 })
 mesh3(q,g,new THREE.MeshStandardMaterial({map:map3(cloth),roughness:.91,side:THREE.DoubleSide}))
}
function buildTailor(q){
 bureau(q,-5,99,940,277)
 // A real sewing table, including the flywheel, take-up lever and cotton spool.
 let m=group3(q,-11,-110,100)
 shade(m,3,0,.7,538,275)
 block(m,0,0,12,325,138,21,walnut,8)
 block(m,0,0,24,306,123,6,brass3,3)
 block(m,0,0,30,297,116,11,'#20211c',4)
 block(m,-86,-3,36,78,59,2,tin,1)
 block(m,76,5,101,80,69,151,'#1d2b26',16)
 disk3(m,73,0,53,62,35,'#111b1a',38)
 for(let z of [39,46,54])ring(m,74,0,z,62-(z-39)*.63,2,brass3)
 block(m,-2,2,165,235,64,63,'#192b26',17)
 block(m,-92,0,131,57,66,104,'#1a2421',12)
 block(m,-92,0,84,45,49,21,edge3,4)
 disk3(m,-96,0,62,4,41,tin);disk3(m,-96,0,40,1,19,brass3)
 block(m,-90,0,43,15,12,4,tin)
 let plate=stock('千　鳥',246,77,'#1f2c25','#dab266',45)
 printWall(m,plate,3,-31,165,87,27)
 for(let j of [-7,0,7])block(m,-92+j,-33,143,2,2,32,brass3)
 ring(m,138,4,162,50,7,edge3).rotation.y=turn
 rail(m,138,4,162,61,11,smoked)
 for(let a=0;a<PI;a+=PI/6){
  let f=group3(m,138,4,162);f.rotation.x=a;block(f,0,0,0,7,5,95,smoked)
 }
 disk3(m,59,0,221,3,56,tin)
 for(let j=0;j<11;j++)disk3(m,59,0,203+j*3,17,3,j%2?'#923f39':'#b44043')
 for(let z of [200,236])disk3(m,59,0,z,21,4,oak)
 lead(m,[[59,0,231],[-87,-11,200],[-95,-36,159],[-96,0,47]],'#cb7967',.72)
 lead(m,[[-96,0,40],[-141,-15,39],[-169,-84,3],[-151,-159,2],[-109,-173,-12],[-105,-174,-89]],'#b64843',1.4)
 // Soft cushions and a folded cloth beside the machine.
 function pillow(x,y,w,z,color){
 let c=group3(q,x,y,z)
 shade(c,3,-3,0,w*1.7,w*1.14)
 ball(c,0,0,13,w*.55,w*.42,20,color)
 for(let k=0;k<2;k++){
 let band=ring(c,0,0,12+k*3,w*.534,1.35,k?'#deaa75':'#392022',55);band.scale.y=.775
 }
 for(let j of [-1,1])for(let v of [-1,1])ball(c,j*w*.445,v*w*.316,11,10,9,9,color)
 }
 pillow(-269,-143,147,100,'#91493e')
 pinSpot(-1,13,-269,-122,132,3.04,PI/2-.36,-.12)
 let stack=group3(q,281,-139,100)
 shade(stack,0,2,1,308,237,.72)
 for(let j=0;j<3;j++){
 let t=group3(stack,0,0,15+j*26);t.rotation.z=.055*cos(j*4.43)
 block(t,0,0,0,172-j*5,106,27,['#42534f','#738274','#b99a77'][j],9)
 block(t,6,-54,-3,143,2,3,j?'#775944':'#bf9261',1)
 }
 pinSpot(-1,19,277,-147,181,1.86,0,-.21)
 for(let k=0;k<4;k++){
 let f=group3(q,149+k*34,-212+sin(k*3.56)*22,102)
 disk3(f,0,0,19,13,35,['#d0a06f','#45615a','#943f3b','#efe7cc'][k])
 for(let v of [2,37])disk3(f,0,0,v,16,5,cedar)
 }
 shelf(q,149,345,492,136)
 pinSpot(-1,15,293,-61,347,2.58,PI/2-.36,.13)
 pinSpot(-1,17,56,-76,348,2.04,0,.02)
 for(let x of [177,210]){
  disk3(q,x,-63,387,16,78,'#825339')
  disk3(q,x,-63,429,17,9,edge3)
 }
 shelf(q,-266,368,223,120)
 pinSpot(-1,14,-271,-47,370,2.46,PI/2-.36,.16)
 // A stitched flower in a bamboo hoop echoes a stamp in the make-up box.
 let hoop=group3(q,-137,-22,415);hoop.rotation.x=turn
 let stitch=surface(270,270,()=>{
 oval(135,135,133,133,'#d3b483')
 for(let x=0;x<270;x+=3){box(x,0,1,270,'#663c241a');box(0,x,270,1,'#281a131f')}
 line([[135,80],[116,140],[152,190],[156,231]],'#384f3d',6)
 oval(100,177,40,14,'#4a5b42',null,1,.49);oval(160,149,33,15,'#435339',null,1,-.67)
 floret(133,93,48,'#a44635');grainMap(17)
 })
 let fabric=label(hoop,stitch,0,0,1,98,98,{color:'#aa987b',alphaTest:.4})
 ring(hoop,0,0,4,48,4,cedar)
 block(hoop,0,49,0,13,8,6,brass3)
 shadeWall(q,-138,-2,402,153,126)
 pinned(q,-410,289,89,121,'寸法表',-.077)
 rail(q,-594,-56,489,207,6.5,edge3)
 fabricPanel(q,-583,-51,205,182,537,'#7d5045')
 for(let j=-1;j<2;j++)ring(q,-581+j*48,-55,479,13,2,copper3).rotation.y=PI/2
 pendant(q,-79,-174,497,'#2b513d')
 lead(q,[[-678,-28,610],[-359,-46,513],[-104,-52,521],[-79,-174,566]],black3,2.6)
 block(q,491,-35,215,27,56,703,oak)
 for(let i=0;i<6;i++)block(q,438,-80,112+i*36,57,142,37,['#523b31','#543234','#786047'][i%3],3)
}
function buildRadio(q){
 bureau(q,0,108,1083,271,3,true)
 lead(q,[[-278,-129,120],[-339,-21,111],[-408,-39,172],[-406,-34,270]],black3,4)
 block(q,-406,-17,283,50,21,72,smoked,5)
 // CRT with curved face, raster phosphor and illuminated tuning scale.
 let tv=group3(q,-236,-101,108);tv.rotation.z=.109
 shade(tv,2,-5,2,588,285)
 block(tv,0,0,136,282,183,217,'#494940',19)
 block(tv,0,-91,137,280,65,224,'#837560',13)
 block(tv,-15,-126,141,228,21,178,'#292727',19)
 block(tv,-15,-132,141,218,22,166,smoked,20)
 let crt=surface(480,350,(_,w,h)=>{
 box(0,0,w,h,'#061716',36)
 glow(260,126,298,'#47876d',264)
 for(let i=0;i<172;i++)box(rng(0,w),rng(0,h),rng(1,34),1,'#91f2c831')
 written('第 七 線　／　始 発',240,88,25,'#b6c4a1','center',serif,true)
 written('06:40',240,173,110,'#aed4a6','center',mono,true)
 for(let i=0;i<55;i++){
 let k=(2+16*abs(sin(i*.89)*sin(i*.22))+32*(i%18===3?1:0))
 box(42+7.2*i,265-k/2,2,k,'#95dfb7')
 }
 box(43,281,386,1,'#aac9b8')
 for(let i=0;i<350;i+=4)box(0,i,480,2,'#0018145e')
 grainMap(14)
 })
 tubeGlass=printWall(tv,crt,-15,-144,141,202,148,.97);tubeGlass.userData.animate=true;standbyScreen=crt
 for(let z of [163,207]){
 let dial=group3(tv,119,-131,z);dial.rotation.x=turn
 disk3(dial,0,0,0,16,18,black3)
 disk3(dial,0,0,11,12,7,edge3)
 block(dial,0,3,15,2,10,2,mat3('#c1ab72'))
 }
 for(let z=0;z<11;z++)block(tv,118,-125,62+z*7,24,3,3,smoked)
 disk3(tv,114,-126,135,4,6,unlit('#fa572a')).rotation.x=0
 for(let s of [-1,1]){
 block(tv,s*93,0,16,33,100,33,black3)
 for(let y=0;y<10;y++)block(tv,s*141,66-y*9,195,3,5,51,'#161213')
 }
 lightCard(q,-207,-345,247,370,257,'#75dfac').material.opacity=.153
 // Recorder and an exposed tape on the lip of the open well.
 let radio=group3(q,35,-102,108);radio.rotation.z=-.054
 shade(radio,0,-1,1,350,266,.85)
 block(radio,0,0,50,203,136,96,'#292b2b',9)
 block(radio,0,-70,51,206,11,94,'#798178',4)
 block(radio,-32,-78,56,126,8,75,black3,3)
 block(radio,-32,-101,14,129,61,14,'#675d49',4)
 for(let s of [-1,1])block(radio,-31+s*61,-103,42,6,62,58,smoked,1)
 for(let z of [32,71]){
 let dial=group3(radio,69,-82,z);dial.rotation.x=turn
 disk3(dial,0,0,0,18,14,smoked);disk3(dial,0,0,8,13,7,tin);block(dial,0,7,12,2,9,2,black3)
 }
 for(let i=0;i<7;i++)block(radio,-78+i*25,-41,104,20,35,9,i?'#b39f80':'#ab2c29',2)
 for(let x=0;x<17;x++)block(radio,-65+x*8,26,99,3,50,2,'#060908')
 pinSpot(1,6,-1,-218,127,1.91,1.24,-.054)
 // Camera on its leather case.
 let bag=group3(q,256,-124,110);bag.rotation.z=-.12
 shade(bag,0,0,0,289,240)
 block(bag,0,0,28,158,115,56,'#593828',12)
 block(bag,0,0,51,162,118,25,'#694433',8)
 for(let x of [-51,51]){
 block(bag,x,-58,32,15,7,63,'#38211d',2)
 block(bag,x,-63,36,11,5,17,brass3)
 }
 pinSpot(1,18,255,-98,174,2.22,PI/2-.28,-.11)
 // The looping lanyard, brass key and pendant each have a dedicated peg.
 block(q,214,-11,453,397,27,65,oak,2)
 for(let x of [37,211,390])bolt3(q,x,-24,454,.93)
 for(let x of [77,214,348])peg(q,x,451,-27)
 let chain=group3(q,77,-51,445)
 for(let j=0;j<6;j++){
 let loop=ring(chain,0,0,-j*8,5.3,1.43,brass3,14);loop.rotation.x=turn;loop.scale.y=1.3
 }
 pinSpot(1,2,77,-53,315,1.98,turn,0,-.026)
 lead(q,[[214,-51,449],[198,-48,415],[215,-48,403]],brass3,2.4)
 pinSpot(1,1,219,-49,287,2.28,turn,0,1.41)
 lead(q,[[348,-51,451],[325,-49,437],[347,-46,363],[371,-50,429],[348,-50,451]],'#2b705e',5)
 block(q,348,-48,366,23,7,11,edge3,2)
 pinSpot(1,0,348,-50,249,1.94,turn,0,.025)
 // Polaroid clipped to a wire going across the wall.
 lead(q,[[-512,-18,576],[-342,-37,528],[-141,-50,503],[6,-22,543]],'#c6a97d',1.65)
 pinSpot(1,8,-177,-53,398,2.04,turn,0,.087)
 block(q,-183,-63,497,13,14,46,cedar,2)
 pinned(q,-341,458,103,126,'運行表',-.125,-35)
 pinned(q,-58,412,68,83,'録音中',.07)
 pinned(q,476,239,83,121,'当直表',.06)
 let lamp=group3(q,212,-85,550)
 block(lamp,0,0,0,307,45,19,smoked,3)
 block(lamp,0,-17,-9,275,11,10,unlit('#fbd395'),4)
 for(let x of [-120,120])block(lamp,x,32,0,14,81,11,edge3)
 lightCard(lamp,0,-11,-18,450,115,'#fca44e').material.opacity=.34
 let amp=group3(q,-446,-96,108)
 block(amp,0,0,91,109,158,187,walnut,6)
 for(let z of [59,141]){
 let speaker=group3(amp,0,-82,z);speaker.rotation.x=turn
 disk3(speaker,0,0,0,z===59?43:25,11,black3)
 ring(speaker,0,0,6,z===59?38:20,2.2,edge3)
 ball(speaker,0,0,6,13,13,7,smoked)
 }
 spines(q,385,-142,109,5,92)
}
function buildWindow(q){
 bureau(q,-10,98,1049,273,3)
 let wall=surface(1320,764,(_,w,h)=>{
  box(0,0,w,h,tone(0,h,'#0b191d','#325460','#789895','#34464a'))
  oval(806,264,165,165,'#91b2a7')
  for(let i=0;i<34;i++){
   let x=i*43-40,y=rng(278,566),v=rng(90,212)
   box(x,y,v,612,'#263e47')
   for(let j=0;j<7;j++)box(x+12+j*18,y+21,8,21,j%4?'#536260':'#eea868')
  }
  for(let i=0;i<12;i++){
   let x=i*134-60,y=rng(433,681),v=rng(147,250)
   box(x,y,v,601,'#17282c')
   for(let j=0;j<7;j++)for(let k=0;k<4;k++)
    box(x+9+j*18,y+17+k*43,12,25,rng(0,1)>.78?'#cda969':'#3c5154')
   if(i%4===1)box(x+36,y-68,6,71,'#17282c')
  }
  for(let i=0;i<10;i++){
   let y=234+i*17
   line(R(26,j=>[52.8*j,y+sin(j*.122)*i*22]),'#0e1d239c',i%2?3:1.2)
  }
  box(0,0,w,h,tone(0,h,'#0610198a','#729b981c','#213d4a88'))
  for(let i=0;i<1183;i++){
   let x=rng(0,w),y=rng(0,h)
   box(x,y,rng(1,3),rng(3,48),'#abd0ce30')
   oval(x,y,1.7,2.2,'#bad8d857')
  }
  grainMap(13)
 })
 block(q,0,-11,416,700,24,389,black3,7)
 printWall(q,wall,0,-28,416,679,363,.85)
 for(let [i,v] of [0,2,1,3].entries()){
  let x=-249+166*v
  let a=block(q,x,-29,306,164,1,159,unlit('#020b0e',{transparent:true,opacity:.80,depthWrite:false}))
  a.visible=false;a.userData.animate=true;nightWindows.push(a)
 }
 for(let k=-2;k<=2;k++)block(q,k*166,-41,412,k%2?8:17,24,376,smoked)
 for(let z of [246,420,580])block(q,0,-42,z,687,22,13,smoked,2)
 block(q,0,-53,225,712,106,27,oak,3)
 for(let j=0;j<26;j++){
  let d=block(q,rng(-321,321),-33,rng(230,555),1.5,1,rng(6,24),unlit('#88b2ad',{transparent:true,opacity:rng(.1,.32)}))
  d.userData.animate=true;windowDrops.push(d)
 }
 rail(q,0,-90,601,860,6,edge3)
 for(let s of [-1,1]){
  fabricPanel(q,362*s,-84,393,128,376,s===1?'#30474a':'#395354')
  for(let i=0;i<3;i++)ring(q,(320+i*39)*s,-89,591,14,2,brass3).rotation.y=turn
 }
 buildGarden(q)
 for(let i=0;i<3;i++){
  let [x,y,z]=patchPos(i)
  pinSpot(2,i+21,x,y+4,z+94,1.65,.82,rng(-.27,.27))
 }
 // An apple and a cup by the window. A flask next to a chipped enamel kettle.
 let plate=group3(q,-271,-188,99)
 shade(plate,0,0,.5,177,195)
 disk3(plate,0,0,10,65,13,'#bdac84',51)
 ring(plate,0,0,16,62,3,smoked)
 pinSpot(2,16,-271,-188,116,1.58,0,.16)
 pinSpot(2,5,-388,-109,100,1.97,0,-.34)
 let kettle=group3(q,329,-83,100)
 shade(kettle,0,0,.6,234,169)
 ball(kettle,0,0,51,67,67,55,'#647867')
 disk3(kettle,0,0,22,57,41,'#637a68',47)
 ring(kettle,0,0,11,52,3.8,edge3)
 disk3(kettle,0,0,94,48,18,'#283429',34)
 ball(kettle,0,0,108,16,16,13,black3)
 lead(kettle,[[46,0,61],[64,0,136],[9,0,173],[-54,0,143],[-51,0,58]],smoked,7)
 lead(kettle,[[-36,0,28],[-59,-23,50],[-88,-18,88],[-106,-3,91]],'#657265',13)
 pinSpot(2,20,225,-190,100,2.61,PI/2-.18,.15)
 // A drooping plant and a wall calendar.
 let pot=group3(q,462,-136,99)
 disk3(pot,0,0,43,59,86,'#834c36',39)
 ring(pot,0,0,85,55,7,'#b17250');disk3(pot,0,0,86,51,3,'#302015')
 for(let i=0;i<22;i++){
  let a=i*2.4,u=rng(39,111),v=rng(111,261),l=group3(pot,0,0,0)
  l.rotation.z=a;lead(l,[[0,0,87],[u*.47,0,v],[u,0,v-19]],'#526442',2)
  let f=ball(l,u,0,v-20,15,8,41,i%3?'#325c44':'#61754b')
  f.rotation.y=-.74
 }
 pinned(q,-512,361,147,203,'十 二 月',-.065)
}
function buildCorners(w,e,s){
 // Deep corners join the four directions, including when the player looks up or down.
 for(let [q,k] of [[w,-1],[e,1]]){
  let left=group3(q,660*k,-11,0)
  block(left,0,0,59,196,31,945,walnut,4)
  block(left,0,-18,67,147,11,876,'#232624',2)
  block(left,0,-31,246,124,15,216,smoked,5)
  for(let j=0;j<9;j++)block(left,0,-43,180+j*16,91,16,6,edge3,2)
  lead(left,[[0,-43,343],[0,-54,431],[65,-48,491],[68,-32,617]],black3,4)
  block(left,0,-23,449,148,17,73,smoked,2)
  printWall(left,stock(k>0?'給　湯':'裏　口',360,124,'#1a2923','#a7956b'),0,-32,449,132,52,.74)
  // Incoming and departing shutters at the worktop ends.
  let t=group3(q,-682*k,-11,0)
  block(t,0,-3,195,244,25,905,'#252725')
  for(let z=-270;z<618;z+=41)block(t,0,-25,z,227,18,38,'#344442',2.9)
  for(let x of [-115,115])block(t,x,-41,228,13,32,768,black3)
  block(t,0,-46,358,194,10,89,black3)
  printWall(t,stock(k>0?'搬　送　▶':'▶　受　入',468,168,'#382a1e','#deb06d'),0,-52,358,175,63,.68)
 }
 for(let sign of [-1,1]){
  let q=group3(s,sign*682,-59,0)
  block(q,0,-1,31,182,112,946,'#27302c',6)
  block(q,0,-66,39,159,21,887,'#3c4b43',3)
  for(let i=0;i<6;i++)block(q,0,-81,393-i*20,115,11,7,'#232d29',1)
  block(q,41,-85,89,20,15,65,edge3,3)
  printWall(q,stock(sign>0?'０７':'０６',141,90),0,-78,208,99,59,.62)
 }
}
let tubeGlass=null,standbyScreen,screenCache={},tubeIndex=-2,nightWindows=[]
const familyFor=()=>S()&&familyLine[current.p.id]
const knowsName=id=>!!S()?.nicknames?.includes(id)
const recallCost=()=>knowsName(S()?.ghost?.id)?3:8
function broadcastFrame(){
 let k=familyFor()?current.p.id:-1
 if(k!==tubeIndex){
  tubeIndex=k
  const tex=tubeGlass.material.map
  tex.image=k===-1?standbyScreen:familyImage(k);tex.needsUpdate=true
 }
 let n=S()?.infra||0
 for(let j=0;j<nightWindows.length;j++)nightWindows[j].visible=j<n
}
