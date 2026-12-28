const KEY='hajri-family-v1',$=s=>document.querySelector(s);
const today=()=>new Date().toLocaleDateString('en-CA'),money=n=>'₹'+Number(n).toLocaleString('en-IN');
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const seed={upi:'yourname@bank',payee:'Your Tuition Class',students:['Aarav Patel','Diya Shah','Kabir Mehta','Isha Desai','Vivaan Joshi','Anaya Trivedi'].map((name,i)=>({id:i+1,name,phone:''})),attendance:{},fees:[]};
seed.batches=[{id:1,name:'Std 9 Maths',time:'16:00'},{id:2,name:'Std 10 Science',time:'18:00'}];seed.students.forEach((s,i)=>s.batch=i<3?1:2);
seed.students.forEach(s=>seed.fees.push({id:s.id,sid:s.id,amt:1500,due:today(),status:'due',utr:''}));
// A class connected to Supabase starts empty: no sample students and no default teacher
if(typeof SUPABASE_URL==='string'&&SUPABASE_URL){Object.assign(seed,{students:[],fees:[],batches:[],teachers:[]})}
let db=seed;try{db=JSON.parse(localStorage.getItem(KEY))||seed}catch{}
db.batches??=[];db.pins??={owner:'1111',teacher:'2222'};
if(!db.teachers){db.teachers=[{id:1,name:'Teacher',pin:db.pins.teacher||'2222'}];db.batches.forEach(b=>b.teacher=1);delete db.pins.teacher;try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}}
let tid=+sessionStorage.getItem('hajri-tid'),role=sessionStorage.getItem('hajri-role');if(role==='teacher'&&!db.teachers.some(t=>t.id===tid))role=null;
// Opening or refreshing the page always asks for the PIN. Only a reload made by sync keeps the session.
if(!sessionStorage.getItem('hajri-keep')||db.pins.owner==='1111')role=null;sessionStorage.removeItem('hajri-keep');
let page=role==='teacher'?'attendance':role?'home':'login',paying=null;
let batch=null;
const batchName=id=>db.batches.find(b=>b.id===id)?.name||'No batch';
const mine=()=>owner()?db.batches:db.batches.filter(b=>b.teacher===tid);
const visible=()=>owner()?db.students:db.students.filter(s=>mine().some(b=>b.id===s.batch));
const can=sid=>visible().some(s=>s.id===sid);
const teacherOptions=sel=>[{id:0,name:'No teacher'},...db.teachers].map(t=>`<option value="${t.id}" ${t.id===(sel||0)?'selected':''}>${esc(t.name)}</option>`).join('');
const pinOk=(p,id)=>/^[0-9]{4,8}$/.test(p)&&true;
const groups=()=>[...mine(),...(owner()&&db.students.some(s=>!s.batch)?[{id:0,name:'No batch'}]:[])];
const inBatch=()=>visible().filter(s=>(s.batch||0)===batch);
const options=sel=>[{id:0,name:'No batch'},...db.batches].map(b=>`<option value="${b.id}" ${b.id===(sel||0)?'selected':''}>${esc(b.name)}</option>`).join('');
const owner=()=>role==='owner',initials=n=>esc(n.split(' ').map(w=>w[0]).join('').slice(0,2));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{toast('Could not save on this device')}};
const who=id=>db.students.find(s=>s.id===id);
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),2200)}
const tabs={owner:['home','attendance','fees','students','batches','settings'],teacher:['attendance','fees','students']};
const list=a=>`<div class="list">${a.join('')||'<div class="row"><p>Nothing here yet.</p></div>'}</div>`;
const row=(title,sub,end='')=>`<div class="row"><div>${title}<small>${sub}</small></div><div>${end}</div></div>`;
const btn=(a,id,t,c='')=>`<button class="${c}" data-a="${a}" data-id="${id}">${t}</button>`;
let day=today(),stash=null,lastId=0;
const newId=()=>lastId=Math.max(lastId+1,Date.now()*100+Math.floor(Math.random()*100));
const marks=()=>db.attendance[day]||{};
const remind=f=>{const s=who(f.sid),p=s.phone.replace(/\D/g,'');return `https://wa.me/${p.length===10?'91'+p:p}?text=${encodeURIComponent(`Fee of ${money(f.amt)} for ${s.name} is due on ${f.due}. Please pay by UPI to ${db.upi}.`)}`};
let noShare=false;
const upiQR=amt=>{const q=qrcode(0,'M');q.addData(`upi://pay?pa=${encodeURIComponent(db.upi).replace('%40','@')}&pn=${encodeURIComponent(db.payee)}&am=${amt}&cu=INR`);q.make();return q};
function qrImage(name,amt){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=720;c.height=960;x.fillStyle='#fff';x.fillRect(0,0,720,960);x.textAlign='center';
 const text=(t,y,size,color='#0c1030')=>{x.fillStyle=color;x.font=`700 ${size}px system-ui,sans-serif`;x.fillText(t,360,y,660)};
 text(db.payee,80,40);text(money(amt),170,80);text('Fee for '+name,225,32,'#626783');
 const q=upiQR(amt),n=q.getModuleCount(),z=Math.floor(560/n),o=(720-n*z)/2;x.fillStyle='#000';for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(o+k*z,270+r*z,z,z);
 text('UPI ID: '+db.upi,890,34);text('Scan or copy the ID to pay',935,26,'#626783');
 const b=atob(c.toDataURL('image/png').split(',')[1]);return new File([Uint8Array.from(b,ch=>ch.charCodeAt(0))],'fee-qr.png',{type:'image/png'})}
function sendQR(sid,amt){if(db.upi==='yourname@bank')return toast('Owner: set your UPI ID in Settings first');
 const s=who(sid),text=`Fee reminder: ${money(amt)} for ${s.name}. UPI ID: ${db.upi} (${db.payee}). Scan the QR or pay to this ID, then send us the 12-digit UTR.`;
 let file;try{file=qrImage(s.name,amt)}catch{return toast('QR did not load. Check your internet')}
 log(`Opened QR message of ${money(amt)} for ${s.name}`);
 if(!noShare&&navigator.canShare?.({files:[file]}))return navigator.share({files:[file],text}).catch(e=>{if(e.name!=='AbortError'){noShare=true;toast('Sharing failed. Tap Send QR again')}});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();
 const p=s.phone.replace(/\D/g,'');window.open(`https://wa.me/${p.length===10?'91'+p:p}?text=${encodeURIComponent(text)}`,'_blank','noopener');toast('QR saved. Attach it in the chat')}
const feeRow=f=>row(esc(who(f.sid).name),`${money(f.amt)}, due ${f.due}${f.utr?', UTR '+esc(f.utr):''}`,
 f.status==='paid'?'<span class="stamp">Paid</span>':f.status==='check'?(owner()?btn('approve',f.id,'Approve','go')+' '+btn('reject',f.id,'Reject'):'Waiting for owner'):`${btn('send',f.id,'Send QR','go')} ${btn('pay',f.id,'Show QR')} ${owner()?btn('approve',f.id,'Cash received'):''}`);
const when=t=>new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const DELICATE=/^(Marked paid|Cash received|Rejected payment|Saved UTR|Created \d+ fees|Edited fee|Changed attendance|Monthly fee|Deleted|Exported|Changed UPI|Changed owner|Reset PIN|Added teacher|Failed login|Wrong current PIN)/;
function log(text,actor){if(!DELICATE.test(text))return;db.log??=[];db.log.unshift({t:Date.now(),who:actor||(owner()?'Owner':db.teachers.find(t=>t.id===tid)?.name||'Unknown'),text});db.log.length=Math.min(db.log.length,2000);save()}
const logRow=l=>`<div class="row entry"><div>${esc(l.text)}<small>${esc(l.who)}, ${when(l.t)}</small></div></div>`;
const feeName=f=>`${money(f.amt)} for ${who(f.sid).name}`;
const dirty=()=>!!draft&&inBatch().some(s=>(draft[s.id]||'P')!==(marks()[s.id]||'P'));
const saveLabel=(off,saved)=>saved&&!dirty()?'Attendance saved':`Save attendance, ${off} absent`;
function sync(){const st=inBatch(),off=st.filter(s=>draft[s.id]==='A').length,saved=st.every(s=>marks()[s.id]),b=$('#save');$('#here').textContent=st.length-off;$('#gone').textContent=off;$('#state').textContent=dirty()?'Changes not saved':saved?'Saved for today':'Not saved yet';b.textContent=saveLabel(off,saved);b.disabled=saved&&!dirty()}
const keep=()=>page==='attendance'&&dirty()&&!confirm('Attendance is not saved. Leave and lose your changes?');
window.onbeforeunload=e=>{if(role&&page==='attendance'&&dirty())e.preventDefault()};
let feeTab='due',dtab='over';
let openId=0;
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset.sid){if(d.open)openId=+d.dataset.sid;else if(openId===+d.dataset.sid)openId=0}},true);
db.user??='owner';db.teachers.forEach(t=>{if(t.user)return;const base=t.name.toLowerCase().replace(/[^a-z0-9]/g,'')||'teacher';let u=base,n=2;while(u===db.user||db.teachers.some(x=>x.user===u))u=base+n++;t.user=u});save();
let idle;const bump=()=>{clearTimeout(idle);idle=setTimeout(()=>{if(!role)return;if(page==='attendance'&&dirty())stash={day,batch,tid,draft:{...draft}};log('Logged out after 5 minutes idle');sessionStorage.removeItem('hajri-role');role=null;page='login';draft=null;render(1)},300000)};['pointerdown','keydown','scroll'].forEach(n=>addEventListener(n,bump,true));bump();
function exportExcel(list,file,label,all){if(!window.XLSX){toast('Excel tool did not load. Check your internet');return false}
 const wb=XLSX.utils.book_new(),add=(name,head,rows)=>{const w=XLSX.utils.aoa_to_sheet([head,...rows]);w['!cols']=head.map(()=>({wch:18}));XLSX.utils.book_append_sheet(wb,w,name)},
 state={due:'Unpaid',check:'To approve',paid:'Paid'},sorted=[...list].sort((a,b)=>batchName(a.batch).localeCompare(batchName(b.batch))||a.name.localeCompare(b.name)),
 sum=(sid,st)=>db.fees.filter(f=>f.sid===sid&&f.status===st).reduce((n,f)=>n+f.amt,0),teacher=id=>{const b=db.batches.find(b=>b.id===id);return db.teachers.find(t=>t.id===b?.teacher)?.name||''};
 add('Students',['Batch','Name','Teacher','Parent phone','Days present','Days marked','Attendance %','Paid','Unpaid','To approve'],sorted.map(s=>{const m=Object.values(db.attendance).filter(m=>m[s.id]),p=m.filter(m=>m[s.id]==='P').length;return [batchName(s.batch),s.name,teacher(s.batch),s.phone||'',p,m.length,m.length?Math.round(p/m.length*100):'',sum(s.id,'paid'),sum(s.id,'due'),sum(s.id,'check')]}));
 add('Attendance',['Date','Batch','Name','Status'],Object.keys(db.attendance).sort().flatMap(d=>sorted.filter(s=>db.attendance[d][s.id]).map(s=>[d,batchName(s.batch),s.name,db.attendance[d][s.id]==='P'?'Present':'Absent'])));
 add('Fees',['Batch','Name','Amount','Due date','Status','Paid on','UTR'],sorted.flatMap(s=>db.fees.filter(f=>f.sid===s.id).map(f=>[batchName(s.batch),s.name,f.amt,f.due,state[f.status],f.paidAt||'',f.utr||''])));
 const gone=(db.past||[]).filter(p=>all||list.length&&p.batch===(list[0].batch||0));
 if(gone.length)add('Deleted students fees',['Name','Amount','Paid on'],gone.map(p=>[p.name||'Not recorded',p.amt,p.paidAt]));
 if(all){add('Batches',['Batch','Time','Teacher','Students'],db.batches.map(b=>[b.name,b.time,teacher(b.id),db.students.filter(s=>s.batch===b.id).length]));
  add('Teachers',['Name','Username'],db.teachers.map(t=>[t.name,t.user]));
  add('Audit log',['Time','Who','Action'],(db.log||[]).map(l=>[new Date(l.t).toLocaleString('en-IN'),l.who,l.text]))}
 XLSX.writeFile(wb,file);log(`Exported ${label} to Excel`);return true}
const exportAllData=()=>exportExcel(db.students,fileName('hajri-all-data'),'all data',true);
const exportBatch=id=>exportExcel(db.students.filter(s=>(s.batch||0)===id),fileName(batchName(id)),`batch ${batchName(id)}`);
function removeStudents(ids){db.past=[...(db.past||[]),...db.fees.filter(f=>ids.has(f.sid)&&f.status==='paid').map(f=>({id:f.id,amt:f.amt,paidAt:f.paidAt||'',name:who(f.sid).name,batch:who(f.sid).batch||0}))];db.students=db.students.filter(s=>!ids.has(s.id));db.fees=db.fees.filter(f=>!ids.has(f.sid));for(const d in db.attendance){ids.forEach(i=>delete db.attendance[d][i]);if(!Object.keys(db.attendance[d]).length)delete db.attendance[d]}draft=null}
const fileName=n=>n.replace(/[^\p{L}\p{N}]+/gu,'-')+'-'+today()+'.xlsx';
const views={
login(){return `<section class="login"><h1>Hajri</h1><p>Log in with your username and PIN.</p><form data-f="login" autocomplete="off"><input name="user" required placeholder="Username" aria-label="Username" autocapitalize="none" autocorrect="off" spellcheck="false"><input name="pin" class="mask" data-masked="1" type="text" autocomplete="off" inputmode="numeric" maxlength="8" required placeholder="PIN" aria-label="PIN"><button class="go">Log in</button></form></section>`},
home(){const t=today(),add=a=>a.reduce((x,f)=>x+f.amt,0),open=db.fees.filter(f=>f.status!=='paid'),paid=[...db.fees.filter(f=>f.status==='paid'),...(db.past||[])],total=add(db.fees)+add(db.past||[]),got=total?add(paid)/total:0,late=db.fees.filter(f=>f.status==='due'&&f.due<t),check=db.fees.filter(f=>f.status==='check'),m=db.attendance[t]||{},
 pct=ids=>{let p=0,n=0;Object.values(db.attendance).forEach(a=>ids.forEach(i=>{if(a[i]){n++;if(a[i]==='P')p++}}));return n?Math.round(p/n*100):null},show=v=>v===null?'–':v+'%',inB=id=>db.students.filter(s=>(s.batch||0)===id),all=[...db.batches,...(inB(0).length?[{id:0,name:'No batch'}]:[])],
 pend=all.filter(b=>inB(b.id).length&&!inB(b.id).every(s=>m[s.id])),nophone=db.students.filter(s=>!s.phone).length,absent=db.students.filter(s=>m[s.id]==='A').length,
 todo=[db.upi==='yourname@bank'&&['upi','Add your UPI ID','Needed before sending QR','Set up'],!db.students.length&&['add','Add your first student','Then create fees','Add'],check.length&&['approve',`${check.length} payment${check.length>1?'s':''} to approve`,`${money(add(check))}, check your bank first`,'Review'],...pend.map(b=>['att:'+b.id,`Attendance pending: ${esc(b.name)}`,`${inB(b.id).length} students`,'Mark']),late.length&&['late',`${money(add(late))} overdue`,`${late.length} unpaid past the due date`,'Remind'],nophone&&['phone',`${nophone} without parent phone`,'Reminders need a number','Add']].filter(Boolean),
 bar=(name,note,v)=>`<div class="row"><div>${name}<small>${note}</small></div><b>${show(v)}</b><div class="meter" style="--p:${(v||0)/100}"><i></i></div></div>`;
 const head=`<div class="hi"><p>${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</p><h2>${todo.length?`${todo.length} thing${todo.length>1?'s':''} to do`:'All caught up'}</h2></div>
<div class="quick">${[['mark','✓','Attendance'],['add','+','Add student'],['fee','₹','Create fees']].map(([k,i,n])=>`<button data-a="go" data-id="${k}"><i>${i}</i>${n}</button>`).join('')}</div>
<div class="seg">${[['over','Today'],['batch','Batches'],['data','Data']].map(([k,n])=>`<button data-a="dtab" data-id="${k}" aria-pressed="${k===dtab}">${n}</button>`).join('')}</div>`;
 if(dtab==='batch'){return head+`<h2>Batches</h2>${list(db.batches.map(b=>bar(esc(b.name),`${b.time}, ${inB(b.id).length} students, ${money(add(open.filter(f=>inB(b.id).some(s=>s.id===f.sid))))} pending`,pct(inB(b.id).map(s=>s.id)))))}<h2>Teachers</h2>${list(db.teachers.map(x=>{const st=db.students.filter(s=>db.batches.some(b=>b.id===s.batch&&b.teacher===x.id));return bar(esc(x.name),`${st.length} students, last active ${x.seen?when(x.seen):'never'}`,pct(st.map(s=>s.id)))}))}<p><br>${btn('tab','batches','Manage batches and teachers','go')}</p>`}
 if(dtab==='data'){return head+`<h2>Export to Excel</h2><div class="xl">${btn('exportAll',0,'Download all data','go')}${list(all.map(b=>row(esc(b.name),`${inB(b.id).length} students`,btn('exportBatch',b.id,'Excel'))))}</div>
<h2>Delete</h2><details><summary>Students (${db.students.length})</summary><input class="search" type="search" placeholder="Find student" aria-label="Find student">${db.students.map(s=>`<div class="row entry"><div>${esc(s.name)}<small>${esc(batchName(s.batch))}</small></div><div>${btn('delStudent',s.id,'Delete','del')}</div></div>`).join('')}</details>
<details><summary>Teachers (${db.teachers.length})</summary>${db.teachers.map(x=>row(esc(x.name),'Username: '+esc(x.user),btn('delTeacher',x.id,'Delete','del'))).join('')}</details>
<details><summary>Data by batch</summary><p>Removes that batch’s students with their fees and attendance. The batch itself stays. Its Excel file downloads first.</p>${all.map(b=>row(esc(b.name),`${inB(b.id).length} students`,inB(b.id).length?btn('wipeBatch',b.id,'Delete data','del'):'Empty')).join('')}</details>`}
 const days=Object.keys(db.attendance).sort().slice(-7),watch=db.students.map(s=>{const a=pct([s.id]),d=add(late.filter(f=>f.sid===s.id));return {s,why:[a!==null&&a<75?`Attendance ${a}%`:'',d?`${money(d)} overdue`:''].filter(Boolean).join(', ')}}).filter(x=>x.why);
 return head+`${todo.length?`<div class="todo">${todo.slice(0,6).map(([k,a,b,c])=>`<button data-a="go" data-id="${k}"><span><b>${a}</b><small>${b}</small></span><em>${c}</em></button>`).join('')}</div>`:'<p>Nothing is waiting for you today.</p>'}
<h2>Money</h2><section class="hero" style="--p:${got}"><div class="liquid"><b></b><b></b><b></b><b></b><b></b></div><div><p>Still to collect</p><strong data-n="${add(open)}">${money(add(open))}</strong></div><p>${money(add(paid))} collected of ${money(total)}</p></section>
<div class="kpis">${[['Students',db.students.length],['Absent today',Object.keys(m).length?absent:'–'],['Attendance',show(pct(db.students.map(s=>s.id)))],['Collected this month',money(add(paid.filter(f=>f.paidAt?.startsWith(t.slice(0,7)))))]].map(([k,v])=>`<div><b>${v}</b><small>${k}</small></div>`).join('')}</div>
<h2>Daily attendance</h2><div class="chart">${days.map(d=>{const a=Object.values(db.attendance[d]),v=Math.round(a.filter(x=>x==='P').length/a.length*100);return `<div><b>${v}%</b><i style="height:${v}px"></i><small>${d.slice(8)}/${d.slice(5,7)}</small></div>`}).join('')||'<p>Save attendance to see the trend.</p>'}</div>
${watch.length?'<h2>Needs attention</h2>'+list(watch.map(x=>row(esc(x.s.name),x.why))):''}
<h2>Recent activity</h2>${list((db.log||[]).slice(0,4).map(logRow))}<p><br>${btn('tab','logs','Open audit log','go')}</p>`},
logs(){return `<h1>Audit log</h1><input class="search" type="search" placeholder="Search by person or action" aria-label="Search log"><p><br>${btn('csv',0,'Download CSV')}</p><br>${list((db.log||[]).map(logRow))}`},
attendance(){const g=groups();if(!g.length)return '<h1>Attendance</h1><p>No batch is assigned to you yet. Ask the owner.</p>';
 if(!g.some(b=>b.id===batch)){batch=g[0]?.id??0;draft=null}
 if(draftDay!==day){draft=null;draftDay=day}
 if(stash&&stash.day===day&&stash.batch===batch&&stash.tid===tid){draft=stash.draft;stash=null;toast('Unsaved marks restored')}
 const m=draft??={...marks()},st=inBatch(),off=st.filter(s=>m[s.id]==='A').length,saved=st.length&&st.every(s=>marks()[s.id]);
 const done=b=>{const l=visible().filter(s=>(s.batch||0)===b);return l.length&&l.every(s=>marks()[s.id])},away=st.filter(s=>marks()[s.id]==='A');
 return `<h1>Attendance</h1><p>${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</p><div class="chips">${g.map(b=>`<button data-a="batch" data-id="${b.id}" aria-pressed="${b.id===batch}">${esc(b.name)}${done(b.id)?' ✓':''}</button>`).join('')}</div>
<div class="tally"><div><b id="here">${st.length-off}</b>Present</div><div class="away"><b id="gone">${off}</b>Absent</div><div><b>${st.length}</b>Total</div></div>
<div class="tools"><input class="search" type="search" placeholder="Find student" aria-label="Find a student">${btn('allPresent',0,'Mark all present')}</div>
<div class="tiles">${st.map(s=>{const x=m[s.id]==='A',n=esc(s.name),k=initials(s.name);return `<button class="tile ${x?'off':''}" data-name="${esc(s.name.toLowerCase())}" data-a="mark" data-id="${s.id}" aria-pressed="${x}" aria-label="${n}, mark absent"><span class="face"><i>${k}</i><span>${n}<br><small>Present</small></span></span><span class="face"><i>${k}</i><span>${n}<br><small>Absent</small></span></span></button>`}).join('')||'<p>No students in this batch.</p>'}</div>
${saved&&away.length?'<h2>Tell absent students’ parents</h2>'+list(away.map(s=>{const p=s.phone.replace(/\D/g,'');return row(esc(s.name),esc(s.phone||'No phone added'),`<a href="https://wa.me/${p.length===10?'91'+p:p}?text=${encodeURIComponent(`${s.name} was absent from class on ${day}.`)}" target="_blank" rel="noopener">Send message</a>`)})):''}
${st.length?`<div class="dock"><small id="state">${dirty()?'Changes not saved':saved?'Saved for today':'Not saved yet'}</small>${`<button class="go" id="save" data-a="saveAtt" ${saved&&!dirty()?'disabled':''}>${saveLabel(off,saved)}</button>`}</div>`:''}`},
batches(){return `<h1>Batches</h1><form data-f="batch"><input name="name" required placeholder="Batch name"><input name="time" type="time" required aria-label="Start time"><select name="teacher" aria-label="Teacher">${teacherOptions()}</select><button class="go">Add batch</button></form><br>${list(db.batches.map(b=>row(esc(b.name),`${b.time}, ${db.students.filter(s=>s.batch===b.id).length} students`,`<select data-a="teach" data-id="${b.id}" aria-label="Teacher for ${esc(b.name)}">${teacherOptions(b.teacher)}</select> ${btn('delBatch',b.id,'Delete')}`)))}<h2>Teachers</h2>${list(db.teachers.map(t=>row(esc(t.name),'Username: '+esc(t.user)+', '+esc(db.batches.filter(b=>b.teacher===t.id).map(b=>b.name).join(', ')||'No batches'),btn('pin',t.id,'Reset PIN')+' '+btn('delTeacher',t.id,'Delete'))))}<form data-f="teacher"><input name="name" required placeholder="Teacher name"><input name="user" required pattern="[A-Za-z0-9._]{3,20}" placeholder="Username" autocapitalize="none"><input name="pin" class="mask" data-masked="1" type="text" autocomplete="off" inputmode="numeric" pattern="[0-9]{4,8}" required placeholder="PIN, 4 to 8 digits"><button class="go">Add teacher</button></form>`},
fees(){const t=today(),all=db.fees.filter(f=>can(f.sid)),of=k=>all.filter(f=>f.status===k),sum=l=>l.reduce((a,f)=>a+f.amt,0),late=of('due').filter(f=>f.due<t),
 when=f=>{const d=Math.round((new Date(f.due)-new Date(t))/864e5),n=Math.abs(d),u=n===1?'day':'days';return d<0?`${n} ${u} late`:d===0?'Due today':`Due in ${n} ${u}`},
 card=f=>{const s=who(f.sid),st=f.status;return `<div class="fee entry ${st==='due'&&f.due<t?'late':st}"><div class="top"><i>${initials(s.name)}</i><div class="nm"><b>${esc(s.name)}</b><small>${esc(batchName(s.batch))}</small></div><div class="amt"><b>${money(f.amt)}</b><small>${st==='paid'?'Paid':st==='check'?'To approve':when(f)}</small></div></div>${
 st==='due'?`<div class="acts">${btn('send',f.id,'Send QR','go')}${btn('pay',f.id,'Show QR')}${owner()?btn('cash',f.id,'Cash'):''}</div>`:st==='check'?`<p>UTR ${esc(f.utr)}</p>${owner()?`<div class="acts">${btn('approve',f.id,'Approve','go')}${btn('reject',f.id,'Reject')}</div>`:''}`:''}${owner()?btn('delFee',f.id,'Delete entry','del small'):''}</div>`},
 shown=of(feeTab).sort((a,b)=>a.due.localeCompare(b.due));
 return `<h1>Fees</h1><div class="sum"><div><small>Unpaid</small><b>${money(sum(of('due')))}</b></div><div class="${late.length?'bad':''}"><small>Overdue</small><b>${money(sum(late))}</b></div></div>
<div class="seg">${[['due','Unpaid'],['check','To approve'],['paid','Paid']].map(([k,n])=>`<button data-a="feeTab" data-id="${k}" aria-pressed="${k===feeTab}">${n} <em>${of(k).length}</em></button>`).join('')}</div>
<input class="search" type="search" placeholder="Search name or batch" aria-label="Search fees">
<div class="fees">${shown.map(card).join('')||`<p>${feeTab==='due'?'Nothing to collect.':feeTab==='check'?'Nothing waiting for approval.':'No payments yet.'}</p>`}</div>
${owner()?`<details><summary>Create fees</summary><form data-f="fee"><input name="amt" type="number" min="1" required placeholder="Amount per student"><select name="batch" aria-label="Who pays"><option value="all">All students</option>${db.batches.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select><input name="due" type="date" required value="${t}" aria-label="Due date"><button class="go">Create fees</button></form></details>`:''}`},
students(){const cards=visible().map(s=>{const open=db.fees.filter(f=>f.sid===s.id&&f.status==='due'),sum=open.reduce((a,f)=>a+f.amt,0),waiting=db.fees.some(f=>f.sid===s.id&&f.status==='check'),days=Object.values(db.attendance).filter(m=>m[s.id]),came=days.filter(m=>m[s.id]==='P').length,low=days.length&&came/days.length<.75;
 return {sum,due:!!sum,low:!!low,nophone:!s.phone,html:`<article data-name="${esc((s.name+' '+batchName(s.batch)).toLowerCase())}" data-due="${sum?1:''}" data-low="${low?1:''}" data-nophone="${s.phone?'':1}"><details data-sid="${s.id}" ${s.id===openId?'open':''}>
<summary><i>${initials(s.name)}</i><span class="nm"><b>${esc(s.name)}</b><small>${esc(batchName(s.batch))}</small>${low?'<small class="owes">Low attendance</small>':''}</span><span class="amt ${sum?'owes':''}"><b>${sum?money(sum):waiting?'Check':'✓'}</b><small>${sum?'due':waiting?'payment':'no dues'}</small></span></summary>
<div class="more"><p>${days.length?`Came ${came} of ${days.length} days`:'No attendance yet'}</p>
${owner()?`<label>Batch<select data-a="assign" data-id="${s.id}">${options(s.batch)}</select></label><form data-f="phone" data-id="${s.id}"><label>Parent phone<input name="phone" type="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" required placeholder="10-digit number" value="${esc(s.phone)}"></label><button>Save</button></form>`:`<p>Parent phone: ${esc(s.phone||'not added')}</p>`}
<div class="acts">${s.phone?`<a href="tel:${esc(s.phone)}">Call parent</a>`:''}${sum?`<button class="go" data-a="send" data-id="${open[0].id}">Send ${money(open[0].amt)} QR</button>`:''}</div></div></details></article>`}}).sort((a,b)=>b.sum-a.sum);
 return `<h1>Students</h1>${owner()?'<details class="add"><summary>+ Add student</summary><form data-f="student"><input name="name" required placeholder="Student name"><input name="phone" type="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="Parent phone, 10 digits"><select name="batch" aria-label="Batch">'+options()+'</select><button class="go">Save student</button></form></details>':''}<input class="search" type="search" placeholder="Search name or batch" aria-label="Search students"><div class="picks">${[['','All students',cards.length],['due','Fees due',cards.filter(c=>c.due).length],['low','Low attendance',cards.filter(c=>c.low).length],['nophone','No phone',cards.filter(c=>c.nophone).length]].map(([k,t,n])=>`<button data-a="filter" data-id="${k}" aria-pressed="${k===filter}"><b>${n}</b>${t}</button>`).join('')}</div><p class="hint">Tap a student to see more.</p><div class="cards">${cards.map(c=>c.html).join('')||'<p>No students yet.</p>'}</div>`},
settings(){if(db.pins.owner==='1111')return `<section class="setup"><div class="lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="3"/><path d="M8 11V8a4 4 0 018 0v3"/></svg></div><h2>Secure your account</h2><p>Set your own owner PIN to continue.</p><form data-f="pins"><input type="hidden" name="current" value="1111"><label>Username<input name="user" required value="${esc(db.user)}" autocapitalize="none" autocomplete="off"></label><label>New PIN<input name="owner" type="password" inputmode="numeric" maxlength="8" required autocomplete="new-password" placeholder="6 to 8 digits"></label><label>Repeat PIN<input name="again" type="password" inputmode="numeric" maxlength="8" required autocomplete="new-password" placeholder="Type it again"></label><label class="show"><input type="checkbox"> Show PIN</label><ul><li id="c1">6 to 8 digits</li><li id="c2">Not easy to guess</li><li id="c3">Both PINs match</li></ul><button class="go">Save and continue</button></form></section>`;
return `<h1>Settings</h1><h2>UPI details</h2><form data-f="upi"><input name="upi" required value="${esc(db.upi)}" aria-label="UPI ID"><input name="payee" required value="${esc(db.payee)}" aria-label="Payee name"><button class="go">Save details</button></form><h2>Owner login</h2>${db.pins.owner==='1111'?'<p>Set your own PIN to continue. The current PIN is 1111.</p>':''}<form data-f="pins"><input name="user" required value="${esc(db.user)}" aria-label="Owner username" autocapitalize="none"><input name="current" type="password" inputmode="numeric" required placeholder="Current PIN"><input name="owner" type="password" inputmode="numeric" maxlength="8" required placeholder="New PIN, 6 to 8 digits"><input name="again" type="password" inputmode="numeric" maxlength="8" required placeholder="Repeat new PIN"><button class="go">Save owner login</button></form>`},
pay(){const f=db.fees.find(f=>f.id===paying),q=upiQR(f.amt);
 return `<h1>Collect ${money(f.amt)}</h1><p>Ask the parent to scan this, or share the UPI ID.</p><div id="qr">${q.createImgTag(6,0,'UPI QR code')}</div>${list([row(esc(db.upi),esc(db.payee),btn('copy',0,'Copy ID'))])}<form data-f="utr"><input name="utr" inputmode="numeric" pattern="[0-9]{12}" required placeholder="12-digit UTR number"><button class="go">Save UTR</button></form>${f.status==='due'?btn('send',f.id,'Send QR on WhatsApp','go wide'):''}`}};
let draft=null,draftDay='';
const icon={home:'M3 11l9-7 9 7v9h-6v-6H9v6H3z',attendance:'M4 5h16v15H4zM8 14l3 3 5-6M8 3v4M16 3v4',fees:'M7 5h10M7 10h10M7 5c8 0 8 9 0 9l8 6',students:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-8 14-8 14 0M17 4c4 1 4 6 0 7M19 15c2 1 3 3 3 6',batches:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',settings:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4'};
function burst(){const e=document.createElement('div');e.className='burst';e.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 13l5 5L20 6"/></svg>';document.body.append(e);setTimeout(()=>e.remove(),1350)}
function countUp(){const e=$('[data-n]');if(!e)return;const t=money(e.dataset.n);e.setAttribute('aria-label',t);let k=0;
 e.innerHTML=[...t].map(c=>/[0-9]/.test(c)?`<span class="odo" aria-hidden="true"><span style="--d:${c};--k:${k++}">${[0,1,2,3,4,5,6,7,8,9].map(n=>`<span>${n}</span>`).join('')}</span></span>`:`<span aria-hidden="true">${c}</span>`).join('')}
function reveal(){if(matchMedia('(prefers-reduced-motion:reduce)').matches||!window.IntersectionObserver)return;const io=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -60px'});
 document.querySelectorAll('main>h2,main>.list,.chart,.kpis>div,.cards>article').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight-80){el.classList.add('pre');io.observe(el)}})}
document.addEventListener('pointermove',e=>{const h=e.target.closest?.('.hero');if(!h)return;const r=h.getBoundingClientRect();h.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*8+'deg');h.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*8+'deg')});
document.addEventListener('pointerup',()=>{const h=$('.hero');if(h){h.style.removeProperty('--rx');h.style.removeProperty('--ry')}});
let navRole;
function renderNav(){const n=$('#nav');if(navRole!==role){navRole=role;n.innerHTML=role?tabs[role].map(t=>`<button data-a="tab" data-id="${t}" aria-label="${t==='home'?'Home':t}"><svg viewBox="0 0 24 24"><path d="${icon[t]}"/></svg><span>${t==='home'?'Home':t[0].toUpperCase()+t.slice(1)}</span></button>`).join(''):''}
 const cur=page==='pay'?'fees':page==='logs'?'home':page;n.querySelectorAll('button').forEach(b=>b.dataset.id===cur?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))}
function render(move){const setup=role==='owner'&&db.pins.owner==='1111';if(setup)page='settings';document.body.toggleAttribute('data-setup',setup);document.body.dataset.role=role||'';document.body.dataset.page=page;const v=$('#view');v.classList.remove('enter');v.innerHTML=views[page]();renderNav();if(page==='students')sift();
 if(move){scrollTo(0,0);[...v.children].forEach((c,i)=>c.style.setProperty('--i',Math.min(i,4)));void v.offsetWidth;v.classList.add('enter');countUp();reveal()}}
$('#out').onclick=()=>{if(keep())return;log('Logged out');sessionStorage.removeItem('hajri-role');role=null;page='login';draft=null;render(1)};
document.onchange=e=>{if(!owner())return;if(e.target.dataset.a==='teach'){db.batches.find(b=>b.id===+e.target.dataset.id).teacher=+e.target.value;log(`Assigned ${db.teachers.find(t=>t.id===+e.target.value)?.name||'no teacher'} to ${batchName(+e.target.dataset.id)}`);save();render();return toast('Teacher assigned')}if(e.target.dataset.a!=='assign')return;who(+e.target.dataset.id).batch=+e.target.value;draft=null;save();log(`Moved ${who(+e.target.dataset.id).name} to ${batchName(+e.target.value)}`);toast('Batch updated')};
let filter='';
function sift(){const box=$('.search'),q=(box?.value||'').toLowerCase();(box?.closest('details')||document).querySelectorAll('article,.entry,.tile').forEach(a=>a.hidden=!(a.dataset.name||a.textContent.toLowerCase()).includes(q)||!!(a.tagName==='ARTICLE'&&filter&&!a.dataset[filter]))}
document.oninput=e=>{if(e.target.matches('.search'))sift()};
document.onclick=e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a,id=+b.dataset.id,f=db.fees.find(f=>f.id===id);
 if((a==='pay'&&!(f&&can(f.sid)))||(a==='mark'&&!can(id)))return;
 if((a==='tab'||(a==='batch'&&id!==batch))&&keep())return;
 if(a==='dtab'){dtab=b.dataset.id;return render()}
 if(a==='go'){if(!owner())return;const [k,v]=b.dataset.id.split(':');draft=null;day=today();
  if(k==='att'||k==='mark'){page='attendance';if(v!==undefined)batch=+v}
  else if(k==='upi')page='settings';else if(k==='add'||k==='phone'){page='students';filter=k==='phone'?'nophone':''}
  else{page='fees';feeTab=k==='approve'?'check':'due'}
  render(1);const open=k==='add'?$('details.add'):k==='fee'?$('main details'):null;if(open){open.open=true;open.scrollIntoView({block:'center'})}return}
 if(a==='allPresent'){inBatch().forEach(s=>draft[s.id]='P');document.querySelectorAll('.tile').forEach(t=>{t.classList.remove('off');t.setAttribute('aria-pressed',false)});return sync()}
 if(a==='tab'){day=today();if(!owner()&&!tabs[role].includes(b.dataset.id))return;page=b.dataset.id;draft=null;return render(1)}
 if(a==='pay'){paying=id;page='pay';return render(1)}
 if((a==='approve'||a==='reject'||a==='phone'||a==='pin'||a==='delTeacher')&&!owner())return;
 if(a==='phone'){const p=prompt('Parent phone',who(id).phone);if(p===null)return;who(id).phone=p.trim();log(`Changed phone for ${who(id).name}`)}
 if(a==='batch'){batch=id;draft=null;return render(1)}
 if(a==='delBatch'){if(!owner())return;log(`Deleted batch ${batchName(id)}`);db.batches=db.batches.filter(b=>b.id!==id);db.students.forEach(s=>{if(s.batch===id)s.batch=0});toast('Batch deleted')}
 if(a==='pin'){const p=prompt('New PIN, 4 to 8 digits');if(p===null)return;if(!pinOk(p,id))return toast('Use 4 to 8 digits, not already taken');db.teachers.find(t=>t.id===id).pin=p;log(`Reset PIN for ${db.teachers.find(t=>t.id===id).name}`),toast('PIN changed')}
 if(a==='delTeacher'){log(`Deleted teacher ${db.teachers.find(t=>t.id===id)?.name}`);db.teachers=db.teachers.filter(t=>t.id!==id);db.batches.forEach(b=>{if(b.teacher===id)b.teacher=0});toast('Teacher deleted')}
 if(a==='filter'){filter=b.dataset.id;document.querySelectorAll('[data-a=filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));return sift()}
 if(a==='send')return f&&can(f.sid)&&f.status==='due'&&sendQR(f.sid,f.amt);
 if(a==='sendAll')return can(id)&&sendQR(id,db.fees.filter(x=>x.sid===id&&x.status==='due').reduce((t,x)=>t+x.amt,0));
 if(a==='csv'){if(!owner())return;const q=x=>'"'+String(x).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"',link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+[['Time','Who','Action'],...(db.log||[]).map(l=>[new Date(l.t).toISOString(),l.who,l.text])].map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'}));link.download='audit-log.csv';return link.click()}
 if(a==='feeTab'){feeTab=b.dataset.id;return render()}
 if(a==='cash'){if(!owner()||!f||f.status!=='due')return;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Confirm cash';b.classList.add('sure');setTimeout(()=>{delete b.dataset.sure;b.textContent='Cash';b.classList.remove('sure')},3000);return}f.status='paid';f.paidAt=today();log(`Cash received: ${feeName(f)}`);burst();toast('Marked as paid');return render()}
 if(['exportBatch','exportAll','delStudent','wipeBatch','delFee'].includes(a)){if(!owner())return;
  if(a==='exportBatch'){if(exportBatch(id))toast('Excel downloaded');return}
  if(a==='exportAll'){if(exportAllData())toast('Excel downloaded');return}
  if(a==='delFee'){if(!f)return;log(`Deleted fee entry: ${feeName(f)}, ${f.status}`);db.fees=db.fees.filter(x=>x!==f);toast('Fee entry deleted')}
  if(a==='delStudent'){const x=who(id);if(!x||!exportBatch(x.batch||0))return;
   const paid=db.fees.filter(f=>f.sid===id&&f.status==='paid').reduce((n,f)=>n+f.amt,0);log(`Deleted student ${x.name} (collected ${money(paid)})`);removeStudents(new Set([id]));toast('Student deleted')}
  if(a==='wipeBatch'){const l=db.students.filter(s=>(s.batch||0)===id);if(!l.length||!exportBatch(id))return;log(`Deleted data of batch ${batchName(id)}: ${l.length} students`);removeStudents(new Set(l.map(s=>s.id)));toast('Batch data deleted')}
  save();return render()}
 if(a==='copy')return navigator.clipboard?.writeText(db.upi).then(()=>toast('UPI ID copied'),()=>toast('Copy failed'));
 if(a==='mark'){draft[id]=draft[id]==='A'?'P':'A';const off=draft[id]==='A';b.classList.toggle('off',off);b.setAttribute('aria-pressed',off);sync();return navigator.vibrate?.(10)}
 if(a==='saveAtt'){db.attendance[day]={...marks(),...Object.fromEntries(inBatch().map(s=>[s.id,draft[s.id]||'P']))};burst();log(`Saved attendance, ${batch?batchName(batch):'No batch'}: ${inBatch().filter(s=>draft[s.id]==='A').length} absent of ${inBatch().length}`),toast('Attendance saved')}
 if(a==='approve'){f.status='paid';burst();f.paidAt=today(),log(`Marked paid: ${feeName(f)}`),toast('Marked as paid')}
 if(a==='reject'){f.status='due';f.utr='';log(`Rejected payment: ${feeName(f)}`),toast('Payment rejected')}
 save();render()};
document.onsubmit=e=>{e.preventDefault();const k=e.target.dataset.f,v=Object.fromEntries(new FormData(e.target)),next=newId;
 if(k==='login'){const u=v.user.trim().toLowerCase(),now=Date.now();db.tries??={};const r=db.tries[u]??={n:0,until:0};
 if(now<r.until)return toast(`Locked. Try again in ${Math.ceil((r.until-now)/60000)} min`);
 const isOwner=u===db.user,t=db.teachers.find(t=>t.user===u);
 if(!(isOwner?v.pin===db.pins.owner:t&&v.pin===t.pin)){r.n++;if(r.n%5===0)r.until=now+60000*Math.min(30,2**(r.n/5-1));log(`Failed login for ${u.slice(0,20)}`,'Unknown');e.target.pin.value='';return toast(now<r.until?'Too many tries. Login locked':'Wrong username or PIN')}
 delete db.tries[u];if(t&&!isOwner)t.seen=Date.now();role=isOwner?'owner':'teacher';tid=isOwner?0:t.id;batch=null;draft=null;sessionStorage.setItem('hajri-role',role);sessionStorage.setItem('hajri-tid',tid);log('Logged in');page=tabs[role][0];return render(1)}
 if(k==='phone'){const id=+e.target.dataset.id;if(!owner())return;who(id).phone=v.phone;openId=id;log(`Changed phone for ${who(id).name}`);save();toast('Phone saved');return render()}
 if(k==='teacher'){const name=v.name.trim();const u=v.user.trim().toLowerCase();if(!name||!pinOk(v.pin))return toast('Use a name and a 4 to 8 digit PIN');if(u===db.user||db.teachers.some(t=>t.user===u))return toast('Username already taken');db.teachers.push({id:newId(),name,user:u,pin:v.pin});log(`Added teacher ${name}`),toast('Teacher added')}
 if(k==='pins'){const u=v.user.trim().toLowerCase();
 if(v.current!==db.pins.owner){log('Wrong current PIN while changing owner login');return toast('Current PIN is wrong')}
 if(!/^[a-z0-9._]{3,20}$/.test(u)||db.teachers.some(t=>t.user===u))return toast('Choose another username');
 if(!/^[0-9]{6,8}$/.test(v.owner)||['123456','000000','111111'].includes(v.owner))return toast('Use 6 to 8 digits that are hard to guess');
 if(v.owner!==v.again)return toast('New PINs do not match');
 db.user=u;db.pins={owner:v.owner};db.tries={};log('Changed owner login');toast('Owner login saved')}
 if(k==='utr'&&!can(db.fees.find(f=>f.id===paying)?.sid))return;
 if((k==='teacher'||k==='pins'||k==='upi'||k==='batch'||k==='student'||k==='fee')&&!owner())return;
 if(k==='batch'){const name=v.name.trim();if(!name||db.batches.some(b=>b.name.toLowerCase()===name.toLowerCase()))return toast('Use a new batch name');db.batches.push({id:next(db.batches),name,time:v.time,teacher:+v.teacher});log(`Added batch ${name}`),toast('Batch added')}
 if(k==='student'){v.name=v.name.trim();if(!v.name)return toast('Enter the student name');if(db.students.some(s=>s.name.toLowerCase()===v.name.toLowerCase()&&s.phone===v.phone))return toast('This student is already added');db.students.push({id:next(db.students),...v,batch:+v.batch});draft=null;log(`Added student ${v.name}`),toast('Student added')}
 if(k==='fee'){const add=db.students.filter(s=>(v.batch==='all'||s.batch===+v.batch)&&!db.fees.some(f=>f.sid===s.id&&f.due===v.due&&f.amt===+v.amt));add.forEach(s=>db.fees.push({id:next(db.fees),sid:s.id,amt:+v.amt,due:v.due,status:'due',utr:''}));add.length&&log(`Created ${add.length} fees of ${money(v.amt)}, due ${v.due}`),toast(add.length?`${add.length} fees created`:'No new fees to create')}
 if(k==='upi'){Object.assign(db,v);log(`Changed UPI details to ${v.upi}, ${v.payee}`),toast('Details saved')}
 if(k==='utr'){if(db.fees.some(f=>f.utr===v.utr))return toast('This UTR is already used');Object.assign(db.fees.find(f=>f.id===paying),{utr:v.utr,status:'check'});log(`Saved UTR ${v.utr}: ${feeName(db.fees.find(f=>f.id===paying))}`);page='fees';toast(owner()?'Ready to approve':'Sent to owner')}
 save();render(1)};
render();

const GLOW='.list,.fee,.kpis>div,article,.chart,.tally,.picks button,details';
document.addEventListener('pointermove',e=>{const c=e.target.closest?.(GLOW);if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button:not(.tile),#credit a');if(!b||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r=b.getBoundingClientRect(),d=document.createElement('span');d.className='rip';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px';d.style.width=d.style.height=Math.min(r.width,160)+'px';document.body.append(d);setTimeout(()=>d.remove(),600)});

// Every delete needs the owner's PIN
const DELETES={delStudent:id=>`Delete ${who(id)?.name}, with fees and attendance. The batch Excel file downloads first.`,wipeBatch:id=>`Delete all students, fees and attendance in ${batchName(id)}. The batch Excel file downloads first.`,delBatch:id=>`Delete the batch ${batchName(id)}. Its students move to No batch.`,delTeacher:id=>`Delete the teacher ${db.teachers.find(t=>t.id===id)?.name}.`,delFee:id=>{const f=db.fees.find(f=>f.id===id);return f?`Delete the fee entry ${feeName(f)}.`:'Delete this fee entry.'}};
let allowed=null,wrongPins=0;
document.addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b||!DELETES[b.dataset.a])return;
 if(allowed===b){allowed=null;return}
 e.stopPropagation();if(!owner())return toast('Only the owner can delete');
 const d=document.createElement('dialog');d.className='ask';d.innerHTML=`<form method="dialog"><h2>Owner PIN needed</h2><p>${esc(DELETES[b.dataset.a](+b.dataset.id))}</p><input type="password" inputmode="numeric" maxlength="8" placeholder="Owner PIN" aria-label="Owner PIN" autocomplete="off"><small role="alert"></small><div><button value="no" type="button">Cancel</button><button class="danger">Delete</button></div></form>`;
 document.body.append(d);d.onclose=()=>d.remove();d.querySelector('[value=no]').onclick=()=>d.close();
 d.querySelector('form').addEventListener('submit',ev=>{ev.preventDefault();ev.stopPropagation();const i=d.querySelector('input');
  if(i.value!==db.pins.owner){i.value='';log('Failed login for owner: wrong PIN on delete');if(++wrongPins>=5){wrongPins=0;d.close();return $('#out').click()}d.querySelector('small').textContent='Wrong PIN';return}
  wrongPins=0;d.close();if(!b.isConnected)return toast('Screen changed. Tap delete again');allowed=b;b.click()});
 d.showModal()},true);

// Live checks on the first-time PIN screen
document.addEventListener('input',e=>{const box=e.target.closest('.setup');if(!box)return;const f=box.querySelector('form'),p=f.owner.value,a=f.again.value,ok=/^[0-9]{6,8}$/.test(p);
 const hide=!box.querySelector('[type=checkbox]').checked;[f.owner,f.again].forEach(i=>i.classList.contains('mask')||i.dataset.masked?i.classList.toggle('mask',hide):i.type=hide?'password':'text');
 [ok,ok&&!['123456','000000','111111'].includes(p),ok&&p===a].forEach((v,i)=>box.querySelector('#c'+(i+1)).classList.toggle('ok',v))});

// Keep the browser's password manager out of PIN boxes, so it cannot fill them by itself
const noFill=()=>{if(!window.CSS?.supports('-webkit-text-security','disc'))return;
 document.querySelectorAll('input[type=password]:not([data-masked])').forEach(i=>{i.type='text';i.dataset.masked=1;i.classList.add('mask');i.autocomplete='off';i.setAttribute('data-lpignore','true');i.setAttribute('data-1p-ignore','')});
 document.querySelectorAll('[name=user]').forEach(i=>i.autocomplete='off')};
new MutationObserver(noFill).observe(document.body,{childList:true,subtree:true});noFill();
