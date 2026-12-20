const $=q=>document.querySelector(q);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
const hardware=$('#hardware'),canvas=$('#robot');
const heroArticles=[...document.querySelectorAll('#slides article')];
function showArticle(list,index){
 list.forEach((el,i)=>{el.classList.toggle('show',i===index);el.inert=i!==index;});
}
function contours(){
 const c=$('.depth'),ctx=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight;
 c.width=w*2;c.height=h*2;ctx.scale(2,2);
 const size=Math.max(w,h);
 ctx.lineWidth=.85;
 for(const [x,y,r,alpha] of [[1.04,.05,.38,.15],[.24,1.31,.46,.12],[1.05,1.24,.4,.1]]){
  for(let i=0;i<33;i++){
   ctx.beginPath();
   const radius=r-i*.011;
   for(let k=0;k<=480;k++){
    const a=k/240*Math.PI;
    const rr=radius*(1+.14*Math.sin(a*3+radius*5)+.07*Math.cos(a*5+2+radius*6)+.025*Math.sin(a*9+radius*10));
    const px=x*w+size*rr*Math.cos(a),py=y*h+size*rr*Math.sin(a)*.88;
    ctx.lineTo(px,py)
   }
   ctx.strokeStyle='rgba(136,198,255,'+alpha*clamp(i/12)+')';ctx.stroke()
  }
 }
}
let draw;
try{draw=window.makeProduct(canvas)}
catch(err){
 console.warn('Using rendered views',err);canvas.hidden=true;$('#poster').hidden=false;
 draw=(step,x,y,exp,travel)=>{
  if(travel>=1.20){
   const n=Math.round((travel-1.9)*(travel<1.9?10:5));
   const src='assets/ride'+n+'.webp';
   if(!$('#poster').src.endsWith(src))$('#poster').src=src;
   return
  }
  const frame=slide===0?'cover-'+Math.round(16+16*Math.sin(phase)):Math.round(exp*32);
  const src='assets/assembly/'+frame+'.webp';
  if(!$('#poster').src.endsWith(src))$('#poster').src=src
 }
}
hardware.style.setProperty('--sand',window.fieldData.sand);
const context=$('#context'),stage=$('.stage');
const stops=[0,1,2.72,3.92,5.42];
const chapter=t=>t<.52?0:t<1.78?1:t<3.5?2:t<4.38?3:4;
const end=5.9;
let twist=0,tilt=0,step=0,desired=0,slide=-1,active=true;
let drag=null,raf;
function go(i){
 if(i>=stops.length){$('#ai').scrollIntoView();return}
 if(i===0){context.scrollIntoView();return}
 window.scrollTo({top:walkthroughStart()+stops[i]*range()/end,behavior:reduced?'instant':'smooth'})
}
// The sticky model is fully uncovered only after both the cover and Background.
function walkthroughStart(){return stage.offsetHeight+context.offsetHeight}
function range(){return hardware.offsetHeight-stage.offsetHeight-walkthroughStart()}
const sections=[...document.querySelectorAll('nav a:not(.brand)')].map(link=>({link,section:$(link.hash)}));
const headerBar=$('header');
function update(){
 const height=stage.offsetHeight, start=walkthroughStart();
 desired=clamp((scrollY-start)/range()*end,0,end);
 // Reset the exploded cover to a closed hull behind the opaque Background page.
 const i=scrollY<height?0:Math.max(1,chapter(desired));
 stage.inert=scrollY>=height*.6 && scrollY<=start-height*.6;
 if(i!==slide){
  if(i===0||slide===0||slide===-1)step=desired;
  slide=i;showArticle(heroArticles,i);$('.steps').hidden=!i;hardware.classList.toggle('detail',!!i);
  twist=tilt=0;drag=null;
 }
 canvas.tabIndex=desired>1.48?-1:0;
 headerBar.classList.toggle('cover',scrollY<height*.55);
 const ai=$('#ai').getBoundingClientRect().top;
 active=ai>0;
 // Backgrounds is nested within Home. Return to Home as the hull reappears.
 const focus=innerHeight*.55;
 const current=sections.findLast(({section})=>{
  const {top,bottom}=section.getBoundingClientRect();
  return top<=focus&&bottom>focus;
 });
 for(const item of sections)item.link.classList.toggle('active',item===current);
 request()
}
function request(){if(!raf&&active&&!document.hidden)raf=requestAnimationFrame(tick)}
let last=0,phase=0;
function tick(now){
 raf=null;
 const dt=clamp(now-last,1,65);last=now;
 const rate=reduced?1:1-Math.exp(-dt/108);
 const opening=slide===0;
 const drift=opening&&!reduced&&!drag;
 step=mix(step,desired,rate);
 const moving=Math.abs(step-desired)>.001;
 if(!moving)step=desired;
 const expand=ease(clamp((step-.025)/.87)), close=ease(clamp((step-1.07)/.7));
 if(drift)phase+=dt*.00069;
 const explosion=opening ? .46+.085*Math.sin(phase):expand*(1-close);
 const turn=opening ? .075*Math.sin(phase*.71):0;
 const elevation=opening ? .022*Math.sin(phase*1.21):0;
 hardware.style.setProperty('--shallows',ease(clamp((step-3.45)/1.05)));
 hardware.classList.toggle('travel',step>(canvas.hidden?1.19:1.50));
 draw(expand+close,(twist+turn)*(1-close),(tilt+elevation)*(1-close),explosion,step);
 if(moving||drift)request()
}
$('#inside').onclick=()=>go(1);
$('#prev').onclick=()=>go(slide-1);
$('#next').onclick=()=>go(slide+1);
canvas.onpointerdown=e=>{if(slide>=2)return;drag=[e.clientX,e.clientY,twist,tilt];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{
 if(!drag)return;twist=drag[2]-(e.clientX-drag[0])*.009;tilt=clamp(drag[3]+(e.clientY-drag[1])*.007,-1.4,.92);request()
};
canvas.onlostpointercapture=()=>{drag=null;request()};
canvas.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();twist+=e.key==='ArrowRight'?-.18:e.key==='ArrowLeft'?.18:0;
 tilt=clamp(tilt+(e.key==='ArrowUp'?.15:e.key==='ArrowDown'?-.15:0),-1.4,.92);request()
};
document.addEventListener('visibilitychange',request);
addEventListener('resize',()=>{contours();update()});
addEventListener('scroll',update,{passive:true});contours();update();
