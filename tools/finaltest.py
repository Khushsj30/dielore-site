from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
from functools import partial
import os,sys
prefix=os.environ.get('SITE_PATH','')
class Static(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
 def translate_path(self,path):
  # SITE_PATH=/dielore-site serves dist under a repository path, as GitHub Pages does.
  return super().translate_path(path[len(prefix):] if path.startswith(prefix+'/') else '/missing')
 def copyfile(self,*a):
  try:super().copyfile(*a)
  except (BrokenPipeError,ConnectionResetError):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Static,directory='dist'))
Thread(target=srv.serve_forever,daemon=True).start()
offline=len(sys.argv)>1
base=Path(sys.argv[1]).resolve().as_uri() if offline else 'http://127.0.0.1:%d%s/'%(srv.server_port,prefix)
with sync_playwright() as pw:
 b=pw.chromium.launch(**({'executable_path':os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {'channel':'chrome'}),args=['--mute-audio','--disable-background-networking']+(['--disable-webgl'] if offline else ['--enable-unsafe-swiftshader','--use-angle=swiftshader']))
 p=b.new_page(viewport={'width':1380,'height':846})
 p.set_default_timeout(45000)
 errors=[]
 p.on('console',lambda m:errors.append(m.text[:150]) if m.type=='error' and ('security policy' in m.text.lower() or 'refused to' in m.text.lower()) else None)
 p.on('pageerror',lambda e:errors.append(str(e)[:120]))
 p.on('response',lambda r:errors.append(r.url[:110]) if r.status>=400 else None)
 def size(w,h=844):p.set_viewport_size({'width':w,'height':h})
 def snap(n):
  p.evaluate('document.fonts.ready')
  p.wait_for_timeout(550)
  p.screenshot(path='tools/'+n+'.jpg',type='jpeg',quality=90)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),n
  print(n,flush=True)
 def goto(slug):
  p.goto(base+('#/' if offline else '')+slug+('/' if slug and not offline else ''),wait_until='load')
  p.wait_for_timeout(440)
 def click(sel):p.locator(sel).first.click()
 if not offline:
  # Every page must be readable on a phone before any script runs.
  plain=b.new_context(java_script_enabled=False,viewport={'width':375,'height':812}).new_page()
  for slug,words in {'':'Failing test in','how-it-works':'From one signal','demo':'See the evidence','benchmark':'What it doesn’t show','open-source':'What we’re','founder':'Hi, I’m Khush','design-partners':'Where does a pilot run?'}.items():
   plain.goto(base+slug+('/' if slug else ''))
   assert words in plain.locator('#root').inner_text(),slug
   if not slug:
    box=plain.locator('.proof').bounding_box()
    assert box['y']+box['height']<812,box
    plain.screenshot(path='tools/no-script-mobile.jpg',type='jpeg',quality=90)
 goto('')
 if not offline:p.locator('.live canvas').wait_for()
 snap('start')
 if not offline:
  for w,h in [(1280,640),(1280,720),(1380,846),(1920,1000)]:
   size(w,h);p.wait_for_timeout(500)
   proof=p.locator('.proof').bounding_box();bar=p.locator('.baseline').bounding_box();title=p.locator('.copy .kicker').first.bounding_box()
   if proof['y']+proof['height']>bar['y'] or title['y']<p.locator('header').bounding_box()['height']:errors.append(['hero overlap',w,h,proof,title['y'],bar['y']])
   p.screenshot(path='tools/hero-%d-%d.jpg'%(w,h),type='jpeg',quality=80)
  size(1380,846)
 assert not p.locator('.foot-nav').count()
 click('.layer-control')
 p.wait_for_timeout(800)
 for i,word in enumerate(['logic','signal','pins']):
  p.locator('.layer-choices button').nth(i).click()
  assert word in p.locator('.layer-note p').inner_text()
 snap('opened')
 click('.layer-control')
 p.wait_for_timeout(700)
 if not offline:
  p.locator('.rail button').nth(3).click();p.wait_for_timeout(1400)
  snap('stack')
 click('.group-more')
 assert 'pop_fifo' in p.locator('dialog.group-dialog[open]').inner_text()
 snap('reason')
 p.keyboard.press('Escape')
 p.locator('.counts button').nth(8).click()
 assert 'load_store_unit' in p.locator('.counts dd').last.inner_text()
 p.locator('.lab').scroll_into_view_if_needed()
 p.locator('.modes button').last.click()
 p.locator('input[type=range]').press('End')
 assert p.locator('output').all_inner_texts()==['1','0']
 snap('lab')
 click('.withdraw button')
 assert 'unconfirmed' in p.locator('.case-body:visible').inner_text().lower()
 click('.withdraw button')
 for name in ['founder','benchmark','open-source','design-partners','how-it-works','demo']:
  goto(name)
  snap(name)
  if name=='design-partners':
   assert 'mailto:dielore.hq@gmail.com?' in p.locator('.pilot .action').first.get_attribute('href')
   from urllib.parse import urlparse,parse_qs
   body=parse_qs(urlparse(p.locator('.pilot .action').first.get_attribute('href')).query)['body'][0]
   print(repr(body))
   assert body.startswith('Hello team,') and 'Our current verification flow:' in body and '[Your name]' in body and 'Phone' not in body
   click('summary');p.fill('input[name=email]','invalid');assert p.locator('input:invalid').count()==1
   assert all(words in p.locator('.where').inner_text() for words in ['hosted model','whole RTL files','saved in full'])
  if name=='open-source':assert 'What we’re building for.' in p.locator('h1').inner_text().replace('\n',' ')
  if name=='benchmark':assert p.locator('main .pending').count()==1 and p.locator('.observed').bounding_box()['y']<p.locator('.planned').bounding_box()['y']
 size(390)
 p.emulate_media(reduced_motion='reduce')
 p.locator('.log button').last.click()
 p.wait_for_timeout(720)
 snap('review-mobile')
 assert p.locator('.source').bounding_box()['y']<650
 goto('')
 p.locator('.simple').wait_for()
 snap('mobile')
 click('.layer-control')
 p.locator('.layer-choices button').nth(1).click()
 p.locator('.figure').scroll_into_view_if_needed()
 snap('mobile-layers')
 click('.layer-control')
 print('height',p.evaluate('document.body.scrollHeight'),flush=True)
 click('.hero .actions button')
 for _ in range(60):
  if p.locator('video').evaluate('el=>el.currentTime')>.1:break
  p.wait_for_timeout(200)
 else:raise AssertionError(('playback',errors))
 p.keyboard.press('Escape')
 for w in [360,768,1024]:
  size(w)
  p.wait_for_timeout(350)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),w
 size(390)
 assert p.locator('main a[target=_blank]').count()>=4
 p.locator('.bio a').scroll_into_view_if_needed()
 before=p.evaluate('scrollY')
 with p.expect_popup() as child:p.locator('.bio a').click()
 child.value.locator('.long-note').wait_for()
 assert child.value.evaluate('window.opener===null')
 from urllib.parse import unquote
 assert 'Let’s talk about Dielore' in unquote(child.value.locator('.long-note a.action').get_attribute('href'))
 child.value.close()
 assert abs(p.evaluate('scrollY')-before)<3
 p.context.route('https://www.linkedin.com/**',lambda route:route.fulfill(status=200,body='Local test destination'))
 click('footer .out-link')
 p.locator('.away[open]').wait_for()
 snap('confirm-mobile')
 p.keyboard.press('Escape')
 assert p.locator('.away[open]').count()==0
 click('footer .out-link')
 click('.away[open] .away-buttons button')
 assert p.locator('.away[open]').count()==0
 click('footer .out-link')
 with p.expect_popup() as external:click('.away[open] a')
 external.value.wait_for_load_state()
 assert external.value.url.startswith('https://www.linkedin.com/company/dielore') and external.value.evaluate('window.opener===null')
 external.value.close()
 p.locator('footer .out-link').last.click()
 assert p.locator('.away[open] a').get_attribute('href')=='https://www.linkedin.com/company/dielore/'
 p.keyboard.press('Escape')
 click('.menu')
 with p.expect_popup() as opened:p.locator('.links a').last.click()
 opened.value.locator('.long-note').wait_for()
 opened.value.close()
 assert p.locator('.journey').count()==1
 goto('founder')
 p.locator('.long-note').wait_for()
 snap('letter-mobile')
 for name in ['founder','benchmark','open-source','design-partners','how-it-works','demo','']:
  if name!='founder':goto(name)
  for width in (360,390,768,1024):
   size(width)
   p.wait_for_timeout(130)
   issues=p.evaluate('''Array.from(document.querySelectorAll('main p,main h1,main h2,main article h3,main .case-options,main .inline-link')).filter(e=>e.getClientRects().length&&!e.closest('[inert]')&&(e.getBoundingClientRect().right>innerWidth+2||e.getBoundingClientRect().left< -2)).map(e=>e.innerText.slice(0,25))''')
   if issues:errors.append([name,width,issues])
 for name in ['','founder','benchmark','open-source','design-partners','how-it-works','demo']:
  goto(name)
  for link in p.locator('a[href]').evaluate_all('els=>els.map(e=>e.href)'):
   if link.startswith(base) and not offline and '#' not in link and p.request.get(link).status!=200:errors.append(['broken',name,link])
 print('errors',errors)
 assert not errors
 b.close()
