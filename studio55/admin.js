(()=>{const C=window.S55,D=document,$=s=>D.querySelector(s),$$=s=>[...D.querySelectorAll(s)];
const el=(t,c,x)=>{const e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const safe=u=>{try{const l=new URL(u);return l.protocol==='https:'||l.protocol==='blob:'?l.href:''}catch{return''}};
const money=n=>C.currency+Number(n).toLocaleString('en-IN');
const B=C.supabaseUrl,K=C.supabaseKey,PUB=B+'/storage/v1/object/public/product-images/',MAX=6,CATS=['Pakistani Premium','Festive','Suits','Co-ords','Kurtis','Gowns','Stitched','Semi-Stitched'];
let S=null,items=[],filter='all',q='',edit=null,queue=[],removed=[],busy=false,tt;
try{S=JSON.parse(localStorage.getItem('s55sess')||'null')}catch{}
const store=s=>{S=s;try{s?localStorage.setItem('s55sess',JSON.stringify(s)):localStorage.removeItem('s55sess')}catch{}};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
const sess=j=>({access:j.access_token,refresh:j.refresh_token,exp:Date.now()+(j.expires_in-30)*1000});
const placeholder=()=>/your-project|YOUR-ANON/i.test(B+K)||!B||!K;
async function auth(grant,body){if(placeholder())throw new Error('Setup needed: add your Supabase URL and key to config.js.');
 let r;try{r=await fetch(B+'/auth/v1/token?grant_type='+grant,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify(body)})}
 catch{throw new Error('Cannot reach Supabase. Check supabaseUrl in config.js and your internet connection.')}
 const j=await r.json().catch(()=>({})),m=j.error_description||j.msg||j.message||'Sign-in failed';
 if(!r.ok){if(r.status===401||/api key|apikey/i.test(m))throw new Error('The Supabase key in config.js is not accepted. Copy the anon or publishable key again.');
  if(/invalid login/i.test(m))throw new Error('Wrong email or password, or this user does not exist yet in Supabase Authentication.');throw new Error(m)}
 return sess(j)}
async function token(){if(!S)throw new Error('auth');if(Date.now()>S.exp){try{store(await auth('refresh_token',{refresh_token:S.refresh}))}catch{store(null);showGate();throw new Error('auth')}}return S.access}
async function api(url,o={}){const t=await token(),r=await fetch(url,{...o,headers:{apikey:K,Authorization:'Bearer '+t,...(o.headers||{})}});
 if(r.status===401){store(null);showGate()}
 if(!r.ok){let m='Request failed';try{m=(await r.json()).message||m}catch{}throw new Error(m)}return r}
const rest=(p,o)=>api(B+'/rest/v1/products'+p,o);
const mediaEl=m=>{const v=m.type==='video',e=el(v?'video':'img');e.src=safe(m.url);if(v){e.muted=true;e.playsInline=true;e.preload='metadata'}else e.alt='';return e};
const showGate=()=>{$('#app').hidden=true;$('#gate').hidden=false};
const showApp=()=>{$('#gate').hidden=true;$('#app').hidden=false;load()};
const setView=v=>{D.body.dataset.view=v;$('#t1').classList.toggle('on',v==='list');$('#t2').classList.toggle('on',v==='edit');scrollTo(0,0)};
/* auth */
$('#eye').onclick=()=>{const p=$('#pw'),s=p.type==='password';p.type=s?'text':'password';$('#eye').textContent=s?'Hide':'Show'};
$('#login').onsubmit=async e=>{e.preventDefault();$('#lerr').textContent='';const b=$('#lgo');b.disabled=true;
 try{store(await auth('password',{email:$('#em').value.trim(),password:$('#pw').value}));$('#pw').value='';showApp()}
 catch(x){$('#lerr').textContent=x.message;const c=$('#login');c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}b.disabled=false};
$('#out').onclick=()=>{store(null);items=[];showGate()};
/* list */
async function load(){try{items=await(await rest('?select=*&order=created_at.desc')).json();render()}catch(x){if(x.message!=='auth')toast(x.message)}}
function render(){
 $('#k1').textContent=items.length;$('#k2').textContent=items.filter(i=>i.in_stock).length;$('#k3').textContent=items.filter(i=>!i.in_stock).length;
 const L=items.filter(i=>(filter==='all'||(filter==='in')===i.in_stock)&&(i.name+' '+(i.category||'')).toLowerCase().includes(q));
 $('#list').replaceChildren(...(L.length?L.map(row):[el('p','empty','No dresses here yet.')]))}
function row(i){const r=el('div','row'+(i.in_stock?'':' sold')),th=el('div','rth'),m=(i.media||[])[0];if(m&&safe(m.url))th.append(mediaEl(m));
 const inf=el('button','rinfo');inf.append(el('b',null,i.name),el('span',null,money(i.price)+(i.category?' · '+i.category:'')));inf.onclick=()=>openEdit(i);
 const t=el('button','tog'+(i.in_stock?' on':''),i.in_stock?'In Stock':'Sold Out');t.onclick=()=>toggle(i);
 const d=el('button','del','Delete');d.onclick=()=>confirmDel(i);const ed=el('button','ed','Edit');ed.onclick=()=>openEdit(i);const body=el('div','rbody'),acts=el('div','racts');acts.append(t,ed,d);body.append(inf,acts);r.append(th,body);return r}
async function toggle(i){const v=!i.in_stock;i.in_stock=v;render();
 try{await rest('?id=eq.'+encodeURIComponent(i.id),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({in_stock:v})})}catch{i.in_stock=!v;render();toast('Could not update stock')}}
$('#sq').oninput=e=>{q=e.target.value.toLowerCase().trim();render()};
$$('#pills button').forEach(b=>b.onclick=()=>{filter=b.dataset.f;$$('#pills button').forEach(x=>x.classList.toggle('on',x===b));render()});
/* editor */
CATS.forEach(c=>{const b=el('button','chip',c);b.type='button';b.onclick=()=>{$('#cat').value=c;chips();preview()};$('#chips').append(b)});
const chips=()=>$$('#chips .chip').forEach(b=>b.classList.toggle('on',b.textContent===$('#cat').value.trim()));
function reset(){queue.forEach(m=>m.preview&&URL.revokeObjectURL(m.preview));edit=null;queue=[];removed=[];
 ['nm','cat','pr','sz','ds'].forEach(k=>$('#'+k).value='');$('#ok').checked=true;$('#et').textContent='Add Dress';counter();chips();drawQ()}
function openEdit(i){if(!i){reset();setView('edit');return}
 reset();edit=i;$('#et').textContent='Edit Dress';$('#nm').value=i.name;$('#cat').value=i.category||'';$('#pr').value=i.price;$('#sz').value=i.sizes||'';$('#ds').value=i.description||'';$('#ok').checked=i.in_stock;
 queue=(i.media||[]).map(m=>({url:m.url,type:m.type,old:true}));counter();chips();drawQ();setView('edit')}
const counter=()=>$('#cc').textContent=$('#ds').value.length+' / 600';
function drawQ(){$('#queue').replaceChildren(...queue.map((m,k)=>{const b=el('button','qi'+(k?'':' cover'));b.type='button';b.append(mediaEl({url:m.preview||m.url,type:m.type}));if(!k)b.append(el('span','cv','Cover'));
 b.onclick=()=>{if(k){queue.unshift(queue.splice(k,1)[0]);drawQ()}};
 const x=el('span','qx','×');x.onclick=e=>{e.stopPropagation();const[r]=queue.splice(k,1);if(r.old)removed.push(r.url);else URL.revokeObjectURL(r.preview);drawQ()};b.append(x);return b}));
 $('#qn').textContent=queue.length+' / '+MAX;preview()}
function preview(){const p=$('#pv'),m=queue[0],w=el('div','pimg'),ok=$('#ok').checked,c=$('#cat').value.trim(),pr=$('#pr').value;
 if(m)w.append(mediaEl({url:m.preview||m.url,type:m.type}));w.append(el('span','pst',ok?'In Stock':'Sold Out'));
 p.replaceChildren(w,el('h4',null,$('#nm').value.trim()||'Dress name'),el('p',null,(pr?money(pr):C.currency+'0')+(c?' · '+c:'')));p.classList.toggle('sold',!ok)}
['nm','cat','pr','sz','ok'].forEach(k=>$('#'+k).addEventListener('input',()=>{chips();preview()}));$('#ds').addEventListener('input',counter);
function addFiles(fl){for(const f of fl){if(queue.length>=MAX){toast('Maximum 6 files');break}
 const v=f.type.startsWith('video/'),im=f.type.startsWith('image/');if(!v&&!im)continue;if(v&&f.size>25e6){toast('Videos must be under 25 MB');continue}
 queue.push({file:f,type:v?'video':'image',preview:URL.createObjectURL(f)})}drawQ()}
const dz=$('#dz');dz.onclick=()=>$('#fi').click();dz.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#fi').click()}};
$('#fi').onchange=e=>{addFiles(e.target.files);e.target.value=''};
['dragenter','dragover'].forEach(n=>dz.addEventListener(n,e=>{e.preventDefault();dz.classList.add('over')}));
['dragleave','drop'].forEach(n=>dz.addEventListener(n,e=>{e.preventDefault();dz.classList.remove('over')}));
dz.addEventListener('drop',e=>addFiles(e.dataTransfer.files));
async function webp(f){const bm=await createImageBitmap(f),s=Math.min(1,1000/Math.max(bm.width,bm.height)),c=D.createElement('canvas');
 c.width=Math.round(bm.width*s);c.height=Math.round(bm.height*s);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
 return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('Image conversion failed')),'image/webp',.8))}
async function up(m){let blob=m.file,ext;if(m.type==='image'){blob=await webp(m.file);ext='webp'}else ext=m.file.type==='video/webm'?'webm':'mp4';
 const p=Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;
 await api(B+'/storage/v1/object/product-images/'+p,{method:'POST',headers:{'Content-Type':blob.type||'application/octet-stream'},body:blob});return PUB+p}
const rmFiles=urls=>{const p=urls.filter(u=>typeof u==='string'&&u.startsWith(PUB)).map(u=>decodeURIComponent(u.slice(PUB.length)));
 return p.length?api(B+'/storage/v1/object/product-images',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefixes:p})}):Promise.resolve()};
async function save(){if(busy)return;const name=$('#nm').value.trim(),price=Number($('#pr').value);
 if(!name||$('#pr').value===''||!(price>=0)){toast('Add a name and a price');return}
 busy=true;const b=$('#sv');b.disabled=true;b.textContent='Saving…';
 try{const media=[];for(const m of queue)media.push({url:m.old?m.url:await up(m),type:m.type});
  const body={name,category:$('#cat').value.trim()||null,price,sizes:$('#sz').value.trim()||null,description:$('#ds').value.trim()||null,in_stock:$('#ok').checked,media};
  const r=await rest(edit?'?id=eq.'+encodeURIComponent(edit.id):'',{method:edit?'PATCH':'POST',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify(body)});
  const[row]=await r.json();items=edit?items.map(i=>i.id===row.id?row:i):[row,...items];
  if(removed.length)await rmFiles(removed).catch(()=>{});
  toast('Saved');reset();render();setView('list')}
 catch(x){toast(x.message==='auth'?'Session expired, sign in again':x.message)}
 busy=false;b.disabled=false;b.textContent='Save Dress'}
$('#sv').onclick=save;$('#cn').onclick=()=>{reset();setView('list')};
/* delete */
function confirmDel(i){$('#dn').textContent=i.name;$('#dlg').hidden=false;
 $('#dyes').onclick=async()=>{$('#dlg').hidden=true;const prev=items;items=items.filter(x=>x.id!==i.id);render();
  try{await rest('?id=eq.'+encodeURIComponent(i.id),{method:'DELETE'});await rmFiles((i.media||[]).map(m=>m.url)).catch(()=>{});if(edit&&edit.id===i.id)reset();toast('Deleted')}
  catch{items=prev;render();toast('Could not delete')}}}
$('#dno').onclick=()=>$('#dlg').hidden=true;D.addEventListener('keydown',e=>{if(e.key==='Escape')$('#dlg').hidden=true});
/* nav */
$('#t1').onclick=()=>setView('list');$('#t2').onclick=()=>{reset();setView('edit')};$('#fab').onclick=()=>{reset();setView('edit')};
reset();S?showApp():showGate();
if(placeholder())$('#lerr').textContent='Setup needed: add your Supabase URL and key to config.js.';
})();
