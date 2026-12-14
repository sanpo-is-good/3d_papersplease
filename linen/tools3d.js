// Tools sit on the ray from the player's hand. A separate soft contact mark lies on the work.
let brushTip,toolsGroup,wipe3,puff3,brush3,toolShadow,finger=false,pressure=0,drift=0,lastToolX=-200
function prepareTools(){
 toolsGroup=group3(room)
 toolShadow=shade(room,0,0,0,117,87,.82);toolShadow.renderOrder=6
 wipe3=group3(toolsGroup);puff3=group3(toolsGroup);brush3=group3(toolsGroup)
 const linen=surface(488,354,()=>{
 box(0,0,488,354,tone(0,354,'#857861','#d1c1a3','#ded6c1','#b5a281','#8c826e'))
 for(let i=0;i<488;i+=3)box(i,0,1,354,'#31261c42')
 for(let i=0;i<354;i+=3)box(0,i,488,1,'#f8e3bb65')
 for(let i of [12,17,21])box(i,i,488-2*i,354-2*i,null,7,'#4b4b3de3',2)
 for(let i=0;i<3;i++)box(34+6*i,0,3,354,'#8e1a36ee')
 glow(267,211,174,'#4c443b88',123);glow(169,147,137,'#4537276b',79)
 for(let i=0;i<370;i++){
 let x=rng(62,408),y=rng(68,272)
 oval(x,y,rng(.3,6),rng(.3,3),i%5?'#251d1934':'#d4bd9470',null,1,rng(-2,1))
 }
 flecks(0,0,488,354,12490,1.28);grainMap(21)
 })
 for(let i=0;i<3;i++){
 let geom=new THREE.PlaneGeometry(76,56,27,20),v=geom.attributes.position
 for(let k=0;k<v.count;k++){
  let x=v.getX(k),y=v.getY(k)
  let z=3*cos(x*.21+y*.099)+3.3*sin(y*.24+.06*x)+.9*cos(y*.7)+.5*sin(x*.814-y*.18)
  v.setXYZ(k,x+sin(y*.19)+cos(y*.11)*3,y+sin(x*.28)*1.4,z*.62+4*cos(y*.04)*cos(x*.07)+i*3.6+.7)
 }
 geom.computeVertexNormals()
 let mat=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:1,map:map3(linen),color:i===2?'#ded7cc':'#8d8170'})
 if(i===2){
  mat.ash={value:0}
  mat.onBeforeCompile=shader=>{
    shader.uniforms.ash=mat.ash
    shader.fragmentShader='uniform float ash;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     vec2 p=vMapUv*6.;
     float a=sin(p.x*3.3+p.y)*.18+cos(p.x+p.y*6.4)*.18+.57;
     a+=.2*fract(sin(dot(floor(p*43.),vec2(12.98,48.2)))*4201.);
     diffuseColor.rgb*=1.-.85*smoothstep(a-.38,a+.23,ash)*clamp(ash*3.,0.,1.);
    `)
  }
 }
 mesh3(wipe3,geom,mat,-i,1.4*i,1).rotation.z=i*.045
 }
 // Silk ribbon across a pressed velvet puff, with the seam remaining visible in profile.
 const soft=steel('#dab487',.93,.025),cord=steel('#775333',.78,.06)
 disk3(puff3,0,0,1,8.3,2.1,soft,8.1)
 ring(puff3,0,0,1.3,8.2,.24,cord)
 ball(puff3,0,0,2,8.25,8.25,1.33,soft)
 let strap=surface(336,120,()=>{
 box(0,0,336,120,tone(0,120,'#542d20','#a45b37','#b77b4a','#753724','#42170f'))
 for(let j of [9,16,106,112])box(0,j,336,2,'#e0b172')
 for(let i of [105,168,231])floret(i,61,i===168?25:16,'#edbf73',6)
 grainMap(19)
 })
 block(puff3,0,0,3.31,16.7,5.4,.85,cord,.42)
 label(puff3,strap,0,0,3.8,16.6,5.24,{color:'#dfcba7'})
 // Bristles, brass ferrule, incised bands and a tapered lacquer handle.
 let tip=group3(brush3);tip.rotation.order='ZXY';tip.rotation.z=-.89;tip.rotation.y=.99
 brushTip=disk3(tip,0,0,2.15,1.68,4.3,steel('#9f241d',.52,.05),.14,20)
 disk3(tip,0,0,5.46,1.74,2.4,steel('#51281d',.65,.04),1.68,20)
 disk3(tip,0,0,11,1.94,9.4,brass3,1.84,20)
 for(let z of [6.66,7.6,13.5,14.5])ring(tip,0,0,z,1.94,.14,smoked,16)
 disk3(tip,0,0,40,1.56,49,steel('#642b21',.28,.47),2.07,20)
 for(let z of [16,17,25,62])ring(tip,0,0,z,z<26?2:1.57,.19,brass3,20)
 ball(tip,0,0,64,1.54,1.54,1.57,brass3)
}
function poseTools(dt){
 const c=current
 let p=pointer,auto=c.autoPos
 let step=!c.clean?0:[2,3].includes(c.tint)?2:c.tint===4?3:1
 if(auto)p=toScreen(c.autoPos)
 if(!c.clean&&c.linen==='held'&&!hand&&!auto&&(!onTable(p)||finger))p=toScreen([-228,-51])
 if(c.finished&&ts-c.made<.14)p=toScreen(c.tint===4?blossomPoint:step===2?lipPoint:cheekPoints[1])
 const usable=auto||(c.clean?c.linen==='paint'&&c.tint>=0:c.linen==='held')
 const visible=usable&&!heldItem&&atDesk()&&!botJob&&!stamped&&!panel&&!hand?.look&&!hand?.dragItem&&(!c.finished||ts-c.made<.14)&&
 (auto||hand?.wipe||(!c.clean&&c.linen==='held')||(!finger&&pointer[0]>-100&&!hit(p)&&onTable(p)))&&
 (step===0||focus>.83||!!auto)&&(!step||hand?.stage!==-1)
 toolsGroup.visible=toolShadow.visible=!!visible
 if(!visible){pressure=0;lastToolX=p[0];return}
 let down=!!hand?.wipe||!!auto
 let k=1-exp(-dt*28)
 pressure=lerp(pressure,down?1:0,k)
 drift=lerp(drift,clamp((p[0]-lastToolX)/56,-1,1),k)
 lastToolX=p[0]
 let [x,y]=touch3(p),z=figureZ(x,-y)
 let bump=step===0?8:step===1?3.3:3
 let lift=step===0?8:step===1?2:.85
 let height=z+bump+(1-pressure)*lift
 if(c.finished)height+=5*ease((ts-c.made)/.16)
 let a=rayXY(p,height)
 toolsGroup.position.set(a[0],-a[1],height)
 toolShadow.position.set(x+1,-y-1,z+1.9)
 toolShadow.material.opacity=(.53+.33*pressure)
 toolShadow.scale.setScalar(step===0?1.05:step===1?.24:.087)
 wipe3.visible=step===0;puff3.visible=step===1;brush3.visible=false
 lipTool.visible=step===2;stampTool.visible=step===3
 lipTool.rotation.z=.14*drift+.12*pressure
 lipWax.color.set(c.tint===3?'#972657':'#fb3937')
 puff3.children[0].material.color.set(pressedColors[c.pan]||'#f5c998')
 wipe3.rotation.set(.13+.03*sin(ts*23)*pressure,drift*.17,.26-drift*.146)
 wipe3.scale.set(1+min(1.45,L(0)*.18+stageLv(0)*.19),1+min(1.32,L(0)*.17+stageLv(0)*.17),1-pressure*.38)
 puff3.rotation.set(-.085,.1,.39-.18*pressure)
 puff3.scale.set(1+pressure*.063,1+pressure*.063,1-pressure*.36)
 brush3.rotation.z=.088*pressure+.09*drift
 brushTip.material.color.set(c.tint===3?'#652041':'#9f241d')
}
