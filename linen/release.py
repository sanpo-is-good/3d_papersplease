from browser import *
errors=[];requests=[]
page.on('pageerror',lambda e:errors.append(str(e)))
page.on('request',lambda req:requests.append(req.url))
page.set_viewport_size(dict(width=864,height=528))
page.goto('file://'+os.getcwd()+'/linen.html')
page.wait_for_function("document.getElementById('wait').hidden",timeout=65000)
assert page.evaluate("!window.test&&!window.showcase&&!!document.getElementById('world').getContext('webgl2')&&document.scripts.length===1")
key='dawn.story.3'
def saved():return page.evaluate("JSON.parse(localStorage.getItem('"+key+"'))")
def wait(expr):
 page.wait_for_function("()=>{let s=JSON.parse(localStorage.getItem('"+key+"'));return s&&("+expr+")}",timeout=60000)
def frames(n=2):
 page.evaluate('''n=>new Promise(r=>{function step(){n--;if(n<=0)r();else requestAnimationFrame(step)}requestAnimationFrame(step)})''',n)
def settle(n=8,ms=1030):
 # Changes of view take real time. Wait for both frame delivery and camera travel.
 page.evaluate('''([n,ms])=>new Promise(r=>{const t=performance.now();function step(now){if(--n<=0&&now-t>ms)r();else requestAnimationFrame(step)}requestAnimationFrame(step)})''',[n,ms])
def inspect_scene(name):
 print(name, page.evaluate("document.querySelector('#play').style.cursor"), saved()['job'])
 if os.environ.get('DAWN_CAPTURE')=='1':page.screenshot(path=name+'.png')
def tap(x,y):
 page.mouse.click(.6*x,.6*y)
 frames()
tap(1070,800);tap(218,524)
wait("s.story.phase==='intro'")
tap(1275,50)
wait("s.story.phase==='brief'&&s.story.slow")
tap(1206,779)
wait("s.story.phase==='work'")
page.keyboard.down("Space")
wait('s.job?.step===2')
page.keyboard.up("Space")
settle()
inspect_scene('before_turn')
page.keyboard.press("ArrowLeft")
settle()
inspect_scene('looking_left')
tap(366,498)
settle()
inspect_scene('holding')
tap(650,409)
settle(4,440)
inspect_scene('placed_item')
page.keyboard.press("Enter")
frames(2)
print('after pressing',saved()['total'], saved()['job'])
wait('s.total===1')
wait('!s.story.pending')
d=saved()
assert d['total']==1 and d['id']==1 and d['recent'][0][1]==[13],d
assert len(requests)==1,requests
assert not errors,errors
print('release pass',d['cash'],d['recent'],len(requests),'local file only')
b.close()
