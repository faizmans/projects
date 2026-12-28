// Three-way merge: a change on either device is kept. If both changed the same value, the saved (remote) one wins.
function merge(b,l,r){const s=JSON.stringify;if(s(l)===s(r)||s(l)===s(b))return r;if(s(r)===s(b))return l;
 const key=x=>x.id??x.t+x.text;
 if(Array.isArray(r)&&Array.isArray(l)){const map=a=>Object.fromEntries((a||[]).map(x=>[key(x),x])),o=merge(map(b),map(l),map(r)),list=Object.values(o);return list[0]?.text?list.sort((a,c)=>c.t-a.t):list}
 if(l&&r&&typeof l==='object'&&typeof r==='object'){const out={};for(const k of new Set([...Object.keys(r),...Object.keys(l)])){const bv=b?.[k];
   if(!(k in l)){if(bv===undefined||s(bv)!==s(r[k]))out[k]=r[k]}else if(!(k in r)){if(bv===undefined||s(bv)!==s(l[k]))out[k]=l[k]}else out[k]=merge(bv,l[k],r[k])}return out}
 return r}
// A small form pop-up used for editing and PIN reset
function ask(title,fields,done){const d=document.createElement('dialog');d.className='ask';
 d.innerHTML=`<form><h2>${esc(title)}</h2>${fields.map(([n,label,type,val,extra=''])=>`<label>${label}<input name="${n}" type="${type}" value="${esc(val)}" required ${extra}></label>`).join('')}<small role="alert"></small><div><button type="button">Cancel</button><button class="go">Save</button></div></form>`;
 document.body.append(d);d.onclose=()=>d.remove();d.querySelector('button').onclick=()=>d.close();
 d.firstChild.onsubmit=e=>{e.preventDefault();e.stopPropagation();const err=done(Object.fromEntries(new FormData(e.target)));if(err)return d.querySelector('small').textContent=err;d.close();save();render();toast('Saved')};d.showModal()}
// Monthly fees. The id is worked out from plan, student and month, so two devices cannot create it twice.
const hash=t=>[...t].reduce((h,c)=>(h*31+c.charCodeAt(0))%9007199254,7)+1;
function runPlans(){const now=today().slice(0,7);let made=0;for(const p of db.plans||[]){while(p.last<now){const d=new Date(p.last+'-15');d.setMonth(d.getMonth()+1);p.last=d.toISOString().slice(0,7);
   const due=`${p.last}-${String(p.day).padStart(2,'0')}`;db.students.filter(s=>p.batch==='all'||s.batch===+p.batch).forEach(s=>{const id=-hash(`${p.id}|${s.id}|${p.last}`);if(!db.fees.some(f=>f.id===id)){db.fees.push({id,sid:s.id,amt:p.amt,due,status:'due',utr:''});made++}})}}
 if(made){save();toast(`${made} monthly fees added`)}}
function receipt(f){const s=who(f.sid),c=document.createElement('canvas'),x=c.getContext('2d');c.width=720;c.height=760;x.fillStyle='#fff';x.fillRect(0,0,720,760);x.textAlign='center';
 const line=(t,y,size=32,col='#0c1030')=>{x.fillStyle=col;x.font=`700 ${size}px system-ui,sans-serif`;x.fillText(t,360,y,660)},no='R'+String(Math.abs(f.id)).slice(-8);
 line(db.payee,90,44);line('Fee receipt '+no,150,28,'#626783');line(money(f.amt),300,110,'#0a8f5b');line('Received from '+s.name,390);line(batchName(s.batch),440,28,'#626783');line('Due date '+f.due,530);line('Paid on '+(f.paidAt||'not recorded'),580);line(f.utr?'UPI, UTR '+f.utr:'Cash or manual entry',630,28,'#626783');
 const bin=atob(c.toDataURL('image/png').split(',')[1]),file=new File([Uint8Array.from(bin,ch=>ch.charCodeAt(0))],no+'.png',{type:'image/png'}),text=`Receipt ${no}: ${money(f.amt)} received for ${s.name}. Thank you.`;
 if(navigator.canShare?.({files:[file]}))return navigator.share({files:[file],text}).catch(()=>{});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();const p=s.phone.replace(/\D/g,'');window.open(`https://wa.me/${p.length===10?'91'+p:p}?text=${encodeURIComponent(text)}`,'_blank','noopener');toast('Receipt saved. Attach it in the chat')}
const xbtn=(k,id,t)=>`<button type="button" data-x="${k}" data-id="${id}">${t}</button>`;
function decorate(){const v=$('#view'),own=owner();
 if(page==='attendance'){const d=v.querySelector('h1+p');if(d)d.innerHTML=`<input type="date" id="day" value="${day}" max="${today()}" aria-label="Attendance date">`}
 if(page==='students'&&own)v.querySelectorAll('[data-sid]').forEach(e=>e.querySelector('.acts').insertAdjacentHTML('beforeend',xbtn('student',e.dataset.sid,'Edit name')));
 if(page==='batches'&&own)v.querySelectorAll('[data-a=teach]').forEach(e=>e.insertAdjacentHTML('afterend',xbtn('batch',e.dataset.id,'Edit')));
 if(page==='fees'){v.querySelectorAll('.fee').forEach(card=>{const b=card.querySelector('[data-a=send],[data-a=delFee],[data-a=approve]'),f=db.fees.find(f=>f.id===+b?.dataset.id)||(feeTab==='paid'&&null);if(f&&f.status==='due'&&own)card.insertAdjacentHTML('beforeend',xbtn('fee',f.id,'Edit fee'))});
  if(feeTab==='paid'){const paid=db.fees.filter(f=>f.status==='paid'&&can(f.sid)).sort((a,c)=>a.due.localeCompare(c.due));v.querySelectorAll('.fee').forEach((card,i)=>paid[i]&&card.insertAdjacentHTML('beforeend',xbtn('receipt',paid[i].id,'Send receipt')))}
  const form=v.querySelector('[data-f=fee]');if(form){form.querySelector('.go').insertAdjacentHTML('beforebegin','<label class="rep"><input type="checkbox" name="repeat"> Repeat every month</label>');
   form.insertAdjacentHTML('afterend',(db.plans||[]).map(p=>`<div class="row"><div>${money(p.amt)} monthly<small>${p.batch==='all'?'All students':esc(batchName(+p.batch))}, day ${p.day}</small></div>${xbtn('stop',p.id,'Stop')}</div>`).join(''))}}}
const baseRender=render;render=move=>{
 if(!role){day=today();batch=null;filter=''}
 else{if(page==='attendance'&&stash&&stash.tid===tid){day=stash.day;batch=stash.batch}
  if(db.plans){const keep=db.plans.filter(p=>p.batch==='all'||db.batches.some(b=>b.id===+p.batch));if(keep.length!==db.plans.length){db.plans=keep;save()}}
  runPlans()}
 baseRender(move);if(role)decorate()};
document.addEventListener('change',e=>{if(e.target.id!=='day')return;const v=e.target.value;if(!v||v>today()||keep()){e.target.value=day;return}day=v;draft=null;render()});
document.addEventListener('submit',e=>{const f=e.target;if(f.dataset.f!=='fee'||!owner()||!f.repeat?.checked)return;const due=f.due.value,batch=f.batch.value,amt=+f.amt.value;db.plans??=[];
 if(db.plans.some(p=>p.batch===batch&&p.amt===amt))return;db.plans.push({id:newId(),batch,amt,day:Math.min(28,+due.slice(8)),last:due.slice(0,7)});log(`Monthly fee of ${money(amt)} set`)},true);
document.addEventListener('click',e=>{const pin=e.target.closest('[data-a=pin]');if(pin){e.stopPropagation();const t=db.teachers.find(t=>t.id===+pin.dataset.id);if(owner()&&t)ask('New PIN for '+t.name,[['pin','4 to 8 digits','password','','inputmode="numeric" maxlength="8"']],v=>{if(!pinOk(v.pin))return 'Use 4 to 8 digits';t.pin=v.pin;log('Reset PIN for '+t.name)});return}
 const b=e.target.closest('[data-x]');if(!b)return;const k=b.dataset.x,id=+b.dataset.id,f=db.fees.find(f=>f.id===id);
 if(k==='receipt'){if(f?.status==='paid'&&can(f.sid))receipt(f);return}
 if(!owner())return;
 if(k==='stop'){db.plans=db.plans.filter(p=>p.id!==id);log('Monthly fee stopped');save();render()}
 if(k==='student'){const s=who(id);ask('Edit student',[['name','Name','text',s.name]],v=>{const n=v.name.trim();if(!n)return 'Enter a name';if(db.students.some(x=>x.id!==id&&x.name.toLowerCase()===n.toLowerCase()&&x.phone===s.phone))return 'This student already exists';s.name=n})}
 if(k==='batch'){const x=db.batches.find(b=>b.id===id);ask('Edit batch',[['name','Batch name','text',x.name],['time','Start time','time',x.time]],v=>{const n=v.name.trim();if(!n||db.batches.some(y=>y.id!==id&&y.name.toLowerCase()===n.toLowerCase()))return 'Use a different name';x.name=n;x.time=v.time})}
 if(k==='fee'&&f?.status==='due')ask('Edit fee',[['amt','Amount','number',f.amt,'min="1"'],['due','Due date','date',f.due]],v=>{const amt=+v.amt;if(!(amt>0))return 'Enter an amount';if(db.fees.some(y=>y!==f&&y.sid===f.sid&&y.due===v.due&&y.amt===amt))return 'This fee already exists';log(`Edited fee for ${who(f.sid).name}: ${money(f.amt)} due ${f.due} to ${money(amt)} due ${v.due}`);f.amt=amt;f.due=v.due})},true);

// Floating register tiles. Only position and rotation animate, behind the content, so layout never moves.
function floaters(){const layer=document.createElement('div');layer.className='float';layer.setAttribute('aria-hidden','true');
 layer.innerHTML=['P','₹','✓','A','₹','P','✓','P'].map((t,i)=>`<i class="f${i}">${t}</i>`).join('');return layer}
document.body.append(floaters());
new MutationObserver(()=>{const g=$('#gate');if(g&&!g.querySelector('.float'))g.prepend(floaters())}).observe(document.body,{childList:true});

// Record corrections to attendance: any past date, or a saved mark that changes
document.addEventListener('click',e=>{if(!e.target.closest('#save')||!draft)return;const old=marks(),n=inBatch().filter(s=>old[s.id]&&old[s.id]!==(draft[s.id]||'P')).length;
 if(n||day<today())log(`Changed attendance for ${day}, ${batch?batchName(batch):'No batch'}: ${n} saved marks changed`)},true);
