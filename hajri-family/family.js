// Student and parent roles, notice board, homework and leave requests. Demo only: data stays in this browser.
let me=sessionStorage.getItem('hajri-me')||'',kid=0,month=today().slice(0,7),paySid=0;
const fam=()=>role==='student'||role==='parent';
const kids=()=>db.students.filter(s=>(role==='parent'?s.parent:s.login)?.user===me);
const child=()=>kids().find(s=>s.id===kid)||kids()[0];
db.posts??=[];db.leaves??=[];db.done??={};
if(!db.familySeeded){db.students.forEach((s,i)=>{const u=s.name.split(' ')[0].toLowerCase()+(i>5?i:'');s.login={user:u,pin:'4444'};s.parent={user:u+'.parent',pin:'5555'}});db.familySeeded=1;save()}
tabs.student=['home','attendance','fees','board'];tabs.parent=['home','attendance','fees','board'];
if(!tabs.teacher.includes('board'))tabs.teacher.push('board');
icon.board='M4 4h16v13H9l-5 4zM8 9h8M8 13h5';
const k=(a,id,t,c='')=>`<button type="button" class="${c}" data-k="${a}" data-id="${id}">${t}</button>`;
const card=(t,sub,end='')=>`<div class="row"><div>${t}<small>${sub}</small></div><div>${end}</div></div>`;
const switcher=()=>kids().length>1?`<div class="chips">${kids().map(s=>`<button type="button" data-k="kid" data-id="${s.id}" aria-pressed="${s.id===child().id}">${esc(s.name)}</button>`).join('')}</div>`:'';
const marksOf=id=>Object.entries(db.attendance).filter(([,m])=>m[id]);
const posts=s=>db.posts.filter(p=>!p.batch||p.batch===(s.batch||0));
const dues=s=>db.fees.filter(f=>f.sid===s.id&&f.status==='due');
const postRow=(p,s)=>card(`${p.type==='hw'?'Homework':'Notice'}: ${esc(p.text)}`,`${esc(p.by)}, ${p.date}`,p.type==='hw'&&s?(db.done[p.id+':'+s.id]?'<span class="stamp">Done</span>':role==='student'?k('done',p.id,'Mark done','go'):'Not done yet'):'');
const bHome=views.home,bAtt=views.attendance,bFees=views.fees;
views.home=()=>{if(!fam())return bHome()+(owner()?`<p><br>${k('go','board','Notice board and leave requests','go')}</p>`:'');
 const s=child(),a=marksOf(s.id),p=a.filter(([,m])=>m[s.id]==='P').length,pct=a.length?Math.round(p/a.length*100):null,due=dues(s).reduce((n,f)=>n+f.amt,0),t=db.attendance[today()]?.[s.id],hw=posts(s).filter(x=>x.type==='hw'&&!db.done[x.id+':'+s.id]).length;
 return `<h1>${role==='parent'?esc(s.name.split(' ')[0])+'’s day':'Hi, '+esc(s.name.split(' ')[0])}</h1>${switcher()}<div class="kpis">${[['Today',t==='P'?'Present':t==='A'?'Absent':'Not marked'],['Attendance',pct===null?'–':pct+'%'],['Fees due',money(due)],['Homework pending',hw]].map(([n,v])=>`<div><b>${v}</b><small>${n}</small></div>`).join('')}</div><h2>Latest</h2>${list(posts(s).slice(0,3).map(x=>postRow(x,s)))}`};
views.attendance=()=>{if(!fam())return bAtt();const s=child(),[y,m]=month.split('-').map(Number),n=new Date(y,m,0).getDate(),lead=(new Date(y,m-1,1).getDay()+6)%7;
 const cells=Array.from({length:n},(_,i)=>{const d=`${month}-${String(i+1).padStart(2,'0')}`,v=db.attendance[d]?.[s.id],lv=db.leaves.some(l=>l.sid===s.id&&l.date===d&&l.status==='approved');return `<span class="${v==='P'?'p':v==='A'?(lv?'l':'a'):''}">${i+1}</span>`});
 return `<h1>Attendance</h1><div>${switcher()}<div class="month">${k('month',-1,'‹')}<b>${new Date(y,m-1).toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</b>${k('month',1,'›')}</div><div class="cal">${['M','T','W','T','F','S','S'].map(d=>`<em>${d}</em>`).join('')}${'<i></i>'.repeat(lead)}${cells.join('')}</div><p>Green: present. Red: absent. Yellow: approved leave.</p></div>${role==='parent'?`<h2>Ask for leave</h2><form data-f="leave"><input name="date" type="date" min="${today()}" required aria-label="Leave date"><input name="why" required maxlength="120" placeholder="Reason"><button class="go">Send request</button></form>${list(db.leaves.filter(l=>l.sid===s.id).map(l=>card(l.date,esc(l.why),l.status)))}`:''}`};
views.fees=()=>{if(!fam())return bFees();const s=child(),all=db.fees.filter(f=>f.sid===s.id).sort((a,b)=>b.due.localeCompare(a.due));
 const pay=f=>{if(db.upi==='yourname@bank')return '<p>The class has not added its UPI ID yet.</p>';return `${window.qrcode?`<div id="qr">${upiQR(f.amt).createImgTag(5,0,'UPI QR code')}</div>`:'<p>QR did not load. Use the UPI ID below.</p>'}<p>UPI ID: ${esc(db.upi)}</p><form data-f="famutr" data-id="${f.id}"><input name="utr" inputmode="numeric" pattern="[0-9]{12}" required placeholder="12-digit UTR number"><button class="go">I have paid</button></form>`};
 return `<h1>Fees</h1><div>${switcher()}${list(all.map(f=>card(money(f.amt),'Due '+f.due,f.status==='paid'?k('receipt',f.id,'Receipt'):f.status==='check'?'Waiting for approval':role==='parent'?k('pay',f.id,paySid===f.id?'Close':'Pay','go'):'Ask your parent to pay')+(paySid===f.id&&f.status==='due'?`<div class="paybox">${pay(f)}</div>`:'')))}</div>`};
views.board=()=>{if(fam()){const s=child();return `<h1>Board</h1><div>${switcher()}${list(posts(s).map(x=>postRow(x,s)))}</div>`}
 const bs=mine(),leaves=db.leaves.filter(l=>can(l.sid)&&who(l.sid));
 return `<h1>Board</h1><form data-f="post"><select name="type" aria-label="Type"><option value="notice">Notice</option><option value="hw">Homework</option></select><select name="batch" aria-label="Batch">${owner()?'<option value="0">All batches</option>':''}${bs.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select><input name="text" required maxlength="200" placeholder="Write here"><button class="go">Post</button></form><h2>Leave requests</h2>${list(leaves.map(l=>card(esc(who(l.sid).name)+', '+l.date,esc(l.why),l.status==='pending'?k('yes',l.id,'Approve','go')+' '+k('no',l.id,'Reject'):l.status)))}<h2>Posted</h2>${list(db.posts.filter(p=>owner()||bs.some(b=>b.id===p.batch)).map(p=>card(esc(p.text),`${p.batch?esc(batchName(p.batch)):'All batches'}, ${p.date}`,k('unpost',p.id,'Remove'))))}`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b||!role)return;const a=b.dataset.k,id=+b.dataset.id;
 if(a==='go'){page=b.dataset.id;return render(1)}
 if(a==='kid')kid=id;if(a==='pay')paySid=paySid===id?0:id;
 if(a==='month'){const [y,m]=month.split('-').map(Number),d=new Date(Date.UTC(y,m-1+id,15));month=d.toISOString().slice(0,7)}
 if(a==='done'&&role==='student')db.done[id+':'+child().id]=1;
 if(a==='receipt'){const f=db.fees.find(f=>f.id===id);if(f?.status==='paid'&&f.sid===child().id)receipt(f);return}
 if(a==='yes'||a==='no'){const l=db.leaves.find(l=>l.id===id);if(!fam()&&l&&can(l.sid))l.status=a==='yes'?'approved':'rejected'}
 if(a==='unpost'){const p=db.posts.find(p=>p.id===id);if(owner()||mine().some(x=>x.id===p?.batch))db.posts=db.posts.filter(x=>x!==p)}
 if(a==='logins'){const s=who(id);if(!owner()||!s)return;return ask('Logins for '+s.name,[['su','Student username','text',s.login?.user||''],['sp','Student PIN','password',s.login?.pin||''],['pu','Parent username','text',s.parent?.user||''],['pp','Parent PIN','password',s.parent?.pin||'']],v=>{const su=v.su.trim().toLowerCase(),pu=v.pu.trim().toLowerCase(),staff=[db.user,...db.teachers.map(t=>t.user)],others=db.students.filter(x=>x!==s);
   if(![v.sp,v.pp].every(p=>/^[0-9]{4,8}$/.test(p)))return 'PINs need 4 to 8 digits';if(su===pu||staff.includes(su)||staff.includes(pu)||others.some(x=>[x.login?.user,x.parent?.user].includes(su)||x.login?.user===pu))return 'Username already taken';
   if(others.some(x=>x.parent?.user===pu&&x.parent.pin!==v.pp))return 'For a brother or sister, use the same parent PIN';s.login={user:su,pin:v.sp};s.parent={user:pu,pin:v.pp};log('Reset PIN for family of '+s.name)})}
 save();render()});
document.addEventListener('submit',e=>{const f=e.target,t=f.dataset.f,v=Object.fromEntries(new FormData(f));
 if(t==='login'){const u=v.user.trim().toLowerCase(),p=db.students.find(s=>s.parent?.user===u),st=db.students.find(s=>s.login?.user===u);if(!p&&!st)return;e.preventDefault();e.stopPropagation();
  db.tries??={};const r=db.tries[u]??={n:0,until:0};if(Date.now()<r.until)return toast('Locked. Try again in a minute');
  if(v.pin!==(p?p.parent:st.login).pin){if(++r.n%5===0)r.until=Date.now()+60000;save();return toast('Wrong username or PIN')}
  delete db.tries[u];me=u;role=p?'parent':'student';tid=-1;kid=0;paySid=0;month=today().slice(0,7);page='home';sessionStorage.setItem('hajri-me',u);sessionStorage.setItem('hajri-role',role);save();return render(1)}
 if(!['leave','famutr','post'].includes(t))return;e.preventDefault();e.stopPropagation();
 if(t==='leave'&&role==='parent'){const s=child();if(db.leaves.some(l=>l.sid===s.id&&l.date===v.date&&l.status!=='rejected'))return toast('Already requested for this date');db.leaves.unshift({id:newId(),sid:s.id,date:v.date,why:v.why.trim(),status:'pending'});toast('Request sent')}
 if(t==='famutr'&&role==='parent'){const x=db.fees.find(x=>x.id===+f.dataset.id);if(!x||x.status!=='due'||x.sid!==child().id)return;if(db.fees.some(y=>y.utr===v.utr))return toast('This UTR is already used');x.utr=v.utr;x.status='check';paySid=0;toast('Sent to the class for approval')}
 if(t==='post'&&!fam()){const batch=+v.batch;if(!v.text.trim()||(!owner()&&!mine().some(b=>b.id===batch)))return;db.posts.unshift({id:newId(),type:v.type,batch,text:v.text.trim(),date:today(),by:owner()?'Owner':db.teachers.find(x=>x.id===tid)?.name||'Teacher'});toast('Posted')}
 save();render()},true);
const famRender=render;render=move=>{if(fam()&&!child()){role=null;page='login'}famRender(move);
 if(page==='students'&&owner())document.querySelectorAll('[data-sid]').forEach(e=>e.querySelector('.acts').insertAdjacentHTML('beforeend',k('logins',e.dataset.sid,'Family logins')))};
