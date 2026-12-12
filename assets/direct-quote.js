(() => {
  'use strict';
  // Only public service labels are allowed into the draft. Never reflect free text.
  const topics = new Map([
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
  const key = new URLSearchParams(location.search).get('servizio');
  const topic = topics.get(aliases.get(key) || key);
  if (topic) {
    const row = document.querySelector('.direct-topic');
    row.querySelector('strong').textContent = topic;
    row.querySelector('a').textContent = 'Scrivi senza argomento';
    row.hidden = false;
    const message = encodeURIComponent('Ciao Andrea, vorrei informazioni e un preventivo per questo lavoro (' + topic + ').');
    const email = document.querySelector('[data-cta="quote_email"]');
    email.href = 'mailto:andrea.giaqui@gmail.com?subject=' + encodeURIComponent('Preventivo | ' + topic) + '&body=' + message;
    document.querySelector('[data-cta="quote_whatsapp"]').href = 'https://wa.me/393337240544?text=' + message;
  }
  function showPrices() {
    if (location.hash === '#tariffe') document.getElementById('tariffe').open = true;
  }
  showPrices();
  window.addEventListener('hashchange', showPrices);
})();
