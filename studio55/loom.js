/* Studio55 preloader: a handloom weaves a rosewood cloth row by row, with a gold zari "55" woven in. */
(()=>{window.loom=()=>{
 const cv=document.getElementById('loom'),cv2=document.getElementById('loom2'),pre=document.getElementById('pre');if(!cv||!cv2)return;
 const W=innerWidth,H=innerHeight,dpr=Math.min(window.devicePixelRatio||1,2),s=Math.max(5,Math.min(9,Math.round(Math.min(W,H)/68))),cols=Math.ceil(W/s),rows=Math.ceil(H/s),F=60,T=2300;
 cv.width=W*dpr;cv.height=(H+F)*dpr;cv.style.width=W+'px';cv.style.height=(H+F)+'px';cv2.width=W*dpr;cv2.height=H*dpr;cv2.style.width=W+'px';cv2.style.height=H+'px';
 const c=cv.getContext('2d'),o=cv2.getContext('2d');c.scale(dpr,dpr);o.scale(dpr,dpr);
 /* the numerals "55", sampled into a cell mask */
 const m=document.createElement('canvas');m.width=cols;m.height=rows;const mc=m.getContext('2d'),fw=cols*(W<640?.66:.34),sc=fw/152;
 mc.setTransform(sc,0,0,sc,(cols-fw)/2,rows*.4-46*sc);mc.lineWidth=10.5;mc.lineCap='round';mc.lineJoin='round';mc.strokeStyle='#fff';
 mc.stroke(new Path2D('M52 8L16 8L12 44C22 38 34 36 42 40C54 46 54 66 44 76C34 84 20 82 10 74'));mc.stroke(new Path2D('M142 8L106 8L102 44C112 38 124 36 132 40C144 46 144 66 134 76C124 84 110 82 100 74'));
 const md=mc.getImageData(0,0,cols,rows).data,ins=(x,y)=>x>=0&&y>=0&&x<cols&&y<rows&&md[(y*cols+x)*4+3]>110;
 /* loom before weaving: dark frame with the warp threads waiting */
 c.fillStyle='#171312';c.fillRect(0,0,W,H+F);c.strokeStyle='rgba(216,199,164,.3)';c.lineWidth=1;
 for(let x=0;x<cols;x++){c.beginPath();c.moveTo(x*s+s/2,0);c.lineTo(x*s+s/2,H);c.stroke()}
 /* fringe: the warp ends hanging below the finished cloth */
 const fr=['#d8c7a4','#e8c98a','#c9b48a'];
 for(let x=0;x<cols;x++){const px=x*s+s/2,len=F-8-Math.random()*26,j=()=>(Math.random()-.5)*7;c.strokeStyle=fr[x%3];c.lineWidth=1.4;c.beginPath();c.moveTo(px,H-3);c.bezierCurveTo(px+j(),H+len*.4,px+j(),H+len*.72,px+j(),H+len);c.stroke()}
 const bandRows=Math.max(6,Math.round(rows*.05)),stripe=['#e8c98a','#e8c98a','#171312','#efe3cf','#efe3cf','#171312'];
 const rowShade=Array.from({length:rows},()=>(Math.random()-.5)*.14);
 const colorAt=(x,y)=>{
  const d=Math.min(y,rows-1-y);if(d<bandRows)return[stripe[d%6],'#2a1c1a'];
  if(ins(x,y))return[ins(x-1,y-1)?'#e8c98a':'#f6e2b0','#9b7a38'];
  if(ins(x-1,y-1)||ins(x-2,y-2))return['#3a1016','#240a0e'];
  const dx=Math.abs(x%14-7),dy=Math.abs(y%14-7);
  if(dx+dy<=2)return['#a24455','#4a141c'];
  if(Math.abs((x+7)%14-7)+Math.abs((y+7)%14-7)===0)return['#c7a16b','#4a141c'];
  return['#7f2d38','#3a1016']};
 const drawRow=y=>{const py=y*s;
  for(let x=0;x<cols;x++){const [weft,warp]=colorAt(x,y),px=x*s;
   if((x+y)%2===0){c.fillStyle=weft;c.fillRect(px,py,s,s);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(px,py,s,1);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(px,py+s-1,s,1)}
   else{c.fillStyle=warp;c.fillRect(px,py,s,s);c.fillStyle='rgba(255,255,255,.1)';c.fillRect(px+1,py,1,s)}}
  const sh=rowShade[y];c.fillStyle=sh>0?'rgba(255,255,255,'+sh+')':'rgba(0,0,0,'+(-sh)+')';c.fillRect(0,py,W,s)};
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;let done=0;const t0=performance.now();
 const shuttle=(y,t)=>{o.clearRect(0,0,W,H);const sx=(Math.sin(t/48)*.5+.5)*(W-60)+30,g=o.createLinearGradient(0,y-22,0,y+3);g.addColorStop(0,'rgba(232,201,138,0)');g.addColorStop(1,'rgba(232,201,138,.28)');
  o.fillStyle=g;o.fillRect(0,y-22,W,25);o.fillStyle='rgba(246,226,176,.95)';o.fillRect(0,y,W,2);
  o.strokeStyle='#a24455';o.lineWidth=1.5;o.beginPath();o.moveTo(sx<W/2?0:W,y+1);o.lineTo(sx,y-9);o.stroke();
  o.save();o.translate(sx,y-9);o.fillStyle='#3b2418';o.beginPath();o.ellipse(0,0,25,6.5,0,0,7);o.fill();o.fillStyle='#e8c98a';o.beginPath();o.arc(-24,0,2.6,0,7);o.arc(24,0,2.6,0,7);o.fill();o.fillStyle='rgba(255,255,255,.25)';o.fillRect(-16,-3.5,32,1.4);o.restore()};
 const frame=now=>{const k=Math.min(1,(now-t0)/T),target=Math.min(rows,Math.floor(ease(k)*rows));while(done<target)drawRow(done++);
  if(k<1){shuttle(done*s,now);requestAnimationFrame(frame)}else{while(done<rows)drawRow(done++);o.clearRect(0,0,W,H);if(pre)pre.classList.add('lbl')}};
 requestAnimationFrame(frame)}})();
