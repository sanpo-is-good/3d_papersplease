// Removable desk unit. Two geared pulleys, a threaded drum and a spring-loaded pawl.
// A tap winds it up. On landing the ratchet settles one notch back against the pawl.
let reelBox,drumAngle=0,drumSpeed=0,impactAt=-6,placementShadow
const reelBase=[292,-302,-44]
function buildReel(){
 const base=group3(room,...reelBase),body=group3(base)
 shade(body,0,-2,0,157,116,.94)
 block(body,0,0,10,118,87,19,black3,5)
 block(body,0,0,18,114,84,10,tin,4)
 block(body,0,0,22,109,79,8,smoked,4)
 for(let x of [-47,47])for(let y of [-32,32])bolt3(body,x,y,26,.71)
 const cog=(x,y,r,n,c)=>{
   const wheel=group3(base,x,y,31)
   disk3(body,x,y,26,r+3,4,black3)
   disk3(wheel,0,0,0,r-1,6,c)
   for(let i=0;i<n;i++){
     let t=i*T/n
     block(wheel,cos(t)*r,sin(t)*r,0,5,3.5,5,c).rotation.z=t
   }
   disk3(wheel,0,0,3,r*.8,1,smoked)
   ring(wheel,0,0,4,r*.8,.9,c)
   for(let i=0;i<4;i++){
    let t=i*PI*.5
    block(wheel,cos(t)*r*.44,sin(t)*r*.44,4,r*.66,2.7,1.8,c).rotation.z=t
   }
   disk3(wheel,0,0,5,4,4,edge3)
   bolt3(wheel,0,0,7,.6)
   batch(wheel)
   return wheel
 }
 const big=cog(-19,1,26,20,brass3),little=cog(22,1,13,10,tin)
 const drum=group3(base,-19,1,36)
 disk3(drum,0,0,2,18,3,tin);disk3(drum,0,0,11,14.5,16,'#af211e')
 const thread=steel('#fe4335',.76,.08)
 for(let j=0;j<7;j++)ring(drum,0,0,4+j*2.2,14.3,1.28,thread,28)
 disk3(drum,0,0,19,18,2,edge3)
 disk3(drum,0,0,20,15,2,'#9f241c')
 ring(drum,0,0,21,14,1,brass3)
 block(drum,0,0,21,22,4.5,1.2,'#f1d6b9')
 bolt3(drum,0,0,22,1.25)
 block(body,-19,33,36,12,7,19,black3)
 disk3(body,-19,33,47,6,4,brass3)
 pipe(body,[[-35,2,50],[-24,28,49],[-19,33,49],[-22,42,39],[-22,44,6]],1.33,thread)
 let pawl=group3(base,43,13,33)
 block(pawl,-7,0,0,22,5,4,'#c24531',.8)
 bolt3(pawl,0,0,2,.84)
 const lamp=ball(base,28,-24,26,5,5,3,unlit('#86232b'))
 for(let i=0;i<4;i++)block(body,i*6+2,-24,26,3.4,10,2,edge3)
 batch(body);batch(drum)
 base.scale.setScalar(.84);reelBox={base,drum,big,little,pawl,lamp}
 placementShadow=shade(room,0,0,0,88,68,.68)
 placementShadow.visible=false
}
function reelPose(dt){
 const {base,drum,big,little,pawl,lamp}=reelBox
 base.visible=mode()==='work'&&focus<.91
 if(!base.visible)return
 drum.visible=stageLv(2)>0
 let active=heldItem?.snap&&drive().snap
 drumSpeed=lerp(drumSpeed,active?14*slingSpeed():0,1-exp(-dt*(active?17:10)))
 drumAngle+=dt*(drumSpeed+dialForce*.48+min(1,gainPerSec()))
 let t=ts-impactAt,settle=sin(clamp(t/.19)*PI)*.22
 let a=drumAngle-settle
 big.rotation.z=drum.rotation.z=a
 little.rotation.z=-a*2+PI/10
 pawl.rotation.z=.43+sin(a*20)*min(.14,drumSpeed*.008)+settle
 lamp.material.color.set(active||t<.22?'#ffe9ae':upgrades.some((_,i)=>canTune(i))?'#fc4234':'#2d151c')
}
const plushKind=i=>i===13||i===14||i===15||i===19
const paperKind=i=>i===0||i===8||i>=21
function settleMotion(id,age,node,pivot){
 // Flexible items compress briefly into the liner. Hard items rock about their base.
 if(age<0||age>.34)return
 let soft=plushKind(id),leaf=paperKind(id)
 let t=age/.34,decay=(1-t)**2,flex=sin(t*PI*3)*decay
 if(soft){
   pivot.scale.z*=1-.22*flex
   pivot.scale.x*=1+.07*flex
   pivot.rotation.y+=flex*.08
 }else{
   let f=t*PI*(leaf?3:5)
   node.z+=abs(sin(f))*decay*(leaf?1.4:3.2)
   pivot.rotation.x+=decay*sin(f)*(leaf?.18:.068)
 }
}
function targetShadow(){
 const h=hand?.carry?hand.item:heldItem?.id
 placementShadow.visible=false
 if(h==null||heldItem?.snap||stamped||focus>.15||!atDesk()||!onTable(pointer))return
 let [x,y]=targetPoint(h,placePoint(pointer))
 placementShadow.position.set(x,y,restHeight({x,y})+1.4)
 placementShadow.visible=true
}
