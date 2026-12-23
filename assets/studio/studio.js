(()=>{
'use strict';
const one=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s));
const current=one('.page'), filterButtons=all('[data-filter]'), zoom=one('#zoom');
let gallery=[], n=0, z=1;
document.addEventListener('keydown',e=>{
 if(zoom.open&&e.key==='ArrowRight')shift(1);
 if(zoom.open&&e.key==='ArrowLeft')shift(-1);
});
all('#zoom').forEach(d=>{
 one('[data-close]',d).onclick=()=>d.close();
 d.onclick=e=>{if(e.target!==d)return;let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}
});
const show=(d)=>{if(!d.open){d.showModal();d.scrollTop=0}};
function chooseExample(container,index){
 all('[data-example]',container).forEach(b=>{
  const selected=Number(b.dataset.example)===index;
  b.setAttribute('aria-pressed',String(selected));
  document.getElementById(b.getAttribute('aria-controls')).hidden=!selected;
 });
}
all('[data-example]').forEach(b=>b.onclick=()=>chooseExample(b.closest('.examples'),Number(b.dataset.example)));
const covers=all('[data-cover]');
covers.forEach((b,i)=>b.onclick=()=>{
 covers.forEach((t,j)=>{t.setAttribute('aria-pressed',String(i===j));document.getElementById(t.getAttribute('aria-controls')).hidden=i!==j});
});
all('[data-jump]').forEach(b=>b.onclick=()=>{
 const to=document.getElementById(b.dataset.jump);
 to.focus({preventScroll:true});to.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
});
function setRooms(root,selection){
 const english=root.closest('article').lang==='en';
 const picks=all('[data-room]',root);
 const lab=one('[data-both]',root);
 let total=0;
 picks.forEach((b,i)=>{
  b.setAttribute('aria-pressed',String(selection[i]));
  one('[data-row="'+i+'"]',root).hidden=!selection[i];if(selection[i])total+=[16,11][i];
 });
 lab.textContent=selection.every(Boolean)?(english?'Clear selection':'Deseleziona tutto'):(english?'Select both':'Seleziona entrambi');
 one('.totalm',root).textContent=total+(english?'.00':',00')+' m²';
 one('.schedule',root).hidden=!total;
}
const selectionIn=root=>all('[data-room]',root).map(b=>b.getAttribute('aria-pressed')==='true');
for(const parent of all('.agdemo')){
 setRooms(parent,[true,false]);
 // Count a first deliberate interaction, never the default selection.
 const demoId=parent.closest('article').lang==='en'?'plugin_demo_en':'plugin_demo_it';
 const recordDemo=e=>{
  if(!e.target.closest('[data-room],[data-both]'))return;
  try{
   if(!window.AGTracking?.getConsent?.().analytics)return;
   window.AGTracking.track('cta_click',{cta_id:demoId});
   parent.removeEventListener('click',recordDemo);
  }catch{ /* The example works independently of measurement. */ }
 };
 parent.addEventListener('click',recordDemo);
 all('[data-room]',parent).forEach((b,i)=>b.onclick=()=>{const sel=selectionIn(parent);sel[i]=!sel[i];setRooms(parent,sel)});
 one('[data-both]',parent).onclick=()=>{const full=selectionIn(parent).every(Boolean);setRooms(parent,[!full,!full])};
}
function filter(k){
 if(!filterButtons.some(t=>t.dataset.filter===k))k='';
 filterButtons.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.filter===k)));
 let qty=0;
 all('.showcase .tile').forEach(t=>{t.hidden=!!k&&t.dataset.group!==k;if(!t.hidden)qty++});
 one('#matches').textContent=qty===1?'Un lavoro selezionato':qty+' lavori selezionati'
}

function setParam(name,value){
 const url=new URL(location.href);
 if(value)url.searchParams.set(name,value);else url.searchParams.delete(name);
 history.replaceState(null,'',url);
}
if(filterButtons.length){
 for(const b of filterButtons)b.onclick=()=>{setParam('tipo',b.dataset.filter);filter(b.dataset.filter)};
 filter(new URLSearchParams(location.search).get('tipo')||'');
}
function openTarget(){
 if(!location.hash)return;
 let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}
 const target=document.getElementById(id);
 if(!target)return;
 let closed=false;
 for(let el=target;el;el=el.parentElement){
   if(el.tagName==='DETAILS'&&!el.open){el.open=true;closed=true}
 }
 if(closed)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
}
window.addEventListener('hashchange',openTarget);openTarget();
const slider=one('.slide input');
function compare(){
 const value=Number(slider.value),box=slider.parentElement;box.style.setProperty('--cut',value+'%');
 one('.orig',box).hidden=value<30;one('.made',box).hidden=value>63;
 slider.setAttribute('aria-valuetext',value+'% fotografia, '+(100-value)+'% CAD');
}
if(slider){slider.oninput=compare;compare()}
function scale(value){
 z=Math.min(4,Math.max(1,value));const holder=one('.zoombody'),big=one('#big');
 const fx=(holder.scrollLeft+holder.clientWidth/2)/Math.max(holder.scrollWidth,1),fy=(holder.scrollTop+holder.clientHeight/2)/Math.max(holder.scrollHeight,1);
 big.style.width=big.style.height=z*100+'%';one('#reset').textContent=z*100+'%';
 holder.scrollLeft=holder.scrollWidth*fx-holder.clientWidth/2;holder.scrollTop=holder.scrollHeight*fy-holder.clientHeight/2;
 one('#minus').disabled=z===1; one('#plus').disabled=z===4;
}
function shift(delta){
 n=(n+delta+gallery.length)%gallery.length;
 const pane=gallery[n].closest('.examples');
 if(pane)chooseExample(pane,all('[data-img]',pane).indexOf(gallery[n]));
 const target=one('img',gallery[n]);one('#big').src=target.src;one('#big').alt=target.alt;one('#cap').textContent=target.alt;
 one('#pg').textContent=(n+1)+' / '+gallery.length;one('.pager').hidden=gallery.length===1;
 scale(1);
}
all('[data-img]').forEach(b=>b.onclick=()=>{gallery=all('[data-img]',current).filter(i=>i.dataset.img===b.dataset.img);n=gallery.indexOf(b);show(zoom);shift(0)});
all('[data-pg]').forEach(b=>b.onclick=()=>shift(Number(b.dataset.pg)));
one('#minus').onclick=()=>scale(z-.5);one('#plus').onclick=()=>scale(z+.5);one('#reset').onclick=()=>scale(1);
one('#big').ondblclick=()=>scale(z>1?1:2);

const copy=one('[data-copy-page]');
if(copy)copy.onclick=async()=>{
 const url=document.querySelector('link[rel=canonical]').href+'#download';
 const msg=one('[data-copy-result]');
 try{await navigator.clipboard.writeText(url);
  msg.textContent=document.documentElement.lang==='en'?'Link copied':'Link copiato';
  window.AGTracking?.track('plugin_pc_link_copy',{});
 }catch{msg.textContent=url}
};
})();

/* Single controller: native touch scrolling, exact card navigation, no clones. */
(() => {
  'use strict';
  const init = () => {
    const view = document.getElementById('reviewsCarousel');
    const track = document.getElementById('reviewsGrid');
    const prev = document.getElementById('reviewsPrev');
    const next = document.getElementById('reviewsNext');
    const status = document.getElementById('reviewsPosition');
    if (!view || !track || !prev || !next || view.dataset.pagedReviews === '2') return;
    view.dataset.pagedReviews = '2';
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)') || {matches:true};
    let active = 0;
    let busy = false;
    let settleTimer = 0;
    let frame = 0;
    let width = view.clientWidth;
    const cards = () => Array.from(track.children).filter(el => el.classList.contains('review-card'));
    const maxScroll = () => Math.max(0, view.scrollWidth - view.clientWidth);
    const offset = card => card.getBoundingClientRect().left - view.getBoundingClientRect().left + view.scrollLeft;
    const nearest = list => list.reduce((best, card, i) => Math.abs(offset(card) - view.scrollLeft) < Math.abs(offset(list[best]) - view.scrollLeft) ? i : best, 0);
    const update = (announce = false) => {
      if(!view.clientWidth) return;
      const list = cards();
      prev.disabled = list.length < 2 || view.scrollLeft <= 2;
      next.disabled = list.length < 2 || view.scrollLeft >= maxScroll() - 2;
      if (!list.length) { active = 0; return; }
      active = nearest(list);
      if (announce && status) {
        const rect = view.getBoundingClientRect();
        const visible = list.map((card,i) => ({i,r:card.getBoundingClientRect()})).filter(x => x.r.right > rect.left + 2 && x.r.left < rect.right - 2);
        const text = visible.length > 1 ? `Recensioni ${visible[0].i+1}–${visible[visible.length-1].i+1} di ${list.length}` : `Recensione ${active+1} di ${list.length}`;
        if (status.textContent !== text) status.textContent = text;
      }
    };
    const finish = () => {
      clearTimeout(settleTimer);
      busy = false;
      update(true);
    };
    const go = (index, smooth = true) => {
      const list = cards();
      if (!list.length) return;
      active = Math.max(0, Math.min(index, list.length - 1));
      const left = Math.max(0, Math.min(offset(list[active]), maxScroll()));
      busy = smooth && !reduced.matches && Math.abs(left - view.scrollLeft) > 1;
      view.scrollTo({left, behavior:busy ? 'smooth' : 'auto'});
      clearTimeout(settleTimer);
      settleTimer = setTimeout(finish, busy ? 800 : 40);
    };
    const move = direction => {
      if (busy) return;
      const list = cards();
      if (list.length < 2) return;
      go(nearest(list) + direction);
    };
    const enhance = () => {
      const list = cards();
      list.forEach((card,i) => {
        card.setAttribute('role','group');
        card.setAttribute('aria-roledescription','recensione');
        card.setAttribute('aria-label',`${i+1} di ${list.length}`);
      });
      prev.hidden = next.hidden = false;
      update(true);
    };
    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    view.addEventListener('keydown', event => {
      if (event.target !== view || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1); }
      else if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); go(event.key === 'Home' ? 0 : cards().length - 1); }
    });
    view.addEventListener('pointerdown', () => { busy = false; }, {passive:true});
    view.addEventListener('scroll', () => {
      if (!frame) frame = requestAnimationFrame(() => {frame = 0; update();});
      clearTimeout(settleTimer);
      settleTimer = setTimeout(finish, 140);
    }, {passive:true});
    view.addEventListener('scrollend', finish, {passive:true});
    const onResize = () => {
      if (!view.clientWidth || width === view.clientWidth) return;
      width = view.clientWidth;
      const index = active;
      requestAnimationFrame(() => go(index, false));
    };
    if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(view);
    else window.addEventListener('resize', onResize, {passive:true});
    new MutationObserver(enhance).observe(track, {childList:true});
    window.addEventListener('hashchange',()=>{if(!view.closest('[hidden]'))requestAnimationFrame(()=>{onResize();update(true)})});
    enhance();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
