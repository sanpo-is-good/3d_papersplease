// All positions in the workshop use a 1440 × 880 frame, including when held sideways.
const $=id=>document.getElementById(id),cv=$('play'),stage=$('stage'),display=cv.getContext('2d',{alpha:true})
const {min,max,floor,round,ceil,abs,sin,cos,PI,sqrt,exp,log,pow,hypot}=Math,T=2*PI
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(x,y,v)=>x+(y-x)*v,ease=t=>(t=clamp(t),t*t*(3-2*t)),now=()=>performance.now(),date=()=>Date.now()
const serif='"Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif',sans='"Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif',mono='"Courier New",monospace'
const A={},W=1440,H=880,sep='#241c1d',cream='#efd9b6',gold='#dfb87b',iron='#111617',white='#f0ead7',rust='#9e4936'
let g=display,seed=13676,unit=1,sx=0,sy=0,vw,vh,rotated=false,dpr=1,ready=false,grainTile,grainFull
const rng=(a=0,b=1)=>a+(b-a)*((seed=seed*16807%2147483647)/2147483647)
const pick=a=>a[floor(rng(0,a.length))],R=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function seeded(n,f){let s=seed;seed=abs(floor(n))%2147483645+1;rng();rng();let v=f();seed=s;return v}
function surface(w,h,f){
 let out=document.createElement('canvas');out.width=w;out.height=h
 if(f){let old=g;g=out.getContext('2d',{willReadFrequently:true});f(g,w,h);g=old}
 return out
}
function at(x,y,angle,fn,sc=1,sy=sc){g.save();g.translate(x,y);if(angle)g.rotate(angle);g.scale(sc,sy);fn();g.restore()}
function opacity(a,f){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);f();g.restore()}
function shadow(blur=12,dy=5,color='#050308e5'){g.shadowBlur=blur;g.shadowOffsetY=dy;g.shadowColor=color}
function resetShadow(){g.shadowColor='#0000';g.shadowBlur=0;g.shadowOffsetY=0}
function grad(x,y,X,Y,...colors){
 let q=g.createLinearGradient(x,y,X,Y)
 colors.forEach((c,i)=>q.addColorStop(i/(colors.length-1),c));return q
}
function tone(y,h,...colors){return grad(0,y,0,y+h,...colors)}
function paint(c,s,w=1,path){
 if(c){g.fillStyle=c;path?g.fill(path):g.fill()}
 if(s){g.strokeStyle=s;g.lineWidth=w;path?g.stroke(path):g.stroke()}
}
function box(x,y,w,h,c,r=0,s,l=1){
 if(!r&&!s){g.fillStyle=c;g.fillRect(x,y,w,h);return}
 g.beginPath();if(r)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);paint(c,s,l)
}
function oval(x,y,w,h,c,s,l=1,ang=0){g.beginPath();g.ellipse(x,y,w,h,ang,0,T);paint(c,s,l)}
function draw(d,c,s,w=1){paint(c,s,w,new Path2D(d))}
function line(ps,col,w=1){g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));paint(null,col,w)}
function path(ps,c,s,w){g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();paint(c,s,w)}
function glow(x,y,r,a,h=r){
 at(x,y,0,()=>{let b=g.createRadialGradient(0,0,0,0,0,r);b.addColorStop(0,a);b.addColorStop(1,a.slice(0,7)+'00');box(-r,-r,2*r,2*r,b)},1,h/r)
}
function written(str,x,y,size,c=cream,al='center',font=serif,bold=false,w=1600){
 g.fillStyle=c;g.font=(bold?'bold ':'')+size+'px '+font;g.textAlign=al;g.textBaseline='middle';g.fillText(str,x,y,w)
}
function image(a,x,y,w,h){g.drawImage(a,x-w/2,y-h/2,w,h)}
function flecks(x,y,w,h,n,lo=1.4){
 for(let j=0;j<n;j++){
 let u=rng(x,x+w),v=rng(y,y+h)
 box(u,v,rng(.3,lo*1.6),rng(.22,lo),j%3?'#120b1044':'#ffe6b53a')
 }}
function wear(x,y,w,h,n=66){
 for(let j=0;j<n;j++){
 let u=rng(x,x+w-18),v=rng(y,y+h)
 line([[u,v],[u+rng(1,18),v+rng(-1.6,1.6)]],j%3?'#190f1238':'#ffeec137',rng(.4,1.4))
 }}
function fit(){
 const w=innerWidth,h=innerHeight;rotated=h>w;vw=rotated?h:w;vh=rotated?w:h
 stage.style.width=vw+'px';stage.style.height=vh+'px'
 stage.style.transform=rotated?'translateX('+w+'px) rotate(90deg)':'none'
 dpr=min(devicePixelRatio||1,2.8,2496/vw,1750/vh)
 cv.width=round(vw*dpr);cv.height=round(vh*dpr)
 unit=min(vw/W,vh/H);sx=(vw-W*unit)/2;sy=(vh-H*unit)/2
 display.setTransform(dpr*unit,0,0,dpr*unit,dpr*sx,dpr*sy)
}
const relative=e=>[(rotated?e.clientY:e.clientX)-sx,(rotated?vh-e.clientX:e.clientY)-sy].map(a=>a/unit)
const viewXY=(x,y)=>rotated?[vh-y*unit-sy,x*unit+sx]:[x*unit+sx,y*unit+sy]
const tiny=v=>v>=1e15?(v/1e12).toPrecision(3)+'兆':v>=1e12?(v/1e12).toFixed(1)+'兆':v>=1e8?(v/1e8).toFixed(1)+'億':v>=1e5?(v/1e4).toFixed(1)+'万':String(floor(v))
function money(v){return '¥ '+tiny(v)}
function cut(i){return String(i).padStart(2,'0')}
// Tactile audio. The cloth, latch, steel roller and two stamps have different resonances.
let audio,rustle,master,noiseTime=-1,brushTime=-1
function initSound(){
 if(state.mute)return
 try{
 if(!audio){
 audio=new (window.AudioContext||window.webkitAudioContext)()
 master=audio.createGain();master.gain.value=.64;master.connect(audio.destination)
 rustle=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);let d=rustle.getChannelData(0)
 seeded(126,()=>{for(let j=0;j<d.length;j++)d[j]=rng(-1,1)})
 startRoomTone()
 }if(audio.state==='suspended')audio.resume()
 }catch(_){}
}
function fx(tag,i=0){
 if(!audio||state.mute||!master||document.hidden)return
 let base=audio.currentTime
 function pulse(f,a,d,t=0,end=f,noise=0){
 let src=noise?audio.createBufferSource():audio.createOscillator(),out=src,bus=audio.createGain(),s=base+t
 if(noise){src.buffer=rustle;out=audio.createBiquadFilter();out.type='bandpass';out.Q.value=noise;out.frequency.setValueAtTime(f,s);out.frequency.exponentialRampToValueAtTime(end,s+d);src.connect(out)}
 else{src.type='sine';src.frequency.setValueAtTime(f,s);src.frequency.exponentialRampToValueAtTime(end,s+d)}
 bus.gain.setValueAtTime(.0001,s);bus.gain.exponentialRampToValueAtTime(a,s+min(.016,d*.12));bus.gain.exponentialRampToValueAtTime(.0001,s+d)
 out.connect(bus);bus.connect(master);src.start(s);src.stop(s+d+.02)
 }
 if(tag==='fold'){
   pulse(1015,.24,.30,0,257,.53);pulse(171,.07,.21,.05,97)
 }else if(tag==='valve'){
   pulse(564,.098,.126,0,224);pulse(2672,.175,.119,.02,1732,2.6)
 }else if(tag==='squeeze'||tag==='swish'){
   pulse(875,.25,.32,0,324,.82);pulse(2040,.19,.197,.045,642,1.32)
   if(tag==='squeeze')for(let j=1;j<=5;j++)pulse(532+j*80,.042,.122,j*.078,1390)
 }else if(tag==='openCase'){
   pulse(274,.144,.132,0,116);pulse(1774,.158,.126,.031,692,1.3);pulse(968,.05,.16,.08,663)
 }else if(tag==='uncap'){
   pulse(530,.088,.13,0,109);pulse(850,.074,.17,.036,1327)
 }else if(tag==='dab'||tag==='dry'){
   pulse(tag==='dry'?234:1340,.19,.14,0,342,.99)
 }else if(tag==='run'){
  let a=[261.63,329.63,392,493.88,587.33][i]||392
  let t=base-(window.__rattle??-1)<.038?.031:0
  window.__rattle=max(base,window.__rattle||0)+.027
  t=clamp(window.__rattle-base,0,.132)
  pulse(a,.082,.158,t,a*1.001);pulse(2*a,.022,.104,t+.005,a*1.95);pulse(1813,.095,.056,t,813,2.3)
 }else if(tag==='cog'){
  pulse(784,.052,.236,.114);pulse(988,.044,.31,.184);pulse(1568,.015,.272,.189)
 }else if(tag==='latch'){
  pulse(160,.159,.084,0,60);pulse(1713,.3,.16,.015,273,1.44)
  pulse(392,.064,.135,.092);pulse(587,.061,.191,.139);pulse(784,.058,.255,.187)
 }else if(tag==='voice'){pulse(424+i*33,.016,.056,.003,296+i*37);pulse(1192,.036,.049,0,576,1.3)}else if(tag==='echo'||tag==='outage'){
 for(let j=0;j<4;j++){pulse(93+j*2.7,.063,1.9,j*.1,48+j*7);pulse(1980,.052,.7,j*.14,477,1.1)}
 if(tag==='echo'){pulse(371,.052,2,.13,478);pulse(377,.046,2,.12,480)}
 }else if(tag==='warm'||tag==='sleep'){
 let chord=tag==='warm'?[196,293.66,369.99]:[220,329.63,493.88,369.99,293.66]
 chord.forEach((f,j)=>{pulse(f,.07,2.2,j*.24,f-.7);pulse(f*2,.017,1.57,j*.24,f*2.02)})
 }else if(tag==='tune'){
 pulse(1520,.33,.44,0,323,1.1);pulse(440+i*3,.047,.22,.049,410+i*3)
 }else if(tag==='rub'){
 if(base-brushTime<.049)return;brushTime=base
 pulse(1160+i*150,.249,.165,0,354,1.12);pulse(432,.1,.21,.009,931,.9)
 }else if(tag==='puff'){
 pulse(760+i*32,.36,.205,.002,222,.55);pulse(173,.066,.115,.017,130)
 }else if(tag==='rouge'){
 pulse(1210,.25,.28,.01,543,1.53);pulse(544,.058,.23,.026,482)
 }else if(tag==='water'){
 pulse(2500,.23,.4,0,516,.43);pulse(610,.056,.12,.04,1311);pulse(478,.044,.104,.125,1050)
 }else if(tag==='grain'){
 if(base-noiseTime<.03)return;noiseTime=base
 pulse(218+i*41,.09,.123,.003,421+i*51);pulse(2172,.124,.087,0,1086,2)
 }else if(tag==='ready'){
 pulse(513,.084,.28,0,633);pulse(1026,.044,.226,.014,1280);pulse(3500,.09,.16,0,1456,.94)
 }else if(tag==='lift'){
  pulse(1350,.084,.088,.003,655,1.25)
 }else if(tag==='reel'){
  let u=1/(1+(i-1)*.2)
  pulse(240,.042,.44*u,0,690,2.7)
  for(let j=0;j<7;j++){
    let t=(j*.044+j*j*.003)*u
    pulse(1117+j*51,.122,.04,t,492,2.4)
    pulse(364+j*23,.029,.063,t,173)
  }
 }else if(tag==='land'){
  // Felt bed under all objects. Transients differ by the kind of thing put down.
  pulse(149,.097,.15,.002,74)
  if(plushKind(i)){
   pulse(560,.229,.239,0,188,.67);pulse(123,.073,.214,.018,86)
  }else if(i===1||i===2||i===20){
   let f=i===1?1250:i===2?887:640
   pulse(f,.043,.25,0,f*.997);pulse(1.503*f,.03,.322,.021,1.493*f)
   pulse(2133,.192,.103,0,1011,1.83)
   if(i===1)pulse(1510,.035,.259,.094,1497)
  }else if(i===5){
   pulse(902,.058,.333,.003,896);pulse(2267,.028,.279,0,2260);pulse(324,.068,.14,.046,176)
  }else if(paperKind(i)){
   pulse(2114,.16,.12,0,731,1.17);pulse(i>=21?1042:1960,.104,.179,.059,690,1.36)
  }else if(i===17){
   pulse(244,.128,.194,0,93);pulse(526,.216,.126,.017,163,.9);pulse(1342,.133,.193,.028,1428,1.72)
  }else if(i===16){
   pulse(191,.127,.14,.006,94);pulse(112,.046,.176,.078,98)
  }else{
   pulse(312,.104,.097,0,132);pulse(993,.205,.087,.002,402,1.85)
   pulse(504,.063,.061,.059,372);pulse(1421,.15,.074,.061,708,2.12)
  }
 }else if(tag==='place'){
 pulse(209,.167,.134,0,114);pulse(890,.25,.127,0,688,1.82);pulse(1364,.051,.173,.022)
 }else if(tag==='press'){
 pulse(153,.401,.26,0,53);pulse(341,.31,.185,0,89,.58);pulse(2167,.166,.13,.026,1025,1.5)
 pulse(299,.16,.209,.075,75)
 }else if(tag==='close'){
 pulse(264,.26,.31,0,61,.9);pulse(103,.24,.32,0,42);pulse(853,.16,.109,.031,140);pulse(1654,.04,.25,.062,1327)
 }else if(tag==='roll'){pulse(328,.205,min(1.7,moveDuration*.72),0,89,1.45);pulse(92,.091,min(1.55,moveDuration*.66),0,56)
 for(let a=0;a<12;a++)pulse(614,.125,.088,moveDuration*.052*a,212,1.8)
 }else if(tag==='tape'){
 // A distant whistle. Seven small ticks in the tape noise, then two empty doors.
 pulse(1860,.054,2.76,0,1430,.78)
 pulse(865,.022,.53,.06,913);pulse(1740,.009,.45,.055,1825)
 for(let j=0;j<7;j++)pulse(2104,.044,.054,.44+.169*j,1070,1.7)
 for(let j of [1.62,2.23]){
  pulse(861,.17,.36,j,280,1.3);pulse(156,.082,.21,j+.18,74);pulse(1675,.09,.16,j+.2,659,.91)
 }
 }else if(tag==='clock'){
 pulse(1541,.11,.14,0,373,1.2);pulse(203,.083,.19,0,144)
 }else if(tag==='upgrade'){pulse(560,.145,.23);pulse(840,.092,.399,.076);pulse(1120,.071,.29,.11);pulse(365,.242,.16,.01,196,1.4)}
 else if(tag==='paper'){pulse(1655,.25,.291,0,1077,1);pulse(521,.179,.27,.04,1198,1.2)}
 else{pulse(552,.1,.139,0,301);pulse(2024,.22,.069,.002,785,1)}
}
// A wall transformer, water on the roof, and the narrow hiss of the loose tape.
let weatherBus,signalBus,lineHum,noiseFilter,airState=''
function roomTone(){
 if(!audio||!master||!weatherBus)return
 let place=mode(),isTuner=folio==='radio',brush=isTuner?round(abs(radioDial-night().band)):0
 let dark=S()?.infra||0,code=[place,state.mute,folio,visible,dark,brush].join('/')
 if(code===airState)return
 airState=code
 let t=audio.currentTime
 let rain=place==='work'?.022:place==='sleep'?.063:place==='home'?.051:.039
 let active=visible&&!state.mute,station=place==='work'||place==='haunt'
 master.gain.setTargetAtTime(active?.70:0,t,.039)
 weatherBus.gain.setTargetAtTime(rain,t,.43)
 lineHum.gain.setTargetAtTime(station?.012:folio==='heard'?.009:.001,t,.29)
 signalBus.gain.setTargetAtTime(isTuner?.016+.06*clamp(brush/25):folio==='heard'?.013:0,t,.071)
 noiseFilter.frequency.setTargetAtTime(680+min(2470,brush*61),t,.06)
}
function startRoomTone(){
 let node=()=>{let a=audio.createGain();a.gain.value=0;a.connect(master);return a}
 weatherBus=node();signalBus=node();lineHum=node()
 let band=(target,hz,q,rate)=>{
  let n=audio.createBufferSource();n.buffer=rustle;n.loop=true;n.playbackRate.value=rate
  let f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=hz;f.Q.value=q
  n.connect(f);f.connect(target);n.start();return f
 }
 band(weatherBus,1430,.48,.757);band(weatherBus,610,.98,.383)
 noiseFilter=band(signalBus,1500,1.43,.928)
 for(let v of [54.3,54.59,110.1]){
  let t=audio.createOscillator();t.frequency.value=v;t.connect(lineHum);t.start()
 }
 roomTone()
}
