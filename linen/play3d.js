let timeView=0,focus=0,faceLock=0,camTilt=0,camPan=0,camScale=1,camTargetX=0,camTargetY=0,camTargetScale=1
let currentDrawn,bookCash=-1,ticketFull,handleTime=0,faceCursor,renderWidth,renderHeight,viewportRatio
function figureZ(x,y){
 let bump=(a,b,c,d)=>exp(-(((x-a)/c)**2+((y-b)/d)**2))
 return 23+18*bump(-302,2,108,90)+32*bump(-296,4,64,58)+29*bump(-129,0,114,55)+24*bump(16,0,89,58)+16*bump(166,0,145,39)+14*bump(314,0,69,29)
}
function paintFigure(c){
 const dress=clothPalette(c.p.coat),old=g
 g=dressing.getContext('2d')
 g.clearRect(0,0,1728,677)
 g.save();g.translate(864,338);g.scale(2.04,2.04)
 g.save();g.translate(-34,-6);g.rotate(-PI/2);g.scale(.828,.871);g.translate(-950,-557)
 g.drawImage(dress,725,102,450,910)
 // All faces, strands and seams are the same original drawing. Powder and lip tint go onto the drawing, not the HUD.
 if(c.clean){
 g.save();g.beginPath();g.ellipse(958,268,48,28,.015,0,T);g.clip()
 for(let j=0;j<2;j++)if(c.cheeks[j]){
 g.save();g.globalAlpha=ease((ts-c.powderAt[j]+.033)/.19)
 let x=j?980:933
 let shade=pressedColors[c.blush]||'#ffdbc9'
 glow(x,273,24,shade+(c.p.recipe[0]===1?'ed':'a1'),16)
 glow(x,271,17,shade+(c.p.recipe[0]===1?'a9':'52'),11)
 glow(x,270,13,'#ffe3ce76',5)
 if(c.p.recipe[0]===1)for(let k=0;k<5;k++)line([[x-8+k*4,273],[x-11+k*4,277]],'#b5615126',.91)
 g.restore()
 }
 let used=c.p.recipe.slice(0,c.step)
 if(used.includes(4))floret(931,275,6.4,'#b86833',5)
 if(used.includes(2)||used.includes(3))at(958.8,288.1,.01,()=>{
  g.globalAlpha=ease((ts-c.lastStep+.041)/.169)
  glow(0,-.6,10,'#bc4647ca',5)
  draw('M-7 -1.7 Q-3 -3.6 0 -2.1 Q3 -3.3 7 -1.7 Q.4 4.9 -7 -1.7',used.includes(3)?'#70274d':'#bd382c')
  draw('M-6.6 -1.78 Q0 -.42 6.4 -1.71',null,'#601d2a',.78)
  oval(.84,.5,1.92,.48,'#fad0b2')
 })
 g.restore()
 }
 g.restore()
 g.globalCompositeOperation='source-atop'
 if(!c.clean)g.drawImage(c.dirt,-467,-172)
 g.restore()
 g=old;skinMap.needsUpdate=true;c.update=c.clean&&(ts-max(...c.powderAt)<.21||ts-c.lastStep<.19)
}
function loadFigure(){
 dressing=surface(1728,677);skinMap=map3(dressing)
 skinMap.generateMipmaps=false;skinMap.minFilter=THREE.LinearFilter;skinMap.anisotropy=1
 const geo=new THREE.PlaneGeometry(1728/2.04,677/2.04,108,54),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,figureZ(pos.getX(i),pos.getY(i)))
 geo.computeVertexNormals()
 let mat=unlit('#eedcc6',{map:skinMap,alphaTest:.21,side:THREE.DoubleSide})
 mat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 vFig; varying vec3 vNor;\n'+shader.vertexShader.replace('#include <project_vertex>','vFig=position;vNor=normal;\n#include <project_vertex>')
 shader.fragmentShader='varying vec3 vFig; varying vec3 vNor;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 norm=normalize(vNor);
 float curve=clamp(dot(norm,normalize(vec3(-.36,.51,1.))),.0,1.);
 float shade=(.49+.53*curve)*(1.-.32*smoothstep(28.,134.,abs(vFig.y)))*(1.-.21*smoothstep(225.,410.,abs(vFig.x)));
 outgoingLight*=shade;
 outgoingLight+=vec3(.03,.026,.019)*pow(max(0.,dot(norm,normalize(vec3(-.1,.26,1.)))),33.);
 #include <opaque_fragment>`)
 }
 patient=mesh3(carrier,geo,mat)
 let shadeMat=unlit('#060609',{map:skinMap,transparent:true,opacity:.85,depthWrite:false,alphaTest:.035})
 let sh=mesh3(carrier,geo,shadeMat,5,-6,-7)
 sh.renderOrder=2
 for(let [x,y,z,w,h] of [[-296,0,38,230,169],[-70,-2,19.8,446,198],[228,0,20,422,98]]){
 shade(carrier,x,y,z,w,h)
 }
}
function makeFilm(){
 frameTex=new THREE.WebGLRenderTarget(2,2,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true})
 frameTex.depthTexture=new THREE.DepthTexture(2,2,THREE.UnsignedIntType)
 const scene=new THREE.Scene(),eye=new THREE.OrthographicCamera(-1,1,1,-1,0,2)
 const material=new THREE.ShaderMaterial({
 uniforms:{raw:{value:frameTex.texture},zBuf:{value:frameTex.depthTexture},size:{value:new THREE.Vector2(1,1)},time:{value:0},iris:{value:1},setID:{value:0}},
 depthWrite:false,depthTest:false,
 vertexShader:`varying vec2 uvF;void main(){uvF=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 uniform sampler2D raw,zBuf;uniform vec2 size;uniform float time,iris,setID;
 varying vec2 uvF;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float l(vec3 c){return dot(c,vec3(.29,.58,.13));}
 float z(vec2 uv){return texture2D(zBuf,uv).x;}
 vec3 press(float n){
  vec3 i=vec3(.032,.027,.071),d=vec3(.119,.097,.194),p=vec3(.233,.21,.36),v=vec3(.355,.33,.512),a=vec3(.568,.522,.68),b=vec3(.78,.706,.808),cream=vec3(1.,.903,.832);
  if(n<.08)return i;if(n<.17)return d;if(n<.27)return p;if(n<.37)return v;
  if(n<.51)return a;if(n<.68)return b;return cream;
 }
 void main(){
  vec2 px=1./size,p=uvF-.5,uv=.5+p*(1.+(setID==0.?.068:.032)*dot(p,p));
  vec2 cell=floor(gl_FragCoord.xy);
  float grain=hash(cell);
  float grit=hash(floor(cell*.55));
  float stipple=fract((cell.x+cell.y*2.)*.25);
  vec2 q=uv+px*(.14*sin(cell.yx*.057)+.22*(grit-.5));
  vec2 u=vec2(px.x,0.),v=vec2(0.,px.y);
  vec3 src=texture2D(raw,q).rgb;
  float b=z(q);
  float dz=max(max(z(q+u),z(q-u)),max(z(q+v),z(q-v)))-b;
  float edge=smoothstep(.014,.045,dz/max(.0003,1.-b));
  float thin=max(max(l(texture2D(raw,q+u).rgb),l(texture2D(raw,q-u).rgb)),max(l(texture2D(raw,q+v).rgb),l(texture2D(raw,q-v).rgb)))-l(src);
  float line=smoothstep(.12,.43,thin);
  vec3 c=sRGBTransferOETF(vec4(src,1.)).rgb;
  float n=l(c);
  float textureNoise=(stipple-.38)*.038+(grain-.49)*.029+(grit-.5)*.019;
  vec3 outC;
  if(setID==0.){
   float value=n*.93+.04*sqrt(n);
   vec3 ink=press(value+textureNoise);
   float hot=smoothstep(.045,.255,c.r-max(c.g,c.b)*.98)*(1.-smoothstep(.42,.75,c.g));
   vec3 red=(c.r+textureNoise<.24)?vec3(.15,.046,.112):(c.r+textureNoise<.43)?vec3(.44,.089,.174):(c.r+textureNoise<.64)?vec3(.802,.128,.197):vec3(1.,.265,.227);
   ink=mix(ink,red,hot);
   vec3 light=vec3(.987,.887,.822);
   ink=mix(ink,light,smoothstep(.62,.92,n)*.72);
   outC=mix(ink,c,.14);
   float glass=smoothstep(.035,.26,c.g-c.r)*.35;
   outC=mix(outC,vec3(n*.97,n*.95,n*1.21),glass);
  }else{
   outC=floor(24.*c+vec3(.56+textureNoise*9.))/24.;
   outC=max(outC,vec3(.032,.026,.063));
  }
  outC=mix(outC,vec3(.024,.016,.052),max(edge*.94,line*.77));
  float pressNoise=grain<.039?.56:grain>.965?1.17:1.;
  float screen=1.-.061*step(.8,fract((cell.x+cell.y)*.3333333));
  outC*=pressNoise*screen;
  outC+=.038*(grain-.47)+.026*(grit-.49);
  outC*=1.-.23*smoothstep(.18,.52,dot(p,p));
  gl_FragColor=vec4(max(outC,vec3(.02,.016,.039))*iris,1.);
 }`
 })
 scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material));postFX={scene,eye,uniforms:material.uniforms}
}
function viewSize(){
 if(!renderer)return
 // Native low-resolution render with a fixed upper cost. Text uses an independent, high-DPI layer.
 let s=min(1.5,1080/vw,660/vh,max(1,devicePixelRatio||1))
 renderWidth=round(s*vw);renderHeight=round(s*vh)
 renderer.setSize(renderWidth,renderHeight,false);frameTex.setSize(renderWidth,renderHeight)
 postFX.uniforms.size.value.set(renderWidth,renderHeight)
 camera.aspect=vw/vh
 viewportRatio=(vh/unit)/H
 camera.updateProjectionMatrix()
}
function initWorld(){
 renderer=new THREE.WebGLRenderer({canvas:$('world'),antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true})
 room=new THREE.Scene();room.background=new THREE.Color('#060a0b')
 camera=new THREE.PerspectiveCamera(42,vw/vh,4,3900)
 camera.up.set(0,0,1)
 cast=new THREE.Raycaster()
 const light=new THREE.HemisphereLight(0xaac9c5,0x855139,1.24);light.position.set(0,100,500);room.add(light)
 at3(room,new THREE.PointLight(0xe5ffe3,246000,934,1.96),-92,224,336)
 at3(room,new THREE.PointLight(0xfa4523,63700,431,1.96),468,235,112)
 at3(room,new THREE.PointLight(0xffd28d,88000,648,1.96),-20,-280,292)
 buildDesk();loadFigure();prepareTools();cosmeticTools();seeded(1281,washstand);makeFilm();viewSize();cameraPose(0)
}
function cameraPose(dt){
 const c=current,k=1-exp(-dt*(hand?.look?22:8.4*slingSpeed()))
 let sinkView=mode()==='work'&&!stamped&&!c.finished&&atBath(c)
 let want=mode()==='work'&&c.clean&&!sinkView&&!stamped&&!autoWorks(7)&&!c.finished&&!heldItem
 if((want||sinkView)&&!hand?.look)homeView()
 bathCam=clamp(bathCam+(sinkView?1:-1)*dt/.6)
 casePan=clamp(casePan+(c.linen==='case'||want?1:-1)*dt/.59)
 if(stamped)homeView()
 camPan=lerp(camPan,camTargetX,k)
 camTilt=lerp(camTilt,camTargetY,k);camScale=lerp(camScale,camTargetScale,k)
 if(abs(camTargetX-camPan)<.0001)camPan=camTargetX
 let a=abs(angleFix(camPan)),front=ease((a-.045)/1.15)
 let u=clamp(focus+(want&&a<.32&&botJob?.kind!==4?1:-1)*dt/.52)
 if(handleTime===0&&want)u=1
 if(c.finished&&ts-c.made<.20&&focus>.93)u=1
 focus=u;u=ease(u)
 let px=pointer[0]<0?0:clamp((pointer[0]-W/2)/(W*.5),-1,1),py=pointer[1]<0?0:clamp((pointer[1]-H*.5)/(H*.5),-1,1)
 if(!panel&&!hand&&!stamped&&!heldItem){
  faceLock=lerp(faceLock,px,k*.32);timeView=lerp(timeView,py,k*.32)
 }
 let theta=lerp(.805,.386,front)-camTilt-.004*timeView
 let yaw=camPan+.005*faceLock
 let f=V3(sin(yaw)*cos(theta),cos(yaw)*cos(theta),-sin(theta))
 let origin=V3(0,eyeY,lerp(800,582,front))
 let close=V3(-266,-20,63).add(V3(253*sin(.05)*cos(1.19),-253*cos(.05)*cos(1.19),253*sin(1.19)))
 let basinView=ease(bathCam),trayView=ease(casePan),angle=1.01
 let center=V3(lerp(-24,112,trayView),-304,-12)
 let washEye=center.clone().add(V3(-4,-cos(angle)*242,242*sin(angle)))
 camera.position.copy(origin.lerp(washEye,basinView).lerp(close,u))
 f.lerp(center.sub(washEye).normalize(),basinView)
 f.lerp(V3(-sin(.05)*cos(1.19),cos(.05)*cos(1.19),-sin(1.19)),u)
 camera.lookAt(camera.position.clone().add(f))
 camera.fov=2*Math.atan(lerp(.362,.375,front)*viewportRatio*lerp(camScale,1,u))*180/PI
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
}
function project3(x,y,z){
 let p=V3(x,y,z).project(camera),scale=1
 for(let i=0;i<4;i++)scale=1/(1+.017*scale*scale*(p.x*p.x+p.y*p.y))
 return [((p.x*scale+1)*.5*vw-sx)/unit,((1-p.y*scale)*.5*vh-sy)/unit]
}
function ray(p){
 let x=(p[0]*unit+sx)/vw*2-1,y=1-(p[1]*unit+sy)/vh*2,f=1+.017*(x*x+y*y)
 cast.setFromCamera(new THREE.Vector2(x*f,y*f),camera)
 return cast
}
function rayXY(p,z=38){
 let q=ray(p).ray,v=V3()
 if(q.intersectPlane(new THREE.Plane(V3(0,0,1),-z),v))return [v.x,-v.y]
 return [1e4,1e4]
}
function touch3(p){
 let v=ray(p).intersectObject(patient,false)[0]?.point
 return v?[v.x,-v.y]:rayXY(p,49)
}
function toScreen([x,y]){return project3(x,-y,figureZ(x,-y))}
function bindMaps(){
 const c=current
 if(currentDrawn!==c){
 currentDrawn=c;ticketFull=makeTicket(c)
 let t=tagPaper.material.map;t.image=ticketFull;t.needsUpdate=true

 }
 if(bookCash!==state.cash){
 bookCash=state.cash;let t=logbook.material.map;t.image=bookCover();t.needsUpdate=true
 }
 if(c.update)paintFigure(c)
}
function refreshScene(dt){
 postFX.uniforms.setID.value=0;bindMaps();cameraPose(dt);ghostPose();studioPose(dt);poseTools(dt)
 let c=current
 moveLine();renderPieces();targetShadow();reelPose(dt);laundryPose(dt);robotPose();showPalette();updateGarden()
 let on=canStamp()
 let dark=mode()==='haunt'
 postFX.uniforms.iris.value=dark?.61+.047*sin(ts*7):max(.73,1-(S()?.infra||0)*.045)
 redButton.position.z=-3-(stamped?12*(1-ease(closing/.58)):0)+(seen('seal')?1.6:0)
 let lit=on?1:seen('seal')?.68:.47
 redButton.face.material.color.setRGB(lit,lit,lit)
 focusLamp.material.opacity=on?.205+.03*sin(ts*3):.005
 clockPose()
 fanWheel.rotation.z=-ts*1.32
 coolHalo.material.opacity=.33+.014*sin(ts*4.4)+.024*sin(ts*11.1)
 redHalo.material.opacity=.64+.022*sin(ts*2.18)
 tagPaper.material.color.setScalar(seen('ticket')?.96:.67)
 logbook.material.color.setScalar(seen('book')?1:.72)
 postFX.uniforms.time.value=ts
 renderer.setRenderTarget(frameTex);renderer.render(room,camera);renderer.setRenderTarget(null)
 renderer.render(postFX.scene,postFX.eye)
}
