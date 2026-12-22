#!/usr/bin/env python3
"""The Tail Space: set your domain (and real business details) across the whole site.

Examples
  python set-domain.py thetailspace.in
  python set-domain.py thetailspace.in --phone "+91 98765 43210" --email hello@thetailspace.in --open 09:00 --close 23:00 --instagram https://www.instagram.com/yourhandle/
  python set-domain.py thetailspace.in --spa-open          (on the day the cat spa opens)
Run it inside this folder, then upload the changed files. Safe to run again."""
import argparse,glob,json,os,re
ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('domain',help='your domain, e.g. thetailspace.in')
ap.add_argument('--phone');ap.add_argument('--email');ap.add_argument('--open',help='24h time, e.g. 09:00');ap.add_argument('--close',help='24h time, e.g. 23:00')
ap.add_argument('--instagram',help='full Instagram URL of the cafe');ap.add_argument('--spa-open',action='store_true',help='switch the cat spa from coming soon to open')
ap.add_argument('--gsc',help='Google Search Console verification token');ap.add_argument('--bing',help='Bing Webmaster verification token')
a=ap.parse_args()
dom=a.domain.strip().lower().replace('https://','').replace('http://','').strip('/');base='https://'+dom
root=os.path.dirname(os.path.abspath(__file__))
def rd(p):return open(os.path.join(root,p),encoding='utf-8').read()
def wr(p,t):open(os.path.join(root,p),'w',encoding='utf-8').write(t)
files=[os.path.basename(f) for f in glob.glob(os.path.join(root,'*')) if f.endswith(('.html','.xml','.txt'))]
m=re.search(r'<link rel="canonical" href="(https://[^/"]+)',rd('index.html'));old=m.group(1) if m else 'https://YOURDOMAIN.COM'
def t12(s,f=True):
    h,mi=[int(x) for x in s.split(':')];return '%d%s %s'%(h%12 or 12,(':%02d'%mi) if (mi or f) else '','pm' if h>=12 else 'am')
def esc(s):return s.replace('&','&amp;').replace('"','&quot;').replace('<','&lt;').replace('>','&gt;')
SW=[('sketch-covered walls and a cat spa opening soon.','sketch-covered walls and a cat spa.'),
('Cat Spa Coming Soon | The Tail Space, Ahmedabad','Pet Spa in Navrangpura, Ahmedabad | The Tail Space'),
('The cat spa at The Tail Space in Navrangpura, Ahmedabad is opening soon. Details, prices and bookings will be shared at launch.','Book a cat spa day at The Tail Space in Navrangpura, Ahmedabad: bubble baths, brush-outs, nail trims and paw pampering for your cat.')]
for f in files:
    t=rd(f)
    if old!=base:t=t.replace(old,base)
    if a.phone and f=='contact.html':
        t=t.replace('tel:+910000000000','tel:'+re.sub(r'[^\d+]','',a.phone)).replace('+91 00000 00000',a.phone)
    if a.email:t=t.replace('hello@thetailspace.in',a.email)
    if a.open and a.close:
        for o in ('Open daily, 9:00 am to 11:00 pm',):t=t.replace(o,'Open daily, %s to %s'%(t12(a.open),t12(a.close)))
    if a.spa_open:
        for o,n in SW:t=t.replace(o,n).replace(esc(o),esc(n))
        t=t.replace('<em class="soonb">soon</em>','')
    if a.gsc and f=='index.html' and 'google-site-verification' not in t:t=t.replace('<meta name="robots"','<meta name="google-site-verification" content="%s"><meta name="robots"'%esc(a.gsc),1)
    if a.bing and f=='index.html' and 'msvalidate.01' not in t:t=t.replace('<meta name="robots"','<meta name="msvalidate.01" content="%s"><meta name="robots"'%esc(a.bing),1)
    if f.endswith('.html'):
        def fix(m):
            try:j=json.loads(m.group(1))
            except Exception:return m.group(0)
            for n in j.get('@graph',[]):
                if n.get('@type')=='CafeOrCoffeeShop':
                    if a.phone:n['telephone']=a.phone
                    if a.email:n['email']=a.email
                    if a.instagram:n['sameAs']=[a.instagram]
                    if a.open and a.close:n['openingHoursSpecification']=[{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],"opens":a.open,"closes":a.close}]
            if a.spa_open and f=='spa.html' and not any(n.get('@type')=='Service' for n in j['@graph']):
                j['@graph'].append({"@type":"Service","@id":base+"/spa.html#service","name":"Cat spa","serviceType":"Cat spa","url":base+"/spa.html","provider":{"@id":base+"/#business"},"areaServed":{"@type":"City","name":"Ahmedabad"}})
            return '<script type="application/ld+json">'+json.dumps(j,ensure_ascii=False,separators=(',',':'))+'</script>'
        t=re.sub(r'<script type="application/ld\+json">(.*?)</script>',fix,t,flags=re.S)
    wr(f,t)
cfg=rd('config.js')
if a.spa_open:cfg=cfg.replace('spaOpen:false','spaOpen:true')
if a.phone:cfg=re.sub(r"whatsapp:'[^']*'","whatsapp:'%s'"%re.sub(r'\\D','',a.phone),cfg)
if a.email:cfg=re.sub(r"contactEmail:'[^']*'","contactEmail:'%s'"%a.email,cfg)
if a.open:cfg=re.sub(r"open:'[^']*'","open:'%s'"%a.open,cfg)
if a.close:cfg=re.sub(r"close:'[^']*'","close:'%s'"%a.close,cfg)
wr('config.js',cfg);wr('CNAME',dom+'\n')
print('Domain set to',base)
left=[]
if not a.phone and '+91 00000 00000' in rd('contact.html'):left.append('phone number (use --phone)')
if not a.email and 'hello@thetailspace.in' in rd('contact.html'):left.append('email address (use --email)')
if not (a.open and a.close):left.append('opening hours are still the 9 am to 11 pm default (use --open and --close)')
if not a.instagram:left.append('Instagram link for the cafe (use --instagram)')
if left:print('\nStill to confirm:\n - '+'\n - '.join(left))
print('\nNext: upload the changed files, then follow SEO-CHECKLIST.txt')
