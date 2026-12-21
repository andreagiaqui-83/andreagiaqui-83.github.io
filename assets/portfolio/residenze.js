// Baseline HTML includes all the sheets and direct links to the full images.
(()=>{
  const root=document.getElementById('tre-edifici-residenziali');
  if(!root)return;
  const all=(selector,scope=root)=>Array.from(scope.querySelectorAll(selector));
  const groups=all('.res-building'),buttons=all('[data-building]'),views=all('[data-view]');
  let building=0,view=0;
  function show(b,v){
    building=b;view=v;
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===b)));
    views.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===v)));
    groups.forEach((group,i)=>{
      group.hidden=i!==b;
      all('.res-sheet',group).forEach((sheet,j)=>sheet.hidden=j!==v);
    });
  }
  buttons.forEach((btn,i)=>btn.addEventListener('click',()=>show(i,view)));
  views.forEach((btn,i)=>btn.addEventListener('click',()=>show(building,i)));
  show(0,0);
  all('.res-controls').forEach(bar=>bar.hidden=false);
  const modal=document.getElementById('res-viewer');
  if(!modal?.showModal)return;
  const pane=modal.querySelector('.res-pan'),image=pane.querySelector('img');
  const btn=Object.fromEntries(all('[data-action]',modal).map(el=>[el.dataset.action,el]));
  let current,hero=false,scale=1,drag=null;
  function fit(){
    const thumb=current.querySelector('img');
    const ratio=thumb.width&&thumb.getAttribute('width')/thumb.getAttribute('height')||1.414;
    const w=Math.min(pane.clientWidth,pane.clientHeight*ratio)*scale;
    image.style.width=w+'px';image.style.height=w/ratio+'px';
    btn.fit.textContent=Math.round(100*scale)+'%';
    btn.out.disabled=scale<=1;btn.in.disabled=scale>=16;
    pane.classList.toggle('enlarged',scale>1);
  }
  function zoom(value,x=pane.clientWidth/2,y=pane.clientHeight/2){
    const bounds=image.getBoundingClientRect(),p=pane.getBoundingClientRect();
    const u=(p.left+x-bounds.left)/bounds.width,v=(p.top+y-bounds.top)/bounds.height;
    scale=Math.max(1,Math.min(16,value));fit();
    pane.scrollTo(u*image.clientWidth-x,v*image.clientHeight-y);
  }
  function display(link){
    current=link;scale=1;drag=null;
    const thumb=link.querySelector('img');
    image.alt=thumb.alt;
    image.src=link.href;
    modal.querySelector('strong').textContent=hero?'Corpo C · Render esterno':thumb.alt;
    btn.prev.hidden=btn.next.hidden=hero;
    fit();pane.scrollTo(0,0);
  }
  function move(step){
    if(hero)return;
    show(building,(view+step+views.length)%views.length);
    display(all('.res-open',groups[building])[view]);
  }
  all('.res-open').forEach(link=>link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();hero=!link.closest('.res-building');modal.showModal();display(link);
  }));
  btn.prev.onclick=()=>move(-1);btn.next.onclick=()=>move(1);
  btn.close.onclick=()=>modal.close();
  btn.fit.onclick=()=>zoom(1);btn.in.onclick=()=>zoom(scale*2);btn.out.onclick=()=>zoom(scale/2);
  modal.addEventListener('close',()=>{image.removeAttribute('src');current?.focus({preventScroll:true});});
  modal.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight')move(1);
    else if(e.key==='ArrowLeft')move(-1);
    else if(e.key==='+'||e.key==='=')zoom(scale*2);
    else if(e.key==='-')zoom(scale/2);
    else return;
    e.preventDefault();e.stopPropagation();
  });
  pane.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0){drag=null;return;}
    pane.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,left:pane.scrollLeft,top:pane.scrollTop};
  });
  pane.addEventListener('pointermove',e=>{
    if(drag&&scale>1)pane.scrollTo(drag.left+drag.x-e.clientX,drag.top+drag.y-e.clientY);
  });
  pane.addEventListener('pointercancel',()=>drag=null);
  pane.addEventListener('pointerup',e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
    if(scale===1&&Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1);
    else if(Math.hypot(dx,dy)<6){
      const p=pane.getBoundingClientRect();zoom(scale===1?3:1,e.clientX-p.left,e.clientY-p.top);
    }
  });
  window.addEventListener('resize',()=>{if(modal.open)fit();});
})();
