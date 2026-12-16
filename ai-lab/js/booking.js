/* Booking slip: validation and the WhatsApp message. Phone number is in the link below and in index.html */

let kind="talk";
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,"0")).join("-")};
const mobile=v=>v.replace(/[\s-]/g,"").replace(/^(\+91|91(?=\d{10}$)|0)/,"");
function link(){
 const n=$("name").value.trim(),c=+$("cls").value;
 $("owner").textContent=n||"your child";
 $("batchline").textContent=c<=8?"Batch: Classes 5–8, 45 minutes, 10–15 students":"Batch: Classes 9–12, 60 minutes, 10–20 students";
 $("float").href="https://wa.me/"+SITE.whatsapp+"?text="+encodeURIComponent("Hello Zyrac AI Lab, I want admission details for "+(n||"my child")+", Class "+c+".");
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
 e.currentTarget.href="https://wa.me/"+SITE.whatsapp+"?text="+encodeURIComponent(lines.join("\n"));
 $("err").textContent="Now press send in WhatsApp. We confirm by reply.";
};
document.querySelector(".kind").onclick=e=>{
 const k=e.target.closest("button");if(!k)return;kind=k.dataset.k;
 document.querySelectorAll("[data-k]").forEach(x=>x.setAttribute("aria-pressed",x===k));
 $("datebox").hidden=kind==="seat";$("err").textContent="";times();
 $("send").textContent=kind==="talk"?"Request consultation":"Request a seat";
};
$("name").oninput=$("cls").onchange=link;
