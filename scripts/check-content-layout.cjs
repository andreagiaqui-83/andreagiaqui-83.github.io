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
 for(const e of document.querySelectorAll('.ag-service-link')){if(insideClosedDetails(e))continue;const r=e.getBoundingClientRect();if(r.left<16||r.right>innerWidth-16)issues.push({type:'portfolio-gutter',left:r.left,right:r.right});}
 // A full-width button can still put its label in a 44px icon column.
 // Measure the actual lines of text, independently of the CSS used for the row.
 if(document.body.dataset.pageType==='plugin-ag-cad-tools'){
  const actions=document.querySelectorAll('main .projectnote a');
  if(actions.length!==5)issues.push({type:'project-action-count',count:actions.length});
  for(const a of actions){
   const box=a.getBoundingClientRect(),text=a.textContent.trim(),range=document.createRange();
   range.selectNodeContents(a.querySelector('span')||a);
   const lines=[...range.getClientRects()].filter(r=>r.width>0);
   if(!lines.length||box.height<44||box.left<0||box.right>innerWidth+1||
      (box.width<44||box.right>innerWidth+1)||
      lines.some(r=>r.left < box.left-1 ||
       r.right>box.right+1||r.top<box.top||r.bottom>box.bottom)){
    issues.push({type:'project-action-label',text,width:box.width,height:box.height,lines:lines.length});
   }
  }
 }
 // Allow natural wrapping between words, including when text is enlarged.
 for(const a of document.querySelectorAll('main .projectnote a,main .extra-downloads a,main .btn,.project-dock a,main .button,main button,main .quote-direct strong')){
  if(insideClosedDetails(a)||a.closest('[hidden],[aria-hidden="true"]')||!a.getClientRects().length)continue;
  const nodes=document.createTreeWalker(a,NodeFilter.SHOW_TEXT),range=document.createRange();
  for(let n=nodes.nextNode();n;n=nodes.nextNode()){
   if(n.parentElement.closest('svg,[aria-hidden="true"],.sr-only,.visually-hidden'))continue;
   for(const match of n.data.matchAll(/\p{L}{3,}/gu)){
    range.setStart(n,match.index);
    range.setEnd(n,match.index+match[0].length);
    const rects=[...range.getClientRects()].filter(r=>r.width>0);
    if(rects.some(r=>r.top>=rects[0].bottom-1||r.bottom<=rects[0].top+1)){
     issues.push({type:'split-button-word',word:match[0],text:a.textContent.trim().slice(0,80)});
     break;
    }
   }
  }
 }
 return issues;
})};
