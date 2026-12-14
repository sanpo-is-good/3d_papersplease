from browser import *
from pathlib import Path
import base64,time,sys
def shot(f):
 Path(f+'.jpg').write_bytes(base64.b64decode(ev('test.capture()')))
ev=page.evaluate
def start(name='test',w=1440,h=880):
 page.set_viewport_size(dict(width=w,height=h))
 page.goto('file://'+os.getcwd()+'/'+name+'.html')
 page.wait_for_function('window.test && test.ready',timeout=52000)
if __name__=='__main__':
 start()
 print(ev('test.snap'))
 shot('first')
 print('elapsed',ev('test.snap.ts'))
 b.close()
