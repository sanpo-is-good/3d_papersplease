let swatchCard,cardFor,cardStock, palette,paintPans=[],kitShell,holder,paintHinge,lipTool,lipWax,stampTool
const enamelRed='#951d3e',lacquer='#271522',goldEdge='#e0aa79'
const pressedColors=['#fff5de','#fbd4b0','#d4a692','#fbac9b','#e85b66','#ae425e']
const pickTone=i=>[0,0,0,1,1,1,2,3,4][i]
const panDefault=i=>[0,4,6,7,8][i]
function topLacquer(){
 return surface(720,420,()=>{
  box(0,0,720,420,tone(0,420,'#541735','#a02543','#68112b','#3e142a'))
  for(let i of [13,21,37])box(i,i,720-2*i,420-2*i,null,21,'#f8cc89',i===21?4:2)
  for(let j=-1;j<=1;j+=2)for(let k=-1;k<=1;k+=2)at(360+j*286,210+k*131,j*k*.38,()=>{
    floret(0,0,37,'#da955b',8);oval(0,0,9,9,'#611830');oval(0,0,4,4,'#e6c58f')
  })
  for(let j=0;j<120;j++)at(360,193,T*j/120,()=>line([[0,68],[0,90+17*cos(j*T/12)]],'#f4d591',2))
  floret(360,193,60,'#f6d7a8',6);floret(360,193,46,'#5f182c',6);floret(360,193,27,'#efbb79',6)
  written('C  A  M  E  L  L  I  A',360,337,24,'#f8ce8e','center',serif,true)
  wear(0,0,720,420,483);grainMap(12)
 })
}
function lipstick(p,color){
 let q=group3(p)
 let sleeve=steel('#1c141f',.36,.38),brass=steel('#e3b479',.29,.54)
 for(let [z,r,h,m] of [[-51,15,82,sleeve],[-92,14,3,brass],[-84,15.2,1,tin],[-15,15.6,12,brass],[-11,15.9,2,black3],[-7,16,4,brass],[9,13,30,brass],[22,13.7,3,tin],[24,11.9,2,black3]]){
  disk3(q,0,0,z,r,h,m,r,24)
 }
 block(q,-2,15,-44,4,1,37,'#635563',.4)
 let tube=new THREE.CylinderGeometry(9.7,10.7,44,28,4),v=tube.attributes.position
 for(let i=0;i<v.count;i++){
  let f=clamp((v.getY(i)+16)/38)
  v.setY(i,v.getY(i)+v.getX(i)*.78*f)
 }
 tube.computeVertexNormals()
 let wax=mesh3(q,tube,steel(color,.53,.03),0,0,45);wax.rotation.x=PI/2
 ball(q,0,0,67,12.2,9.7,2.5,wax.material).rotation.y=-.65
 q.userData.wax= wax.material
 return q
}
function cosmeticTools(){
 lipTool=group3(toolsGroup)
 let handle=lipstick(lipTool,'#ee3039')
 lipWax=handle.userData.wax
 let v=V3(.7,-.47,.51).normalize()
 handle.quaternion.setFromUnitVectors(V3(0,0,1),v.clone().negate())
 handle.scale.setScalar(.278);handle.position.copy(v.multiplyScalar(19.2))
 stampTool=group3(toolsGroup)
 disk3(stampTool,0,0,1.3,5.5,2.4,'#b86b36');disk3(stampTool,0,0,7,4.5,10,brass3)
 disk3(stampTool,0,0,16,4.8,13,'#8c2034');ball(stampTool,0,0,23,5,5,4,brass3)
 stampTool.rotation.y=.49;stampTool.rotation.x=.38
}
function cakeArt(j){
 return surface(248,248,()=>{
  let col=pressedColors[j]
  box(0,0,248,248,col)
  for(let i=0;i<240;i+=4)for(let k=0;k<240;k+=4)box(i+1,k+1,2,2,'#5721362c')
  for(let i=0;i<5;i++)box(6+i,6+i,236-2*i,236-2*i,null,11,'#3b142815',1)
  at(123,123,-.32,()=>{
   for(let a=0;a<7;a++){
    g.rotate(T/7)
    draw('M0 0 Q-73 -69 -20 -92 Q18 -110 27 -83 Q48 -52 0 0',null,'#62183050',4)
    draw('M0 0 Q-68 -69 -18 -88 Q18 -105 25 -82 Q44 -52 0 0',null,'#ffe8d260',4)
   }
  })
  glow(110,97,88,'#fff1db4a',70)
  for(let i=0;i<28;i++){let x=40+86*sin(i*.73);line([[x,44+i*4],[x+75,83+i*4]],'#40132918',1.2)}
  flecks(0,0,248,248,3204,1.9);grainMap(22)
 })
}
function buildPalette(){
 room.add(camera)
 const shell=steel('#541c34',.38,.19),metal=steel('#d6ae78',.38,.4),tray=steel('#24101e',.72)
 kitShell=group3(room,caseX,-305,-40);kitShell.rotation.z=.043
 shade(kitShell,0,-4,0,131,102)
 block(kitShell,0,0,12,115,81,27,shell,8)
 block(kitShell,0,0,16,116,82,4,metal,2)
 block(kitShell,0,0,23,114,81,12,enamelRed,5)
 label(kitShell,topLacquer(),0,0,29.1,108,73)
 block(kitShell,0,-41,17,17,5,10,metal,2)
 for(let x of [-35,35])disk3(kitShell,x,39,15,4,25,metal).rotation.z=PI/2
 batch(kitShell)
 palette=group3(camera)
 holder=group3(palette)
 const base=group3(holder)
 // The hand behind the compact has a thumb over the near rim and a ribbed cuff.
 let leather=steel('#393044',.84),seam=steel('#66516b',.82)
 let glove=group3(base,180,-146,-57)
 glove.rotation.z=.44
 ball(glove,0,20,0,105,137,36,leather)
 block(glove,0,-150,0,136,224,65,'#211b30',19)
 for(let d=-50;d<=50;d+=12)block(glove,d,-101,33,5,82,4,leather,2)
 block(glove,0,-80,0,141,15,72,seam,5)
 for(let j=0;j<3;j++)ball(glove,64+j*9,81+j*32,15,19,62,26,leather).rotation.z=-.18
 pipe(base,[[197,-139,-42],[219,-131,-10],[219,-126,10],[206,-112,18],[171,-112,23]],18,leather,15)
 ball(base,169,-112,23,23,17,17,leather)
 pipe(base,[[221,-134,18],[215,-120,33],[193,-119,36],[163,-120,38]],1.12,seam,12)
 block(base,0,0,-17,472,254,50,shell,19)
 block(base,0,0,5,471,251,10,metal,5)
 block(base,0,0,9,455,237,11,tray,5)
 for(let x of [-203,0,199])disk3(base,x,123,8,9,50,metal).rotation.z=PI/2
 block(base,-17,-129,1,59,14,23,metal,5)
 block(base,-17,-136,2,27,5,8,smoked,2)
 let lid=paintHinge=group3(holder,0,122,8)
 block(lid,0,122,-8,471,243,23,shell,11)
 block(lid,0,122,5,450,224,5,metal,2)
 block(lid,0,122,8,435,211,4,tray,2)
 let silver=surface(860,410,()=>{
  box(0,0,860,410,grad(0,410,860,30,'#43344a','#827185','#60546b','#3c394d','#75647b','#ac899b'))
  for(let x of [132,164,541,620,638])path([[x,0],[x+21,0],[x-270,410],[x-290,410]],'#fff3dd25')
  for(let i=0;i<8;i++)line([[110,88+i*6],[680,88+i*6]],'#dfc8d333',3)
  floret(423,173,67,'#eedabc53',6)
  written('C  A  M  E  L  L  I  A',430,298,32,'#f3e4cc96','center',serif,true)
  wear(0,0,860,410,421);flecks(0,0,860,410,9927);grainMap(17)
 })
 label(lid,silver,0,122,10.4,420,200)
 for(let j=0;j<6;j++){
  let x=-169+(j%3)*92,y=47-floor(j/3)*94
  let p=group3(holder,x,y,15)
  block(base,x,y,15,90,90,8,metal,3)
  block(base,x,y,19,85,85,6,black3,2)
  block(p,0,0,7,80,80,8,pressedColors[j],3)
  label(p,cakeArt(j),0,0,11.2,77,77)
  let spark=ball(p,30,-29,12,3.8,3.8,1,unlit('#fff1e3'))
  paintPans.push({p,spark,center:V3(0,0,11),w:82,h:86,tag:'pan'+j})
 }
 for(let i=0;i<2;i++){
  let x=99+i*48
  block(base,x,0,16,43,203,6,smoked,3)
  block(base,x,0,18,39,195,5,black3,2)
  let p=group3(holder,x,6,33)
  let tube=lipstick(p,i?'#a42a57':'#f12c33')
  tube.rotation.x=-PI/2;tube.rotation.z=.2*i
  let spark=ball(p,0,-52,16,3.4,3.4,1.3,unlit('#fff6db'))
  paintPans.push({p,spark,center:V3(0,0,11),w:48,h:181,tag:'tint'+(2+i)})
 }
 let p=group3(holder,194,0,22)
 disk3(p,0,0,7,24,14,metal)
 disk3(p,0,0,16,22,5,'#942132')
 let star=surface(158,158,()=>{oval(79,79,79,79,'#981c2f');floret(79,79,62,'#ffe0ab',5);floret(79,79,28,'#e1905b',5)})
 label(p,star,0,0,19,43,43)
 for(let y of [-61,61]){
  block(base,194,y,22,29,59,21,enamelRed,7)
  block(base,194,y,28,30,5,18,metal,1)
 }
 let spark=ring(p,0,0,18,23,1.2,unlit('#fce5b3'))
 paintPans.push({p,spark,center:V3(0,0,20),w:59,h:93,tag:'tint4'})
 batch(base);batch(lid)
 // A clipped-off swatch strip from the ticket doubles as a bookmark for the original.
 swatchCard=group3(lid,-108,100,12)
 swatchCard.rotation.z=-.062
 block(swatchCard,0,0,1,191,109,2,'#988882',.98)
 cardStock=label(swatchCard,surface(576,330),0,0,2.6,189,107).material.map
 pipe(swatchCard,[[-79,-15,4],[-79,63,4],[-73,77,4],[-67,62,4],[-67,9,4],[-74,4,4],[-74,47,4]],1.9,tin)
}
function freshStrip(c){
 if(c===cardFor)return
 cardFor=c
 const steps=c.p.recipe
 cardStock.image=surface(576,330,()=>{
  box(0,0,576,330,'#e6d4b4')
  box(0,17,576,4,'#8e2f40');box(0,295,576,2,'#443943')
  for(let i=0;i<24;i++)box(571,14*i,5,6,'#45303a')
  const w=459/steps.length
  steps.forEach((v,j)=>{
   const x=87+w*(j+.5)
   if(j)line([[x-w/2,76],[x-w/2,242]],'#9a847b',2)
   at(x,161,0,()=>{
    if(v<2){
     for(let i=0;i<6;i++){
      let selected=floor(i/3)===v
      box(-68+i%3*47,-47+floor(i/3)*51,41,42,selected?pressedColors[i]:'#baaaa5',1,selected?'#281c29':'#ab9081',4)
     }
    }else if(v===4)floret(0,0,61,'#9e1538',5)
    else for(let i=0;i<2;i++)at(i?31:-31,0,0,()=>{
     let on=v-2===i
     draw('M-19 0V-58L19 -76V0Z',on?(i?'#8d1f42':'#c11724'):'#ad9c99',on?'#261a28':'#aa9384',3)
     box(-24,0,48,67,on?'#231826':'#ac9894',4)
    })
   })
  })
  grainMap(12)
 })
 cardStock.needsUpdate=true
}
function showPalette(){
 const c=current
 let a=ease((focus-.36)/.64)
 palette.visible=a>.003&&!stamped&&!autoWorks(7)
 kitShell.visible=focus<.59
 let drift=seen('case')||c.linen==='case'
 kitShell.position.z=-40+(drift?3+1.2*sin(4*ts):0)
 kitShell.rotation.x=drift?.09:0
 if(!palette.visible)return
 freshStrip(c)
 let px=2*125*Math.tan(camera.fov*PI/360)*unit/vh
 palette.position.set(368*px,(-246-460*(1-a)+3*sin(ts*2.3))*px,-125);palette.scale.setScalar(px)
 holder.rotation.set(.085+.009*sin(ts*1.82),-.054,-.098+.008*cos(ts*1.82),'ZXY')
 paintHinge.rotation.x=-1.02-(1-a)*1.93
 paintPans.forEach(({p,spark},i)=>{
  let on=c.pan===i
  spark.visible=on
  p.position.z=i<6?(on?21:15):i<8?(on?42:33):22
  if(seen(paintPans[i].tag))p.position.z+=3
  if(i===6||i===7)p.children[0].visible=!on||c.finished
 })
 camera.updateWorldMatrix(true,true)
}
function paletteHits(){
 if(!palette.visible||focus<.8||current.finished)return
 let [tx,ty]=project3(...swatchCard.getWorldPosition(V3()).toArray())
 listen('ticket',tx,ty,188,90)
 for(let {p,center,w,h,tag} of paintPans){
  let [x,y]=project3(...p.localToWorld(center.clone()).toArray())
  listen(tag,x,y,w+5,h+4)
 }
}
