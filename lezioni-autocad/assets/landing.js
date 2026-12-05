(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $=selector=>document.querySelector(selector);
  const track=(event,values)=>window.AGTracking?.track(event,values);
  const backend='https://cad-bim-preventivi.andrea-giaqui.workers.dev';
  const toggle=$('.menu-toggle'), nav=$('#navLinks');
  const closeMenu=()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Apri menu');};
  toggle.hidden=false;
  toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Chiudi menu':'Apri menu');});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){closeMenu();toggle.focus();}});
  document.addEventListener('click',event=>{if(!event.target.closest('.nav'))closeMenu();});
  matchMedia('(min-width:981px)').addEventListener('change',closeMenu);
  $('#year').textContent=new Date().getFullYear();
  const previewNote=$('.visual-preview-note');
  if(previewNote&&document.documentElement.dataset.visualPreview==='without-render')previewNote.hidden=false;
  const imageDialog=$('#programImageDialog'),imageDetail=$('#programImageDetail'),imageStage=$('#programImageStage'),imageZoom=$('#imageZoom');
  if(imageDialog&&typeof imageDialog.showModal==='function'){
    let imageOpener=null;
    const resetZoom=()=>{imageStage.classList.remove('is-zoomed');imageZoom.setAttribute('aria-pressed','false');imageZoom.textContent='Dimensioni reali';imageStage.scrollTop=0;imageStage.scrollLeft=0;};
    document.querySelectorAll('.program-image-link').forEach(link=>{
      link.setAttribute('aria-haspopup','dialog');
      link.addEventListener('click',event=>{
        if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
        event.preventDefault();imageOpener=link;resetZoom();
        $('#programImageTitle').textContent=link.dataset.imageTitle;
        imageDetail.alt=link.querySelector('img').alt;imageDetail.src=link.href;
        imageDialog.showModal();document.body.classList.add('image-viewer-open');
        document.dispatchEvent(new Event('ag:imageopen'));
      });
    });
    imageZoom.addEventListener('click',()=>{const zoomed=imageStage.classList.toggle('is-zoomed');imageZoom.setAttribute('aria-pressed',String(zoomed));imageZoom.textContent=zoomed?'Adatta alla finestra':'Dimensioni reali';imageStage.scrollTop=0;imageStage.scrollLeft=0;});
    $('#imageClose').addEventListener('click',()=>imageDialog.close());
    imageDialog.addEventListener('click',event=>{if(event.target!==imageDialog)return;const r=imageDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)imageDialog.close();});
    imageDialog.addEventListener('close',()=>{resetZoom();document.body.classList.remove('image-viewer-open');document.dispatchEvent(new Event('ag:imageclose'));imageOpener?.focus({preventScroll:true});});
  }
  async function post(path,payload){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),18000);try{const response=await fetch(backend+path,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',body:JSON.stringify(payload),signal:controller.signal});const result=await response.json().catch(()=>({}));if(!response.ok||result.ok!==true){const error=new Error('Invio non confermato');error.status=response.status;throw error;}return result;}finally{clearTimeout(timer);}}
  function showStatus(node,text,kind){node.textContent=text;node.className='form-status '+kind;node.hidden=false;node.focus({preventScroll:true});}
  const form=$('#lessonForm'),submit=$('#lessonSubmit'),status=$('#formStatus'),newRequest=$('#newRequest');
  let busy=false,submitted=false,requestId=crypto.randomUUID(),started=false,completed=false;
  const canMeasure=()=>window.AGTracking?.getConsent?.().analytics===true&&!window.AGTracking?.isTestSession?.();
  const filled=()=>form.elements.name.value.trim().length>=2&&form.elements.email.validity.valid&&form.elements.email.value.trim()&&form.elements.privacy.checked;
  form.addEventListener('input',event=>{if(event.target.name==='website'||!canMeasure())return;if(!started){started=true;track('form_start',{form_id:'lesson_request'});}if(!completed&&filled()){completed=true;track('form_complete',{form_id:'lesson_request'});}});
  // Measure the current visible form after opt-in; never replay earlier inputs.
  let viewed=false,formVisible=false;
  const trackView=()=>{if(formVisible&&!viewed&&canMeasure()){viewed=true;track('form_view',{form_id:'lesson_request'});}};
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{formVisible=entries.some(x=>x.isIntersecting&&x.intersectionRatio>=.25);trackView();},{threshold:.25});observer.observe(form);}
  document.addEventListener('ag:consentchange',trackView);
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(busy||submitted||!form.reportValidity())return;
    if(form.elements.website.value.trim()){showStatus(status,'Invio non disponibile. Contattami via email o WhatsApp.','error');return;}
    busy=true;submit.disabled=true;submit.textContent='Invio in corso…';form.setAttribute('aria-busy','true');
    track('form_submit_attempt',{form_id:'lesson_request'});
    const payload={requestId,name:form.elements.name.value.trim(),email:form.elements.email.value.trim(),message:form.elements.message.value.trim(),privacy:form.elements.privacy.checked,website:'',source:'autocad-lessons'};
    try{const result=await post('/api/lessons',payload);if(result.requestId!==requestId)throw new Error('Conferma non valida');submitted=true;showStatus(status,'Richiesta ricevuta. Ti ricontatterò personalmente per concordare giorno e orario.','success');track('generate_lead',{form_id:'lesson_request',lead_id:result.requestId});submit.textContent='Richiesta inviata ✓';form.reset();newRequest.hidden=false;}
    catch(error){const timeout=error.name==='AbortError';showStatus(status,timeout?'La conferma tarda ad arrivare. Puoi riprovare: la richiesta usa lo stesso identificativo per evitare duplicati. Oppure contattami via email o WhatsApp.':error.status===429?'Hai effettuato diversi tentativi. Attendi prima di riprovare oppure scrivimi su WhatsApp.':'Invio non confermato. I tuoi dati restano nel modulo: riprova oppure contattami via email o WhatsApp.','error');track('form_error',{form_id:'lesson_request',error_type:timeout?'timeout':'submission'});submit.disabled=false;submit.textContent='Riprova l’invio';}
    finally{busy=false;form.removeAttribute('aria-busy');}
  });
  newRequest.addEventListener('click',()=>{submitted=false;started=false;completed=false;requestId=crypto.randomUUID();submit.disabled=false;submit.textContent='Invia la richiesta ↗';status.hidden=true;newRequest.hidden=true;form.elements.name.focus();});
  const sticky=$('.mobile-cta');let contactVisible=false,servicesVisible=false,reviewsVisible=false,footerVisible=false,dialogOpen=false,imageOpen=false;const visibleCTAs=new Set();
  const updateSticky=()=>{const hidden=contactVisible||servicesVisible||reviewsVisible||footerVisible||dialogOpen||imageOpen||visibleCTAs.size>0||!!document.activeElement?.closest('input,textarea,select');sticky.classList.toggle('is-hidden',hidden);sticky.inert=hidden;};
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{contactVisible=entries[0].isIntersecting;updateSticky();},{threshold:0}).observe($('#contatti'));
  if('IntersectionObserver'in window&&$('#servizi-progetto'))new IntersectionObserver(entries=>{servicesVisible=entries[0].isIntersecting;updateSticky();},{threshold:0}).observe($('#servizi-progetto'));
  if('IntersectionObserver'in window){const ctaObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)visibleCTAs.add(entry.target);else visibleCTAs.delete(entry.target);}updateSticky();},{threshold:.6});document.querySelectorAll('main a.btn[href="#contatti"]').forEach(el=>ctaObserver.observe(el));}
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{reviewsVisible=entries[0].isIntersecting;updateSticky();},{threshold:0}).observe($('#recensioni'));
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{footerVisible=entries[0].isIntersecting;updateSticky();},{threshold:0}).observe(document.querySelector('.site-footer'));
  document.addEventListener('focusin',updateSticky);document.addEventListener('focusout',()=>setTimeout(updateSticky,0));
  document.addEventListener('ag:consentopen',()=>{dialogOpen=true;updateSticky();});document.addEventListener('ag:consentclose',()=>{dialogOpen=false;updateSticky();});
  document.addEventListener('ag:imageopen',()=>{imageOpen=true;updateSticky();});document.addEventListener('ag:imageclose',()=>{imageOpen=false;updateSticky();});
})();
