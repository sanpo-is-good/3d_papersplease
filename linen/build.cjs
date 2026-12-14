const fs=require('fs'),esbuild=require('esbuild'),read=p=>fs.readFileSync(p,'utf8')
const test=process.argv.includes('--test'),film=process.argv.includes('--film')
let src=['base','script','characters','paper','spindle','work','campaign','console','desk','track','things','robot','tools3d','water','vanity','reel','station','blocks','play3d','press','screen','controls'].map(n=>read(n+'.js')).join('\n')
if(test||film)src+='\n'+read('debug.js')
if(film)src+='\n'+read('film.js')
if(film){
 src='let mm=0;'+src.replace('()=>performance.now()', '()=>mm*1000').replace('requestAnimationFrame(frame)','').replace('new (window.AudioContext||window.webkitAudioContext)()', 'new OfflineAudioContext(1,48000*65,48000)').replace('let base=audio.currentTime','let base=mm').replaceAll("let t=audio.currentTime","let t=mm").replace("if(audio.state==='suspended')audio.resume()","")
}
let js=esbuild.buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false,target:'es2020',minify:!(test||film),legalComments:'none'}).outputFiles[0].text
const data=Object.fromEntries(['figure'].map(n=>[n,fs.readFileSync('assets/'+n+'.webp').toString('base64')]))
data.rima=fs.readFileSync('assets/rima.png').toString('base64')
const all='/*\n'+read('three-LICENSE.txt')+'\n*/\nconst rawData='+JSON.stringify(data)+';\n'+js
fs.writeFileSync((film?'film':test?'test':'linen')+'.html',read('template.html').replace('/*GAME*/',()=>all.replace(/<\/script/ig,'<\\/script')))
