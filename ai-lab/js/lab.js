/* "Teach the computer": the drawing pad. It really learns in the browser (nearest example wins). */

const pad=$("pad"),g=pad.getContext("2d");
let pts=[],down=false,last,memory=[];
let hinted=false,fresh=false; // fresh: the last drawing was guessed, so the next stroke starts a new picture
function wipe(){g.clearRect(0,0,320,320);pts=[];g.fillStyle="#8e9ac2";g.font="26px Kalam,cursive";g.textAlign="center";g.fillText("Draw here with your finger",160,168);hinted=true}
function pos(e){const r=pad.getBoundingClientRect();return[(e.clientX-r.left)*320/r.width,(e.clientY-r.top)*320/r.height]}
pad.onpointerdown=e=>{if(fresh){pts=[];g.clearRect(0,0,320,320);fresh=false;hinted=false}if(hinted){g.clearRect(0,0,320,320);hinted=false}down=true;last=pos(e);pts.push(last);pad.setPointerCapture(e.pointerId)};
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
 fresh=true;
};
$("wipe").onclick=wipe;
$("forget").onclick=()=>{memory=[];wipe();$("say").textContent="I forgot everything. Show me a circle."};
