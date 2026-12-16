/* "What changes for your child" flip cards and the "Can you spot the AI?" game. */

function face(i,on){return `<span><small>${on?"We practise":"Sound familiar?"}</small>${habits[i][on?1:0]}</span>`}
$("flips").innerHTML=habits.map((h,i)=>`<button data-i="${i}" aria-pressed="false">${face(i,false)}</button>`).join("");
$("flips").onclick=e=>{
 const k=e.target.closest("button");if(!k)return;
 const on=k.getAttribute("aria-pressed")!=="true";
 k.setAttribute("aria-pressed",on);k.innerHTML=face(+k.dataset.i,on);
};
$("spot").innerHTML=things.map(t=>`<button>${icon(t[2])}<span>${t[0]}</span><em class="${t[1]?"yes":""}">${t[1]?"Uses AI":"Not AI"}</em></button>`).join("");
$("spot").onclick=e=>{
 const k=e.target.closest("button");if(!k)return;k.classList.add("open");
 const n=$("spot").querySelectorAll(".open").length;
 $("score").textContent=n<6?`${n} of 6 checked.`:"All checked. AI learns from examples. A fan or basic calculator just follows fixed steps.";
};
