from playwright.sync_api import sync_playwright
import os
p = sync_playwright().start()
b = p.chromium.launch(executable_path=os.environ.get('PLAYWRIGHT_CHROMIUM', '/tmp/chromium' if os.path.isfile('/tmp/chromium') else None),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
page = b.new_page(viewport={'width':1280,'height':800})
page.on('console',lambda x:print(x.text[:2400]))
page.on('pageerror',lambda x:print('ERROR',x,x.stack))
