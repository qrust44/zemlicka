import sys; sys.path.insert(0,'.')
from art3 import build
t=open('index3.tpl.html').read()
t=t.replace('{ART}',build()).replace('{LOGO}',open('logo.frag').read()).replace('{VIEWER}',open('viewer.frag').read())
open('/home/user/zemlicka/index.html','w').write(t)
