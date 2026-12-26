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
  for slug,words in {'':'Point Dielore at it','how-it-works':'From one signal','demo':'See the evidence','benchmark':'What it doesn’t show','open-source':'What Dielore reads','founder':'Hi, I’m Khush','design-partners':'Where does a pilot run?'}.items():
   plain.goto(base+slug+('/' if slug else ''))
   assert words in plain.locator('#root').inner_text(),slug
   if not slug:
    box=plain.locator('.stage-note:visible').bounding_box()
    assert box['y']+box['height']<812,box
    plain.screenshot(path='tools/no-script-mobile.jpg',type='jpeg',quality=90)
 goto('')
 snap('start')
 if not offline:
  for w,h in [(1280,460),(1180,540),(700,760),(1280,640),(1280,720),(1380,846),(1920,1000)]:
   size(w,h);p.wait_for_timeout(500)
   proof=p.locator('.stage-note').bounding_box();bar=p.locator('.baseline').bounding_box();title=p.locator('#promise').bounding_box()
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
  # Hovering leaves the chip alone, a drag turns it and lets it spring back, and only a click opens the layers.
  p.evaluate('scrollTo(0,0)');p.locator('.figure.live').wait_for();p.wait_for_timeout(1800)
  box=p.locator('.stage').bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/2
  p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+120,y+60,steps=6);p.wait_for_timeout(300);snap('turned')
  p.mouse.up();p.wait_for_timeout(500)
  assert not p.locator('.spread').count(),'a drag opened the layers'
  p.mouse.click(x,y);p.locator('.spread').wait_for();p.mouse.click(p.locator('.stage').bounding_box()['x']+60,y);click('.layer-control') if p.locator('.spread').count() else None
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
  if name=='open-source':assert 'What Dielore reads today.' in p.locator('h1').inner_text().replace('\n',' ')
  if name=='benchmark':
   click('.group-more')
   assert 'pop_fifo' in p.locator('dialog.group-dialog[open]').inner_text()
   snap('reason')
   p.keyboard.press('Escape')
   p.locator('.counts button').nth(8).click()
   assert 'load_store_unit' in p.locator('.counts dd').last.inner_text()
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
 # The launch film can be off (release.film in site.ts). Then the button is a link to the demo page.
 if p.locator('.hero .actions button').count():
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
 if not offline:
  # On a phone, Next and a swipe both move the story, and the page stays put.
  touch=b.new_context(viewport={'width':390,'height':760},is_mobile=True,has_touch=True).new_page()
  touch.goto(base);touch.locator('.swipe').evaluate('e=>e.scrollIntoView()')
  for i in range(5):
   touch.locator('.forward').tap();touch.wait_for_timeout(900)
   assert touch.locator('.stage').get_attribute('data-scene')==str(i+1)
   assert touch.locator('.forward').bounding_box()['y']>touch.locator('.stage').bounding_box()['y']>0
  # The city story opens only when asked, swipes and taps agree, and Back returns to the page.
  asked=[];touch.on('request',lambda r:asked.append(r.url) if 'city' in r.url else None)
  touch.goto(base);touch.wait_for_timeout(1500);assert not touch.locator('.plain').count() and not asked,asked
  touch.locator('.newcomer').tap();touch.wait_for_timeout(500)
  assert asked and touch.locator('.onwards').bounding_box()['y']<700
  for i in range(1,5):
   touch.locator('.onwards').tap();touch.wait_for_timeout(700)
   assert touch.locator('.plain .dots').get_attribute('aria-label').startswith('Step %d '%(i+1))
  touch.go_back();touch.wait_for_timeout(300);assert not touch.locator('.plain').count() and touch.url==base
  # A shared link opens it straight away, and closing leaves the plain home page.
  touch.goto('about:blank');touch.goto(base+'#plain-words');touch.locator('.plain-close').tap();touch.wait_for_timeout(300)
  assert not touch.locator('.plain').count() and touch.url==base,touch.url
  # Every menu link opens its page, also when the tap takes focus away first, as iPhones do.
  for i in range(5):
   touch.goto(base);touch.locator('.menu').tap();touch.wait_for_timeout(200)
   touch.evaluate("document.querySelector('#links').addEventListener('touchstart',()=>document.activeElement.blur(),true)")
   link=touch.locator('#links a').nth(i);target=link.evaluate('a=>a.href');link.tap();touch.wait_for_url(target)
  touch.goto(base);touch.locator('.menu').tap();touch.locator('.links.opened').wait_for()
  touch.touchscreen.tap(200,700);touch.wait_for_timeout(200);assert not touch.locator('.links.opened').count()
  touch.close()
 # Links stay in this tab, and Back returns to the same place.
 assert p.locator('a[target]').count()==0
 pages=len(p.context.pages)
 def there_and_back(sel):
  p.locator(sel).first.scroll_into_view_if_needed();p.wait_for_timeout(200)
  before=p.evaluate('scrollY');url=p.url
  p.locator(sel).first.click();p.wait_for_function('u=>location.href!==u',arg=url);p.wait_for_load_state()
  p.go_back(wait_until='load');p.wait_for_timeout(500)
  assert p.url==url and abs(p.evaluate('scrollY')-before)<3,(sel,before,p.evaluate('scrollY'))
 if not offline:
  p.context.route('https://www.linkedin.com/**',lambda route:route.fulfill(status=200,content_type='text/html',body='Local test destination'))
  there_and_back('.bio a');there_and_back('footer .foot-links a[href*=linkedin]')
  size(1380,846);p.emulate_media(reduced_motion='no-preference');goto('')
  # The story shows exactly one complete step wherever a scroll stops.
  p.mouse.move(400,400)
  for _ in range(9):
   p.mouse.wheel(0,130);p.wait_for_timeout(1300)
   shown=p.locator('.journey .copy').evaluate_all('els=>els.map(e=>getComputedStyle(e)).filter(s=>s.visibility==="visible").map(s=>+s.opacity)')
   assert shown==[1],shown
  p.evaluate('scrollTo(0,0)');p.wait_for_timeout(900);p.locator('.newcomer').click();seen=[]
  p.mouse.move(400,400)
  for _ in range(7):
   seen.append(p.locator('.plain-words [data-on] h2').inner_text().replace('\n',' '))
   p.mouse.wheel(0,340);p.wait_for_timeout(500)
  assert len(dict.fromkeys(seen))==5 and 'fixes it' in seen[-1],seen
  p.keyboard.press('ArrowLeft');p.wait_for_timeout(200);assert 'likely light' in p.locator('.plain-words [data-on] h2').inner_text()
  # Zooming leaves the step alone. Escape zooms out first, then closes and gives the focus back.
  p.locator('.zoomer button').first.wait_for();p.mouse.move(1000,420);p.keyboard.down('Control');p.mouse.wheel(0,-80);p.keyboard.up('Control')
  p.locator('.zoom-reset').wait_for();p.keyboard.press('Escape');p.wait_for_timeout(300)
  assert p.locator('.plain').count() and not p.locator('.city[data-zoomed]').count()
  p.keyboard.press('Escape');p.wait_for_timeout(400)
  assert not p.locator('.plain').count() and p.evaluate('[scrollY,document.activeElement.className]')==[0,'inline-link newcomer']
  there_and_back('.lab .inline-link[href]');there_and_back('.briefs a')
  p.emulate_media(reduced_motion='reduce');size(390);goto('')
 assert len(p.context.pages)==pages
 click('.menu')
 p.locator('.links a').last.click()
 p.locator('.long-note').wait_for()
 goto('')
 assert p.locator('.journey').count()==1
 goto('founder')
 p.locator('.long-note').wait_for()
 snap('letter-mobile')
 for name in ['founder','benchmark','open-source','design-partners','how-it-works','demo','']:
  if name!='founder':goto(name)
  for width in (360,390,768,1024):
   size(width)
   p.wait_for_timeout(130)
   issues=p.evaluate('''Array.from(document.querySelectorAll('main p,main h1,main h2,main article h3,main .case-options,main .inline-link')).filter(e=>e.getClientRects().length&&!e.closest('[inert],.cards')&&(e.getBoundingClientRect().right>innerWidth+2||e.getBoundingClientRect().left< -2)).map(e=>e.innerText.slice(0,25))''')
   if issues:errors.append([name,width,issues])
 for name in ['','founder','benchmark','open-source','design-partners','how-it-works','demo']:
  goto(name)
  for link in p.locator('a[href]').evaluate_all('els=>els.map(e=>e.href)'):
   if link.startswith(base) and not offline and '#' not in link and p.request.get(link).status!=200:errors.append(['broken',name,link])
 print('errors',errors)
 assert not errors
 b.close()
