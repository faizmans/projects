/* Batch switch (Classes 5-8 / 9-12), week list, projects and the class clock. Content comes from config.js */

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
$("weeks").onclick=e=>{const k=e.target.closest(".wk");if(!k)return;k.setAttribute("aria-expanded",k.parentElement.classList.toggle("open"));scrolled()};
$("steps").onclick=e=>{const k=e.target.closest("button");if(!k)return;auto=false;$("clock").classList.remove("auto");step=+k.dataset.i;paint()};
$("clock").classList.toggle("auto",auto);
new IntersectionObserver(e=>{seenClock=e[0].isIntersecting;$("clock").classList.toggle("seen",seenClock)},{threshold:.3}).observe($("clock"));
$("steps").addEventListener("animationend",()=>{if(auto){step=(step+1)%4;paint()}});
let batch="junior";
function show(b){
 batch=b;const d=data[b];
 document.body.classList.toggle("senior",b==="senior");
 document.querySelectorAll("[data-b]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.b===b));
 $("facts").textContent=d.facts;
 $("weeks").innerHTML=d.weeks.map((w,i)=>`<li><button class="wk" aria-expanded="false"><h3>Week ${i+1}: ${w[0]}</h3><em></em></button><div class="wkd"><div><p><b>Class ${2*i+1}</b><br>${topics[b][2*i]}</p><p><b>Class ${2*i+2}</b><br>${topics[b][2*i+1]}</p></div></div></li>`).join("");
 const art=b==="junior"?["M10 10h44v44H10zM32 10v44M10 32h44M17 24l5-8 5 8M39 20a5 5 0 1 0 10 0a5 5 0 1 0-10 0","M14 8h36v48H14zM24 22h16v13H24zM32 16v6M28 28h1M35 28h1M22 44h20M22 50h13","M10 50l24-36 8 5-24 36-10 3zM42 36h14v16H42z"]:["M12 20h18l-2 34H14zM34 20h18l-2 34H36zM10 16h22M32 16h22M18 30l6 8M40 34h8","M14 8h36v48H14zM22 20l3 3 6-7M36 21h8M22 34l3 3 6-7M36 35h8M22 47h20","M10 52C8 22 30 8 56 10c0 30-18 46-46 42zM10 52l28-26M28 36l-2-10M34 30h9"];
 $("projects").innerHTML=d.projects.map((p,i)=>`<div>${icon(art[i])}<h3>${p[0]}</h3><p>${p[1]}</p></div>`).join("");
 clock(b==="junior"?[5,10,20,10]:[10,15,25,10]);
 $("cls").innerHTML=d.classes.map(c=>`<option>${c}</option>`).join("");
 link();scrolled();
 document.dispatchEvent(new CustomEvent("batchchange",{detail:b}));   // other parts (e.g. the teacher desk) listen for this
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
addEventListener("scroll",scrolled,{passive:true});
