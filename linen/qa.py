# Exercise the same pointer paths that the bundled HTML receives. A fixed frame clock is
# used because the time available to a player must not depend on the speed of SwiftShader.
from look import *
errors=[]
page.on('pageerror',lambda x:errors.append(x))
def setup(touch=False):
 global finger
 finger=touch
def status():return ev('test.getState()')
def gethit(k):
 a=ev('test.snap.hits')
 pt=next((p[1:] for p in a if p[0]==k),None)
 assert pt and ev('''([x,y])=>x>=0&&y>=0&&x<innerWidth&&y<innerHeight''',pt),[k,pt,status(),a]
 return pt
def draw(t=0):
 ev('t=>{test.advanceTime(t);test.draw(t)}',t)
def point(x,y): return ev('p=>test.screen(...p)',[x,y])
def pixel(x,y): return ev('p=>test.toView(...p)',[x,y])
def clickat(p):
 if finger:page.touchscreen.tap(*p)
 else:page.mouse.click(*p)
def tap(k,wait=.02):
 clickat(gethit(k))
 draw(wait)
def drag(a,b,steps=5):
 if not finger:
  page.mouse.move(*a);page.mouse.down();page.mouse.move(*b,steps=steps);page.mouse.up()
 else:
  def evt(event,point):
   client.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':([] if event=='touchEnd' else [{'x':point[0],'y':point[1]}])})
  evt('touchStart',a)
  for k in range(steps):evt('touchMove',[x+(y-x)*(k+1)/steps for x,y in zip(a,b)])
  evt('touchEnd',b)
def state(m,p='',f=''):
 assert status()[:3]==[m,p,f],(status(),[m,p,f])
def check(expr):
 assert ev(expr),[expr,ev('test.snap'),status()]
def refill():
 page.reload();page.wait_for_function('window.test?.ready');state('title');tap('resume',1)
def clean(t):
 tap("towel",.1)
 drag(point(-372,-4),point(370,-4),9)
 draw(.92);check("test.c.clean&&test.c.linen==='bath'")
 tap('valve',.22)
 drag(pixel(391,520),pixel(618,520),6);drag(pixel(618,520),pixel(391,520),6)
 drag(pixel(391,520),pixel(618,520),6);drag(pixel(618,520),pixel(391,520),6)
 drag(pixel(391,520),pixel(618,520),6);drag(pixel(618,520),pixel(391,520),6)
 draw(.08);draw(1.1);draw(.87);check("test.c.linen==='case'")
 tap('case',.88);tap('pan'+str(0 if t==0 else 4),.14)
 drag(point(-281,-33),point(-281,11),3);draw(.27);check('test.c.step===1')
 tap('tint'+str(2+t));clickat(point(-269,-12.6));draw(.96)
 check('test.c.finished')
def story():
 tap('start')
 for j in range(6):
  state('intro');tap('intro');state('intro');tap('intro')
 state('brief');tap('brief',.25);state('work')
 tap('rule');state('work','rule');tap('dismiss')
 tap('ticket');state('work','ticket');tap('dismiss')
 clean(0);print('made up',status())
 tap('ticket');tap('look13',1.1)
 drag(gethit('piece13'),pixel(544,376));draw(1);draw(.6)
 check('test.c.placed[0]?.id===13')
 drag(gethit('inside13'),pixel(809,375));draw(.42)
 check('test.c.placed[0].x>0')
 tap('inside13');check('!test.c.placed.length')
 tap('turnLeft',1);tap('piece13',.98)
 assert status()[3]==13
 clickat(pixel(608,370));draw(.36)
 check('test.c.placed[0].id===13')
 print('moved',status())
 tap('turnRight',.94)
 for k in [0,1,2,6,8,18]:gethit('piece'+str(k))
 tap('turnRight',.98)
 for k in [16,5,20,21,22,23]:gethit('piece'+str(k))
 tap('piece21',1);clickat(pixel(884,473));draw(.35)
 check('test.c.placed.length===2')
 refill()
 check('test.c.finished&&test.c.placed.length===2&&test.c.placed[0].id===13')
 tap('seal',.38)
 check('test.snap.stamped')
 refill()
 check('test.st.total===1&&test.st.id===1&&!test.snap.stamped&&test.game().rows.length===1')
 print('resumed',status())
 tap('letter');state('work','letter');clickat(pixel(690,431));draw()
 clean(1);tap('seal',3)
 state('haunt');tap('call');state('report')
 check('test.game().named===2&&test.game().recovered===1')
 tap('heat');tap('home');state('home')
 tap('talk');state('home','','talk');tap('no');draw(2);tap('close')
 tap('radio');drag(pixel(1020,478),pixel(834,477),6);draw(.6);state('home','','heard')
 draw(2);tap('close');tap('log');state('home','record');tap('read');state('home','letter')
 clickat(pixel(437,322));draw()
 tap('sleep');state('sleep');draw(2);tap('wake');state('brief')
 check('test.game().bond===1&&test.game().heard[0]===0&&test.game().trace')
 tap('brief');tap('robot');tap('buy4');tap('dismiss')
 check('test.st.lev[4]===1')
 ev('for(let i=0;i<70;i++)test.advanceTime(.05)')
 draw(.84);check('test.c.clean')
 draw(200);state('timeout')
 tap('overtime');draw(200);state('report')
 tap('home');check('test.game().hours===1')
 tap('sleep');draw(2);tap('wake')
 tap('brief')
 ev('test.go("rule")');draw()
 tap('dismiss')
 print('overtime, hours and robot passed',status())
 ev('test.setDay(4)');draw();tap('brief');tap('ticket')
 check('!test.c.traced')
 drag(pixel(266,676),pixel(829,676),9)
 draw();check('test.c.traced')
 tap('dismiss');refill();check('test.c.traced')
 tap('pause');tap('title');tap('chapters')
 tap('rewind1');tap('rewind1');state('brief')
 print('chapter checkpoints, carbon transfer passed')
def mobile():
 global b,page,client,ev
 setup(True)
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2)
 page.on('pageerror',lambda x:errors.append(x))
 client=page.context.new_cdp_session(page);ev=page.evaluate
 page.goto('file://'+os.getcwd()+'/film.html');page.wait_for_function('window.test?.ready')
 tap('start');tap('briefSkip');tap('brief',.55)
 clean(0)
 tap('turnLeft',.95)
 tap('piece13',.95);clickat(pixel(588,376));draw(.5)
 check('test.snap.ok')
 tap('seal',3);check('test.st.total===1')
 tap('rule');tap('retire');state('report');tap('home');tap('talk');tap('yes');draw(2);tap('close');tap('sleep');state('sleep')
 print('touch portrait rotated, swipe, makeup, turn, pick and place, dispatch and Rima OK')
if __name__=='__main__':
 setup(False)
 start('film',960,587);story();page.close()
 mobile()
 assert not errors,errors
 b.close()
