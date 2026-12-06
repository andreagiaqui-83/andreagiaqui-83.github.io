/* Public geometric examples. No tracking, external requests or drawing changes. */
(() => {
  'use strict';
  const root = document.querySelector('.ag2517-comparison');
  if (!root) return;
  const base = '/assets/plugins/ag2517/';
  const states = {
    fatto: ['Stato di fatto', 'Pianta originale con tramezzi e aperture esistenti.'],
    progetto: ['Stato di progetto', 'Nuovi tramezzi, passaggi modificati e porta scorrevole.'],
    comparativo: ['Comparativo', 'Parti invariate in grigio, demolizioni in giallo, costruzioni in rosso.']
  };
  const selector = root.querySelector('.ag2517-selector');
  const buttons = [...selector.querySelectorAll('button')];
  const plan = root.querySelector('#ag2517-main-plan');
  function select(button) {
    const key = button.dataset.state, [title, caption] = states[key];
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    const alt = `Piano primo · ${title}. ${caption}`;
    plan.querySelector('img').loading = 'eager';
    plan.querySelector('img').src = base + `piano-primo-${key}.svg`;
    plan.querySelector('img').alt = alt;
    plan.querySelector('a').href = base + `piano-primo-${key}.svg`;
    plan.querySelector('a').setAttribute('aria-label', 'Ingrandisci: ' + alt);
    plan.querySelector('[data-state-caption]').textContent = alt;
  }
  selector.hidden = false;
  buttons.forEach((b, i) => {
    b.addEventListener('click', () => select(b));
    b.addEventListener('keydown', e => {
      let n;
      if (e.key === 'ArrowRight') n = (i + 1) % buttons.length;
      if (e.key === 'ArrowLeft') n = (i + buttons.length - 1) % buttons.length;
      if (e.key === 'Home') n = 0;
      if (e.key === 'End') n = buttons.length - 1;
      if (n !== undefined) { e.preventDefault(); buttons[n].focus(); select(buttons[n]); }
    });
  });
  if (typeof HTMLDialogElement === 'undefined') return;
  const dialog = document.createElement('dialog');
  dialog.className = 'ag2517-viewer';
  dialog.setAttribute('aria-labelledby', 'ag2517-viewer-title');
  dialog.innerHTML = '<div class="ag2517-viewer-bar"><h2 id="ag2517-viewer-title">Tavola ingrandita</h2><button type="button" data-detail aria-pressed="false">Dimensione originale</button><button type="button" data-close autofocus>Chiudi</button></div><p class="ag2517-viewer-help">Usa «Dimensione originale» per leggere i dettagli e scorri la tavola. Premi Esc per chiudere.</p><div class="ag2517-viewer-canvas" tabindex="0" role="region" aria-label="Tavola ingrandita scorrevole"><img alt="" width="2016" height="1596"></div>';
  document.body.append(dialog);
  const detail = dialog.querySelector('[data-detail]'), canvas = dialog.querySelector('.ag2517-viewer-canvas');
  let opener;
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  detail.addEventListener('click', () => {
    const full = detail.getAttribute('aria-pressed') !== 'true';
    detail.setAttribute('aria-pressed', String(full));
    detail.textContent = full ? 'Adatta alla finestra' : 'Dimensione originale';
    canvas.classList.toggle('is-full-size', full);
  });
  dialog.addEventListener('close', () => opener?.focus({preventScroll:true}));
  document.querySelectorAll('[data-plan-zoom]').forEach(a => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault(); opener = a;
    const image = a.querySelector('img');
    const large = canvas.querySelector('img');
    large.src = a.href; large.alt = image.alt;
    large.width = Number(image.getAttribute('width')) || 2016;
    large.height = Number(image.getAttribute('height')) || 1596;
    canvas.style.setProperty('--plan-width', large.width + 'px');
    dialog.querySelector('h2').textContent = image.alt.split(',')[0].split('.')[0];
    canvas.classList.remove('is-full-size');
    detail.setAttribute('aria-pressed', 'false'); detail.textContent = 'Dimensione originale';
    dialog.showModal(); canvas.scrollTo(0, 0);
  }));
})();
