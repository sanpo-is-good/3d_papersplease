from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
files=['README.md','linen.html','template.html','package.json','package-lock.json','build.cjs','three-LICENSE.txt','browser.py','look.py','film.py','qa.py','release.py','routes.py','visitors.py','touch_test.py','pack.py']
files+=[str(f) for f in sorted(Path().glob('*.js'))]+[str(f) for f in sorted(Path('assets').glob('*')) if f.is_file()]
with ZipFile('linen-source.zip','w',ZIP_DEFLATED,compresslevel=8) as z:
 for f in files:z.write(f,'linen/'+f)
with ZipFile('linen-source.zip') as z:
 assert z.testzip() is None
 for f in files:assert z.read('linen/'+f)==Path(f).read_bytes()
 print('verified',len(files))
