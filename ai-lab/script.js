const $=id=>document.getElementById(id);
const data={
 junior:{classes:[5,6,7,8],facts:"Classes 5–8: 45 minutes, Saturday and Sunday, morning or evening batch, 10–15 students, 16 classes in all.",
  weeks:[["Meet AI","Spot it at home and in daily life"],["How computers learn","Guess the rule, then train a model"],["Computers that see","Drawing games and picture puzzles"],["Listening and talking","Voice typing and clear instructions"],["AI in study","Ask, then check the textbook"],["Create","Invent a story and draw a comic"],["Stay safe","Real or AI-made, and keeping secrets"],["My AI idea","Make a poster and present it"]],
  projects:[["A four-box comic","Their own hero and story, drawn by hand."],["An AI helper poster","An idea that solves a problem at home or school."],["A trained model","Show the computer a pencil and an eraser until it can tell them apart."]]},
 senior:{classes:[9,10,11,12],facts:"Classes 9–12: 60 minutes, Saturday and Sunday, morning or evening batch, 10–20 students, 16 classes in all.",
  weeks:[["AI all around","What is AI and what isn’t"],["How machines learn","Train a model with examples"],["See and hear","Image guessing and voice tests"],["Talking to AI","How chatbots work and how to prompt"],["Study and daily life","Revision plans and real tasks"],["Create with AI","Stories and fact-checked slides"],["Safe and fair","Fakes, privacy and bias"],["Real project","Build, then present on Demo Day"]],
  projects:[["A waste sorter","Teach a model to tell dry waste from wet waste."],["A study quiz","Questions for one chapter, checked for mistakes."],["A leaf checker","Try to spot a sick leaf, and learn where it fails."]]}};
const stepNames=["Ask","Learn","Do","Share"],stepText=["A real-life question gets everyone guessing.","The teacher explains one idea in simple words.","Your child tries it. This is the biggest part of the class.","Students show what they found and explain it."],tone=["#e85d04","#7b93d6","#e8ad00","#2f9e77"];
let mins=[5,10,20,10],step=0,auto=!matchMedia("(prefers-reduced-motion:reduce)").matches,seenClock=false;
$("dial").innerHTML=tone.map(c=>`<circle cx="100" cy="100" r="80" pathLength="100" stroke="${c}" transform="rotate(-90 100 100)"/>`).join("");
$("steps").innerHTML=stepNames.map((n,i)=>`<button data-i="${i}" style="--c:${tone[i]}"><i></i>${n}<span></span></button>`).join("");
function paint(){
 const total=mins.reduce((x,y)=>x+y);let from=0;
 [...$("dial").children].forEach((c,i)=>{const v=mins[i]/total*100;c.style.strokeDasharray=`${v-1} ${101-v}`;c.style.strokeDashoffset=-from;c.classList.toggle("on",i===step);from+=v});
 [...$("steps").children].forEach((b,i)=>{b.setAttribute("aria-pressed",i===step);b.lastChild.textContent=mins[i]+" min"});
 $("big").textContent=mins[step]+" min";$("small").textContent=stepNames[step]+"\nof "+total+" min";
 $("mins").textContent=stepText[step];
}
function clock(m){mins=m;paint()}
$("steps").onclick=e=>{const k=e.target.closest("button");if(!k)return;auto=false;$("clock").classList.remove("auto");step=+k.dataset.i;paint()};
$("clock").classList.toggle("auto",auto);
new IntersectionObserver(e=>{seenClock=e[0].isIntersecting;$("clock").classList.toggle("seen",seenClock)},{threshold:.3}).observe($("clock"));
$("steps").addEventListener("animationend",()=>{if(auto){step=(step+1)%4;paint()}});
let batch="junior";
let kind="talk";
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,"0")).join("-")};
const mobile=v=>v.replace(/[\s-]/g,"").replace(/^(\+91|91(?=\d{10}$)|0)/,"");
function link(){
 const n=$("name").value.trim(),c=+$("cls").value;
 $("owner").textContent=n||"your child";
 $("batchline").textContent=c<=8?"Batch: Classes 5–8, 45 minutes, 10–15 students":"Batch: Classes 9–12, 60 minutes, 10–20 students";
 $("float").href="https://wa.me/919773423956?text="+encodeURIComponent("Hello Zyrac AI Lab, I want admission details for "+(n||"my child")+", Class "+c+".");
}
function problem(){
 const date=$("date").value;
 if($("parent").value.trim().length<2)return["parent","Please enter the parent’s name."];
 if(!/^[6-9]\d{9}$/.test(mobile($("phone").value)))return["phone","Please enter a valid 10-digit Indian mobile number."];
 if($("name").value.trim().length<2)return["name","Please enter the student’s name."];
 if(kind==="talk"&&(!date||date<day(1)||date>day(30)))return["date","Choose a date from tomorrow up to 30 days ahead."];
 if(!$("time").value)return["time","Please choose a preferred time."];
}
$("date").min=day(1);$("date").max=day(30);
function times(){
 const seat=kind==="seat";
 $("timelabel").textContent=seat?"Weekend batch":"Preferred time";
 $("time").innerHTML='<option value="">Choose one</option>'+(seat?["Saturday and Sunday, morning","Saturday and Sunday, evening"]:["Morning","Afternoon","Evening"]).map(t=>`<option>${t}</option>`).join("");
}
$("send").onclick=e=>{
 const bad=problem();
 if(bad){e.preventDefault();$("err").textContent=bad[1];$(bad[0]).focus();return}
 const lines=["Hello Zyrac AI Lab,",kind==="talk"?"I want to book a parent consultation.":"I want to request a seat.","Parent: "+$("parent").value.trim(),"Mobile: "+mobile($("phone").value),"Student: "+$("name").value.trim()+", Class "+$("cls").value];
 if(kind==="talk")lines.push("Preferred date: "+$("date").value.split("-").reverse().join("-"));
 lines.push((kind==="seat"?"Batch: ":"Preferred time: ")+$("time").value);
 e.currentTarget.href="https://wa.me/919773423956?text="+encodeURIComponent(lines.join("\n"));
 $("err").textContent="Now press send in WhatsApp. We confirm by reply.";
};
document.querySelector(".kind").onclick=e=>{
 const k=e.target.closest("button");if(!k)return;kind=k.dataset.k;
 document.querySelectorAll("[data-k]").forEach(x=>x.setAttribute("aria-pressed",x===k));
 $("datebox").hidden=kind==="seat";$("err").textContent="";times();
 $("send").textContent=kind==="talk"?"Request consultation":"Request a seat";
};
function show(b){
 batch=b;const d=data[b];
 document.body.classList.toggle("senior",b==="senior");
 document.querySelectorAll("[data-b]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.b===b));
 $("facts").textContent=d.facts;
 $("weeks").innerHTML=d.weeks.map((w,i)=>`<li><h3>Week ${i+1}: ${w[0]}</h3><span>${w[1]}</span></li>`).join("");
 const art=b==="junior"?["M10 10h44v44H10zM32 10v44M10 32h44M17 24l5-8 5 8M39 20a5 5 0 1 0 10 0a5 5 0 1 0-10 0","M14 8h36v48H14zM24 22h16v13H24zM32 16v6M28 28h1M35 28h1M22 44h20M22 50h13","M10 50l24-36 8 5-24 36-10 3zM42 36h14v16H42z"]:["M12 20h18l-2 34H14zM34 20h18l-2 34H36zM10 16h22M32 16h22M18 30l6 8M40 34h8","M14 8h36v48H14zM22 20l3 3 6-7M36 21h8M22 34l3 3 6-7M36 35h8M22 47h20","M10 52C8 22 30 8 56 10c0 30-18 46-46 42zM10 52l28-26M28 36l-2-10M34 30h9"];
 $("projects").innerHTML=d.projects.map((p,i)=>`<div>${icon(art[i])}<h3>${p[0]}</h3><p>${p[1]}</p></div>`).join("");
 clock(b==="junior"?[5,10,20,10]:[10,15,25,10]);
 $("cls").innerHTML=d.classes.map(c=>`<option>${c}</option>`).join("");
 link();scrolled();
}
function scrolled(){
 const r=$("weeks").getBoundingClientRect();
 const p=Math.max(0,Math.min(1,(innerHeight*.7-r.top)/r.height));
 $("line").style.transform=`scaleY(${p})`;
 [...$("weeks").children].forEach(li=>li.classList.toggle("on",li.getBoundingClientRect().top<innerHeight*.7));
}
document.querySelectorAll("[data-b]").forEach(x=>x.onclick=()=>{
 const go=()=>show(x.dataset.b);
 document.startViewTransition&&!matchMedia("(prefers-reduced-motion:reduce)").matches?document.startViewTransition(go):go();
});
addEventListener("scroll",()=>$("bar").style.transform=`scaleX(${scrollY/(document.documentElement.scrollHeight-innerHeight)})`,{passive:true});
const habits=[
 ["“The app said it, so it’s true.”","Checks answers in a textbook or trusted source."],
 ["“That video looks real.”","Stops, asks who made it, and checks before sharing."],
 ["“Just give me the answer.”","Asks for an explanation, then tries it alone."],
 ["“I’ll type in my details.”","Knows what must stay private."],
 ["“I only watch and scroll.”","Makes something: a comic, a poster or a project."],
 ["“I don’t know how it works.”","Explains how a machine learns from examples."]];
function face(i,on){return `<span><small>${on?"We practise":"Sound familiar?"}</small>${habits[i][on?1:0]}</span>`}
$("flips").innerHTML=habits.map((h,i)=>`<button data-i="${i}" aria-pressed="false">${face(i,false)}</button>`).join("");
$("flips").onclick=e=>{
 const k=e.target.closest("button");if(!k)return;
 const on=k.getAttribute("aria-pressed")!=="true";
 k.setAttribute("aria-pressed",on);k.innerHTML=face(+k.dataset.i,on);
};
const things=[
 ["Face unlock",1,"M18 6h28v52H18zM26 24h2M37 24h2M26 36q6 6 12 0"],
 ["Ceiling fan",0,"M32 6v18M27 29a5 5 0 1 0 10 0a5 5 0 1 0-10 0M28 31L6 40l3 8 22-13M36 31l22 9-3 8-22-13M30 24l-4-14h12l-4 14"],
 ["Video suggestions",1,"M8 14h48v32H8zM27 22l14 8-14 8zM22 54h20"],
 ["Calculator",0,"M16 6h32v52H16zM22 12h20v10H22zM24 32h2M32 32h2M40 32h2M24 42h2M32 42h2M40 42h2M24 50h18"],
 ["Maps traffic",1,"M8 14l16-6 16 6 16-6v42l-16 6-16-6-16 6zM24 8v42M40 14v42M14 40q14-18 36-14"],
 ["Voice assistant",1,"M24 16a8 8 0 0 1 16 0v14a8 8 0 0 1-16 0zM16 30a16 16 0 0 0 32 0M32 46v12M22 58h20"]];
function icon(d){return `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><path d="${d}"/></svg>`}
$("spot").innerHTML=things.map(t=>`<button>${icon(t[2])}<span>${t[0]}</span><em class="${t[1]?"yes":""}">${t[1]?"Uses AI":"Not AI"}</em></button>`).join("");
$("spot").onclick=e=>{
 const k=e.target.closest("button");if(!k)return;k.classList.add("open");
 const n=$("spot").querySelectorAll(".open").length;
 $("score").textContent=n<6?`${n} of 6 checked.`:"All checked. AI learns from examples. A fan or basic calculator just follows fixed steps.";
};
$("name").oninput=$("cls").onchange=link;
addEventListener("scroll",scrolled,{passive:true});

const pad=$("pad"),g=pad.getContext("2d");
let pts=[],down=false,last,memory=[];
function wipe(){g.clearRect(0,0,320,320);pts=[]}
function pos(e){const r=pad.getBoundingClientRect();return[(e.clientX-r.left)*320/r.width,(e.clientY-r.top)*320/r.height]}
pad.onpointerdown=e=>{down=true;last=pos(e);pts.push(last);pad.setPointerCapture(e.pointerId)};
pad.onpointerup=pad.onpointercancel=()=>down=false;
pad.onpointermove=e=>{
 if(!down)return;const p=pos(e);
 g.strokeStyle="#17245c";g.lineWidth=6;g.lineCap="round";
 g.beginPath();g.moveTo(...last);g.lineTo(...p);g.stroke();
 const n=Math.ceil(Math.hypot(p[0]-last[0],p[1]-last[1])/4);
 for(let i=1;i<=n;i++)pts.push([last[0]+(p[0]-last[0])*i/n,last[1]+(p[1]-last[1])*i/n]);
 last=p;
};
/* Shrink the drawing to a 12x12 picture, ignoring its size and position */
function look(){
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const x=Math.min(...xs),y=Math.min(...ys),s=Math.max(Math.max(...xs)-x,Math.max(...ys)-y)||1;
 const v=Array(144).fill(0);
 pts.forEach(p=>{
  const a=(p[0]-x)/s*11,b=(p[1]-y)/s*11;
  for(let j=0;j<12;j++)for(let i=0;i<12;i++)v[j*12+i]=Math.max(v[j*12+i],Math.exp(-((i-a)**2+(j-b)**2)));
 });
 return v;
}
const count=k=>memory.filter(m=>m.k===k).length;
function save(k){
 if(pts.length<15){$("say").textContent="Draw a bigger "+k+" first.";return}
 memory.push({k,v:look()});wipe();
 const c=count("circle"),t=count("triangle");
 $("say").textContent=`I have seen ${c} circle(s) and ${t} triangle(s). `+(c>1&&t>1?"Now draw a new one and press Guess.":"Show me more.");
}
$("c").onclick=()=>save("circle");
$("t").onclick=()=>save("triangle");
$("guess").onclick=()=>{
 if(!count("circle")||!count("triangle")){$("say").textContent="I need to see a circle and a triangle before I can guess.";return}
 if(pts.length<15){$("say").textContent="Draw something on the pad first.";return}
 const v=look();
 const dist=m=>m.v.reduce((s,a,i)=>s+(a-v[i])**2,0);
 const best=memory.reduce((a,b)=>dist(a)<dist(b)?a:b);
 $("say").textContent=`I think it’s a ${best.k}. You just trained a machine! Was I wrong? Save more examples and try again.`;
};
$("wipe").onclick=wipe;
$("forget").onclick=()=>{memory=[];wipe();$("say").textContent="I forgot everything. Show me a circle."};
const seen=new IntersectionObserver(es=>es.forEach(e=>{
 if(e.isIntersecting)document.querySelectorAll('.dock a[href^="#"]').forEach(a=>a.classList.toggle("here",a.hash==="#"+e.target.id));
}),{rootMargin:"-40% 0px -55% 0px"});
["why","try","course","join"].forEach(i=>seen.observe($(i)));
$("pre").onclick=()=>$("pre").remove();
const screen=[["Next video for you",2,"It studies what was watched, then guesses what will keep you watching."],["Phone unlocks",0,"It compares the face with a saved pattern of that face."],["The next word appears",5,"It predicts from patterns. It does not know if the sentence is true."]];
const stage=$("stage"),[see,inside]=stage.querySelectorAll(".layer");
see.innerHTML=screen.map(x=>`<div>${icon(x[1]===5?"M6 16h52v32H6zM15 26h2M25 26h2M35 26h2M45 26h2M18 38h28":things[x[1]][2])}<h3>${x[0]}</h3></div>`).join("");
inside.innerHTML=screen.map(x=>`<div>${x[2]}</div>`).join("");
let touched=false;
function lens(x,y){stage.style.setProperty("--x",x+"px");stage.style.setProperty("--y",y+"px")}
function move(e){touched=true;const r=stage.getBoundingClientRect();lens(e.clientX-r.left,e.clientY-r.top)}
stage.onpointermove=stage.onpointerdown=move;
function wander(t){
 if(touched)return;
 const w=stage.clientWidth,h=stage.clientHeight,k=(Math.sin(t/1800)+1)/2;
 w>650?lens(w*(.14+.72*k),h*(.5+.12*Math.sin(t/900))):lens(w/2,h*(.17+.66*k));
 requestAnimationFrame(wander);
}
if(!matchMedia("(prefers-reduced-motion:reduce)").matches)requestAnimationFrame(wander);else lens(stage.clientWidth/6,stage.clientHeight/2);
$("all").onclick=()=>{const o=stage.classList.toggle("open");$("all").setAttribute("aria-pressed",o);$("all").textContent=o?"Use the lens again":"Show everything inside"};
const places=[["why","Why AI matters"],["try","Teach the computer"],["course","The 8-week course"],["join","Admission"]];
const learned={};let here=-1,next=0,right=0,total=0;
const score=(to)=>(learned[here+">"+to]||0)+(to===here+1?1:0);
function predict(){
 let best=-1;
 places.forEach((x,i)=>{if(i!==here&&(best<0||score(i)>score(best)))best=i});
 next=best;$("navguess").textContent=places[best][1];
 const b=$("brain");b.classList.remove("think");void b.offsetWidth;b.classList.add("think");
}
function menu(open){$("menu").hidden=!open;$("other").setAttribute("aria-expanded",open)}
function travel(to){
 total++;if(to===next)right++;
 learned[here+">"+to]=score(to)+2;
 $("tag").textContent=`My guess · right ${right} of ${total}`;
 menu(false);$(places[to][0]).scrollIntoView();
}
$("menu").innerHTML=places.map((x,i)=>`<button data-i="${i}">${x[1]}</button>`).join("");
$("menu").onclick=e=>{const k=e.target.closest("button");if(k)travel(+k.dataset.i)};
$("go").onclick=()=>travel(next);
$("other").onclick=()=>menu($("menu").hidden);
addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});
addEventListener("pointerdown",e=>{if(!$("brain").contains(e.target))menu(false)});
addEventListener("scroll",()=>{
 const i=places.filter(x=>$(x[0]).getBoundingClientRect().top<innerHeight*.45).length-1;
 if(i!==here){here=i;predict()}
},{passive:true});
predict();
show("junior");
