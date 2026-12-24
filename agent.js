// The three sample packets rotate independently of the static field image.
(() => {
 const section=$('#ai'), header=$('header');
 const paperSections=[section,...document.querySelectorAll('.paper-page')];
 const fleet=[
  {id:'AF-01',gps:[30.251203,120.147238],ph:7.23},
  {id:'AF-02',gps:[30.251052,120.147568],ph:7.14},
  {id:'AF-03',gps:[30.251244,120.147863],ph:7.19}
 ];
 const packets=$('.packets'),freeze=$('#freeze');
 let current=0,paused=reduced,timer;
 function showPacket(){
  const {id,gps,ph}=fleet[current];
  const entry=document.createElement('div');
  entry.className='packet';
  entry.innerHTML=`{
  <b>"boat"</b>: <span>"${id}"</span>,
  <b>"pH"</b>: <span>${ph.toFixed(2)}</span>,
  <b>"gps"</b>: [<span>${gps.join(', ')}</span>]
}`;
  const old=packets.lastElementChild;
  packets.append(entry);
  if(!old)return;
  if(reduced){old.remove();return}
  const timing={duration:340,easing:'cubic-bezier(.28,.7,.3,1)'};
  old.animate({transform:['translateY(0)','translateY(-100%)']},timing).onfinish=()=>old.remove();
  entry.animate({transform:['translateY(100%)','translateY(0)']},timing);
 }
 function track(){
  const {top,bottom}=section.getBoundingClientRect();
  const mid=header.offsetHeight*.5;
  header.classList.toggle('paper',paperSections.some(el=>{
   const rect=el.getBoundingClientRect();
   return rect.top<=mid && rect.bottom>mid;
  }));
  if(paused||document.hidden||top>innerHeight*.5||bottom<header.offsetHeight){
   clearInterval(timer);timer=null;
  }else if(!timer){
   timer=setInterval(()=>{current=(current+1)%fleet.length;showPacket()},2350);
  }
 }
 function syncButton(){
  freeze.setAttribute('aria-label',paused?'Resume data stream':'Pause data stream');
  freeze.querySelector('path').setAttribute('d',paused?'M7 5l11 7-11 7z':'M8 5v14m8-14v14');
  track();
 }
 freeze.addEventListener('click',()=>{paused=!paused;syncButton()});
 window.addEventListener('scroll',track,{passive:true});
 window.addEventListener('resize',track);
 document.addEventListener('visibilitychange',track);
 showPacket();syncButton();
})();
