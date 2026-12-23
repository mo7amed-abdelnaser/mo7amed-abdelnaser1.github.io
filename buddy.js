(()=>{
 const root=document.getElementById('pharma-buddy'), avatar=document.getElementById('buddyCharacter'), bubble=document.getElementById('buddyBubble');
 if(!root||!avatar||!bubble)return;
 const pupils=root.querySelector('.buddy-pupils'); let lastMove=Date.now(),drag=false,startX=0,startY=0,baseX=0,baseY=0,hello=true;
 const say=(text,ms=4200)=>{bubble.textContent=text;bubble.hidden=false;clearTimeout(say.timer);say.timer=setTimeout(()=>{if(!drag)bubble.hidden=true},ms)};
 document.addEventListener('pointermove',e=>{lastMove=Date.now();root.classList.remove('buddy-sleep');const r=avatar.getBoundingClientRect();const dx=(e.clientX-(r.left+r.width/2))/(window.innerWidth/2);const dy=(e.clientY-(r.top+r.height/2))/(window.innerHeight/2);pupils.style.transform=`translate(${Math.max(-3,Math.min(3,dx*3))}px,${Math.max(-2,Math.min(2,dy*2))}px)`;if(drag){root.style.right='auto';root.style.bottom='auto';root.style.left=(baseX+e.clientX-startX)+'px';root.style.top=(baseY+e.clientY-startY)+'px';}});
 avatar.addEventListener('pointerdown',e=>{drag=true;startX=e.clientX;startY=e.clientY;const r=root.getBoundingClientRect();baseX=r.left;baseY=r.top;avatar.setPointerCapture(e.pointerId);});
 avatar.addEventListener('pointerup',()=>{drag=false;root.classList.add('buddy-wave');say(['Hii, how are you? 💜','Need a little help? ✨','Let’s study together! 💊','You’ve got this! 💗'][Math.floor(Math.random()*4)]);setTimeout(()=>root.classList.remove('buddy-wave'),1400);});
 avatar.addEventListener('click',()=>{say('Yay! You found me! 💖');root.classList.add('buddy-wave');setTimeout(()=>root.classList.remove('buddy-wave'),1300)});
 setTimeout(()=>{if(hello){say('Hii, how are you? 💜',6000);hello=false}},1800);
 setInterval(()=>{if(!drag&&Date.now()-lastMove>18000){root.classList.add('buddy-sleep');say('Zzz… wake me up? 💤',2500)}},5000);
})();
