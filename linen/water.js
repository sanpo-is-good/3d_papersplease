// The same cloth goes from the slatted tray to the work and back via the washstand.
let tapRig,rackCloth,bathCam=0,casePan=0,flowing=0,spinT=0,linenRolls=[],washSound=null,hissGain=null
const basinX=-66,basinY=-307,restX=63,caseX=176
const washing=c=>c.linen==='bath'||c.linen==='dry'
const atBath=c=>washing(c)||c.linen==='case'&&!autoWorks(7)
function washstand(){
 let sink=group3(room,basinX,basinY,-44),basin=group3(sink)
 const china=steel('#d8d0bf',.33,.15),inked=steel('#222334'),enamel=steel('#a29da5',.39,.16),nickel=steel('#cec7ae',.35,.45)
 shade(basin,0,-2,0,189,155,.92)
 // Turned oval with a double rolled rim, a real hollow, plug, overflow and a chained stopper.
 let profile=[[.01,1],[55,1],[68,4],[76,17],[77,24],[76,26],[75,28],[71,28],[69,25],[68,19],[63,12],[55,7],[42,6],[.01,6]]
 let shell=mesh3(basin,new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(...v)),56),china)
 shell.rotation.x=PI/2;shell.scale.z=.765;shell.material.side=THREE.DoubleSide
 for(let [z,r,w,col] of [[15,76,1.1,enamel],[27,76,1,inked],[28.2,73.6,1.48,inked],[27.94,71,.64,enamel],[22,69,.58,tin]]){
  ring(basin,0,0,z,r,w,col,54).scale.y=.765
 }
 disk3(basin,0,2,6.7,11,1.2,edge3);disk3(basin,0,2,7.6,8.2,1.2,black3)
 ring(basin,0,2,8,8.5,1.3,nickel)
 for(let j=-1;j<=1;j++)block(basin,0,2+j*4,8.4,j?14:16,1.2,.75,tin)
 for(let i=0;i<20;i++)ring(basin,-7-2.2*i,-3-sin(i*.16)*12,8.66+i*i*.008,1.45,.41,tin,10).rotation.x=i%2?.9:.05
 disk3(basin,-51,-4,10.5,9,5,black3,7);ring(basin,-51,-4,14,2.4,.7,tin)
 let key=group3(sink,-55,45,40)
 for(let [x,y,z,r,h,m] of [[-55,45,3,15,5,black3],[-55,45,9,13,9,tin],[-55,45,24,8,22,edge3],[-55,45,32,10,5,nickel],[-55,45,37,5,9,brass3]])disk3(basin,x,y,z,r,h,m)
 let out=group3(basin,-55,45,0)
 pipe(out,[[0,0,21],[9,0,21],[16,1,27],[18,1,60],[21,1,73],[31,-3,80],[46,-10,79],[54,-22,73],[55,-31,63]],5.4,nickel,27)
 pipe(out,[[14,-3,33],[14,-3,63],[21,-3,76],[37,-9,81],[49,-17,78],[56,-30,67]],1.22,'#fff3dd',24)
 for(let z of [33,38,54])ring(out,18,1,z,5.4,1.2,edge3)
 for(let j=0;j<3;j++)disk3(out,55,-31,60+3*j,7.5-j*.47,3.3,j===1?edge3:nickel)
 disk3(out,55,-31,58,5,1,black3)
 for(let i=0;i<4;i++){
  let a=group3(key);a.rotation.z=i*PI/2
  block(a,8,0,1,17,4.5,4,brass3,1.8)
  ball(a,17,0,1,4.7,4.7,4.7,'#c93533')
 }
 disk3(key,0,0,2,7.3,7,'#ad141f');ring(key,0,0,5,7,.77,tin)
 block(key,0,0,5.9,5,1,.5,china)
 // Tray with wooden slats, rolled corner, and an exposed strip of striped cotton.
 let tray=group3(basin,restX-basinX,1,0)
 shade(tray,0,-3,1,109,122,.86)
 block(tray,0,0,3,93,109,6,smoked,4)
 for(let j=-4;j<=4;j++)block(tray,0,j*11,8,84,8,6,j%2?edge3:copper3,2)
 for(let d of [-1,1]){
  block(tray,d*44,0,10,5,108,15,tin,1.8)
  block(tray,0,d*52,10,89,4,14,edge3,1.6)
 }
 batch(basin);batch(key)
 let water=group3(sink),liquid=unlit('#adb6c9',{transparent:true,opacity:.37,depthWrite:false})
 let pool=disk3(water,0,0,14,63,.4,liquid,63,54);pool.scale.z=.747;pool.renderOrder=1
 let stream=group3(water,0,14,58)
 for(let i=-2;i<=2;i++){
  let clear=unlit(i%2?'#f4eddf':'#b0c4e9',{transparent:true,opacity:i%2?.84:.43})
  let rod=disk3(stream,1.47*i,-.2*i,-21,1.31,42,clear,1+.09*i,8)
  rod.renderOrder=4
 }
 let ripples=R(4,j=>{let o=ring(water,0,10,15,.96,.023,unlit('#f4efe7',{transparent:true}),44);o.renderOrder=4;return o})
 let drops=R(32,j=>ball(water,0,0,0,1,1,1,j%3?unlit('#eceaff'):unlit('#a2a3cb')))
 tapRig={sink,key,stream,ripples,pool,drops}
 rackCloth=group3(room)
 for(let child of wipe3.children){
  let o=mesh3(rackCloth,child.geometry.clone(),child.material,0,0,0);o.position.copy(child.position);o.rotation.copy(child.rotation)
  linenRolls.push([o.geometry.attributes.position,o.geometry.attributes.position.array.slice()])
 }
}
function pickTowel(){
 let c=current
 if(c.clean||c.linen!=='rack'||botJob)return
 c.linen='held';c.lifted=ts;fx('fold');dirty=true;save()
}
function soapDown(e,id){
 let c=current
 if(c.linen==='case'){
  if(id==='case'){c.linen='paint';c.flash=ts;fx('openCase');save()}
  return
 }
 if(c.linen==='dry'){
  if(id==='rack'||id==='bath')returnLinen()
  return
 }
 if(c.linen!=='bath')return
 if(id==='valve'){c.faucet=!c.faucet;fx('valve');save();return}
 if(id!=='bath')return
 if(!c.faucet){c.faucet=true;fx('valve')}
 hand={id:e.pointerId,soap:true}
 scrubCloth(pointer)
}
function returnLinen(){
 let c=current
 if(c.linen!=='dry')return
 c.linen=autoWorks(7)?'paint':'case';c.returned=ts;c.faucet=false
 fx('fold');hitNote('rFold',null,null);save()
}
function scrubCloth(p){
 let c=current
 if(c.linen==='dry'){
  if(hit(pointer)==='rack')returnLinen()
  return
 }
 if(c.linen!=='bath'||!c.faucet)return
 let [x,y]=rayXY(p,-19)
 x=clamp(x-basinX,-33,33);y=clamp(-y-basinY,-17,21)
 let travel=min(45,hypot(x-c.washX,y-c.washY))
 c.washX=x;c.washY=y
 if(travel>1){
  c.rinse=min(1,c.rinse+travel/235)
  if(ts-c.rustle>.17){c.rustle=ts;fx('swish')}
 }
}
function laundryTick(dt){
 let c=current
 if(c.linen==='case'&&autoWorks(7))c.linen='paint'
 if(c.linen==='bath'&&(hand?.soap||c.rinse>=1)&&c.faucet){
  c.rinse=min(1,c.rinse+dt*.445)
  dirty=true
  if(c.rinse>=1){
   c.linen='dry';c.wrung=ts;c.faucet=false;fx('squeeze');hitNote('rWring',null,null);save()
  }
 }
 if(c.linen==='dry'&&ts-c.wrung>.91&&!hand?.soap)returnLinen()
}
function laundryPose(dt){
 const c=current,{key,stream,pool,ripples,drops}=tapRig
 const rinse=c.linen==='bath',wring=c.linen==='dry',put=c.linen==='case'||c.linen==='paint',park=c.linen==='rack'||put||c.finished
 const filling=rinse&&c.faucet
 flowing=lerp(flowing,filling?1:0,1-exp(-dt*18))
 let f=flowing
 key.rotation.z=.28+f*PI*.67
 stream.visible=f>.025
 stream.scale.set(f*(.95+.09*sin(ts*22)),f,f)
 const soak=rinse||wring||ts-c.returned<.58,grey=(1-c.rinse)
 pool.visible=soak
 pool.material.opacity=.16+.47*grey+.1*f
 pool.material.color.set('#a4adc9').lerp(new THREE.Color('#251e32'),grey*.91)
 pool.position.z=12+f*3.7
 for(let [i,o] of ripples.entries()){
  let a=(i*.25+ts*1.2)%1
  o.visible=f>.06;o.scale.set(5+a*48,5+a*29,.65)
  o.material.opacity=(1-a)*.85*f;o.position.z=17+.8*i
 }
 for(let [i,o] of drops.entries()){
  let a=(ts*(1.57+i%4*.17)+i*.618)%1,t=i*2.4
  let k=sin(a*PI)
  o.visible=f>.08||wring&&ts-c.wrung<.54
  let r=a*(18+i%8*4)
  o.position.set(cos(t)*r,10+sin(t)*r*.72,22+k*(9+i%6*4))
  o.scale.setScalar(.48+k*(.51+i%3*.16));o.scale.z*=1.6
 }
 const ink=(rinse?grey:wring||park?0:c.patches.filter(a=>a.done).length*.2)
 let fabric=wipe3.children[2].material
 fabric.color.set('#fef4e4').lerp(new THREE.Color('#433949'),min(1,ink*1.18))
 if(fabric.ash)fabric.ash.value=ink
 rackCloth.visible=park||soak
 if(!rackCloth.visible)return
 const t=wring?clamp((ts-c.wrung)/.85):0,k=sin(t*PI),a=put?ease((ts-c.returned)/.54):park?1:0
 const wave=hand?.soap&&rinse?sin(ts*15):0
 let x=basinX+(c.washX+wave*8)*.76,y=basinY+(c.washY+4*cos(ts*11)*wave)*.9
 rackCloth.position.set(lerp(x,restX,a),lerp(y,basinY,a),lerp(-25+wave*1.75+18*k,-29,a)+sin(a*PI)*42)
 if(c.linen==='rack')rackCloth.position.z+=sin(clamp((ts-(c.bob??-3))/.56)*PI)*17+(seen('towel')?6:0)
 if(rinse&&c.wipeEnd&&ts-c.flash<.505){
  const u=ease((ts-c.flash)/.505)
  rackCloth.position.lerp(V3(...c.wipeEnd),1-u)
  rackCloth.position.z+=sin(u*PI)*77
 }
 rackCloth.rotation.set(.09*wave,.06*sin(ts*8)*wave,lerp(.21+wave*.12,-.08,a))
 if(rinse&&c.wipeEnd&&ts-c.flash<.505){
  const t=sin(PI*(ts-c.flash)/.505)
  rackCloth.rotation.x+=t*.32;rackCloth.rotation.z-=t*.49
 }
 rackCloth.scale.set(1-k*.08,1-.35*k+.49*a,1+.37*k)
 for(let [v,original] of linenRolls){
  for(let j=0;j<v.count;j++){
   const u=original[j*3],b=original[j*3+1],z=original[j*3+2],angle=(u/38)*1.38*k
   v.setXYZ(j,u,b*cos(angle)-z*sin(angle),b*sin(angle)+z*cos(angle)+wave*sin(.16*u)*3.2+2.15*wave*cos(b*.31))
  }
  v.needsUpdate=true
 }
}
function sinkAudio(){
 if(!audio||!master)return
 let on=visible&&!panel&&mode()==='work'&&current?.linen==='bath'&&current?.faucet
 if(!hissGain&&!on)return
 if(!hissGain){
  let source=audio.createBufferSource(),pass=audio.createBiquadFilter()
  source.buffer=rustle;source.loop=true;source.playbackRate.value=.88
  pass.type='bandpass';pass.frequency.value=1560;pass.Q.value=.61
  hissGain=audio.createGain();hissGain.gain.value=0
  source.connect(pass);pass.connect(hissGain);hissGain.connect(master);source.start()
 }
 if(washSound!==on){washSound=on;let t=audio.currentTime;hissGain.gain.setTargetAtTime(on?.15:0,t,on?.08:.16)}
}
let timeSector,shortNeedle
const clockPoint=[30,326,83]
function buildClock(){
 let clock=group3(room,...clockPoint)
 clock.rotation.x=1.15
 disk3(clock,0,0,0,60,18,black3)
 ring(clock,0,0,8,58,3,tin)
 let face=surface(384,384,()=>{
  oval(192,192,191,191,'#ecdebb','#181622',4)
  at(192,192,0,()=>{
   for(let j=0;j<60;j++){g.rotate(T/60);box(-2,-178,j%5?2:5,j%5?9:18,'#151320')}
   for(let j=1;j<=12;j++)written(j,128*sin(T*j/12),-128*cos(T*j/12),38,'#1c1820','center',serif,true)
   written('SEPT',0,-61,17,'#381a1f','center',serif,true)
   oval(0,0,11,11,'#2b1a21')
  })
  wear(15,5,356,355,271);grainMap(15)
 })
 label(clock,face,0,0,10.1,110,110)
 const arc=new THREE.RingGeometry(43,47,180,1,PI/2,T)
 timeSector=mesh3(clock,arc,unlit('#dc2727'),0,0,11)
 minuteHand=group3(clock,0,0,12)
 shortNeedle=group3(clock,0,0,11.6)
 block(shortNeedle,0,12,0,4.7,25,.7,'#17121a')
 block(minuteHand,0,20,0,2.7,45,.7,'#141120')
 block(minuteHand,0,43,0,2.6,12,.7,unlit('#9d1227'))
 disk3(clock,0,0,14,3.5,1,edge3)
}
function clockPose(){
 let s=S(),r=s?clamp(s.remaining/s.duration):1
 timeSector.visible=!!s
 timeSector.geometry.setDrawRange(0,ceil(r*180)*6)
 minuteHand.rotation.z=s?r*T:-ts*T/60
 shortNeedle.rotation.z=-(s?5+1-r:ts/3600)*T/12
}
