/* Navbar that guesses where the visitor wants to go next, and learns from their choices. */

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
