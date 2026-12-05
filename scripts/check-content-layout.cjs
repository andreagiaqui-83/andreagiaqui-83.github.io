// Catch text escaping either edge, including errors hidden by body overflow rules.
// Horizontal scrollers and carousel slides are intentional clipped viewports.
module.exports=async function checkContentLayout(page){return page.evaluate(()=>{
 const issues=[];
 const summaries=new WeakMap();
 function insideClosedDetails(e){
  for(let a=e.parentElement;a;a=a.parentElement){
   if(a.tagName!=='DETAILS'||a.open)continue;
   if(!summaries.has(a))summaries.set(a,a.querySelector(':scope > summary'));
   if(!summaries.get(a)?.contains(e))return true;
  }
  return false;
 }
 for(const e of document.querySelectorAll('main h1,main h2,main h3,main p,main li,main dt,main dd,main summary,main label,main .button')){
  // Avoid forcing layout for thousands of text nodes in closed guide sections.
  // Their visible summary is still checked, as are all contents once opened.
  if(insideClosedDetails(e)||e.closest('[hidden],[aria-hidden="true"],.sr-only,.visually-hidden'))continue;
  const r=e.getBoundingClientRect(),cs=getComputedStyle(e);
  if(!r.width||!r.height||cs.visibility!=='visible'||cs.opacity==='0')continue;
  let clipped=false;
  for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(['auto','scroll'].includes(s.overflowX)&&a.scrollWidth>a.clientWidth+1){clipped=true;break}if(a.matches('.reviews-track,.reviews-slider,.ag-lightbox,.lightbox,[data-reviews-track]')){clipped=true;break}}
  if(!clipped&&(r.left < -1||r.right>innerWidth+1))issues.push({type:'text-edge',tag:e.tagName,class:e.className,text:e.textContent.trim().slice(0,80),left:r.left,right:r.right});
 }
 for(const e of document.querySelectorAll('.ag-service-link')){const r=e.getBoundingClientRect();if(r.left<16||r.right>innerWidth-16)issues.push({type:'portfolio-gutter',left:r.left,right:r.right});}
 return issues;
})};
