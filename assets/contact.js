(() => {
  'use strict';
  const f=document.querySelector('#contact-form');
  if(!f)return;
  const b=f.querySelector('[type=submit]'),s=document.querySelector('#contact-status'),again=document.querySelector('#contact-new');
  let busy=false,sent=false,started=false,id=crypto.randomUUID();
  const params=new URLSearchParams(location.search);
  const incoming=params.get('argomento');
  const topic=['blockhub-cad','yqarch'].includes(incoming)?'ag-cad-tools':incoming;
  const select=f.elements.topic, hint=document.getElementById('service-hint');
  const services=new Map([
    ['dwg',['dwg','Ridisegno in DWG']],['pdf-dwg',['dwg','Da PDF a DWG']],
    ['autocad-2d',['dwg','AutoCAD 2D']],['autocad-3d',['cad3d','AutoCAD 3D']],['3d',['cad3d','AutoCAD 3D']],
    ['pdf-revit',['revit','Da PDF a Revit']],['revit-bim',['revit','Modello Revit']],
    ['scan-cad',['scan_cad','Scan to CAD 2D']],['scan3d',['scan_cad','Scan to CAD 3D']],
    ['scan-bim',['scan_bim','Scan to BIM']],['nuvole',['nuvole','Nuvola di punti']],
    ['docfa',['docfa','Planimetria DOCFA']],['sezioni',['dwg','Sezioni architettoniche']],
    ['energia',['dwg','Riqualificazione energetica']],['mecc',['meccanica','Disegno meccanico']],
    ['mech2d',['meccanica','Disegno meccanico 2D']],['mech3d',['meccanica','Disegno meccanico 3D']],
    ['render',['render','Render']],['immobili',['render','Immagini per immobili']],
    ['plan3d',['render','Planimetria 3D']],['planimetria-commerciale',['render','Planimetria commerciale']],
    ['interior-design',['render','Interior design']],['virtual-staging',['render','Virtual staging']],
    ['video',['render','Video']],['computo-metrico',['computo','Computo metrico']],
    ['computo-estimativo',['computo','Computo metrico estimativo']]
  ]);
  const prompts={
    lezioni:'Dimmi a che livello sei, cosa vuoi imparare e in quali giorni e orari sei disponibile.',
    dwg:'Indica quante tavole hai, una misura nota, la scala di stampa e la scadenza.',
    revit:'Indica i disegni di partenza, la versione di Revit, le viste che ti servono e la scadenza.',
    scan_cad:'Indica formato della nuvola, superfici da restituire, elaborati e scadenza.',
    scan_bim:'Indica formato della nuvola, versione di Revit, elementi da modellare e scadenza.',
    studio:'Descrivi il primo incarico, gli standard del tuo studio e le date di consegna.'
  };
  function service(){
    if(select.value==='lezioni')return ['lezioni','Lezioni AutoCAD individuali'];
    if(select.value==='collaborazione')return ['studio','Collaborazione con lo studio'];
    if(select.value==='servizi')return services.get(select.selectedOptions[0].dataset.service)||['servizi',''];
    return null;
  }
  const heading=document.getElementById('contact-heading');
  const reference=document.getElementById('reference-hint');
  const placeholder=f.elements.message.placeholder;
  const defaultHeading=heading.textContent, defaultReference=reference.textContent, defaultSubmit=b.textContent;
  // The endpoint has a single 'servizi' topic. Carry the specific service in the message.
  const key=params.get('servizio');
  let chosen=null;
  if(topic==='servizi'&&services.has(key)){
    chosen=[...select.options].find(option=>option.dataset.service===key);
    if(!chosen){
      chosen=new Option(services.get(key)[1],'servizi');
      chosen.dataset.service=key;
      select.add(chosen,select.querySelector('[value="servizi"]').index+1);
    }
  }
  function showHint(){
    const [type,title]=service()||[];
    const prompt=prompts[type]||'Indica il materiale che hai, il risultato che ti serve e la data di consegna.';
    if(hint){
      hint.hidden=!title;
      hint.textContent=title?title+' · '+prompt:'';
    }
    const lesson=type==='lezioni', plugin=select.value==='ag-cad-tools';
    const quote=select.value==='servizi';
    heading.textContent=quote?'Richiedi un preventivo gratuito':lesson?'Richiedi i primi 30 minuti gratuiti':defaultHeading;
    if(!busy&&!sent)b.textContent=quote?'Invia la richiesta di preventivo':defaultSubmit;
    reference.textContent=plugin?'Puoi indicare la pagina originale della routine o un esempio. Non inserire link riservati.':defaultReference;
    if(title)f.elements.message.setAttribute('aria-describedby',hint.id);
    else f.elements.message.removeAttribute('aria-describedby');
    f.elements.message.placeholder=lesson?'Per esempio, devo stampare una pianta in scala per un esame.':
      plugin?'Descrivi la tua richiesta. Per un AutoLISP esistente indica anche autore e licenza.':
      type==='scan_cad'?'Es. Ho un rilievo E57 di due piani. Mi servono le piante e due sezioni in DWG entro fine mese.':
      type==='scan_bim'?'Es. Ho una nuvola E57. Mi serve un modello in Revit 2025 con muri, solai e finestre entro fine mese.':
      title?'Descrivi il tuo progetto…':type?prompt:placeholder;
  }
  function init(){
    if(chosen)chosen.selected=true;
    else if([...select.options].some(x=>x.value===topic))select.value=topic;
    showHint();
    b.disabled=false;
  }
  init();
  // Only consented, fixed categories. Never forward field values or request IDs.
  function measure(name,context=service()){
    if(!context)return;
    try{
      const tracking=window.AGTracking;
      if(!tracking?.getConsent?.().analytics)return false;
      const data={form_id:'contatto_'+context[0]};
      // Independent, local deduplication key. measurement.js omits it from GA4.
      if(name==='generate_lead')data.lead_id=crypto.randomUUID();
      tracking.track(name,data);
      return true;
    }catch{ /* Measurement must not interrupt delivery. */ }
  }
  function start(){
    if(!started&&!busy&&!sent&&measure('form_start'))started=true;
  }
  f.addEventListener('input',start);
  select.addEventListener('change',()=>{showHint();start();});
  const status=t=>{s.textContent=t;s.focus({preventScroll:true});};
  f.addEventListener('submit',async e=>{
    e.preventDefault();
    if(busy||sent||!f.reportValidity())return;
    start();
    const context=service();
    busy=true;b.disabled=true;f.setAttribute('aria-busy','true');
    status('Invio in corso…');
    const payload={requestId:id,name:f.elements.name.value.trim(),email:f.elements.email.value.trim(),
      topic:select.value,message:f.elements.message.value.trim(),reference:f.elements.reference.value.trim(),
      website:f.elements.website.value,privacy:f.elements.privacy.checked,source:'contact'};
    // Keep the advertised service with the user's message without truncating it.
    if(select.value==='servizi'&&context?.[1]){
      const full=context[1]+'\n\n'+payload.message;
      if(full.length<=f.elements.message.maxLength)payload.message=full;
    }
    const measured=!payload.website&&measure('form_submit_attempt',context);
    try{
      const r=await fetch('https://cad-bim-preventivi.andrea-giaqui.workers.dev/api/contact',{
        method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',
        body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});
      const d=await r.json();
      if(!r.ok||!d.ok||d.requestId!==id)throw Error(d.error||'Conferma non valida.');
      sent=true;
      if(measured){
        measure('form_complete',context);
        if(payload.topic==='lezioni')measure('generate_lead',context);
      }
      f.reset();showHint();
      status('Messaggio ricevuto. Ti ricontatterò personalmente via email.');
      b.textContent='Messaggio inviato ✓';again.hidden=false;
    }catch(error){
      if(measured)measure('form_error',context);
      status((error.name==='TimeoutError'?'La conferma tarda ad arrivare.':error.message)+' I dati restano nel modulo: puoi riprovare oppure usare email e WhatsApp.');
      b.disabled=false;b.textContent='Riprova l’invio';
    }finally{busy=false;f.removeAttribute('aria-busy');}
  });
  again.addEventListener('click',()=>{
    sent=false;started=false;id=crypto.randomUUID();again.hidden=true;init();
    s.textContent='';f.elements.name.focus();
  });
})();
