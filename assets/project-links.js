(() => {
  'use strict';
  const copy = document.querySelector('.pc-copy');
  if (copy) {
    // Use the stable download section, so an older message still opens the current release.
    const dest = document.querySelector('link[rel=canonical]').href + '#download';
    const status = copy.querySelector('[role=status]'), field = copy.querySelector('input');
    copy.hidden = false;
    copy.querySelector('button').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(dest);
        field.hidden = true;
        status.textContent = 'Link copiato. Aprilo dal PC per scaricare il plugin.';
        window.AGTracking?.track('plugin_pc_link_copy');
      } catch {
        field.value = dest;
        field.hidden = false;
        field.focus();field.select();
        status.textContent = 'Tieni premuto sul link e scegli Copia.';
      }
    });
  }
  const dock = document.querySelector('.project-dock');
  if (!dock || !window.IntersectionObserver) return;
  const hero = document.querySelector('main > section:first-child');
  const end = document.querySelector('main .service-contact, main #download');
  if (!hero || !end) return;
  const media = matchMedia('(max-width:800px) and (min-height:440px)');
  function refresh() {
    dock.hidden = !media.matches || hero.getBoundingClientRect().bottom > 0 ||
      end.getBoundingClientRect().top <= innerHeight;
  }
  const watcher = new IntersectionObserver(refresh);
  watcher.observe(hero);watcher.observe(end);
  // A direct jump to a later fragment can skip the observer's intersection.
  window.addEventListener('hashchange',refresh);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('resize',refresh);
  window.addEventListener('scroll',refresh,{passive:true});
  refresh();
})();
