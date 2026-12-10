(()=>{const D=document,B=D.body,H=D.documentElement,p=D.getElementById('pre'),n=D.getElementById('pn'),bar=D.querySelector('.bar'),h=D.querySelector('.hero');
H.classList.add('js');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seen=false;try{seen=sessionStorage.getItem('s55pre')==='1'}catch{}
const ready=()=>B.classList.add('ready');
if(seen||reduce){p.remove();ready()}else{
 B.classList.add('lock');const t0=performance.now(),dur=2000;
 const tick=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);n.textContent=String(Math.round(e*100)).padStart(2,'0');
  if(k<1)return requestAnimationFrame(tick);
  p.classList.add('done');setTimeout(()=>{B.classList.remove('lock');ready()},450);setTimeout(()=>p.remove(),1500);
  try{sessionStorage.setItem('s55pre','1')}catch{}};
 requestAnimationFrame(tick)}
let raf=0;
if(h&&!reduce&&matchMedia('(hover:hover)').matches)h.addEventListener('pointermove',e=>{const r=h.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
 if(!raf)raf=requestAnimationFrame(()=>{h.style.setProperty('--mx',x.toFixed(3));h.style.setProperty('--my',y.toFixed(3));raf=0})});
addEventListener('scroll',()=>{bar.classList.toggle('sc',scrollY>8);if(h&&!reduce&&scrollY<900)h.style.setProperty('--sy',scrollY)},{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
D.querySelectorAll('.rv').forEach(e=>io.observe(e));
})();
