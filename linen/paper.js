let tokens=[]
function brass(x,w){return grad(x,0,x+w,0,'#482a24','#a87748','#f1d59b','#a1713b','#5c362a','#e4c087','#563429')}
function bolt(x,y,s=1){
 at(x,y,(x*.645+y*.143)%PI,()=>{
 oval(0,1,6.7,6.7,'#0b090d')
 oval(0,0,5.06,4.98,tone(-5,10,'#dfca95','#735f4b','#4c4339'),'#110f15')
 box(-4,-.76,8,1.5,'#191617');box(-3,1,6,.8,'#d9b28088')
 },s)
}
function housing(x,y,w,h,col='#313f3d',corner=8){
 box(x-1,y+7,w+2,h,'#06090b',corner,'#020406',2.3)
 box(x,y,w,h,tone(y,h,'#958773','#384340','#252c2d','#72634f'),corner,'#100e15',2)
 box(x+3,y+3,w-6,h-7,tone(y,h,col,'#161d1e'),max(1,corner-2),'#16191c',2)
 box(x+7,y+7,w-14,h-15,null,max(1,corner-4),'#a8a07a60',1)
 wear(x+7,y+8,w-14,h-14,41);flecks(x+7,y+8,w-13,h-14,w*h*.029,1.57)
 for(let a of [x+15,x+w-15])for(let b of [y+14,y+h-15])bolt(a,b,.93)
}
function lamp(x,y,r,on,color='#f4b352'){
 oval(x,y+1,r+4,r+4,'#131514','#93745a',1.4)
 oval(x,y-1,r+1,r+1,'#03080a','#090609',2)
 oval(x,y,r,r,tone(y-r,r*2,...(on?[color,'#fff6bd',color]:['#49453b','#34352e','#181816'])),'#29161a',1)
 if(on)glow(x,y,r*3.8,color+'95')
 oval(x-r*.2,y-r*.4,r*.48,r*.196,on?'#fffbd9':'#c5c5a247')
}
function gear(x,y,r,angle,col){
 at(x,y,angle,()=>{
 for(let j=0;j<9;j++){g.rotate(T/9);box(-r*.115,-r,r*.23,r*.37,col,1)}
 oval(0,0,r*.694,r*.694,null,col,r*.32);oval(0,0,r*.31,r*.31,null,col,r*.13)
 })
}
function flower(x,y,r,hue){
 let colors=[['#a59580','#fff8dd','#e5ceb3'],['#883e35','#f28f71','#b94540'],['#5b4658','#bb9ca9','#8c748e']][hue%3]
 at(x,y,x*1.13,()=>{
 for(let b=0;b<2;b++)for(let i=0;i<13;i++){
 let a=(i+.5*b)*T/13,l=(1-b*.27)*(.97+.11*cos(a*11))
 at(0,0,a,()=>{
 draw('M0 0 Q-11 -17 -5 -27 Q-1 -33 4 -27 Q11 -15 0 0',tone(-27,22,colors[1],colors[2],colors[0]),'#251420ac',.78)
 line([[0,-6],[1,-23]],'#52222555',.6)
 },l)
 }
 oval(0,0,6.2,6.2,'#c18b4d','#754031',.8)
 for(let j=0;j<14;j++)oval(4.8*cos(j*2.4),4.8*sin(j*2.4),1.6,1.6,j%2?'#f2cb78':'#643928')
 },r/30)
}
const below=[6,6,8,4,12,36,7,6,5,6,9,9,4,63,51,54,26,32,25,15,47,30,30,30]
function makeTokens(){
 const temp=surface(88,88)
 for(let j=0;j<24;j++)tokens[j]=temp
}
function token(i,x,y,w,rot=0,cast=true){
 at(x,y,rot,()=>{if(cast)shadow(6,4,'#0a0710db');image(tokens[i],0,0,w,w)})
}
function makeTicket(c){
 let p=c.p
 return surface(840,632,()=>{
 g.scale(2,2)
 box(3,9,412,302,'#8c6b4e',3,'#221918',3)
 box(2,5,410,302,tone(4,300,'#d6b887','#ead7b2','#dcc199'),2,'#51392c',2)
 for(let j=0;j<9;j++)oval(13,25+j*33,4,4,'#4c382a')
 line([[24,7],[24,307]],'#9a5548')
 for(let y of [57,112,162,244])line([[27,y],[398,y]],'#865d409b',1.6)
 if(S()&&deltaMark(p))written('△',278,35,25,'#9b2e1c','center',serif,true)
 written('納 棺 票',38,35,23,'#633428','left',serif,true)
 written('No.'+String(p.id+1).padStart(5,'0'),388,35,22,'#574533','right',mono,true)
 written(p.name,38,85,33,'#271c15','left',serif,true,153)
 written(p.age+' 歳',217,88,18,'#684b36','center',serif,true)
 written(p.trait,389,85,27,'#893526','right',serif,true)
 written('化粧',41,136,20,'#89543c','left',serif,true)
 written(p.recipe.map(i=>pigments[i]).join(' → '),386,136,24,'#42251d','right',serif,true,282)
 written('品',42,202,22,'#89543c','left',serif,true)
 for(let j=0;j<p.need.length;j++)token(p.need[j],110+j*88,203,80,-.08,false)
 line([[265,173],[265,232]],'#84623c88')
 token(p.bloom+21,351,203,69,0,false)
 written('花',293,202,18,'#684430','center',serif,true)
 written(p.note,39,273,20,'#342521','left',serif,true,352)
 wear(18,8,385,287,102);flecks(3,10,402,291,2161,1.3)
 box(167,0,86,26,brass(167,86),3,'#342216',2)
 for(let x of [178,241])bolt(x,13,.9)
 })
}
