"""Hosted regression tests. All quote/review writes and analytics collection are mocked."""
import functools, hashlib, http.server, json, os, re, subprocess, sys, threading, time
from pathlib import Path
from urllib.parse import urljoin, urlparse
import requests
from bs4 import BeautifulSoup
from publication_http import HEADERS, normalized_html
from PIL import Image
ROOT=Path.cwd(); OUT=Path(os.environ.get('RUNNER_TEMP','/tmp'))/'services-restored-proof';OUT.mkdir(parents=True,exist_ok=True)
BASELINE='57df1aa2b030908a2bc2d9661f3f4ee3df5d97e1'
BUILD='studio-20261220'
def save(name,data): (OUT/name).write_text(json.dumps(data,ensure_ascii=False,indent=2))
def sha(data):return hashlib.sha256(data).hexdigest()
def static():
 s=BeautifulSoup(Path('index.html').read_text(),'html.parser')
 assert s.body['data-build']==BUILD
 assert 'restano inattivi' not in Path('privacy/index.html').read_text()
 assert len(s.select('h1'))==1
 assert not s.select('form,#reviewForm,#quoteForm,input[type=file]')
 assert not s.select('img[src*="drive.google"]')
 styles={urlparse(x['href']).path for x in s.select('link[rel=stylesheet]')}
 assert {'/assets/studio/studio.css','/assets/studio/fonts.css','/assets/consent.css'} <= styles
 assert s.select_one('.choose a[href="/nuvole-di-punti-cad-bim/"]')
 assert not s.select('main details.more, main #tariffe, main #faq, #metodo-ibrido, [href="#metodo-ibrido"]')
 assert s.select_one('#servizi a[href="/servizi/"]') and s.select_one('#preventivo a[href="/preventivo/"]')
 quote=BeautifulSoup(Path('preventivo/index.html').read_text(),'html.parser')
 assert 'trattabili' in quote.get_text().lower() and 'indicativi' in quote.select_one('#tariffe').get_text().lower()
 assert len(quote.select('.quote-price-card a[href*="servizio="]'))==4
 assert '0,20 €' in quote.select_one('#tariffe').get_text() and '0,30 €' in quote.select_one('#tariffe').get_text()
 assert 'complessiva' in quote.select_one('#tariffe').get_text().lower()
 services=BeautifulSoup(Path('servizi/index.html').read_text(),'html.parser')
 assert services.select_one('a#docfa[href*="servizio=docfa"]') and services.select_one('#software-e-formati')
 render=BeautifulSoup(Path('render-planimetrie-commerciali/index.html').read_text(),'html.parser')
 assert render.select_one('#render #interior-design') and render.select_one('a[href*="servizio=immobili"]')
 graph=json.loads(s.select_one('script[type="application/ld+json"]').string)['@graph']
 assert all(x['@type'] not in ['Offer','AggregateRating','Review','FAQPage'] for x in graph)
 active=[Path(n) for n in ('index.html','assets/studio/studio.js','assets/studio/studio.css','assets/measurement.js','assets/measurement-config.js','favicon.svg')]
 for p in active:
  text=p.read_text();assert not re.search(r'las2mesh',text,re.I),p
 for tag in s.select('[src],[href]'):
  value=tag.get('src') or tag.get('href')
  if not value or value.startswith(('http:','https:','mailto:','tel:','#')):continue
  file=ROOT/urlparse(value).path.lstrip('/')
  if file.is_dir():file=file/'index.html'
  assert file.exists(),value
 for p in Path('assets/services').glob('*'):
  if p.suffix in ['.avif','.webp','.jpg']:
   with Image.open(p) as im:im.load();assert im.width>0
 # The user authorized lesson footer, review visibility and copy changes on 27 September.
 # Keep all other course assets, backend and tracking byte-for-byte; browser checks cover authorized edits.
 diff=subprocess.check_output(['git','diff',BASELINE,'HEAD','--','lezioni-autocad',':(exclude)lezioni-autocad/AGENTS.md',':(exclude)lezioni-autocad/index.html',':(exclude)lezioni-autocad/assets/landing.css',':(exclude)lezioni-autocad/assets/landing.js','cloudflare-worker/src/lessons.js','assets/consent.css']).decode()
 assert not diff,'Protected lesson assets, backend or tracking changed'
 # Compare the actual tracking configuration, allowing documentation-only edits.
 def tracking_config(source):
  command="const vm=require('node:vm'),fs=require('node:fs'),ctx={window:{}};vm.runInNewContext(fs.readFileSync(0,'utf8'),ctx);process.stdout.write(JSON.stringify(ctx.window.AG_MEASUREMENT))"
  return json.loads(subprocess.check_output(['node','-e',command],input=source))
 assert tracking_config(Path('assets/measurement-config.js').read_bytes())==tracking_config(subprocess.check_output(['git','show',BASELINE+':assets/measurement-config.js'])),'Tracking IDs, consent settings or conversion mode changed'

 old=BeautifulSoup(subprocess.check_output(['git','show',BASELINE+':index.html']), 'html.parser')
 # The two architectural references lead the carousel. Verify every original text and attribution.
 texts=[x.get_text(' ',strip=True) for x in old.select('#reviewsGrid .review-card p')]
 assert len(texts)==6
 expected=[(texts[i],name) for i,name in [(4,'Francesca'),(2,'Carmela'),(0,'Stefano'),(1,'Dario'),(3,'Marco'),(5,'Massimo')]]
 for doc in (s,BeautifulSoup(Path('disegnatore-online/index.html').read_text(),'html.parser')):
  assert [(c.p.get_text(' ',strip=True),c.select_one('.review-by b').get_text(strip=True)) for c in doc.select('#reviewsGrid .review-card')]==expected
 assert len(s.select('.review-by b'))==6 and all(len(b.get_text().split())==1 for b in s.select('.review-by b'))
 save('static.json',{'status':'PASS','build':BUILD,'baseline':BASELINE,'html_sha256':sha(Path('index.html').read_bytes()),'protected_tree':'lesson assets except authorized HTML/CSS/JS, backend and tracking unchanged','review_text':'unchanged','active_css_count':len(styles)})
 print('STATIC PASS',flush=True)

def run_browser(base,stage):
 from playwright.sync_api import sync_playwright, expect
 result=[]
 with sync_playwright() as p:
  for engine,sizes in [('chromium',[(320,740),(360,800),(375,812),(390,844),(393,852),(412,915),(430,932),(600,900),(768,1024),(820,1180),(1024,768),(1366,768),(1440,900),(1920,1080)]),('webkit',[(390,844),(1440,900)]),('firefox',[(390,844),(1440,900)])]:
   browser=getattr(p,engine).launch()
   try:
    for width,height in sizes:
     ctx=browser.new_context(viewport={'width':width,'height':height},has_touch=width<768,reduced_motion='reduce',device_scale_factor=1)
     page=ctx.new_page();page.set_default_timeout(20000);errors=[];bad=[];google=[];posts=[]
     page.on('pageerror',lambda e:errors.append(str(e)))
     page.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None)
     def mock(route):
      u=route.request.url
      if '/api/session' in u: route.fulfill(json={'ok':True,'sessionId':'11111111-1111-4111-8111-111111111111','token':'isolated-fixture'})
      elif '/api/submit' in u: posts.append(route.request.post_data_json);route.fulfill(json={'ok':True})
      elif '/api/upload/' in u: route.fulfill(json={'ok':True})
      elif '/api/reviews' in u:
       route.fulfill(json={'ok':True,'reviews':[]})
      else:route.fulfill(status=404,json={'ok':False})
     page.route('**/cad-bim-preventivi.andrea-giaqui.workers.dev/**',mock)
     def google_route(route):
      google.append(route.request.url)
      if '/gtag/js' in route.request.url:route.fulfill(body='',content_type='application/javascript')
      else:route.fulfill(status=204,body='')
     page.route(re.compile(r'https://([^/]*\.)?(google-analytics.com|googletagmanager.com|googleadservices.com)/'),google_route)
     page.add_init_script("window.__qaVitals={lcp:0,cls:0};try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__qaVitals.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__qaVitals.cls+=e.value;}).observe({type:'layout-shift',buffered:true});}catch(e){}")
     r=page.goto(base,wait_until='networkidle');assert r.status==200
     assert page.locator('body').get_attribute('data-build')==BUILD
     assert not google,'Google before consent'
     expect(page.locator('.ag-consent')).to_be_visible()
     assert page.locator('.ag-consent').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
     page.get_by_role('button',name='Rifiuta facoltativi').click()
     assert not google
     if engine=='chromium' and width in [320,1440]:
      page.add_script_tag(path=str(ROOT/'node_modules/axe-core/axe.min.js'))
      axe=page.evaluate("async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})")
      save(f'{stage}-accessibility-{width}.json',axe)
      assert not axe['violations'],[(x['id'],[n['target'] for n in x['nodes']]) for x in axe['violations']]
     assert not page.locator('#quoteForm,#reviewForm').count()
     if not page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'):
      overflow=page.evaluate("[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1&&getComputedStyle(e).position==='absolute';}).map(e=>({tag:e.tagName,id:e.id,class:e.className,right:e.getBoundingClientRect().right,width:e.getBoundingClientRect().width}))")
      page.screenshot(path=str(OUT/f'{stage}-{engine}-{width}-overflow.png'),full_page=True)
      raise AssertionError((engine,width,'overflow',overflow))
     cta=page.locator('.herodark [data-cta=hero_quote]').bounding_box();assert cta['width']>=44 and cta['height']>=44
     if width>=1366:assert cta['y']+cta['height']<=height,(width,'hero CTA below fold')
     if width in [390,1440]:page.screenshot(path=str(OUT/f'{stage}-{engine}-{width}-hero.png'))
     assert not page.locator('main details.more').count()
     for img in page.locator('img[src]').all():
      img.evaluate("async im=>{im.loading='eager';await im.decode()}")
      assert img.evaluate('(e)=>e.naturalWidth>0'),img.get_attribute('src')
     assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(engine,width,'expanded sections')
     if width in [390,1440]:page.locator('#servizi').screenshot(path=str(OUT/f'{stage}-{engine}-{width}-services.png'))
     assert page.locator('h1').is_visible()
     assert page.locator('#servizi a[href="/servizi/"]').is_visible()
     legal=page.locator('.footline a,.footline button').evaluate_all("els=>els.map(e=>e.getBoundingClientRect().height)")
     assert len(legal)==2 and min(legal)>=44
     if width in [390,1440]:
      for selector,name in [('#servizi a[href="/nuvole-di-punti-cad-bim/"]','point-cloud'),('#preventivo','quote'),('#recensioni','reviews'),('.footline','footer'),('#portfolio','portfolio')]:
       page.locator(selector).screenshot(path=str(OUT/f'{stage}-{engine}-{width}-{name}.png'))
     # Mobile: complete review cards, arrows, keyboard first/last and responsive resize.
     view=page.locator('#reviewsCarousel');view.scroll_into_view_if_needed()
     def one_card():
      return view.evaluate('e=>{const r=e.getBoundingClientRect();return [...e.querySelectorAll(".review-card")].filter(c=>{const b=c.getBoundingClientRect();return Math.min(b.right,r.right)-Math.max(b.left,r.left)>2;}).length;}')
     if width<768:assert one_card()==1,(width,'partial next review')
     expect(page.locator('#reviewsPrev')).to_be_disabled()
     page.locator('#reviewsNext').click();page.wait_for_timeout(200)
     if width<768:assert one_card()==1
     view.focus();page.keyboard.press('End');page.wait_for_timeout(200);expect(page.locator('#reviewsNext')).to_be_disabled()
     page.keyboard.press('Home');page.wait_for_timeout(200);expect(page.locator('#reviewsPrev')).to_be_disabled()
     if width==390:
      page.set_viewport_size({'width':844,'height':390});page.wait_for_timeout(200)
      assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
      page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(200);assert one_card()==1
      page.evaluate('''()=>{let c=document.createElement('article');c.className='review-card';c.innerHTML='<p>'+('Recensione tecnica di prova isolata. '.repeat(18))+'</p><span>Test T.</span>';document.querySelector('#reviewsGrid').append(c);}''')
      view.focus();page.keyboard.press('End');page.wait_for_timeout(200);assert one_card()==1
     assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
     if width<768:
      wa=page.locator('footer a[href^="https://wa.me/"]')
      expect(wa).to_be_visible()
      box=wa.bounding_box();assert box['width']>=44 and box['height']>=44 and box['x']>=-1 and box['x']+box['width']<=width+1
     assert not posts
     assert not errors,errors
     assert not bad,bad
     vitals=page.evaluate('({lab:window.__qaVitals,navigation:performance.getEntriesByType("navigation").map(n=>({ttfb:n.responseStart-n.requestStart,domContentLoaded:n.domContentLoadedEventEnd-n.startTime})),resources:performance.getEntriesByType("resource").length})')
     result.append({'browser':engine,'width':width,'height':height,'status':'PASS','vitals':vitals})
     print(stage,engine,width,'PASS',flush=True)
     ctx.close()
   finally:browser.close()
 save(stage+'-browsers.json',result)

def local():
 static()
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(ROOT)))
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 try:run_browser(f'http://127.0.0.1:{srv.server_port}/','local')
 finally:srv.shutdown()

def live():
 expected=sha(Path('index.html').read_bytes())
 for i in range(30):
  r=requests.get('https://andreagiaquinto.it/',timeout=20,headers=HEADERS)
  if r.status_code==200 and sha(normalized_html(r.content))==expected:break
  print('Waiting for public deployment',i,flush=True);time.sleep(10)
 else:raise RuntimeError('Live hash does not match candidate')
 s=BeautifulSoup(normalized_html(r.content),'html.parser');assets=set()
 for tag in s.select('[src],[href]'):
  u=tag.get('src') or tag.get('href')
  if u and not u.startswith(('#','tel:','mailto:')):
   url=urljoin(r.url,u)
   if urlparse(url).netloc=='andreagiaquinto.it':assets.add(url)
 for tag in s.select('[srcset]'):
  for candidate in tag['srcset'].split(','):assets.add(urljoin(r.url,candidate.strip().split()[0]))
 assets.update('https://andreagiaquinto.it/'+str(p) for p in Path('assets/services').glob('*') if p.suffix in ['.avif','.webp','.jpg'])
 assets.update(['https://andreagiaquinto.it/robots.txt','https://andreagiaquinto.it/sitemap.xml','https://andreagiaquinto.it/google935272c73b59739f.html'])
 proof=[]
 for u in sorted(assets):
  response=requests.get(u,timeout=25,headers=HEADERS);assert response.status_code==200,(u,response.status_code)
  local=ROOT/urlparse(u).path.lstrip('/');local=local/'index.html' if local.is_dir() else local
  assert local.exists() and sha(local.read_bytes())==sha(normalized_html(response.content) if local.suffix=='.html' else response.content),(u,'hash mismatch')
  if local.suffix in ['.avif','.webp','.jpg','.svg']:assert response.headers.get('Content-Type','').startswith('image/'),(u,'mime')
  proof.append({'url':u,'status':response.status_code,'bytes':len(response.content),'mime':response.headers.get('Content-Type'),'sha256':sha(response.content)})
 save('live-assets.json',proof)
 run_browser('https://andreagiaquinto.it/','live')

if __name__=='__main__':{'local':local,'live':live,'static':static}[sys.argv[1]]()
