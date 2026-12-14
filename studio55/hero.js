(()=>{const D=document,B=D.body,H=D.documentElement,p=D.getElementById('pre'),n=D.getElementById('pn'),bar=D.querySelector('.bar'),h=D.querySelector('.hero');
H.classList.add('js');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seen=false;try{seen=sessionStorage.getItem('s55pre')==='1'}catch{}
const printGrid=()=>{const g=D.getElementById('pgrid');if(!g)return;const NS='http://www.w3.org/2000/svg',w=innerWidth,h=innerHeight,sz=Math.max(84,Math.min(120,Math.round(w/(w<600?4:11)))),c=Math.ceil(w/sz),r=Math.ceil(h/sz),cx=(c-1)/2,cy=(r-1)/2,rnd=(a,b)=>a+Math.random()*(b-a);
 g.style.setProperty('--c',c);g.style.setProperty('--r',r);
 for(let y=0;y<r;y++)for(let x=0;x<c;x++){const cell=D.createElement('div');cell.className='pg';cell.style.setProperty('--d',(Math.hypot(x-cx,y-cy)*.09).toFixed(2)+'s');
  const svg=D.createElementNS(NS,'svg'),u=D.createElementNS(NS,'use');svg.setAttribute('viewBox','0 0 100 100');svg.style.setProperty('--rot',rnd(-5,5).toFixed(1)+'deg');svg.style.setProperty('--o',rnd(.72,.95).toFixed(2));u.setAttribute('href',(x+y)%2?'#fl':'#bt');svg.append(u);cell.append(svg);g.append(cell)}};
const ready=()=>B.classList.add('ready');
if(seen||reduce){p.remove();ready()}else{
 B.classList.add('lock');printGrid();
 setTimeout(()=>{p.classList.add('done');setTimeout(()=>{B.classList.remove('lock');ready()},500);setTimeout(()=>p.remove(),1600);try{sessionStorage.setItem('s55pre','1')}catch{}},3700)}
let raf=0;
if(h&&!reduce&&matchMedia('(hover:hover)').matches)h.addEventListener('pointermove',e=>{const r=h.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
 if(!raf)raf=requestAnimationFrame(()=>{h.style.setProperty('--mx',x.toFixed(3));h.style.setProperty('--my',y.toFixed(3));raf=0})});
addEventListener('scroll',()=>{bar.classList.toggle('sc',scrollY>8);if(h&&!reduce&&scrollY<900)h.style.setProperty('--sy',scrollY)},{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
D.querySelectorAll('.rv').forEach(e=>io.observe(e));
})();
(()=>{const D=document,C=window.S55||{},R=D.documentElement;
const wa=t=>'https://wa.me/'+String(C.whatsapp||'').replace(/\D/g,'')+'?text='+encodeURIComponent(t);
const set=(id,h)=>{const e=D.getElementById(id);if(e)e.href=h};
const tel='tel:'+String(C.phone||'').replace(/[^\d+]/g,'');
set('fcall',tel);set('ccall',tel);set('fwa',wa('Hi Studio55, I would like to know more.'));set('fig','https://instagram.com/'+String(C.instagram||'').replace(/[^A-Za-z0-9._]/g,''));
D.querySelectorAll('[data-wa]').forEach(a=>{a.href=wa(a.dataset.wa)});
D.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{const s=D.getElementById('search');if(s){s.value=b.dataset.q;s.dispatchEvent(new Event('input'))}D.getElementById('collection').scrollIntoView({behavior:'smooth'})}));
const mf=D.getElementById('mf'),words=[];
if(mf){mf.textContent.trim().split(/\s+/).forEach(w=>{const s=D.createElement('span');s.textContent=w;words.push(s)});mf.replaceChildren(...words.flatMap(s=>[s,D.createTextNode(' ')]))}
const th=D.getElementById('thread'),way=D.getElementById('way'),steps=[...D.querySelectorAll('.step')],cl=v=>Math.max(0,Math.min(1,v));let raf=0;
function tick(){raf=0;const vh=innerHeight,max=R.scrollHeight-vh;R.style.setProperty('--sp',(max>0?cl(scrollY/max):0).toFixed(4));
 if(mf){const r=mf.getBoundingClientRect(),n=Math.round(cl((vh*.85-r.top)/(r.height+vh*.35))*words.length);words.forEach((w,i)=>w.classList.toggle('lit',i<n))}
 if(th&&way){const r=way.getBoundingClientRect(),p=cl((vh*.72-r.top)/r.height);th.style.setProperty('--p',p.toFixed(3));steps.forEach((s,i)=>s.classList.toggle('on',p>=i/steps.length*.9+.08))}}
addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(tick)},{passive:true});addEventListener('resize',tick);tick();
})();
(()=>{const D=document,C=window.S55||{};if(C.agencyCredit===false)D.querySelectorAll('.cr').forEach(e=>e.remove());
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches,rack=D.getElementById('rack');
if(rack){const mkhs=()=>[...rack.querySelectorAll('.hg,.tag')].map(e=>({e,a:0,v:0}));let hs=mkhs();rack.addEventListener('rackchange',()=>{hs=mkhs()});let lx=null,run=false;
 const loop=()=>{let act=false;hs.forEach(h=>{h.v+=-.06*h.a-.05*h.v;h.a=Math.max(-28,Math.min(28,h.a+h.v));if(Math.abs(h.a)>.03||Math.abs(h.v)>.03){act=true;h.e.style.setProperty('--rot',h.a.toFixed(2)+'deg')}else if(h.a||h.v){h.a=h.v=0;h.e.style.setProperty('--rot','0deg')}});if(act)requestAnimationFrame(loop);else run=false};
 const kick=()=>{if(!run){run=true;requestAnimationFrame(loop)}};
 rack.addEventListener('pointermove',e=>{if(rm)return;const dx=lx==null?0:e.clientX-lx;lx=e.clientX;hs.forEach(h=>{const r=h.e.getBoundingClientRect(),f=Math.max(0,1-Math.abs(e.clientX-(r.left+r.width/2))/110);h.v=Math.max(-6,Math.min(6,h.v+dx*.12*f))});kick()});
 rack.addEventListener('pointerleave',()=>{lx=null});rack.addEventListener('pointerup',()=>{lx=null});
 rack.addEventListener('pointerdown',e=>{if(rm)return;const h=hs.find(x=>x.e.contains(e.target));if(h){h.v+=(Math.random()<.5?-1:1)*5;kick()}})}
const mk=D.getElementById('mk');
if(mk){[...mk.textContent].forEach(()=>{});const t=mk.textContent;mk.replaceChildren(...[...t].map(c=>{const s=D.createElement('span');s.textContent=c;s.setAttribute('aria-hidden','true');return s}));
 const sp=[...mk.children],set=x=>sp.forEach(s=>{let k=0;if(x!=null){const r=s.getBoundingClientRect();k=Math.max(0,1-Math.abs(x-(r.left+r.width/2))/(r.width*2.2))}s.style.setProperty('--k',k.toFixed(3))});
 mk.addEventListener('pointermove',e=>set(e.clientX));mk.addEventListener('pointerleave',()=>set(null));mk.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')set(null)});mk.addEventListener('pointercancel',()=>set(null));
 mk.addEventListener('click',e=>{const s=e.target.closest('span');if(!s)return;s.classList.remove('pop');void s.offsetWidth;s.classList.add('pop');if(navigator.vibrate)navigator.vibrate(8)});
 new IntersectionObserver((es,o)=>es.forEach(x=>{if(x.isIntersecting){mk.classList.add('wave');o.disconnect()}}),{threshold:.6}).observe(mk)}
})();
