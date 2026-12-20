(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $=selector=>document.querySelector(selector);
  const track=(event,values)=>window.AGTracking?.track(event,values);
  const backend='https://cad-bim-preventivi.andrea-giaqui.workers.dev';
  // The shared header and image viewer are initialized separately.
  $('#lessonSubmit').disabled=false;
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
})();
