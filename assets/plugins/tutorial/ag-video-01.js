(()=>{
 'use strict';
 for(const section of document.querySelectorAll('[data-ag-tutorial]')){
   const el=s=>section.querySelector(s);
   const id=section.dataset.agTutorial;
   const player=el('video'), play=el('[data-ag-start]'), copy=el('[data-ag-copy]'), err=el('[data-ag-error]');
   const chapters=[...section.querySelectorAll('button[data-ag-time]')];
   const narrow=window.matchMedia('(max-width:760px)');
   const list=el('.agt-list'),actions=el('.agt-actions');
   const arrange=()=>narrow.matches?list.before(actions):list.after(actions);
   arrange();
   narrow.addEventListener?.('change',arrange);
   let started=false, current=-1, savedClick=false;
   const mark=()=>{
     const time=player.currentTime;
     const chapter=started&&!player.ended?chapters.reduce((n,b,i)=>time>=Number(b.dataset.agTime)?i:n,-1):-1;
     if(current===chapter)return;
     current=chapter;
     chapters.forEach((b,i)=>i===current?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
   };
   const showVideo=()=>{
     player.controls=true;
     play.hidden=true;
     err.hidden=true;
     started=true;
   };
   const error=()=>{err.hidden=false;play.hidden=false;player.controls=false;started=false;mark()};
   const start=async(t,fromCover)=>{
     showVideo();
     if(fromCover)player.focus({preventScroll:true});
     try{
       if(player.readyState>=1)player.currentTime=t;
       else player.addEventListener('loadedmetadata',()=>{player.currentTime=t;mark()},{once:true});
       const r=player.getBoundingClientRect();
       if(r.top<88||r.bottom>innerHeight)player.scrollIntoView({block:'center',behavior:'instant'});
       await player.play();
     }catch(e){if(e.name!=='AbortError'&&e.name!=='NotAllowedError')error()}
   };
   player.addEventListener('error',error);
   player.addEventListener('playing',()=>{
     showVideo();
     mark();
     try{
       const a=window.AGTracking;
       if(!savedClick&&a?.getConsent?.().analytics){
         a.track('cta_click',{cta_id:'ag_tutorial_'+id+'_play'});
         savedClick=true;
       }
     }catch{}
   });
   for(const name of ['timeupdate','seeked','ended'])player.addEventListener(name,mark);
   player.controls=false;
   play.hidden=false;
   play.addEventListener('click',()=>start(0,true));
   chapters.forEach(b=>{
     b.setAttribute('aria-label','Riproduci da '+b.querySelector('time').textContent+' · '+b.querySelector('span').textContent);
     b.addEventListener('click',()=>start(Number(b.dataset.agTime),false));
   });
   const code=el('.agt-code code'),feedback=el('.agt-feedback');
   let tid;
   copy.addEventListener('click',async()=>{
     clearTimeout(tid);
     const select=()=>{
       const r=document.createRange(),s=window.getSelection();
       r.selectNodeContents(code);s.removeAllRanges();s.addRange(r);
     };
     try{
       try{await navigator.clipboard.writeText(code.textContent)}
       catch{select();if(!document.execCommand('copy'))throw Error();window.getSelection().removeAllRanges()}
       feedback.textContent='Comando copiato';
     }catch{select();feedback.textContent='Copia il testo selezionato.'}
     tid=setTimeout(()=>feedback.textContent='',3600);
   });
 }
})();