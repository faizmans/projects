/* Hero lens: drag it over the screen to see what the AI is doing. */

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
