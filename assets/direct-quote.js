(() => {
  'use strict';
  // Only public service labels are allowed into the draft. Never reflect free text.
  const topics = new Map([
    ['studio','collaborazione con lo studio'], ['lezioni','lezioni di AutoCAD'], ['plugin','AG CAD Tools'],
    ['dwg','ridisegno da PDF, foto o schizzi in DWG'], ['3d','AutoCAD 3D'], ['mecc','disegno meccanico'],
    ['autocad-2d','AutoCAD 2D'], ['autocad-3d','AutoCAD 3D'], ['revit-bim','Revit e BIM'],
    ['pdf-dwg','ridisegno da PDF o scansione a DWG'], ['pdf-revit','modello Revit da PDF'],
    ['nuvole','restituzione CAD o BIM da nuvola di punti'], ['scan-cad','Scan to CAD 2D'],
    ['scan3d','Scan to CAD 3D'], ['scan-bim','Scan to BIM / Revit'],
    ['computo-metrico','computo metrico'], ['computo-estimativo','computo metrico estimativo'],
    ['mech2d','disegno meccanico 2D'], ['mech3d','disegno meccanico 3D'],
    ['docfa','planimetria DOCFA'], ['render','render fotorealistici'],
    ['immobili','render o planimetria commerciale'], ['planimetria-commerciale','planimetria commerciale 2D'],
    ['plan3d','planimetria 3D arredata'], ['interior-design','interior design'],
    ['virtual-staging','virtual staging'], ['video','video e walkthrough'],
    ['energia','elaborati CAD per riqualificazione energetica'], ['sezioni','sezioni architettoniche']
  ]);
  const aliases = new Map([
    ['autocad2d','autocad-2d'], ['autocad3d','autocad-3d'], ['revit','revit-bim'],
    ['scan2d','scan-cad'], ['scanbim','scan-bim'], ['computo','computo-metrico'],
    ['computo_est','computo-estimativo'], ['interior','interior-design'],
    ['virtual','virtual-staging'], ['commercial2d','planimetria-commerciale']
  ]);

  const select=document.getElementById('topic');
  const email=document.querySelector('[data-cta="quote_email"]');
  const wa=document.querySelector('[data-cta="quote_whatsapp"]');
  const row=document.querySelector('.direct-topic');
  const example=document.getElementById('quote-example');
  const general=example.textContent;
  const contact=document.querySelector('.ag-write');
  const routes=new Map([['studio','collaborazione'],['lezioni','lezioni'],['plugin','ag-cad-tools']]);
  const quoteText={
 '':'Ho due piante in PDF. Mi servono le tavole in DWG con quote, layout e cartiglio dello studio entro fine mese.',
 'autocad-2d':'Devo aggiornare una pianta in AutoCAD con le modifiche segnate su PDF. Puoi usare gli stili di quota del mio DWG?',
 'autocad-3d':'Ho pianta e prospetti in DWG. Mi serve un modello 3D in AutoCAD per ricavare due sezioni trasversali.',
 'scan-cad':'Ho una nuvola di punti in E57. Vorrei piante e sezioni quotate in DWG in scala 1:50.',
 scan3d:'Ho il rilievo di una scala in formato RCP. Mi serve il modello 3D della scala in AutoCAD.',
 'scan-bim':'Ho una nuvola di punti di un edificio a tre piani. Mi serve un modello Revit con muri, solai e aperture. Possiamo partire da un piano campione?',
 'computo-estimativo':'Ho un elenco di lavorazioni e un prezzario regionale. Vorrei un computo metrico estimativo per la ristrutturazione di un appartamento.',
 mech2d:'Ho le misure di una piastra forata. Mi servono le viste quotate e una sezione in DWG.',
 mech3d:'Ho la tavola di un supporto meccanico. Vorrei ricostruire il pezzo come solido 3D.',
 immobili:'Ho la pianta di un appartamento da vendere. Vorrei una planimetria commerciale e un render del soggiorno.',
 'planimetria-commerciale':'Vorrei una planimetria commerciale 2D a colori per un annuncio. Posso mandarti la pianta in PDF?',
 'interior-design':'Ho le misure e le foto del soggiorno. Vorrei confrontare due proposte di arredo.',
 'virtual-staging':'Ho le foto di un appartamento vuoto. Puoi arredare virtualmente la zona giorno e la camera?',
 video:'Vorrei un video del percorso fra ingresso e zona giorno. Ho già il modello 3D.',
 dwg:'Ho un rilievo su carta di un appartamento di 90 m². Vorrei una pianta quotata in DWG e un PDF in scala 1:50 entro venerdì.',
 'revit-bim':'Ho piante e sezioni di una casa a due piani. Cerco un modello dello stato di fatto in Revit 2025 con la scala e la copertura.',
 nuvole:'Ho una nuvola E57 registrata di due piani. Mi servono le piante e tre sezioni in DWG. Come posso inviarti un estratto?',
 render:'Ho un DWG e le foto di un trilocale. Ho bisogno di una planimetria arredata e di una vista della zona giorno.',
 '3d':'Ho disegni quotati di una scala. Mi serve un modello solido in AutoCAD da inserire nel mio progetto.',
 'computo-metrico':'Vorrei un computo delle finiture per due appartamenti. Ho le tavole e il capitolato. Quali documenti ti servono?',
 mecc:'Ho uno schizzo quotato di una staffa. Vorrei il modello 3D e una tavola quotata in DWG.',
 docfa:'Cerco supporto grafico per tre planimetrie. Fornisco le misure e le indicazioni del professionista che seguirà la pratica DOCFA.',
 plan3d:'Ho la pianta quotata di un appartamento. Vorrei due viste 3D arredate per confrontare lo stato attuale e la proposta.',
 energia:'Ho le piante di un edificio. Mi servono i prospetti prima e dopo la riqualificazione e un abaco dei serramenti.',
 sezioni:'Ho fotografie di due sezioni con quote leggibili. Posso mandarti un esempio per valutare il ridisegno in DWG?',
 'pdf-dwg':'Ho una scansione con una misura di riferimento. Mi serve un DWG quotato con i layer del mio studio.',
 'pdf-revit':'Ho piante e sezioni in PDF. Mi serve il modello Revit con le viste di piano e la sezione della scala.',
 studio:'Cerchiamo un disegnatore per aggiornare le tavole di più commesse. Possiamo partire da un file campione?',
 lezioni:'Vorrei usare i primi 30 minuti per capire come impostare un layout con due scale di stampa diverse.',
 plugin:'Uso AG CAD Tools 2.5 su AutoCAD 2026 italiano. Vorrei chiarire come verificare le superfici di un vano.'
};

  function apply(key){
    const value=aliases.get(key)||key;
    const topic=topics.get(value);
    const label=topic||'';
    const existing=[...select.options].find(o=>o.value===key) ||
                   [...select.options].find(o=>o.value===value);
    if(topic&&!existing)select.add(new Option(label,value));
    select.value=topic?(existing?.value||value):'';
    example.textContent=topic?quoteText[value]:(quoteText['']||general);
    if(contact){
      const params=new URLSearchParams({argomento:routes.get(value)||'servizi'});
      if(topic)params.set('servizio',value);
      contact.href='/contatti/?'+params+'#contact-form';
      contact.dataset.cta=topic?'quote_form_'+value:'quote_form';
    }
    row.hidden=!topic;
    row.querySelector('strong').textContent=label;
    const message=encodeURIComponent('Buongiorno Andrea, vorrei informazioni'+(value==='plugin'||value==='lezioni'?'':' e un preventivo')+(topic?' per '+label:' per un lavoro di disegno tecnico')+'.');
    email.href='mailto:andrea.giaqui@gmail.com?subject='+encodeURIComponent((['plugin','lezioni'].includes(value)?'Informazioni':'Preventivo')+(topic?' | '+label:''))+'&body='+message;
    wa.href='https://wa.me/393337240544?text='+message;
  }
  select.addEventListener('change',()=>{
   const url=new URL(location.href);
   if(select.value)url.searchParams.set('servizio',select.value);else url.searchParams.delete('servizio');
   history.replaceState(null,'',url);apply(select.value);
  });
  apply(new URLSearchParams(location.search).get('servizio')||'');
  function showPrices() {
    if (location.hash === '#tariffe') document.getElementById('tariffe').open = true;
  }
  showPrices();
  window.addEventListener('hashchange', showPrices);
})();
