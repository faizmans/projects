(()=>{const C=window.S55,D=document,$=s=>D.querySelector(s);
const el=(t,c,x)=>{const e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const safe=u=>{try{const l=new URL(u);return l.protocol==='https:'?l.href:''}catch{return''}};
const money=n=>C.currency+Number(n).toLocaleString('en-IN');
const wa=t=>'https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent(t);
let items=[],cat='All',q='',svc='Stitched',bag={},sort='new',stock=false,wish=[],pick={};
try{bag=JSON.parse(localStorage.getItem('s55bag')||'{}')}catch{}
try{wish=JSON.parse(localStorage.getItem('s55wish')||'[]')}catch{}
try{pick=JSON.parse(localStorage.getItem('s55pick')||'{}')}catch{}
const saveBag=()=>{try{localStorage.setItem('s55bag',JSON.stringify(bag))}catch{}};
const media=(m,c)=>{const e=el(m.type==='video'?'video':'img',c);e.src=safe(m.url);if(m.type==='video'){e.muted=e.loop=e.playsInline=true;e.preload='metadata'}else{e.alt='';e.loading='lazy'}return e};
const get=id=>items.find(i=>i.id===id);
const hdr=()=>{const h={apikey:C.supabaseKey};if(!/^sb_/.test(C.supabaseKey))h.Authorization='Bearer '+C.supabaseKey;return h};
/* ---- QR generator: byte mode, ECC M, versions 1-10 (UPI links fit in v5-v7) ---- */
const qrMatrix=txt=>{
 const data=[...new TextEncoder().encode(txt)],ECC=[0,10,16,26,18,24,16,18,22,22,26],BLK=[0,1,1,1,2,2,4,4,4,5,5];
 const raw=v=>{let r=(16*v+128)*v+64;if(v>1){const a=(v/7|0)+2;r-=(25*a-10)*a-55}if(v>6)r-=36;return r};
 let ver=1;for(;ver<=10;ver++)if(4+(ver<10?8:16)+8*data.length<=((raw(ver)>>3)-ECC[ver]*BLK[ver])*8)break;
 if(ver>10)throw new Error('qr too long');
 const n=ver*4+17,dc=(raw(ver)>>3)-ECC[ver]*BLK[ver],bits=[],put=(v,l)=>{for(let i=l-1;i>=0;i--)bits.push((v>>>i)&1)};
 put(4,4);put(data.length,ver<10?8:16);data.forEach(b=>put(b,8));put(0,Math.min(4,dc*8-bits.length));while(bits.length%8)bits.push(0);
 const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(''),2));for(let p=0xEC;cw.length<dc;p^=0xFD)cw.push(p);
 const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z};
 const e=ECC[ver],g=Array(e).fill(0);g[e-1]=1;
 for(let i=0,r=1;i<e;i++){for(let j=0;j<e;j++){g[j]=mul(g[j],r);if(j+1<e)g[j]^=g[j+1]}r=mul(r,2)}
 const rs=d=>{const r=Array(e).fill(0);for(const b of d){const f=b^r.shift();r.push(0);g.forEach((c,i)=>r[i]^=mul(c,f))}return r};
 const nb=BLK[ver],rc=raw(ver)>>3,ns=nb-rc%nb,sl=rc/nb|0,blocks=[];
 for(let i=0,k=0;i<nb;i++){const d=cw.slice(k,k+sl-e+(i<ns?0:1));k+=d.length;const ec=rs(d);if(i<ns)d.push(0);blocks.push(d.concat(ec))}
 const all=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==sl-e||j>=ns)all.push(b[i])});
 const M=Array.from({length:n},()=>Array(n).fill(false)),F=Array.from({length:n},()=>Array(n).fill(false));
 const set=(x,y,v)=>{if(x>=0&&y>=0&&x<n&&y<n){M[y][x]=v;F[y][x]=true}};
 for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 for(const[cx,cy]of[[3,3],[n-4,3],[3,n-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,d!==2&&d!==4)}
 if(ver>1){const a=(ver/7|0)+2,st=Math.ceil((ver*4+4)/(a*2-2))*2,p=[6];for(let q=n-7;p.length<a;q-=st)p.splice(1,0,q);
  p.forEach((y,i)=>p.forEach((x,j)=>{if(!((i===0&&j===0)||(i===0&&j===a-1)||(i===a-1&&j===0)))for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(x+dx,y+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}))}
 if(ver>6){let r=ver;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=ver<<12|r;for(let i=0;i<18;i++){const v=((b>>>i)&1)===1,a=n-11+i%3,c=i/3|0;set(a,c,v);set(c,a,v)}}
 const fmt=m=>{let r=m;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=(m<<10|r)^0x5412,g=i=>((b>>>i)&1)===1;
  for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
  for(let i=0;i<8;i++)set(n-1-i,8,g(i));for(let i=8;i<15;i++)set(8,n-15+i,g(i));set(8,n-8,true)};
 fmt(0);let k=0;
 for(let r=n-1;r>=1;r-=2){if(r===6)r=5;for(let v=0;v<n;v++)for(let j=0;j<2;j++){const x=r-j,y=((r+1)&2)===0?n-1-v:v;if(!F[y][x]&&k<all.length*8){M[y][x]=((all[k>>>3]>>>(7-(k&7)))&1)===1;k++}}}
 const cond=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>((x/3|0)+(y/2|0))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
 const apply=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&cond[m](x,y))M[y][x]=!M[y][x]};
 const pen=()=>{let p=0,d=0;for(let y=0;y<n;y++){for(let t=0;t<2;t++){let r=1;for(let x=1;x<n;x++){const a=t?M[x][y]===M[x-1][y]:M[y][x]===M[y][x-1];if(a){r++;if(r===5)p+=3;else if(r>5)p++}else r=1}}
  for(let x=0;x<n;x++){if(M[y][x])d++;if(x&&y&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x]&&M[y][x]===M[y-1][x-1])p+=3}}return p+Math.floor(Math.abs(d*20-n*n*10)/(n*n))*10};
 let best=0,bp=1e9;for(let m=0;m<8;m++){apply(m);fmt(m);const p=pen();if(p<bp){bp=p;best=m}apply(m)}
 apply(best);fmt(best);return M};
const qrSvg=t=>{const m=qrMatrix(t),n=m.length,NS='http://www.w3.org/2000/svg',s=D.createElementNS(NS,'svg'),bg=D.createElementNS(NS,'rect'),p=D.createElementNS(NS,'path');
 s.setAttribute('viewBox','-2 -2 '+(n+4)+' '+(n+4));s.setAttribute('shape-rendering','crispEdges');s.setAttribute('role','img');s.setAttribute('aria-label','UPI payment QR code');
 [['x',-2],['y',-2],['width',n+4],['height',n+4],['fill','#fff']].forEach(([a,v])=>bg.setAttribute(a,v));
 let d='';m.forEach((r,y)=>r.forEach((v,x)=>{if(v)d+='M'+x+' '+y+'h1v1h-1z'}));p.setAttribute('d',d);p.setAttribute('fill','#171312');s.append(bg,p);return s};
const pieceUrl=id=>location.origin+location.pathname+'?item='+id;
const svgn=(t,at,p)=>{const e=D.createElementNS('http://www.w3.org/2000/svg',t);for(const k in at)e.setAttribute(k,at[k]);if(p)p.append(e);return e};
const heartSvg=()=>{const s=svgn('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});svgn('path',{d:'M12 21C5 15.5 2 12 2 8.4A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 22 8.4C22 12 19 15.5 12 21Z',pathLength:'60'},s);return s};
const isW=id=>wish.includes(id),wn=()=>items.length?wish.filter(id=>get(id)).length:wish.length;
function paintW(){D.querySelectorAll('.wh').forEach(b=>b.classList.toggle('on',isW(b.dataset.id)));const c=wn(),sb=$('#saved');if($('#wc'))$('#wc').textContent=c;if(sb)sb.classList.toggle('has',c>0)}
function toggleW(id,btn){wish=isW(id)?wish.filter(x=>x!==id):[...wish,id];try{localStorage.setItem('s55wish',JSON.stringify(wish))}catch{}paintW();if(btn){btn.classList.remove('pop');void btn.offsetWidth;btn.classList.add('pop')}if(navigator.vibrate)navigator.vibrate(8)}
function wishBtn(id){const b=el('button','wh');b.type='button';b.dataset.id=id;b.setAttribute('aria-label','Save to wishlist');b.append(heartSvg());if(isW(id))b.classList.add('on');b.onclick=e=>{e.stopPropagation();toggleW(id,b)};return b}
const sortList=l=>sort==='asc'?[...l].sort((a,b)=>a.price-b.price):sort==='desc'?[...l].sort((a,b)=>b.price-a.price):[...l].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
function savedSheet(){qnav=null;const L=wish.map(get).filter(Boolean),n=el('div','sv');
 n.append(el('small','num','Your saved pieces'),el('h3',null,L.length?L.length+(L.length>1?' pieces saved':' piece saved'):'Nothing saved yet'));
 if(!L.length){const e=el('div','empty'),h=el('div','eh');h.append(heartSvg());e.append(h,el('p',null,'Tap the stitched heart on any piece to keep it here, then send your list to us on WhatsApp.'));n.append(e);open(n);return}
 const ul=el('div','svl');
 L.forEach(i=>{const r=el('div','svr'),th=el('button','svt'),m=(i.media||[]).find(x=>x&&x.type!=='video'&&safe(x.url));th.type='button';th.setAttribute('aria-label','View '+i.name);if(m)th.append(media(m,''));th.onclick=()=>quick(i.id);
  const inf=el('button','svi');inf.type='button';inf.append(el('b',null,i.name),el('span',null,money(i.price)+(i.in_stock?'':' · Sold out')+(pick[i.id]?' · Size '+pick[i.id]:'')));inf.onclick=()=>quick(i.id);
  const x=el('button','svx','\u00D7');x.type='button';x.setAttribute('aria-label','Remove '+i.name);x.onclick=()=>{toggleW(i.id);savedSheet()};r.append(th,inf,x);ul.append(r)});
 const go=el('button','pill ink wide','Send wishlist on WhatsApp'),cl=el('button','pill wide','Clear all'),act=el('div','svb');
 go.onclick=()=>{const t=['Hi Studio55, here are the pieces I saved:',''];L.forEach((i,k)=>t.push((k+1)+'. '+i.name+' \u2014 '+money(i.price)+(pick[i.id]?' (Size '+pick[i.id]+')':'')+(i.in_stock?'':' [sold out]')+'\n'+pieceUrl(i.id)));window.open(wa(t.join('\n')),'_blank','noopener')};
 cl.onclick=()=>{wish=[];try{localStorage.setItem('s55wish','[]')}catch{}paintW();savedSheet()};
 act.append(go,cl);n.append(ul,act);open(n)}
const SG=[['XS',32,26,35,40],['S',34,28,37,41],['M',36,30,39,42],['L',38,32,41,43],['XL',40,34,43,44],['XXL',42,36,45,45]];
const HOW={bust:'Wrap the tape around the fullest part of your chest and keep it level across your back. Stand relaxed and breathe normally.',waist:'Measure around your natural waist, the narrowest part of your torso, about an inch above the navel.',hip:'Wrap the tape around the fullest part of your hips, roughly eight inches below your waist, keeping it level.',length:'Measure from the top of your shoulder, beside the neck, straight down to where you want the hem to end.'};
function sizeGuide(back){qnav=null;const n=el('div','sg');let unit='in',m='bust';
 n.append(el('small','num','Size guide'),el('h3',null,'Find your fit'));
 if(back&&get(back)){const bk=el('button','lnk2','\u2039 Back to '+get(back).name);bk.type='button';bk.onclick=()=>quick(back);n.append(bk)}
 const top=el('div','sgtop'),fig=el('div','fig2'),s=svgn('svg',{viewBox:'0 0 140 250','aria-hidden':'true','class':'mq2','data-m':m},fig),df=svgn('defs',{},s);
 const gr=svgn('linearGradient',{id:'dfm',x1:'0',x2:'1'},df);[['0','#e4d8c4'],['.5','#f6efe1'],['1','#d6c8b0']].forEach(([o,c])=>svgn('stop',{offset:o,'stop-color':c},gr));
 const p1=svgn('pattern',{id:'tkh',width:'6',height:'10',patternUnits:'userSpaceOnUse'},df);svgn('path',{d:'M.5 0V6',stroke:'#171312','stroke-width':'.8'},p1);
 const p2=svgn('pattern',{id:'tkv',width:'10',height:'6',patternUnits:'userSpaceOnUse'},df);svgn('path',{d:'M0 .5H6',stroke:'#171312','stroke-width':'.8'},p2);
 svgn('circle',{cx:'70',cy:'12',r:'6',fill:'#d6c8b0'},s);
 svgn('path',{d:'M52 34C52 24 88 24 88 34L112 48C117 50 118 57 115 64L105 122C103 133 105 142 108 154L114 214H26L32 154C35 142 37 133 35 122L25 64C22 57 23 50 28 48Z',fill:'url(#dfm)',stroke:'#9a8a70','stroke-width':'1.2'},s);
 svgn('path',{d:'M70 214V240M50 242H90',stroke:'#9a8a70','stroke-width':'2',fill:'none','stroke-linecap':'round'},s);
 const th=svgn('g',{class:'th'},s);svgn('rect',{x:'12',y:'0',width:'116',height:'10',rx:'2',fill:'#efc977',stroke:'#171312','stroke-opacity':'.5','stroke-width':'.6'},th);svgn('rect',{x:'12',y:'0',width:'116',height:'10',fill:'url(#tkh)'},th);
 const tl=svgn('g',{class:'tl'},s);svgn('rect',{x:'124',y:'34',width:'10',height:'180',rx:'2',fill:'#efc977',stroke:'#171312','stroke-opacity':'.5','stroke-width':'.6'},tl);svgn('rect',{x:'124',y:'34',width:'10',height:'180',fill:'url(#tkv)'},tl);
 const side=el('div','sgside'),chips=el('div','mchips'),how=el('p','how',HOW.bust);
 ['bust','waist','hip','length'].forEach(k=>{const b=el('button','mchip'+(k===m?' on':''),k[0].toUpperCase()+k.slice(1));b.type='button';b.onclick=()=>{m=k;s.setAttribute('data-m',k);tb.setAttribute('data-m',k);[...chips.children].forEach(x=>x.classList.toggle('on',x===b));how.textContent=HOW[k]};chips.append(b)});
 side.append(chips,how);top.append(fig,side);
 const un=el('div','unit');['in','cm'].forEach(u=>{const b=el('button',u===unit?'on':'',u==='in'?'Inches':'Centimetres');b.type='button';b.onclick=()=>{unit=u;[...un.children].forEach(x=>x.classList.toggle('on',x===b));fill()};un.append(b)});
 const tb=el('table','sgt'),thd=el('thead'),hr=el('tr'),bd=el('tbody');tb.setAttribute('data-m',m);
 [['Size',''],['Bust','bust'],['Waist','waist'],['Hip','hip'],['Length','length']].forEach(([t,c])=>{const h=el('th',null,t);if(c)h.setAttribute('data-c',c);hr.append(h)});thd.append(hr);tb.append(thd,bd);
 const fill=()=>{bd.replaceChildren(...SG.map(r=>{const tr=el('tr',pick[back]===r[0]?'mine':''),vals=r.slice(1).map(v=>unit==='in'?v:Math.round(v*2.54));tr.append(el('td',null,r[0]));['bust','waist','hip','length'].forEach((c,j)=>{const td=el('td',null,String(vals[j]));td.setAttribute('data-c',c);tr.append(td)});return tr}))};fill();
 const note=el('p','sgn','Approximate body measurements. Length is shoulder to hem. Between sizes? Choose the larger one, or ask us. Semi-stitched pieces can be finished to your size.'),ask=el('button','pill ink wide','Not sure? Ask on WhatsApp');
 ask.onclick=()=>window.open(wa('Hi Studio55, I need help choosing my size.'),'_blank','noopener');
 n.append(top,un,tb,note,ask);open(n)}
function skeleton(){const g=$('#grid');g.replaceChildren(...Array.from({length:4},()=>el('div','sk')))}
async function load(){
 try{const c=JSON.parse(localStorage.getItem('s55cat')||'null');if(c){items=c;draw();feature();deep()}else skeleton()}catch{skeleton()}
 try{const r=await fetch(C.supabaseUrl+'/rest/v1/products?select=*&order=created_at.desc',{headers:hdr()});
  if(!r.ok)throw 0;items=await r.json();try{localStorage.setItem('s55cat',JSON.stringify(items))}catch{}
  draw();feature();deep()}catch{if(!items.length)$('#grid').replaceChildren(el('p','note','The collection is being refreshed. Message Saniya Khan on WhatsApp for the latest pieces.'))}
}
function draw(){
 const cats=['All',...new Set(items.map(i=>i.category).filter(Boolean))],t=$('#tabs');
 t.replaceChildren(...cats.map(c=>{const b=el('button','tab'+(c===cat?' on':''),c);b.onclick=()=>{cat=c;draw()};return b}));
 const list=sortList(items.filter(i=>(cat==='All'||i.category===cat)&&(!stock||i.in_stock)&&(i.name+' '+(i.description||'')).toLowerCase().includes(q)));
 $('#cnt').textContent=list.length?list.length+(list.length===1?' piece':' pieces'):'';
 $('#grid').replaceChildren(...(list.length?list.map((i,n)=>card(i,n)):[el('p','note',items.length?'Nothing matches those filters.':'New pieces arrive often. Check back soon.')]));paintW();dock();
}
function card(i,n){
 const ms=(Array.isArray(i.media)?i.media:[]).filter(m=>m&&safe(m.url)),b=el('button','card'+(i.in_stock?'':' sold'));b.type='button';b.style.animationDelay=Math.min(n*60,400)+'ms';
 const w=el('div','cimg'),stack=el('div','stack'),dots=el('div','dots'),ct=el('span','chip ct'),layers=[];let k=0,tm=0,live=false;
 ms.forEach(()=>dots.append(el('i')));dots.hidden=ms.length<2;
 const layer=j=>{if(!layers[j]){const m=ms[j],e=media(m,'ly');if(m.type==='video'){e.loop=false;e.src=e.src.split('#')[0]+'#t=0.1'}else e.loading='eager';layers[j]=e;stack.append(e)}return layers[j]};
 const paint=(j,play)=>{k=j;layer(j);layers.forEach((e,x)=>{if(!e)return;e.classList.toggle('on',x===j);if(e.tagName==='VIDEO'){if(x===j&&play){e.currentTime=0;e.play().catch(()=>{})}else e.pause()}});
  [...dots.children].forEach((d,x)=>d.classList.toggle('on',x===j));const v=ms[j].type==='video';ct.textContent=(ms.length>1?(j+1)+' / '+ms.length:'')+(v?(ms.length>1?' · ':'')+'Video':'');ct.hidden=!ct.textContent};
 const step=()=>{if(live){paint((k+1)%ms.length,true);wait()}};
 const wait=()=>{if(!live)return;clearTimeout(tm);if(ms[k].type==='video'){const v=layers[k],go=()=>{v.removeEventListener('ended',go);clearTimeout(tm);step()};v.addEventListener('ended',go);tm=setTimeout(go,6000)}else tm=setTimeout(step,1500)};
 const start=()=>{if(ms.length<2||live)return;live=true;layer((k+1)%ms.length);paint(k,true);wait()};
 const stop=()=>{if(!live)return;live=false;clearTimeout(tm);paint(0,false)};
 if(ms.length)paint(0,false);
 w.append(stack,dots,el('span','chip st',i.in_stock?'In Stock':'Sold Out'),ct);
 b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')start()});b.addEventListener('pointerleave',stop);b.addEventListener('focus',start);b.addEventListener('blur',stop);
 b.append(w,el('h3',null,i.name),el('p',null,money(i.price)+(i.category?' · '+i.category:'')));b.onclick=()=>quick(i.id);const cw=el('div','cardw');cw.append(b,wishBtn(i.id));return cw}
function feature(){dispatchEvent(new CustomEvent('s55items',{detail:items}));if(!items.length)return;const d=Math.floor(Date.now()/864e5),i=items[d%items.length],f=$('#feature');
 f.hidden=false;f.href='?item='+i.id;const m=(i.media||[])[0];f.querySelector('.fimg').replaceChildren(...(m&&m.type!=='video'?[media(m)]:[]));
 f.querySelector('strong').textContent=i.name;f.querySelector('.fmeta span').textContent=money(i.price)}
function open(node){const s=$('#sheet'),x=el('button','xbtn','\u00D7');x.type='button';x.setAttribute('aria-label','Close');x.onclick=close;s.replaceChildren(el('div','grab'),x,node);s.style.translate='';s.hidden=$('#scrim').hidden=false;s.scrollTop=0;D.body.classList.add('sheet-open')}
function close(){qnav=null;D.body.classList.remove('sheet-open');const s=$('#sheet');s.hidden=$('#scrim').hidden=true;s.replaceChildren();s.style.translate='';s.style.transition=''}
let qnav=null;
function quick(id,shared){const i=get(id);if(!i)return;
 const ms=(Array.isArray(i.media)?i.media:[]).filter(m=>m&&safe(m.url)),n=el('div');
 if(shared)n.append(el('span','badge','Shared Piece'));
 const v=el('div','view ld'),th=el('div','thumbs'),pill=el('span','chip vp'),pv=el('button','nav l','\u2039'),nx=el('button','nav r','\u203A');
 pv.type=nx.type='button';pv.setAttribute('aria-label','Previous');nx.setAttribute('aria-label','Next');
 let cur=0,tm=0,hov=false,sx=null;
 const ar=(w,h)=>{if(w&&h)v.style.setProperty('--ar',(w/h).toFixed(4));v.classList.remove('ld')};
 function show(k){clearTimeout(tm);if(!ms.length)return;cur=(k+ms.length)%ms.length;const m=ms[cur],e=media(m,'');v.classList.add('ld');
  if(m.type==='video'){e.controls=true;e.autoplay=true;e.muted=true;e.loop=!(hov&&ms.length>1);e.addEventListener('loadedmetadata',()=>ar(e.videoWidth,e.videoHeight));e.addEventListener('ended',()=>{if(hov&&ms.length>1)show(cur+1)})}
  else{e.alt=i.name;e.loading='eager';e.decoding='async';e.addEventListener('load',()=>ar(e.naturalWidth,e.naturalHeight));if(e.complete&&e.naturalWidth)ar(e.naturalWidth,e.naturalHeight)}
  v.replaceChildren(e,pill,...(ms.length>1?[pv,nx]:[]));
  pill.textContent=(ms.length>1?(cur+1)+' / '+ms.length:'')+(m.type==='video'?(ms.length>1?' \u00B7 ':'')+'Video':'');pill.hidden=!pill.textContent;
  [...th.children].forEach((b,j)=>b.classList.toggle('on',j===cur));
  if(hov&&ms.length>1&&m.type!=='video')tm=setTimeout(()=>show(cur+1),2600)}
 v.addEventListener('pointerenter',e=>{if(e.pointerType==='touch'||ms.length<2)return;hov=true;const vid=v.querySelector('video');if(vid)vid.loop=false;else{clearTimeout(tm);tm=setTimeout(()=>show(cur+1),1800)}});
 v.addEventListener('pointerleave',()=>{hov=false;clearTimeout(tm);const vid=v.querySelector('video');if(vid)vid.loop=true});
 v.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.nav'))return;if(v.querySelector('video')&&e.clientY>v.getBoundingClientRect().bottom-64)return;sx=e.clientX});
 v.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx;sx=null;if(ms.length>1&&Math.abs(dx)>45)show(cur+(dx<0?1:-1))});
 v.addEventListener('pointercancel',()=>{sx=null});
 pv.onclick=e=>{e.stopPropagation();show(cur-1)};nx.onclick=e=>{e.stopPropagation();show(cur+1)};qnav=d=>show(cur+d);
 ms.forEach((m,k)=>{const b=el('button');b.type='button';b.setAttribute('aria-label','Show '+(m.type==='video'?'video':'photo')+' '+(k+1));const t=media(m,'');if(m.type==='video'){t.src=t.src+'#t=0.1';b.classList.add('vt')}b.append(t);b.onclick=()=>show(k);th.append(b)});
 n.append(v);if(ms.length>1)n.append(th);
 if(ms.length)show(0);else{v.classList.remove('ld');v.append(el('span','nomedia','Photo coming soon'))}
 n.append(el('h3',null,i.name),el('p','desc',i.description||''));
 const sizes=(i.sizes||'Free Size').split(',').map(x=>x.trim()).filter(Boolean),szb=el('div','szb'),szh=el('div','szh'),gl=el('button','lnk2','Size guide'),chips=el('div','szc');gl.type='button';gl.onclick=()=>sizeGuide(i.id);szh.append(el('span',null,'Size'),gl);
 sizes.forEach(v=>{const b=el('button','szchip'+(pick[i.id]===v?' on':''),v);b.type='button';b.onclick=()=>{pick[i.id]=pick[i.id]===v?'':v;try{localStorage.setItem('s55pick',JSON.stringify(pick))}catch{}[...chips.children].forEach(x=>x.classList.toggle('on',x.textContent===pick[i.id]))};chips.append(b)});
 szb.append(szh,chips);n.append(szb,el('h3','pr',money(i.price)));
 const r=el('div','acts'),add=el('button','pill ink wide',i.in_stock?'Add to Bag':'Sold Out');add.disabled=!i.in_stock;
 add.onclick=()=>{bag[i.id]=(bag[i.id]||0)+1;saveBag();dock();close()};
 const ask=el('button','pill ask','Ask about this piece');ask.onclick=()=>window.open(wa('Hi Studio55, I am interested in '+i.name+' ('+money(i.price)+').'+(pick[i.id]?'\nSize: '+pick[i.id]:'')+'\n'+pieceUrl(i.id)),'_blank','noopener');
 const sv=wishBtn(i.id),sh=el('button','pill','Share');r.append(add,ask,sv,sh);n.append(r);
 const tray=el('div','tray');tray.hidden=true;const url=location.origin+location.pathname+'?item='+i.id;
 const mk=(t,f)=>{const b=el('button','pill',t);b.onclick=f;tray.append(b)};
 mk('WhatsApp',()=>window.open(wa('Have a look at this dress from Studio55: '+i.name+' '+url),'_blank','noopener'));
 mk('Copy Link',async function(){try{await navigator.clipboard.writeText(url);this.textContent='Copied'}catch{}});
 if(navigator.share)mk('Share\u2026',()=>navigator.share({title:i.name,url}).catch(()=>{}));
 sh.onclick=()=>{tray.hidden=!tray.hidden};n.append(tray);open(n)}
D.addEventListener('keydown',e=>{if(qnav&&!$('#sheet').hidden&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))qnav(e.key==='ArrowRight'?1:-1)});
function dock(){const ids=Object.keys(bag).filter(id=>get(id)),c=ids.reduce((a,id)=>a+bag[id],0),d=$('#dock');
 d.hidden=!c;$('#dcount').textContent=c+(c>1?' items':' item')+' in bag';$('#dtotal').textContent=money(ids.reduce((a,id)=>a+bag[id]*get(id).price,0))}
function checkout(){
 const ids=Object.keys(bag).filter(id=>get(id)),ref='#S55-'+Math.random().toString(36).slice(2,6).toUpperCase(),n=el('div');
 n.append(el('h3',null,'Your Bag'),el('small',null,'Order '+ref));
 const tot=()=>ids.reduce((a,id)=>a+bag[id]*get(id).price,0),tl=el('h3',null);
 const rows=ids.map(id=>{const i=get(id),r=el('div','row'),q=el('b',null,bag[id]);
  const pm=(t,d)=>{const b=el('button','pill',t);b.onclick=()=>{bag[id]=Math.max(0,bag[id]+d);if(!bag[id]){delete bag[id];saveBag();dock();ids.length===1?close():checkout();return}q.textContent=bag[id];saveBag();tl.textContent=money(tot());qrDraw();dock()};return b};
  r.append(el('span',null,i.name),pm('−',-1),q,pm('+',1));return r});
 tl.textContent=money(tot());
 const f=(l,t)=>{const x=el('label',null,l),i=t?el('textarea'):el('input');if(t)i.rows=2;x.append(i);n.append(x);return i};
 n.append(...rows,tl);const nm=f('Your name'),ad=f('Delivery area / address',1),nt=f('Size / note',1);
 const upi=()=>'upi://pay?pa='+encodeURIComponent(C.upiId)+'&pn='+encodeURIComponent(C.upiName)+'&am='+tot()+'&cu=INR&tn='+encodeURIComponent(ref);
 const r=el('div','row'),pay=el('a','pill gold','Pay via UPI');pay.href=upi();pay.style.display='inline-flex';pay.style.alignItems='center';pay.style.textDecoration='none';
 const qb=el('div','qr'),qrDraw=()=>{pay.href=upi();try{qb.replaceChildren(qrSvg(upi()))}catch{qb.replaceChildren()}};qrDraw();
 const cp=el('button','pill','Copy UPI ID');cp.onclick=async()=>{try{await navigator.clipboard.writeText(C.upiId);cp.textContent='Copied'}catch{}};
 const go=el('button','pill ink','Send Order on WhatsApp');
 go.onclick=()=>{const L=['Studio55 Order '+ref,''];ids.forEach(id=>L.push('• '+get(id).name+' x'+bag[id]+(pick[id]?' (Size '+pick[id]+')':'')+' — '+money(get(id).price*bag[id])));
  L.push('','Total: '+money(tot()),'Name: '+nm.value.trim(),'Address: '+ad.value.trim(),'Size/Note: '+nt.value.trim(),'','Payment: UPI to '+C.upiId);window.open(wa(L.join('\n')),'_blank','noopener')};
 r.append(pay,cp);n.append(qb,el('small','qrc','Scan with any UPI app, then send the order on WhatsApp'),r,go);open(n)}
function deep(){const id=new URLSearchParams(location.search).get('item');if(id&&get(id)&&$('#sheet').hidden)quick(id,1)}
const S=[['01','Stitched'],['02','Semi-Stitched'],['03','Size & Availability']];
$('#svc').replaceChildren(...S.map(([a,b],k)=>{const x=el('button',k?'':'on');x.append(el('small',null,a),D.createTextNode(b));x.onclick=()=>{svc=b;[...$('#svc').children].forEach(c=>c.classList.toggle('on',c===x))};return x}));
$('#isend').onclick=()=>window.open(wa('Hi Studio55, I have an enquiry about '+svc+' dresses.\nName: '+$('#iname').value.trim()+'\n'+$('#inote').value.trim()),'_blank','noopener');
$('#search').oninput=e=>{q=e.target.value.toLowerCase().trim();draw()};
$('#dock').onclick=checkout;$('#scrim').onclick=close;D.onkeydown=e=>{if(e.key==='Escape')close()};
addEventListener('s55open',e=>quick(e.detail));
(()=>{const s=$('#sheet');let y0=null,dy=0;
 s.addEventListener('touchstart',e=>{y0=(s.scrollTop<=0&&e.touches.length===1&&!e.target.closest('.view,.thumbs'))?e.touches[0].clientY:null;dy=0},{passive:true});
 s.addEventListener('touchmove',e=>{if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);if(dy>0){s.style.transition='none';s.style.translate='0 '+dy+'px'}},{passive:true});
 s.addEventListener('touchend',()=>{if(y0==null)return;s.style.transition='translate .3s';if(dy>110)close();else s.style.translate='0 0';y0=null;dy=0})})();
$('#hrt0').append(heartSvg());
$('#sort').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sort=b.dataset.s;[...$('#sort').children].forEach((x,k)=>{x.classList.toggle('on',x===b);if(x===b)$('#sort').style.setProperty('--i',k)});draw()});
$('#stk').onchange=e=>{stock=e.target.checked;draw()};$('#saved').onclick=savedSheet;paintW();
load()})();
