/* Start-up: runs last, after every other file has loaded. */

addEventListener("scroll",()=>$("bar").style.transform=`scaleX(${scrollY/(document.documentElement.scrollHeight-innerHeight)})`,{passive:true});
document.querySelectorAll("main>section:not(.hero)").forEach((x,i)=>{const k=document.createElement("p");k.className="kick";k.textContent="Page "+(i+1);x.prepend(k)});
wipe();
show("junior");
