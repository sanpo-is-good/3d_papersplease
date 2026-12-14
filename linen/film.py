from look import *
import subprocess
start('film',936,572)
n=ev('showcase.filmScript()')
fps=ev('showcase.fr')
print(n,fps)
if 'dry' in sys.argv:
 print(ev("""n=>{let a=[],prev='';for(let i=0;i<n;i++){let v=JSON.stringify(showcase.advance(i,true));if(v!==prev){a.push([i,v]);prev=v}}return a}""",n))
 b.close()
 quit()
Path('frames').mkdir(exist_ok=True)
t=time.time()
for i in range(n):
 data=ev('showcase.advance('+str(i)+')')
 Path('frames/%04d.jpg'%i).write_bytes(base64.b64decode(data))
 if i%40==0:print(i,round(time.time()-t,2),ev("[test.st.total,test.c.clean,test.c.finished,test.c.step]"))
print('end',ev('[test.st.total,test.mode(),test.game().named]'))
assert ev("test.st.total===2&&test.mode()==='sleep'&&test.game().named===2")
Path('sfx.raw').write_bytes(base64.b64decode(ev('showcase.exportAudio()')))
b.close()
subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate',str(fps),'-i','frames/%04d.jpg','-f','f32le','-ar','48000','-ac','1','-i','sfx.raw','-shortest','-frames:v',str(n),'-vf','format=yuv420p','-c:v','libx264','-crf','21','-maxrate','5400k','-bufsize','7600k','-threads','6','-preset','fast','-movflags','+faststart','-af','volume=1.85','-c:a','aac','-b:a','128k','linen.mp4'],check=True)
