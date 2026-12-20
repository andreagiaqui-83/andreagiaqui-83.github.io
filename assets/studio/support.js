(() => {
  'use strict';
  const english = document.documentElement.lang === 'en';
  document.querySelectorAll('#sostieni [data-copy]').forEach(button => {
    const status = button.nextElementSibling;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        status.textContent = english ? 'Copied' : 'Copiato';
      } catch {
        const value = button.parentElement.querySelector('.support-value');
        const range = document.createRange();
        range.selectNodeContents(value);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = english ? 'Copy the selected text.' : 'Copia il testo selezionato.';
      }
    });
  });
})();
