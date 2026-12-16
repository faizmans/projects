const $=i=>document.getElementById(i),R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});
const scene=new THREE.Scene();scene.background=new THREE.Color(0xf6a96b);scene.fog=new THREE.Fog(0xf6a96b,90,260);
const cam=new THREE.PerspectiveCamera(62,1,.5,600);
scene.add(new THREE.HemisphereLight(0xfff1dd,0x554466,1));const sun=new THREE.DirectionalLight(0xffcc88,.6);sun.position.set(-1,2,1);scene.add(sun);
const mats={},M=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
function box(w,h,d,c,x,y,z,p=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),c.isMaterial?c:M(c));m.position.set(x,y,z);p.add(m);return m}
function sign(t,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle='#1b2a5c';g.fillRect(0,0,512,96);g.fillStyle='#fff';g.font='bold 46px sans-serif';g.textAlign='center';g.fillText(t,256,64);
const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));s.position.set(x,y,z);s.scale.set(18,3.4,1);scene.add(s)}
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const BR=[-100,20,140],solids=[],places=[];
const bridge=z=>BR.some(b=>Math.abs(z-b)<5);
box(400,1,400,0x8d8578,0,-.6,0);box(28,.2,400,0x3f8fb0,0,-.05,0);
for(let v=-180;v<=180;v+=40){box(10,.1,370,0x3a3a40,v,.02,0);if(v>-20&&v!==0){}
  box(165,.1,10,0x3a3a40,-102,.03,v);box(165,.1,10,0x3a3a40,102,.03,v);
  for(let z=-175;z<180;z+=12)box(.3,.02,4,0xffe9a0,v,.1,z)}
BR.forEach(z=>{box(40,.3,10,0x55555c,0,.1,z);[-5,5].forEach(o=>box(30,1,.4,0xff7a3d,0,.6,z+o))});
const L={'-1,-4':'Gandhi Ashram','-3,-1':'IIM Ahmedabad','-2,-1':'CG Road','-2,0':'Law Garden','-4,1':'SG Highway','1,-1':'Sidi Saiyyed Jali','1,0':'Bhadra Fort','2,0':'Manek Chowk','2,1':'Jama Masjid','3,0':'Kalupur Station','2,3':'Kankaria Lake','3,-4':'Airport'};
['Gandhi Bridge','Nehru Bridge','Sardar Bridge'].forEach((n,i)=>sign(n,0,8,BR[i]));
const tex=['#e8c9a0','#d98c6a','#c7d3c0','#f1e0c5','#8fb4d0'].map(c=>{const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d');g.fillStyle=c;g.fillRect(0,0,64,64);g.fillStyle='#35425c';for(const x of[8,38])for(const y of[8,38])g.fillRect(x,y,18,20);const t=new THREE.CanvasTexture(k);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return new THREE.MeshLambertMaterial({map:t})});
function round(r1,r2,h,c,x,y,z,n=16){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),M(c));m.position.set(x,y,z);scene.add(m)}
function tree(x,z){round(.3,.4,2.4,0x6b4a2b,x,1.2,z,6);round(0,2,3.4,0x3f7d3a,x,3.8,z,8)}
function landmark(n,x,z){const b=(w,h,d,c,a,y,e)=>box(w,h,d,c,x+a,y,z+e);
 if(n==='Kankaria Lake'){round(12,12,.3,0x3f8fb0,x,.4,z,32);round(2.5,2.5,1,0x6fa35a,x,.8,z)}
 else if(n==='Manek Chowk')for(let k=0;k<12;k++){const a=(k%4)*6-9,e=(k/4|0)*7-7;b(3,2,2.4,0x8b5a2b,a,1.2,e);b(3.6,.3,3,pick([0xe2493b,0xf2b134,0x2a9d8f]),a,3,e)}
 else if(n==='Sidi Saiyyed Jali'){b(20,9,5,0xd9a066,0,4.5,0);for(const a of[-6,0,6]){round(2.6,2.6,.3,0x4a2c1d,x+a,5,z+2.6);for(let k=-2;k<=2;k++){b(.18,5,.2,0xe8c08a,a+k,5,2.9);b(5,.18,.2,0xe8c08a,a,5+k,2.9)}}}
 else if(n==='Jama Masjid'){b(18,6,10,0xe0b47a,0,3,0);[-5,0,5].forEach(a=>round(.2,2.6,3,0xf0d9ac,x+a,7.5,z));[-11,11].forEach(a=>{round(.9,1.2,16,0xd9a066,x+a,8,z);round(0,1.4,2,0xf0d9ac,x+a,17,z)})}
 else if(n==='Bhadra Fort'){b(22,7,6,0xb5523b,0,3.5,0);b(5,4,.4,0x2e1a12,0,2,3.2);[-10,10].forEach(a=>round(3,3.4,11,0x9e4433,x+a,5.5,z));for(let a=-6;a<=6;a+=3)b(1.5,1.2,6,0xb5523b,a,7.6,0)}
 else if(n==='Kalupur Station'){b(24,7,9,0xa8432f,0,3.5,0);b(25,.8,10,0xf1e0c5,0,7.4,0);b(5,12,5,0xa8432f,0,6,0);for(let a=-9;a<=9;a+=3)b(1.4,3,.3,0x2e1a12,a,2,4.6)}
 else if(n==='Gandhi Ashram'){[-7,6].forEach(a=>{b(9,3.5,7,0xf4efe6,a,1.8,-3);round(0,7,3,0xb04a32,x+a,5,z-3,4)});for(let a=-10;a<=10;a+=5)tree(x+a,z+8)}
 else if(n==='Airport'){b(26,.4,8,0x444450,0,.4,6);b(16,5,8,0x8fb4d0,0,2.5,-6);b(12,1.6,1.8,0xffffff,0,2,6);b(2.4,.3,11,0xffffff,0,2,6);b(1.4,3,.3,0xd7263d,-5.5,3,6)}
 else if(n==='Law Garden'){for(let k=0;k<12;k++)tree(x+rnd(-11,11),z+rnd(-11,11))}
 else for(const a of[-7,7])for(const e of[-7,7]){const H=rnd(16,30);b(9,H,9,n==='IIM Ahmedabad'?0xb5523b:0x6fa8c9,a,H/2,e);b(9.5,.6,9.5,0xf1e0c5,a,H,e)}}
for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){if(!i)continue;const x=i*40,z=j*40,n=L[i+','+j];
  if(n){places.push({n,x:x+(i>0?-20:20),z});sign(n,x,15,z);box(28,.3,28,0xb9a27e,x,.1,z);
    landmark(n,x,z);
    solids.push([x-11,x+11,z-11,z+11]);continue}
  for(const[a,b]of[[-7,-7],[7,-7],[-7,7],[7,7]]){const h=rnd(4,i>1?24:11);box(12,h,12,pick(tex),x+a,h/2,z+b);box(12.4,.5,12.4,0x7a4f3a,x+a,h,z+b)}
  solids.push([x-13,x+13,z-13,z+13]);tree(x+14,z+rnd(-12,12))}
const std={},P=(c,r=.5,m=0)=>std[c+'_'+r+'_'+m]||(std[c+'_'+r+'_'+m]=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m}));
function part(geo,mat,x,y,z,p){const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);p.add(o);return o}
const ball=(r,mat,x,y,z,p,sx=1,sy=1,sz=1)=>{const o=part(new THREE.SphereGeometry(r,20,16),mat,x,y,z,p);o.scale.set(sx,sy,sz);return o};
const tube=(a,b,l,mat,x,y,z,p)=>part(new THREE.CylinderGeometry(a,b,l,14),mat,x,y,z,p);
function shell(pts,w,mat,p){const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)sh.lineTo(pts[i][0],pts[i][1]);
 const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:3});g.translate(0,0,-w/2);g.rotateY(-Math.PI/2);return part(g,mat,0,0,0,p)}
function wheel(x,z,r,p){const w=new THREE.Group(),spin=new THREE.Group();w.position.set(x,r,z);p.add(w);w.add(spin);
 tube(r,r,.3,P(0x151515,.9),0,0,0,spin).rotation.z=Math.PI/2;tube(r*.6,r*.6,.32,P(0xc9ced6,.25,.8),0,0,0,spin).rotation.z=Math.PI/2;box(.34,r*.9,.08,0x555a63,0,0,0,spin);return{w,spin,r,front:z>0}}
const TYPES=[['Rickshaw',0xf2c200,24,18],['Car',0xd7263d,36,22],['Bike',0x1b9aaa,32,28],['Dinosaur',0x4f7d3a,30,20]];
const glassMat=new THREE.MeshStandardMaterial({color:0x9fd0ee,roughness:.1,transparent:true,opacity:.32,depthWrite:false});
function vehicle(t,x,z,a){const g=new THREE.Group(),b=new THREE.Group(),[n,c,top,acc]=TYPES[t],paint=P(t===1?pick([0xd7263d,0x1d4ed8,0xf1f1f1,0x222222,0x0f766e]):c,.25,.5),glass=glassMat;g.add(b);let wh;
 if(t===1){shell([[-2.1,.45],[2.1,.45],[2.15,1],[1.2,1.2],[-1.8,1.25],[-2.15,1.05]],1.9,paint,b);shell([[-1.35,1.25],[1,1.22],[.3,1.95],[-.85,1.97]],1.65,glass,b);shell([[-.8,1.97],[.25,1.95],[.1,2.05],[-.7,2.07]],1.66,paint,b);
  for(const o of[-.65,.65]){box(.45,.18,.1,0xfff6c8,o,.95,2.25,b);box(.45,.18,.1,0xff2222,o,1,-2.27,b)}
  wh=[-1,1].flatMap(o=>[wheel(o,1.35,.45,g),wheel(o,-1.35,.45,g)])}
 else if(t===0){shell([[-1.5,.5],[1,.5],[1.75,.75],[1.55,1.25],[.8,1.2],[.6,.8],[-.6,.8],[-.7,1.4],[-1.5,1.4]],1.7,P(0x1f7a3a,.4,.3),b);shell([[-1.6,2.45],[1.05,2.45],[.8,2.7],[-1.35,2.75]],1.75,paint,b);
  for(const o of[-.85,.85]){tube(.05,.05,1.6,P(0x222222),o,1.75,.85,b);tube(.05,.05,1.2,P(0x222222),o,1.95,-1.4,b)}
  box(1.5,.6,.1,0x1c2a3a,0,1.7,-1.5,b);ball(.16,P(0xfff6c8,.2),0,1,1.8,b);
  wh=[wheel(0,1.35,.4,g),wheel(-.95,-1,.4,g),wheel(.95,-1,.4,g)]}
 else if(t===3){const m=P(0x4f7d3a,.8);ball(1.3,m,0,2.6,0,b,1,1,1.6);ball(.8,m,0,4,2.3,b,.9,.8,1.5);tube(.45,.7,1.8,m,0,3.3,1.7,b).rotation.x=.7;tube(.1,.8,3.6,m,0,2.6,-3,b).rotation.x=-1.4;for(const o of[-.8,.8]){tube(.35,.25,2.4,m,o,1.2,0,b);ball(.14,P(0xffd23f),o*.6,4.3,3,b)}wh=[]}
 else{ball(.45,paint,0,1.05,.35,b,.8,.75,1.5);box(.45,.2,1.1,0x151515,0,1.1,-.6,b);box(.4,.4,.9,0x555a63,0,.7,0,b);
  tube(.06,.06,1.2,P(0xc9ced6,.2,.9),0,1,1.05,b).rotation.x=-.5;box(1,.08,.08,0x222222,0,1.6,.75,b);ball(.15,P(0xfff6c8,.2),0,1.35,1,b);
  wh=[wheel(0,1.2,.5,g),wheel(0,-1.2,.5,g)]}
 g.position.set(x,0,z);g.rotation.y=a;scene.add(g);return{g,b,wh,t,n,top,acc,v:0,s:0,a}}
let car=null;
const parked=[vehicle(1,-102,28,Math.PI/2),vehicle(2,-92,16,0),vehicle(0,-112,16,0),vehicle(1,62,28,Math.PI/2),vehicle(2,-22,-60,0),vehicle(0,58,-12,0)];
const man=new THREE.Group(),skin=P(0xb9784f,.7),shirt=P(0x1d3f8f,.8),jeans=P(0x26334d,.9),hair=P(0x17100c,.6),white=P(0xf5f2ea,.3),lip=P(0x8e4a3f,.5);
tube(.34,.27,.72,shirt,0,1.32,0,man).scale.z=.65;ball(.34,shirt,0,1.66,0,man,1,.4,.65);ball(.27,jeans,0,.96,0,man,1,.6,.7);tube(.09,.1,.18,skin,0,1.84,0,man);
const head=new THREE.Group();head.position.set(0,2.1,0);man.add(head);ball(.25,skin,0,0,0,head,.92,1.12,.95);ball(.17,skin,0,-.12,.05,head,1,.8,1);
ball(.265,hair,0,.09,-.045,head,.97,.95,.98);ball(.17,hair,0,.22,.07,head,1.2,.55,1);
for(const o of[-1,1]){ball(.042,white,o*.085,.025,.213,head,1.2,.75,.6);ball(.021,P(0x2a1608,.2),o*.085,.025,.243,head);box(.11,.022,.03,0x17100c,o*.09,.085,.232,head);ball(.055,skin,o*.232,0,0,head,.5,1.1,.8)}
ball(.04,skin,0,-.045,.242,head,.8,1.3,1);ball(.055,lip,0,-.135,.205,head,1.3,.3,.6);ball(.12,hair,0,-.19,.105,head,1.1,.55,.9);
function limb(x,y,u,l,um,lm,end){const a=new THREE.Group(),k=new THREE.Group();a.position.set(x,y,0);man.add(a);tube(u,u*.85,.46,um,0,-.23,0,a);k.position.y=-.46;a.add(k);tube(u*.8,l,.44,lm,0,-.22,0,k);end(k);return{a,k}}
const legs=[-.15,.15].map(x=>limb(x,.95,.14,.09,jeans,jeans,k=>box(.19,.12,.36,0xf5f2ea,0,-.45,.07,k)));
const arms=[-.43,.43].map(x=>limb(x,1.66,.1,.055,shirt,skin,k=>ball(.075,skin,0,-.48,0,k,.8,1.2,1)));
man.position.set(-102,0,23);man.rotation.y=Math.PI/2;scene.add(man);
let gait=0,jy=0,vy=0;
function pose(t){
 if(car){const bike=car.t===2||car.t===3;man.visible=true;man.scale.set(.8,.8,.8);
  man.position.copy(car.g.position);man.rotation.y=car.a;const off=bike?-.45:.15;man.position.x+=Math.sin(car.a)*off;man.position.z+=Math.cos(car.a)*off;man.position.y=car.t===3?2.9:car.t===1?.15:.3;
  legs.forEach(l=>{l.a.rotation.x=-1.4;l.k.rotation.x=1.4});arms.forEach(l=>{l.a.rotation.x=-1.1;l.k.rotation.x=-.2});return}
 man.visible=true;man.scale.set(1,1,1);man.position.y=jy;const sw=Math.sin(gait)*t;
 legs.forEach((l,i)=>{const q=i?sw:-sw;l.a.rotation.x=jy?-.5:q;l.k.rotation.x=jy?1:Math.max(0,q)});arms.forEach((l,i)=>{l.a.rotation.x=i?-sw:sw;l.k.rotation.x=-.25-t*.5})}
const lane=()=>-180+40*(Math.random()*10|0);
const traffic=[...Array(26)].map((_,i)=>{const ax=i%2,l=lane(),dir=Math.random()<.5?1:-1,p=rnd(30,170)*(i%4<2?1:-1);
  const o=vehicle(i%3,0,0,ax?(dir>0?0:Math.PI):(dir>0?Math.PI/2:-Math.PI/2));Object.assign(o,{ax,l:l+dir*(ax?-2.5:2.5),p,dir});
  if(!ax){o.l=(BR.includes(l)?l:pick(BR))+dir*2.5}return o});
const cows=[...Array(14)].map(()=>{const g=new THREE.Group();box(1.3,1.2,2.4,0xf4efe6,0,1.3,0,g);box(.8,.8,.9,0xd8cbb5,0,2,1.4,g);[-.4,.4].forEach(a=>[-.8,.8].forEach(b=>box(.25,.8,.25,0x5a4636,a,.4,b,g)));
g.position.set(pick([-1,1])*(20+40*(Math.random()*4|0))+rnd(-3,3),0,rnd(-170,170));g.rotation.y=rnd(0,6);scene.add(g);return g});
const cops=[];
const beam=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.5,60,16,1,true),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.4,side:2}));scene.add(beam);
let cash=0,heat=0,hit=0,on=false,msg='',msgT=0,m=0,st=0,goal,left=0,hold=0,thief=null,nitro=100;
try{m=+localStorage.getItem('amd-m')||0}catch(e){}
const say=t=>{msg=t;msgT=4};
const at=n=>places.find(p=>p.n===n);
const kites=[];
const NAMES=['First fare','Night market delivery','Chor pakdo','Uttarayan kites','Ashram escape'];
function mark(p){goal=p;beam.position.set(p.x,30,p.z)}
function setup(){st=0;left=0;hold=0;if(thief){scene.remove(thief.g);thief=null}kites.splice(0).forEach(k=>scene.remove(k));
 if(m===0)mark(at('Kalupur Station'));
 else if(m===1)mark(at('Manek Chowk'));
 else if(m===2){thief=vehicle(1,-60,-20,0);thief.tx=-60;thief.tz=20}
 else if(m===3){for(let i=0;i<8;i++){const k=box(2,2,.2,pick([0xff3d7f,0x3dd6ff,0x7dff5a]),pick([-1,1])*(20+40*(Math.random()*4|0)),2.5,rnd(-170,170));k.rotation.z=Math.PI/4;kites.push(k)}left=150}
 else if(m===4){mark(at('Gandhi Ashram'));heat=3}
 else mark(pick(places))}
function win(r){cash+=r;m++;say('Mission passed! +₹'+r);try{localStorage.setItem('amd-m',m)}catch(e){}setup()}
function fail(t){say(t+' Try again.');setup()}
function mission(dt,p){
 if(left>0&&(left-=dt)<=0)return fail('Time up.');
 const near=goal&&Math.hypot(p.x-goal.x,p.z-goal.z)<7&&(!car||Math.abs(car.v)<7);
 if(m===0||m===1){if(near){if(!st){st=1;mark(at(m?'IIM Ahmedabad':'Sidi Saiyyed Jali'));left=m?45:35;say(m?'Deliver the fafda jalebi. No crashes!':'“Sidi Saiyyed jaldi, bhai!”')}else win(m?1500:800)}}
 else if(m===2){const t=thief.g.position,dx=thief.tx-t.x,dz=thief.tz-t.z,d=Math.hypot(dx,dz),s=17*dt;
  if(d<=s){t.set(thief.tx,0,thief.tz);const o=pick([[40,0],[-40,0],[0,40],[0,-40]].map(([a,b])=>[t.x+a,t.z+b]).filter(([a,b])=>a<=-20&&a>=-180&&Math.abs(b)<=180));[thief.tx,thief.tz]=o}
  else{t.x+=dx/d*s;t.z+=dz/d*s;thief.g.rotation.y=Math.atan2(dx,dz)}
  mark({n:'the thief',x:t.x,z:t.z});if(t.distanceTo(p)<12)hold+=dt;if(hold>6)win(2000)}
 else if(m===3){for(let i=kites.length;i--;){kites[i].rotation.y+=dt*3;const k=kites[i].position;if(Math.hypot(k.x-p.x,k.z-p.z)<4){scene.remove(kites[i]);kites.splice(i,1);cash+=100}}
  if(!kites.length)win(1500);else{const k=kites[0].position;mark({n:'kites ('+kites.length+' left)',x:k.x,z:k.z})}}
 else if(m===4){if(near&&!heat)win(5000)}
 else if(near){const f=500;cash+=f;say('Fare ₹'+f);mark(pick(places.filter(q=>q!==goal)))}}
const blocked=(x,z,r=1.2)=>Math.abs(x)>184||Math.abs(z)>184||(Math.abs(x)<14&&!bridge(z))||solids.some(s=>x>s[0]-r&&x<s[1]+r&&z>s[2]-r&&z<s[3]+r);
const K={},map={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};
const toggle=()=>{if(car){if(Math.abs(car.v)>3)return say('Slow down before getting out');car.v=0;const p=car.g.position;man.position.copy(p);for(const s of[3,-3]){const x=p.x+Math.cos(car.a)*s,z=p.z-Math.sin(car.a)*s;if(!blocked(x,z,.5)){man.position.set(x,0,z);break}}man.rotation.y=car.a;man.visible=true;car=null}
  else{const v=[...parked,...traffic,...cops].find(v=>Math.hypot(v.g.position.x-man.position.x,v.g.position.z-man.position.z)<5);if(!v)return say('Walk up to a vehicle');const i=traffic.indexOf(v);if(i>=0){traffic.splice(i,1);parked.push(v);heat=Math.min(5,heat+1)}const j=cops.indexOf(v);if(j>=0){cops.splice(j,1);parked.push(v);heat=Math.min(5,heat+2)}car=v;jy=vy=0;say('You took the '+v.n)}};
const set=(k,v)=>{if(k==='e'){if(v&&on)toggle()}else K[k]=v};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k.startsWith('arrow')||k===' ')e.preventDefault();if(!e.repeat)set(map[k]||k,true)});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();set(map[k]||k,false)});
addEventListener('blur',()=>{for(const k in K)K[k]=false});
document.querySelectorAll('.pad button').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);set(b.dataset.k,true)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>set(b.dataset.k,false)});
let J=0,au,osc,vol;
const stick=$('stick'),knob=stick.firstElementChild;
const move=e=>{const r=stick.getBoundingClientRect();J=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/45));knob.style.transform=`translateX(${J*40}px)`};
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);move(e)};stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))move(e)};
stick.onpointerup=stick.onpointercancel=()=>{J=0;knob.style.transform=''};
$('go').onclick=()=>{on=true;$('start').hidden=true;setup();
 try{au=new(window.AudioContext||window.webkitAudioContext)();osc=au.createOscillator();vol=au.createGain();osc.type='sawtooth';vol.gain.value=.015;osc.connect(vol).connect(au.destination);osc.start()}catch(e){}};
function crash(n,t){if(hit>0)return;hit=1.2;heat=Math.min(5,heat+n);say(t);if(m===1&&st)fail('The jalebi spilled.');if(car)car.v*=-.3}
function step(dt){
  hit-=dt;msgT-=dt;const turn=(K.a?1:0)-(K.d?1:0)||-J,gas=(K.w?1:0)-(K.s?1:0);
  let stride=0;
  if(car){const c=car,p=c.g.position,boost=K.n&&nitro>0&&gas>0;nitro=Math.max(0,Math.min(100,nitro+(boost?-35:8)*dt));
    let vx=Math.sin(c.a)*c.v+Math.cos(c.a)*c.s,vz=Math.cos(c.a)*c.v-Math.sin(c.a)*c.s;
    c.a+=turn*dt*(c.t===1?2:2.4)*Math.max(-1,Math.min(1,c.v/9))/(1+Math.abs(c.v)/60);
    c.v=vx*Math.sin(c.a)+vz*Math.cos(c.a);c.s=(vx*Math.cos(c.a)-vz*Math.sin(c.a))*Math.exp(-dt*(K[' ']?1.2:7));
    c.v+=gas*(gas<0&&c.v>0?40:c.acc*(boost?2:1))*dt;c.v*=Math.exp(-dt*(K[' ']?1.6:gas?.45:2.5));c.v=Math.max(-9,Math.min(c.top*(boost?1.4:1),c.v));
    vx=Math.sin(c.a)*c.v+Math.cos(c.a)*c.s;vz=Math.cos(c.a)*c.v-Math.sin(c.a)*c.s;const x=p.x+vx*dt,z=p.z+vz*dt;
    if(blocked(x,z)){if(Math.abs(c.v)>14)crash(1,'Crash!');c.v*=-.3;c.s*=-.3}else p.set(x,0,z);
    c.g.rotation.y=c.a;c.b.rotation.z=(c.t===2?-1:1)*turn*Math.min(1,Math.abs(c.v)/20)*(c.t===2?.3:.05);
    c.wh.forEach(w=>{w.spin.rotation.x+=c.v*dt/w.r;if(w.front)w.w.rotation.y=turn*.45})}
  else{man.rotation.y+=turn*dt*3.2;const sp=K.n?10:5,x=man.position.x+Math.sin(man.rotation.y)*gas*sp*dt,z=man.position.z+Math.cos(man.rotation.y)*gas*sp*dt;if(!blocked(x,z,.5))man.position.set(x,jy,z);
    if(K[' ']&&!jy)vy=7;if(vy||jy){vy-=20*dt;jy=Math.max(0,jy+vy*dt);if(!jy)vy=0}
    if(gas){gait+=dt*sp*1.7;stride=K.n?1:.6}}
  pose(stride);
  const me=(car?car.g:man).position;
  if(K.h)cows.forEach(w=>{const d=w.position.distanceTo(me);if(d<14){w.position.x+=(w.position.x-me.x)/d*dt*9;w.position.z+=(w.position.z-me.z)/d*dt*9}});
  traffic.forEach(o=>{const q=o.ax?new THREE.Vector3(o.l,0,o.p+o.dir*5):new THREE.Vector3(o.p+o.dir*5,0,o.l);
    if(q.distanceTo(me)>6)o.p+=o.dir*11*dt;if(Math.abs(o.p)>180)o.p=-180*o.dir;
    o.g.position.set(o.ax?o.l:o.p,0,o.ax?o.p:o.l);if(car&&o.g.position.distanceTo(me)<2.8&&Math.abs(car.v)>6)crash(1,'You hit traffic')});
  cows.forEach(w=>{if(car&&Math.abs(car.v)>4&&w.position.distanceTo(me)<2.6)crash(2,'You bumped a cow. Police are angry.')});
  while(cops.length<heat){const c=vehicle(1,0,0,0);box(1.4,.3,.5,0x2255ff,0,2.2,0,c.g);c.g.position.set(me.x>0?180:-180,0,pick(BR));cops.push(c)}
  cops.forEach((c,i)=>{const p=c.g.position,dx=me.x-p.x,dz=me.z-p.z,d=Math.hypot(dx,dz),s=(17+heat*2)*dt;
    const tries=[[dx/d,dz/d],[Math.sign(dx),0],[0,Math.sign(dz)],[0,i%2?1:-1]];
    for(const[a,b]of tries){if((a||b)&&!blocked(p.x+a*s,p.z+b*s,.6)){p.x+=a*s;p.z+=b*s;c.g.rotation.y=Math.atan2(a,b);break}}
    if(d<3.5&&(!car||Math.abs(car.v)<8)){cash=Math.max(0,cash-500);say('Challan! ₹500 fine');heat=0}
    if(d>110&&heat&&Math.random()<dt*.15){heat--;say('You lost one of them')}});
  while(cops.length>heat)scene.remove(cops.pop().g);
  mission(dt,me);
}
const mc=$('map').getContext('2d');
function draw(me){mc.clearRect(0,0,260,260);mc.save();mc.translate(130,130);mc.scale(1.3,1.3);mc.translate(-me.x,-me.z);
  mc.fillStyle='#3f8fb0';mc.fillRect(-14,-200,28,400);mc.fillStyle='#999';for(let v=-180;v<=180;v+=40){mc.fillRect(v-2,-180,4,360);mc.fillRect(-180,v-2,166,4);mc.fillRect(14,v-2,166,4)}BR.forEach(z=>mc.fillRect(-15,z-4,30,8));
  const dot=(p,c,r)=>{mc.fillStyle=c;mc.beginPath();mc.arc(p.x,p.z,r,0,7);mc.fill()};cops.forEach(c=>dot(c.g.position,'#36f',4));
  if(!goal){dot(me,'#fff',4);mc.restore();return}const dx=goal.x-me.x,dz=goal.z-me.z,d=Math.hypot(dx,dz),k=Math.min(1,85/d);dot({x:me.x+dx*k,z:me.z+dz*k},'#ffd23f',6);dot(me,'#fff',4);mc.restore()}
function resize(){R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
let last=0;const look=new THREE.Vector3();
function frame(t){requestAnimationFrame(frame);const dt=Math.min((t-last)/1000||0,.05);last=t;if(on)step(dt);
  const o=car?car.g:man,a=o.rotation.y,p=o.position;
  const f=cam.aspect<1?1.4:1,D=(car?13:6.5)*f;look.set(p.x-Math.sin(a)*D,(car?7:3.8)*f,p.z-Math.cos(a)*D);cam.position.lerp(look,Math.min(1,dt*5)||1);cam.lookAt(p.x,car?2:1.8,p.z);
  const night=(1-Math.cos(t/40000))/2;scene.background.setHex(0xf6a96b).lerp(new THREE.Color(0x141b3c),night);scene.fog.color.copy(scene.background);sun.intensity=.7-night*.6;
  if(osc){osc.frequency.value=45+Math.abs(car?car.v*4:0);vol.gain.value=car?.015:0}
  $('top').textContent=`₹${cash}   ${'★'.repeat(heat)}   ${car?car.n+' '+Math.abs(car.v*3|0)+' km/h  N₂O '+(nitro|0):'On foot'}`;
  $('job').textContent=(NAMES[m]||'Free roam')+': '+(goal?goal.n:'')+(left>0?` (${Math.ceil(left)}s)`:'');$('note').textContent=msgT>0?msg:'';
  draw(p);R.render(scene,cam)}
requestAnimationFrame(frame);

// Zyrac, people, animals and dinosaurs
let hp=100,chips=0,rex=false,barkT=0;
function board(t,sub,x,z,ry){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#0d0d0d';g.fillRect(0,0,512,256);g.fillStyle='#ff6a00';g.fillRect(0,0,512,16);g.textAlign='center';g.font='bold 92px sans-serif';g.fillText(t,256,120);g.fillStyle='#fff';g.font='italic 32px serif';g.fillText(sub,256,185);g.font='24px sans-serif';g.fillText('Instagram: zyrac__',256,232);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(14,7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:2}));m.position.set(x,9,z);m.rotation.y=ry;scene.add(m);box(.4,6,.4,0x333333,x,3,z);return m}
[['ZYRAC','Your Best Digital Self',-102,14,0],['ZYRAC','Website chahiye? Zyrac hai na!',-60,66,0],['ZYRAC','Software firm, full swag',26,-20,Math.PI/2],['ZYRAC','Dukaan online lao, boss',100,26,0],['ZYRAC','App ka idea? Baat karo',-140,-54,0],['ZYRAC','Code humara, naam tumhara',60,106,0]].forEach(a=>board(...a));
const blimp=new THREE.Group();ball(5,P(0xff6a00,.4),0,0,0,blimp,1,1,2.4);box(.4,5,4,0x111111,0,0,-11,blimp);scene.add(blimp);
const ad=board('ZYRAC','Your Best Digital Self',0,0,Math.PI/2);ad.position.set(5.4,0,0);ad.scale.set(1.2,.8,1);blimp.add(ad);
const LINES=['Zyrac: Your Best Digital Self','Website slow? Zyrac ko bolo!','Dukaan chhoti, sapne bade. Online aao.','Built by Zyrac. Follow zyrac__'];
const spot=()=>[pick([-1,1])*(20+40*(Math.random()*4|0)),rnd(-170,170)];
const coins=[...Array(10)].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,.25,20),P(0xff6a00,.3,.5));m.rotation.x=Math.PI/2;const[x,z]=spot();m.position.set(x,1.5,z);scene.add(m);return m});

function beast(kind,x,z){const g=new THREE.Group(),legs=[];const col={dog:0xb07a45,cat:0x555560,rex:0x4f7d3a}[kind],m=P(col,.8),k={dog:1,cat:.6,rex:3.4}[kind];
 if(kind==='rex'){ball(.55,m,0,1.3,0,g,1,1,1.6);ball(.35,m,0,2,.85,g,.9,1,1);ball(.36,m,0,2.25,1.25,g,.9,.8,1.5);box(.5,.08,.6,0x7a1f1f,0,2.08,1.4,g);
  tube(.05,.35,1.6,m,0,1.3,-1.35,g).rotation.x=-1.4;for(const o of[-.3,.3]){legs.push(box(.3,1.1,.4,col,o,.55,0,g));box(.12,.4,.12,col,o*1.3,1.3,.75,g);ball(.07,P(0xffd23f),o*.8,2.4,1.5,g)}}
 else{ball(.3,m,0,.65,0,g,1,1,1.9);ball(.27,m,0,.98,.62,g);for(const o of[-.14,.14]){box(.1,.22,.08,col,o,1.25,.62,g);ball(.035,P(0x111111),o*.7,1.02,.87,g);for(const e of[-.35,.35])legs.push(box(.12,.55,.12,col,o,.27,e,g))}tube(.04,.06,.6,m,0,.95,-.7,g).rotation.x=-.8}
 g.scale.set(k,k,k);g.position.set(x,0,z);scene.add(g);return{g,legs,kind,hx:x,hz:z,a:rnd(0,6),cool:0}}
const beasts=[...Array(8)].map(()=>beast('dog',...spot())).concat([...Array(8)].map(()=>beast('cat',...spot())),[[60,110],[100,-60],[-140,60]].map(p=>beast('rex',...p)));

const peds=[...Array(16)].map((_,i)=>{const p=man.clone();const v=pick([-1,1])*(20+40*(Math.random()*4|0));p.position.set(v+(i%2?5.5:-5.5),0,rnd(-170,170));p.scale.set(.95,.95,.95);scene.add(p);return{g:p,dir:i%2?1:-1,down:0}});
const legAt=legs.map(l=>man.children?man.children.indexOf(l.a):-1);

function hurt(n,t){hp-=n;say(t);if(hp<=0){hp=100;heat=0;cash=Math.max(0,cash-300);if(car){car.v=0;car=null}man.position.set(-102,0,23);say('Hospital bill ₹300. Back to start.')}}
function extras(dt){
 const me=(car?car.g:man).position,speed=car?Math.abs(car.v):0,onRex=car&&car.t===3,T=performance.now()/1000;
 hp=Math.min(100,hp+dt*2);barkT-=dt;
 blimp.position.set(Math.sin(T/25)*120,38,Math.cos(T/25)*120);blimp.rotation.y=T/25+Math.PI/2;
 coins.forEach(c=>{if(!c.visible)return;c.rotation.z+=dt*3;if(Math.hypot(c.position.x-me.x,c.position.z-me.z)<3){c.visible=false;chips++;cash+=200;say(LINES[chips%LINES.length]);
   if(chips===10&&!rex){rex=true;parked.push(vehicle(3,me.x+Math.sin(T)*4,me.z+Math.cos(T)*4,0));say('All Zyrac coins! Your dinosaur is here. Press In/Out near it.')}}});
 peds.forEach(o=>{const p=o.g.position;if(o.down>0){o.down-=dt;if(o.down<=0)o.g.rotation.x=0;return}
  const d=Math.hypot(p.x-me.x,p.z-me.z);if(d<2&&speed>6){o.down=5;o.g.rotation.x=-1.5;crash(2,'You knocked someone down! Police!');return}
  const run=d<10&&speed>8;p.z+=o.dir*(run?7:2)*dt;if(Math.abs(p.z)>178){o.dir*=-1;p.z=Math.sign(p.z)*178}o.g.rotation.y=o.dir>0?0:Math.PI;
  legAt.forEach((n,i)=>{const l=o.g.children&&o.g.children[n];if(l)l.rotation.x=Math.sin(T*(run?14:6))*(i?.6:-.6)})});
 beasts.forEach(b=>{const p=b.g.position,dx=me.x-p.x,dz=me.z-p.z,d=Math.hypot(dx,dz);b.cool-=dt;let s=b.kind==='rex'?3:2,a=null;
  if(b.kind==='rex'&&d<28&&!onRex&&Math.hypot(me.x-b.hx,me.z-b.hz)<45){a=Math.atan2(dx,dz);s=12;if(d<5&&b.cool<=0){b.cool=2;hurt(30,'Dinosaur attack! Bhaago!');if(car)car.v*=-.6}}
  else if(b.kind==='dog'&&d<14&&d>2&&(!car||car.t===2)){a=Math.atan2(dx,dz);s=8;if(barkT<=0){barkT=6;say('Bhow bhow! A dog is chasing you.')}}
  else if(b.kind==='dog'&&d<=2&&!car&&b.cool<=0){b.cool=4;hurt(5,'Dog bite!')}
  else if(b.kind==='cat'&&d<8){a=Math.atan2(-dx,-dz);s=9}
  if(a===null){if(Math.random()<dt*.4)b.a=rnd(0,6);if(Math.hypot(p.x-b.hx,p.z-b.hz)>18)b.a=Math.atan2(b.hx-p.x,b.hz-p.z)}else b.a=a;
  const x=p.x+Math.sin(b.a)*s*dt,z=p.z+Math.cos(b.a)*s*dt;if(!blocked(x,z,.5))p.set(x,0,z);else b.a+=2;
  b.g.rotation.y=b.a;b.legs.forEach((l,i)=>l.rotation.x=Math.sin(T*s*2+i*2)*.5)});
 $('ex').textContent=`Health ${hp|0}   Zyrac coins ${chips}/10`;
}
const baseStep=step;step=function(dt){baseStep(dt);extras(dt)};

// drivers in every moving vehicle, and the don
function driver(v){const d=new THREE.Group(),sh=P(pick([0xffffff,0x2a9d8f,0xe2493b,0x444466]),.8);
 tube(.3,.25,.7,sh,0,1.3,0,d);ball(.25,skin,0,1.95,0,d);ball(.26,hair,0,2.05,-.04,d,1,.85,1);
 for(const o of[-1,1]){ball(.035,hair,o*.09,1.98,.23,d);tube(.07,.05,.65,sh,o*.33,1.35,.28,d).rotation.x=-1.1}
 d.scale.set(.8,.8,.8);d.position.set(0,v.t===2?.3:.2,v.t===2?-.35:v.t===0?.5:0);v.g.add(d);return d}
const don=vehicle(1,60,20,0);don.tx=60;don.tz=60;
const boss=new THREE.Group(),green=P(0x4c6b2f,.7),kurta=P(0x6e1230,.8),gold=P(0xffc53d,.3,.8);
ball(.55,kurta,0,2.3,-.1,boss,1,1.2,.8);ball(.34,green,0,3.15,0,boss);box(.4,.2,.75,green,0,3.05,.45,boss);box(.36,.05,.6,0xffffff,0,2.93,.5,boss);
for(const o of[-.17,.17]){ball(.11,P(0xffd23f),o,3.42,.12,boss);box(.05,.1,.05,0x111111,o,3.42,.23,boss)}
part(new THREE.TorusGeometry(.33,.05,8,24),gold,0,2.6,.3,boss);boss.position.set(0,-.2,-.6);don.g.add(boss);
let near=0,got=0;
const oldExtras=extras;extras=function(dt){oldExtras(dt);
 [...traffic,...cops,thief].forEach(v=>{if(v&&!v.d)v.d=driver(v)});
 parked.forEach(v=>{if(v.d){v.g.remove(v.d);v.d=null}});
 const p=don.g.position,me=(car?car.g:man).position,dx=don.tx-p.x,dz=don.tz-p.z,d=Math.hypot(dx,dz),sp=(got>0?10:15)*dt;
 if(d<=sp){p.set(don.tx,0,don.tz);[don.tx,don.tz]=pick([[40,0],[-40,0],[0,40],[0,-40]].map(([a,b])=>[p.x+a,p.z+b]).filter(([a,b])=>a>=20&&a<=180&&Math.abs(b)<=180))}
 else{p.set(p.x+dx/d*sp,0,p.z+dz/d*sp);don.g.rotation.y=Math.atan2(dx,dz)}
 got-=dt;const r=p.distanceTo(me);
 if(got<=0&&r<14){if(!near)say('Magan Magarmachh ne Zyrac ka laptop uthaya! Stay close!');near+=dt;
  if(near>6){near=0;got=60;cash+=3000;say('Zyrac laptop wapas! +₹3000. Magan: "Agli baar dekh lunga."')}
  if(r<3&&hit<=0){hit=1.5;hurt(10,'Magan ki gaadi ne takkar maari!')}}
 else if(r>30)near=0};

// impact physics
const MASS=[1,1.8,.45,4];
const loose=[],fly=(m,vx,vy,vz)=>Object.assign(m.userData||(m.userData={}),{vx,vy,vz,live:true});
const props=[...Array(70)].map((_,i)=>{const v=pick([-1,1])*(20+40*(Math.random()*4|0))+pick([-3.6,3.6]),m=i%2?tube(.5,.5,1.1,P(0x1d6fb8,.5),v,.55,rnd(-170,170),scene):box(1,1,1,0xb8813f,v,.5,rnd(-170,170));loose.push(m);return m});
const RAMPS=[[-60,70],[60,-40],[-140,-60],[102,20],[-102,-60]];
RAMPS.forEach(([x,z])=>{const along=x%40!==0&&Math.abs(x%40)!==20;const r=box(6,.3,6,0xff6a00,x,.7,z);r.rotation[along?'z':'x']=.22});
let air=0,rise=0,dmg=0,last_v=0,lastCar=null,smokeT=0;
const puffs=[...Array(12)].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.45,8,8),new THREE.MeshBasicMaterial({color:0x444444,transparent:true,opacity:.5}));m.visible=false;scene.add(m);return m});
function physics(dt){
 if(car!==lastCar){lastCar=car;air=rise=0;dmg=car?car.dmg||0:0;last_v=0}
 const all=[...parked,...traffic,...cops,don,...(thief?[thief]:[])];
 traffic.forEach(o=>{if(o.kx||o.kz){o.g.position.x+=o.kx;o.g.position.z+=o.kz;const k=Math.exp(-dt*.8);o.kx*=k;o.kz*=k}});
 all.forEach(o=>{if(o===car||!o.px&&!o.pz)return;const p=o.g.position,x=p.x+o.px*dt,z=p.z+o.pz*dt;if(!blocked(x,z))p.set(x,0,z);else{o.px*=-.4;o.pz*=-.4}o.g.rotation.y+=o.spin*dt;if(o!==don)o.a=o.g.rotation.y;const k=Math.exp(-dt*2.5);o.px*=k;o.pz*=k;o.spin*=k});
 if(car){const p=car.g.position,m=MASS[car.t],vx=Math.sin(car.a)*car.v,vz=Math.cos(car.a)*car.v,speed=Math.abs(car.v);
  if(Math.abs(last_v)>14&&car.v*last_v<0)dmg+=Math.abs(last_v)*.7;
  all.forEach(o=>{if(o===car)return;const q=o.g.position,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||1;if(d>3||air>1.5)return;
   const hitSpeed=(vx*dx+vz*dz)/d;p.x-=dx/d*(3-d)*.5;p.z-=dz/d*(3-d)*.5;if(hitSpeed<3)return;
   const M2=MASS[o.t],j=1.5*hitSpeed*m/(m+M2);
   if(traffic.includes(o)){o.kx=(o.kx||0)+dx/d*j*.25;o.kz=(o.kz||0)+dz/d*j*.25}
   o.px=dx/d*j;o.pz=dz/d*j;o.spin=rnd(-4,4)*j/15;car.v*=1-Math.min(.8,M2/(m+M2));dmg+=hitSpeed*M2/m*.5});
  loose.forEach(b=>{const q=b.position;if(Math.hypot(q.x-p.x,q.z-p.z)<2.2&&speed>4&&q.y<air+2&&!(b.userData&&b.userData.live)){fly(b,vx*1.1+rnd(-4,4),5+speed*.2,vz*1.1+rnd(-4,4));car.v*=1-.06/m}});
  if(!air&&!rise&&car.v>12&&RAMPS.some(([x,z])=>Math.hypot(x-p.x,z-p.z)<3.5))rise=car.v*.34;
  if(air||rise){rise-=22*dt;air+=rise*dt;if(air<=0){if(rise<-13){dmg+=8;say('Kya landing thi!')}else say('Jhakaas jump! +₹100');cash+=100;air=rise=0}}
  p.y=air;
  const acc=(car.v-last_v)/Math.max(dt,.001);car.b.rotation.x+=(Math.max(-.08,Math.min(.08,-acc*.0035))-car.b.rotation.x)*Math.min(1,dt*8);
  car.b.position.y=air?0:Math.sin(performance.now()/45)*speed*.0015;
  dmg=Math.min(100,dmg);car.dmg=dmg;if(dmg>60)car.v=Math.min(car.v,dmg>=100?0:car.top*.55);
  if(dmg>=100&&speed<1&&msgT<=0)say('Engine dead. Get out and take another ride.');
  if(dmg>60&&(smokeT-=dt)<=0){smokeT=.12;const s=puffs.find(s=>!s.visible);if(s){s.visible=true;s.position.set(p.x,p.y+1.6,p.z);s.scale.set(1,1,1)}}
  last_v=car.v;$('ex').textContent+=`   Damage ${dmg|0}%`}
 puffs.forEach(s=>{if(s.visible){s.position.y+=dt*3;s.scale.x=s.scale.y=s.scale.z+=dt*1.5;if(s.scale.x>3)s.visible=false}});
 peds.forEach(o=>{if(car&&o.down>4.9&&!(o.g.userData&&o.g.userData.live))fly(o.g,Math.sin(car.a)*car.v*.7,6,Math.cos(car.a)*car.v*.7)});
 [...loose,...peds.map(o=>o.g)].forEach(b=>{const u=b.userData;if(!u||!u.live)return;const q=b.position,ground=loose.includes(b)?.5:0;u.vy-=22*dt;const x=q.x+u.vx*dt,z=q.z+u.vz*dt;if(blocked(x,z,.3)){u.vx*=-.5;u.vz*=-.5}else{q.x=x;q.z=z}q.y+=u.vy*dt;b.rotation.z+=u.vx*dt*.3;
  if(q.y<ground){q.y=ground;u.vy*=-.4;u.vx*=.6;u.vz*=.6;if(Math.abs(u.vy)<1.5){u.live=false;if(!ground)b.rotation.z=0}}});
}
const prevStep=step;step=function(dt){prevStep(dt);physics(dt)};

// road rules, fuel, solid bodies, phone performance
let fuel=100,clock=0;
const lamp=[0,1].map(()=>new THREE.MeshBasicMaterial({color:0x22dd55}));
for(const x of[-100,-60,60,100])for(const z of[-100,-20,60,140]){box(.3,5,.3,0x222222,x+6,2.5,z+6);box(.8,.8,.3,lamp[1],x+6,5.2,z+6);box(.3,.8,.8,lamp[0],x+6,4.2,z+6)}
const PUMPS=[[-106,62],[106,-62],[-66,-106]];
PUMPS.forEach(([x,z])=>{box(1,2.4,1,0x1faa59,x,1.2,z);box(6,.4,5,0xff6a00,x,4.6,z);box(.3,4.6,.3,0xdddddd,x+2.6,2.3,z);sign('PETROL',x,7,z)});
const roadStep=step;step=function(dt){
 clock+=dt;const green=Math.floor(clock/8)%2;lamp.forEach((m,i)=>m.color.setHex(i===green?0x22dd55:0xff3344));
 const before=traffic.map(o=>o.p),me=(car?car.g:man).position,old=car?car.v:0,h0=hit;
 if(car&&fuel<=0)K.w=false;
 roadStep(dt);
 traffic.forEach((o,i)=>{const p=o.g.position,fx=o.ax?0:o.dir,fz=o.ax?o.dir:0;
  const ahead=q=>{const dx=q.x-p.x,dz=q.z-p.z,f=dx*fx+dz*fz;return f>0&&f<7&&Math.abs(dx*fz-dz*fx)<2};
  const d=(((20-before[i])*o.dir)%40+40)%40,red=(o.ax?1:0)!==green&&d>6&&d<8;
  if(red||ahead(me)||peds.some(e=>ahead(e.g.position))||traffic.some(t=>t!==o&&t.ax===o.ax&&t.dir===o.dir&&ahead(t.g.position))){const back=before[i]-o.p;if(Math.abs(back)<2){o.p=before[i];p.x+=fx*back;p.z+=fz*back}}});
 if(car){
  if(car.t!==3){fuel=Math.max(0,fuel-Math.abs(car.v)*dt*.028);if(fuel<=0&&msgT<=0)say('Petrol khatam! Walk, or take another vehicle.')}
  if(PUMPS.some(([x,z])=>Math.hypot(x-me.x,z-me.z)<8)&&Math.abs(car.v)<3&&fuel<99&&cash>0){const f=Math.min(100-fuel,dt*30);fuel+=f;cash=Math.max(0,cash-Math.ceil(f*3));say('Refuelling…')}
 }else{
  [...parked,...traffic,...cops,don].forEach(v=>{const q=v.g.position,dx=man.position.x-q.x,dz=man.position.z-q.z,d=Math.hypot(dx,dz)||1;
   if(d<2.3&&jy<1.6){const x=q.x+dx/d*2.3,z=q.z+dz/d*2.3;if(!blocked(x,z,.4)){man.position.x=x;man.position.z=z}}});
  beasts.forEach(b=>{if(b.kind!=='rex')return;const q=b.g.position,dx=man.position.x-q.x,dz=man.position.z-q.z,d=Math.hypot(dx,dz)||1;if(d<4&&!blocked(q.x+dx/d*4,q.z+dz/d*4,.4)){man.position.x=q.x+dx/d*4;man.position.z=q.z+dz/d*4}})}
 if(hit>h0&&navigator.vibrate)navigator.vibrate(80);
 if(car!==fuelCar){if(fuelCar)fuelCar.fuel=fuel;fuelCar=car;if(car)fuel=car.fuel??100}
 if(car&&car.t!==3)$('ex').textContent+=`   Petrol ${fuel|0}%`;
};
let fuelCar=null;
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener&&document.addEventListener('visibilitychange',()=>{for(const k in K)K[k]=false;if(au)document.hidden?au.suspend():au.resume()});
let slow=0,prevT=0,low=false;
(function perf(t){requestAnimationFrame(perf);const d=t-prevT;prevT=t;if(low||!on||d>500)return;slow=d>40?slow+1:Math.max(0,slow-1);
 if(slow>90){low=true;R.setPixelRatio(1);cam.far=220;scene.fog.far=200;cam.updateProjectionMatrix()}})(0);
$('full').onclick=()=>{const e=document.documentElement;if(e.requestFullscreen)e.requestFullscreen().catch(()=>{});else say('Full screen is not available on this phone.')};
