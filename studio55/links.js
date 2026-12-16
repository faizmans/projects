(()=>{const C=window.S55,D=document,$=s=>D.querySelector(s);
const digits=String(C.whatsapp||'').replace(/\D/g,''),handle=String(C.instagram||'').replace(/[^A-Za-z0-9._]/g,'');
$('#l3').href='https://wa.me/'+digits+'?text='+encodeURIComponent('Hi Studio55, I found you through your links page and would like to ask about a dress.');
$('#l4').href='https://instagram.com/'+handle;$('#l4s').textContent='@'+handle;
if(C.agencyCredit===false)D.querySelectorAll('.cr').forEach(e=>e.remove());
const safe=u=>{try{return new URL(u).protocol==='https:'?u:''}catch{return''}};
function paint(list){const live=list.filter(i=>i.in_stock);if(!live.length)return;
 $('#l1s').textContent=live.length+(live.length>1?' pieces':' piece')+' available now';
 const m=(live[0].media||[]).find(x=>x.type!=='video'&&safe(x.url));
 if(m){const t=D.createElement('span'),i=D.createElement('img');t.className='th';i.src=m.url;i.alt='';t.append(i);$('#l1a').replaceChildren(t)}}
try{const c=JSON.parse(localStorage.getItem('s55cat')||'null');if(Array.isArray(c))paint(c)}catch{}
fetch(C.supabaseUrl+'/rest/v1/products?select=id,in_stock,media&order=created_at.desc',{headers:Object.assign({apikey:C.supabaseKey},/^sb_/.test(C.supabaseKey)?{}:{Authorization:'Bearer '+C.supabaseKey})})
 .then(r=>r.ok?r.json():Promise.reject()).then(l=>Array.isArray(l)&&paint(l)).catch(()=>{});
})();
