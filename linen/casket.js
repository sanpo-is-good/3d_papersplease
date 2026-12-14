import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const $=id=>document.getElementById(id),{sin,cos,PI,abs,sqrt,min,max,exp,atan2,hypot,floor}=Math,TAU=PI*2
const clamp=(v,l=0,h=1)=>min(h,max(l,v)),range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),lerp=(a,b,t)=>a+(b-a)*t
let seed=9137
function rand(a=0,b=1){seed=(1664525*seed+1013904223)>>>0;return a+(b-a)*seed/4294967296}
const clone=structuredCloneSafe
function structuredCloneSafe(v){return JSON.parse(JSON.stringify(v))}
function make(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn?.(c.getContext('2d',{willReadFrequently:true}),w,h);return c}
function rect(g,x,y,w,h,k,r=0,ed,s=2){g.beginPath();g.roundRect(x,y,w,h,r);paint(g,k,ed,s)}
function paint(g,k,e,s){if(k){g.fillStyle=k;g.fill()}if(e){g.strokeStyle=e;g.lineWidth=s;g.stroke()}}
function el(g,x,y,w,h,k,ed,s=2,a=0){g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);paint(g,k,ed,s)}
function path(g,ps,k,e,s=2){g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(k)g.closePath();paint(g,k,e,s)}
function line(g,p,col,s=2){path(g,p,null,col,s)}
function draw(g,d,f,e,s=2){let p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(e){g.strokeStyle=e;g.lineWidth=s;g.stroke(p)}}
function txt(g,x,y,t,n,k='#322530',family='serif',weight='bold',align='center'){
 g.font=weight+' '+n+'px '+family;g.fillStyle=k;g.textAlign=align;g.textBaseline='middle';g.fillText(t,x,y)}
function tf(g,x,y,a,f){g.save();g.translate(x,y);g.rotate(a);f();g.restore()}
function grain(g,q){let w=g.canvas.width,h=g.canvas.height,p=g.getImageData(0,0,w,h);for(let i=0;i<p.data.length;i+=4){let d=rand(-q,q);p.data[i]+=d;p.data[i+1]+=d;p.data[i+2]+=d}g.putImageData(p,0,0)}
function grad(g,x,y,w,h,...k){let f=g.createLinearGradient(x,y,w,h);k.forEach((c,i)=>f.addColorStop(i/(k.length-1),c));return f}
function rose(g,x,y,r,c){tf(g,x,y,-.1,()=>{for(let i=0;i<5;i++){g.rotate(TAU/5);el(g,0,-r*.52,r*.31,r*.52,c,'#37213299',r*.047)}el(g,0,0,r*.21,r*.21,'#c39361','#5b4144',1)})}
function star(g,x,y,r,k){path(g,range(8,i=>[x+cos(PI*i/4)*r*(i%2?.22:1),y+sin(PI*i/4)*r*(i%2?.22:1)]),k)}
function glow(g,x,y,r,col){let p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,col);p.addColorStop(1,col.slice(0,7)+'00');rect(g,x-r,y-r,r*2,r*2,p)}
const V=(...p)=>new T.Vector3(...p), distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),mid=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)],round3=Math.round
let scene
const illumination={value:new T.Vector3(1,1,.69)}
const group=(p,x=0,y=0,z=0)=>{let a=new T.Group();p?.add(a);a.position.set(x,-y,z);return a}
function material(c,alpha=false,lit=false){
 let props=c?.isTexture?{map:c}:{color:c}
 props.side=T.DoubleSide
 if(alpha)Object.assign(props,{transparent:true,alphaTest:.012,depthWrite:false})
 return lit?new T.MeshStandardMaterial({...props,roughness:.8}):new T.MeshBasicMaterial(props)
}
function texture(c){let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function surface(p,c,w,h,x,y,z,order=1,trans=true){
 let m=material(c?.isTexture?c:typeof c==='string'||typeof c==='number'?c:texture(c),trans)
 let q=new T.Mesh(new T.PlaneGeometry(w,h),m);p.add(q);q.position.set(x,-y,z);q.renderOrder=order
 return q
}
const silhouette=[[-494,87],[-305,190],[492,114],[492,-105],[-305,-189],[-494,-87]]
const rimZ=91
function insetHex(poly,d) {
 return poly.map(([x,y],i)=>{
 let a=poly[(i+poly.length-1)%poly.length],b=poly[(i+1)%poly.length]
 let s=distance(a,[x,y]),t=distance(b,[x,y])
 let n=[(y-a[1])/s,(a[0]-x)/s],m=[(b[1]-y)/t,(x-b[0])/t],q=d/(1+n[0]*m[0]+n[1]*m[1])
 return [x+(n[0]+m[0])*q,y+(n[1]+m[1])*q]
 })
}
function solidTone(col,map=null,gloss=0){
 let m=new T.MeshBasicMaterial({color:col,side:T.DoubleSide,map,vertexColors:false})
 m.userData.crafted=true
 m.customProgramCacheKey=()=>'lacquer'
 m.onBeforeCompile=sh=>{
 sh.uniforms.plate={value:gloss}
 sh.uniforms.switches=illumination
 sh.vertexShader='varying vec3 nn; varying vec3 tangentPos; varying vec3 relLocal;\n'+sh.vertexShader.replace('#include <project_vertex>',`
 nn=normalMatrix*normal;relLocal=position;
 #include <project_vertex>
 tangentPos=-mvPosition.xyz;`)
 sh.fragmentShader='uniform float plate;uniform vec3 switches;varying vec3 nn;varying vec3 tangentPos;varying vec3 relLocal;\n'+sh.fragmentShader.replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
 vec3 n=normalize(nn);
 if(n.z<0.)n=-n;
 vec3 l=normalize(mat3(viewMatrix)*vec3(-.28,.86,1.1));
 vec3 v=normalize(tangentPos);
 float t=dot(n,l);
 float br=clamp(.351+max(.0,t)*.544+n.y*.127-.1*n.x,.22,1.07);
 vec3 r=reflect(-v,n);
 float sharp=pow(max(.0,dot(normalize(v+l),n)),26.);
 float band=pow(max(.0,1.-abs(r.y-.38)),15.)+.7*pow(max(.0,1.-abs(r.x+.24)),18.);
 float rn=fract(sin(dot(floor(relLocal*2.),vec3(41.56,15.49,97.12)))*4096.);
 vec3 pale=vec3(.97,1.,.915);
 vec3 c=sRGBTransferOETF(gl_FragColor).rgb;
 float grainy=fract(52.982*fract(.06711*gl_FragCoord.x+.0058*gl_FragCoord.y));
 c*=br*(.895+.097*rn+.129*grainy)*pale;
 c+=vec3(1.,.88,.62)*plate*(sharp*.385+band*.385);
 gl_FragColor.rgb=sRGBTransferEOTF(vec4(c*(.67+.33*switches.z)*vec3(.98,.93,.87),1.)).rgb;`)
 }
 return m
}
function craft(parent,geom,mat,x=0,y=0,z=0){
 let o=new T.Mesh(geom,mat);parent.add(o);o.position.set(x,y,z);return o
}
function gridMesh(nx,ny,fn){
 let geo=new T.PlaneGeometry(1,1,nx,ny),p=geo.attributes.position
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)p.setXYZ(j*(nx+1)+i,...fn(i/nx,1-j/ny))
 geo.computeVertexNormals();return geo
}
function spool(parent,ps,r,mat,closed=false,steps=0){
 let c=new T.CatmullRomCurve3(ps.map(p=>V(...p)),closed,'centripetal')
 return craft(parent,new T.TubeGeometry(c,steps||max(10,ps.length*3),r,7,closed),mat)
}
function timber(){
 let m=make(1024,256,(g,w,h)=>{
 rect(g,0,0,w,h,grad(g,0,0,0,h,'#522129','#9e5350','#6a2f31','#803739','#311f27'))
 for(let j=0;j<2200;j++){
 let x=rand(-390,w),y=rand(0,h),len=rand(35,603)
 let pts=range(28,i=>{
 let a=x+i*len/27
 let t=3*sin(a*.014+y*.04)+1*sin(a*.046+y*.12)
 for(let k of [210,835])t+=8*exp(-(((a-k)/79)**2+((y-128)/53)**2))*sin(y*.082)
 return [a,y+t+rand(-.34,.34)]})
 line(g,pts,j%3?'#250d1252':'#ffd2952d',rand(.36,1.8))
 }
 for(let i=0;i<170;i++){let x=rand(0,w),y=rand(0,h);line(g,[[x,y],[x+rand(-22,46),y+rand(-5,4)]],'#ebc28062',rand(.21,1.2))}
 grain(g,9)})
 let t=texture(m);t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
function section(parent,poly,profile,defaultMat){
 let paths=profile.map(([d,z])=>insetHex(poly,d).map(p=>[...p,z]))
 for(let i=1;i<paths.length;i++){
 let mat=profile[i][2]||defaultMat,pt=[],uv=[]
 for(let j=0;j<poly.length;j++){
 let k=(j+1)%poly.length,a=paths[i-1][j],b=paths[i-1][k],c=paths[i][k],d=paths[i][j]
 let w=distance(a,b)/510
 pt.push(...a,...b,...d,...b,...c,...d);uv.push(0,0,w,0,0,1,w,0,w,1,0,1)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pt,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
 craft(parent,geo,mat)
 }
}
function layLinen(parent,inner,materials){
 let {binding,thread,silk}=materials
 for(let j=0;j<6;j++){
 const a=inner[j],b=inner[(j+1)%6],dx=b[0]-a[0],dy=b[1]-a[1],span=hypot(dx,dy),count=Math.round(span/14)
 function drape(u,v){
 const phi=(u*count+sin(u*29)*.044)*TAU+.55*cos(v*3+u*65)
 let f=sin(phi)+.35*sin(2*phi+.47),z=lerp(6,89,v)
 let billow=2+(.4+.6*sin(PI*v))*(5.3+3.1*f)+3.8*exp(-(((v-.86)/.064)**2))
 return [a[0]+dx*u+dy/span*billow,a[1]+dy*u-dx/span*billow,z+1.6*f*(1.-v)]
 }
 let geo=gridMesh(count*10,13,drape),col=[]
 for(let k=0;k<geo.attributes.uv.count;k++){
 let u=geo.attributes.uv.getX(k),v=geo.attributes.uv.getY(k)
 let t=.42+.46*v+.24*sin(u*count*TAU+.31+sin(u*65)*.4)
 col.push(t,t,t)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 craft(parent,geo,silk)
 let seam=(v,r,m)=>spool(parent,range(count*5+1,u=>drape(u/(count*5),v)),r,m,false,count*5)
 seam(.855,1.56,binding);seam(.90,.7,thread)
 }
}
export function nearFold(x,y){
 let front=189-abs(x+305)*(x< -305?.542:.105)
 let t=min(1,max(0,(-y/max(10,front)-.13)*4))
 return 27*t*t*(3-2*t)
}
function paddedBed(parent,inner){
 const bedTex=make(1984,792,(g,w,h)=>{
 rect(g,0,0,w,h,grad(g,0,0,w/2,h,'#341e2d','#69353a','#543039','#732f41','#2f1928'))
 for(let j=-1;j<11;j++)for(let i=-1;i<21;i++){
 let x=i*106+53*(j%2),y=j*92+25
 line(g,[[x,y],[x+53,y+92],[x,y+184],[x-53,y+92],[x,y]],'#170f15aa',4.4)
 line(g,[[x,y+4],[x+53,y+96],[x,y+188],[x-53,y+96],[x,y+4]],'#ecaa863f',2.6)
 glow(g,x,y,28,'#16050ef6');el(g,x,y,5,5,'#af7961','#140914',2)
 }
 grain(g,13)})
 let cushion=solidTone('#fcf7fa',texture(bedTex),.03)
 let bed=gridMesh(169,92,(u,v)=>{
 let x=992*(u-.5),y=396*(v-.5)
 let w=abs(x+305),front=x< -305?189-w*.542:189-w*.105,back=x< -305?190-w*.54:190-w*.095
 let dist=min(front+y,back-y,494+x,492-x)
 let dz=abs(sin((u*1984+(1-v)*792*53/92)*PI/106)*sin((u*1984-(1-v)*792*53/92)*PI/106))
 return [x,y,(dist<22?-29:15+4.3*dz+nearFold(x,y))-3*exp(-((y/56)**2))]
 })
 let valid=[],idx=bed.index.array,pos=bed.attributes.position
 for(let i=0;i<idx.length;i+=3)if(pos.getZ(idx[i])+pos.getZ(idx[i+1])+pos.getZ(idx[i+2])>-85)valid.push(idx[i],idx[i+1],idx[i+2])
 bed.setIndex(valid)
 craft(parent,bed,cushion)
 // Puffed taffeta pillow and piped seam.
 let pillow=solidTone('#c6afa3',null,.16),hem=solidTone('#efcfab',null,.19)
 function puff(u,v){
 let x=2*u-1,y=2*v-1,k=max(0,(1-x*x)*(1-y*y))
 return [-295+110*x*(1-.112*y*y)+6*y,89*y*(1-.145*x*x)-6,19+18*Math.pow(k,.48)+1.6*cos(26*y+3*x)*Math.pow(abs(x),5)]
 }
 craft(parent,gridMesh(64,48,puff),pillow)
 let ps=[]
 for(let i=0;i<4;i++)for(let k=0;k<20;k++){let t=k/20;ps.push(puff(...[[t,0],[1,t],[1-t,1],[0,1-t]][i]))}
 spool(parent,ps,1.8,hem,true)
}
function chest(){
 const prev=seed
 let wood=solidTone('#c3aea0',timber(),.125),dark=solidTone('#30171e',null,.061),walnut=solidTone('#752c2d',null,.15)
 let band=solidTone('#bf864d',null,.66),brass=solidTone('#eab676',null,.68),shadowBrass=solidTone('#875126',null,.4)
 let binding=solidTone('#63342c',null,.04),thread=solidTone('#e4b07e',null,.3),silk=solidTone('#a58186',null,.18)
 silk.vertexColors=true
 let carcase=group(scene);carcase.name='Mortised casket'
 const outline=silhouette
 let poly=(ps,z,mat)=>craft(carcase,new T.ShapeGeometry(new T.Shape(ps.map(p=>new T.Vector2(...p)))),mat,0,0,z)
 poly(insetHex(outline,6),-39,dark)
 let trace=make(1200,574,g=>{
 g.translate(600,287);g.scale(1,-1);g.shadowBlur=23;g.shadowColor='#030108';g.shadowOffsetX=5;g.shadowOffsetY=11
 path(g,insetHex(outline,-10),'#09030c');g.shadowBlur=47;path(g,outline,'#0c0509')
 })
 let contact=surface(carcase,trace,1200,574,0,0,-40,3);contact.material.userData.crafted=true
 // Plain boards with two inset catches. Keep the long faces quiet.
 section(carcase,outline,[[6,-41],[-2,-37,dark],[-3,-30,walnut],[0,-26,dark],[0,69,wood],[-2,74,walnut],[-3,78,dark],[-3,80,band],[-2,84,walnut],[0,89,wood],[3,91,wood],[24,91,wood],[25.5,91,band],[28,91,walnut],[30,88,wood],[30,4,binding],[30,-32,dark]],wood)
 for(let i of [1,3]){
 let a=outline[i],b=outline[i+1],p=group(carcase)
 p.position.set(a[0],a[1],0);p.rotation.z=atan2(b[1]-a[1],b[0]-a[0])
 for(let f of [.2,.8]){
 let x=distance(a,b)*f
 craft(p,new RoundedBoxGeometry(32,3.3,29,1,1.1),shadowBrass,x,1.6,60)
 craft(p,new RoundedBoxGeometry(22,4.8,21,1,1),band,x,3.1,60)
 craft(p,new RoundedBoxGeometry(14,4.7,6,1,.8),dark,x,4,58)
 }}
 let inner=insetHex(outline,30)
 paddedBed(carcase,inner)
 layLinen(carcase,inner,{binding,thread,silk})
 let bins=new Map()
 carcase.updateWorldMatrix(true,true)
 carcase.traverse(q=>{
 if(!q.isMesh||q.material.map&&q.material.transparent)return
 // Reused rosettes must keep their original local vertices for every instance.
 let geo=q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone()
 if(!bins.has(q.material))bins.set(q.material,[])
 bins.get(q.material).push([q,geo.applyMatrix4(q.matrixWorld)])
 })
 for(let [m,ls] of bins){
 if(ls.length<2)continue
 let geo=mergeGeometries(ls.map(([q,g])=>{if(!m.map)g.deleteAttribute('uv');q.removeFromParent();return g}))
 craft(carcase,geo,m)
 }
 seed=prev
}
function inlaid(){
 let wood=timber().image
 return make(2120,912,(g,w,h)=>{
  g.translate(w/2,h/2);g.scale(2,-2)
  path(g,silhouette,'#632d28');g.clip()
  for(let j=0;j<5;j++)g.drawImage(wood,-508,-211+j*86,1018,87)
  for(let [d,c] of [[2,'#241623'],[6,'#e3ae65'],[9,'#552728'],[16,'#9e5434'],[19,'#241322'],[22,'#dfaa63'],[24,'#542639'],[39,'#30161a'],[41,'#ecc789'],[44,'#4b262a']]){
   let t=insetHex(silhouette,d);t.push(t[0]);line(g,t,c,d===24?24:3)
  }
  let ps=insetHex(silhouette,29)
  for(let i=0;i<6;i++){
   let a=ps[i],b=ps[(i+1)%6],count=round3(distance(a,b)/32)
   for(let j=0;j<count;j++){
    let [x,y]=mid(a,b,j/count)
    tf(g,x,y,atan2(b[1]-a[1],b[0]-a[0]),()=>{
     draw(g,'M-14 0 Q-5 -6 0 0 Q5 6 15 0',null,'#e5b269',1.2)
     el(g,4,-3,4.8,1.7,'#de9e52',null,0,-.41);el(g,-4,3,4.8,1.7,'#f4c376',null,0,-.41)
    })
   }
   rose(g,...a,9,'#f0c180')
  }
  tf(g,-74,0,.018,()=>{
   for(let sign of [-1,1])tf(g,0,0,sign<0?PI:0,()=>{
    draw(g,'M46 0 Q126 47 197 0 Q255 -28 349 0',null,'#461e22',5)
    draw(g,'M46 0 Q126 47 197 0 Q255 -28 349 0',null,'#d69d5a',2.2)
    for(let j=0;j<16;j++)tf(g,90+j*15,20*cos(.025*(j*15-34)),j%2?.78:-.78,()=>{
     el(g,11,0,14.1,4.4,j%2?'#f5cd83':'#dfa65f','#693526',1)
    })
    rose(g,206,2,19,'#f3d2a0');rose(g,346,1,11,'#d7a061')
   })
   el(g,0,0,73,73,'#45212e','#ffce81',2.4)
   el(g,0,0,67,67,'#642937','#b97345',1.7)
   for(let i=0;i<12;i++){g.rotate(PI/6);el(g,0,-38,9,25,i%2?'#dc9655':'#f3c979','#492923',1.3)}
   rose(g,0,0,30,'#f5e3bf')
  })
  grain(g,12)
 })
}
export function makeCase(){
 scene=new T.Group()
 chest()
 let lid=group(scene)
 let wood=solidTone('#9f6853',null,.1),band=solidTone('#a16131',null,.5),brass=solidTone('#deab60',null,.72),dark=solidTone('#241719',null,.1)
 let shape=new T.Shape(silhouette.map(([x,y])=>new T.Vector2(x,y)))
 craft(lid,new T.ExtrudeGeometry(shape,{depth:20,bevelEnabled:true,bevelSize:4,bevelThickness:5,bevelSegments:3}),wood)
 section(lid,silhouette,[[-4,2],[-5,6,band],[-5,9,dark],[-4.6,12,brass],[-4.5,16,wood]],wood)
 let top=surface(lid,inlaid(),1060,456,0,0,25.4,1,false)
 top.material.color.set('#ab9081');top.material.alphaTest=.4
 lid.visible=false
 return {body:scene,lid}
}
