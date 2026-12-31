(() => {
  'use strict';
  if (window.AGTracking) return;
  const cfg = window.AG_MEASUREMENT || {};
  const ga4 = /^G-[A-Z0-9]+$/.test(cfg.ga4Id || '') ? cfg.ga4Id : '';
  const ads = /^AW-\d+$/.test(cfg.adsId || '') ? cfg.adsId : '';
  // Services import GA4 key events into Ads; this needs advertising consent
  // even without a separate AW tag. Other pages keep their existing behavior.
  const importConsent = !!ga4 && cfg.conversionMode === 'ga4_import' && ['services','preventivo'].includes(document.body.dataset.pageType);
  const marketingEnabled = !!ads || importConsent;
  // Privacy is a preference centre, not an additional advertising page.
  const privacyPage = document.body.dataset.pageType === 'privacy' && /^\/privacy\/(index\.html)?$/.test(location.pathname);
  const allowAdPreference = marketingEnabled || (privacyPage && !!ga4 && cfg.conversionMode === 'ga4_import');
  const adNeedsAnalytics = allowAdPreference && !ads;
  // Explicit, tab-scoped QA opt-out. Never infer internal traffic from location,
  // referrer or repeat visits. The flag is not included in measurement URLs.
  const testKey = 'ag_measurement_test';
  const testFlag = new URLSearchParams(location.search).get('ag_test');
  let testSession = testFlag === '1';
  try {
    if (testFlag === '1') sessionStorage.setItem(testKey,'1');
    if (testFlag === '0') sessionStorage.removeItem(testKey);
    testSession = sessionStorage.getItem(testKey) === '1';
  } catch (_) {}
  const key = 'ag_cookie_preferences';
  const denied = {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  // Basic Consent Mode v2: no external Google script/request before opt-in.
  gtag('consent', 'default', denied);
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'url_passthrough', false);
  let choice = {analytics:false, marketing:false}, loaded = false, configuredGA = false, configuredAds = false;
  const sent = new Set();
  function readChoice(forSettings=false) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (value?.version !== cfg.consentVersion) return null;
      if (value.expires > Date.now()) return {
        analytics:value.analytics === true,
        marketing:value.marketing === true && (forSettings ? allowAdPreference : marketingEnabled) && (!adNeedsAnalytics || value.analytics === true)
      };
      // Never extend a positive choice beyond its expiry. Suppress early prompts
      // when six calendar months span more than the 180-day opt-in window.
      if(Number.isFinite(value.updated)){
        const reminder=new Date(value.updated);
        reminder.setMonth(reminder.getMonth()+6);
        if(reminder.getTime()>Date.now())return {analytics:false,marketing:false};
      }
      localStorage.removeItem(key);
    } catch (_) {}
    return null;
  }
  function cleanLocation() {
    const url = new URL(location.href), clean = new URL(url.origin + url.pathname);
    if (choice.analytics) for (const name of ['utm_source','utm_medium','utm_campaign','utm_id','utm_term','utm_content']) {
      const value = url.searchParams.get(name);
      if (value && /^[a-zA-Z0-9_. -]{1,100}$/.test(value)) clean.searchParams.set(name,value);
    }
    if (choice.marketing) for (const name of ['gclid','gbraid','wbraid']) {
      const value = url.searchParams.get(name);
      if (value && /^[a-zA-Z0-9_-]{1,200}$/.test(value)) clean.searchParams.set(name,value);
    }
    return clean.href;
  }
  function referrerOrigin() {try {return document.referrer ? new URL(document.referrer).origin : '';} catch (_) {return '';}}
  function configure() {
    if (testSession) return;
    const target = choice.analytics && ga4 ? ga4 : choice.marketing && ads ? ads : '';
    if (!target) return;
    if (!loaded) {
      loaded = true;
      gtag('js',new Date());
      const script = document.createElement('script'); script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(target);
      script.dataset.agMeasurement = 'true'; document.head.append(script);
    }
    if (choice.analytics && ga4 && !configuredGA) {
      configuredGA = true;
      gtag('config',ga4,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_flags:'SameSite=Lax;Secure',cookie_expires:60*60*24*180,page_location:cleanLocation(),page_referrer:referrerOrigin()});
      track('page_view',{});
    }
    if (choice.marketing && ads && !configuredAds) {
      configuredAds = true;
      gtag('config',ads,{send_page_view:false,allow_ad_personalization_signals:false,page_location:cleanLocation(),page_referrer:referrerOrigin()});
    }
  }
  function updateConsent() {
    gtag('consent','update',{analytics_storage:choice.analytics?'granted':'denied',ad_storage:choice.marketing?'granted':'denied',ad_user_data:choice.marketing?'granted':'denied',ad_personalization:'denied'});
  }
  function purgeCookies() {
    const hosts = [location.hostname, '.'+location.hostname, 'andreagiaquinto.it', '.andreagiaquinto.it'];
    for (const entry of document.cookie.split(';')) {
      const name = entry.trim().split('=')[0];
      if (/^(_ga|_gid|_gat|_gcl)/.test(name)) {
        document.cookie = name+'=; Max-Age=0; path=/; SameSite=Lax; Secure';
        for (const host of hosts) document.cookie = name+'=; Max-Age=0; path=/; domain='+host+'; SameSite=Lax; Secure';
      }
    }
  }
  function save(next) {
    const analytics=next.analytics === true && !!ga4;
    const marketing=next.marketing === true && allowAdPreference && (!adNeedsAnalytics || analytics);
    const previousSettings=readChoice(true);
    const revoked = (choice.analytics && !analytics) || ((choice.marketing || previousSettings?.marketing) && !marketing);
    choice = {analytics,marketing:marketing && marketingEnabled};
    updateConsent();
    try {localStorage.setItem(key,JSON.stringify({analytics,marketing,version:cfg.consentVersion,updated:Date.now(),expires:Date.now()+ (cfg.consentMaxAgeDays || 180)*86400000}));} catch (_) {}
    if (revoked) {
      if (ga4) window['ga-disable-'+ga4] = !choice.analytics;
      purgeCookies();
      // Drop the loaded tag runtime after withdrawal; the saved denied state is restored.
      location.reload(); return;
    }
    configure();
    document.dispatchEvent(new CustomEvent('ag:consentchange',{detail:{...choice}}));
  }
  const allowedEvents = new Set(['quote_phone_click','quote_email_click','quote_whatsapp_click','plugin_pc_link_copy','plugin_zip_click','plugin_offline_guide_click','plugin_web_guide_click','page_view','cta_click','contact_click','review_read_click','review_write_click','form_view','form_start','form_complete','form_submit_attempt','form_error','generate_lead','service_quote_success','plugin_installer_download','scroll_depth']);
  const reportActions = new Set([
    'contact_addplus',
    'home_dwg','home_revit','home_nuvole','estimate_dwg_hero','estimate_revit_hero','estimate_nuvole_hero',
    'case_dwg_preview','case_revit_preview','estimate_dwg_case','estimate_revit_case',
    'estimate_residenze_dwg','estimate_residenze_revit','estimate_residenze_3d',
    'case_campus','estimate_scan_cad','estimate_scan_bim','estimate_campus',
    'estimate_campus_cad','estimate_campus_bim','estimate_torre','estimate_pantheon',
    'case_texas','case_texas_tile','case_texas_archive','estimate_texas_cad','estimate_texas_bim','estimate_render_gallery'
  ]);
  function track(name,values={}) {
    if (testSession || !allowedEvents.has(name)) return;
    if (name === 'service_quote_success' && !['services','preventivo'].includes(document.body.dataset.pageType)) return;
    const safe={page_type:document.body.dataset.pageType || 'site',page_location:cleanLocation(),page_referrer:referrerOrigin()};
    // Never pass form values, full URLs, names, email, telephone, or free text to Google.
    for (const field of ['cta_id','contact_method','form_id','error_type']) if (/^[a-z0-9_-]{1,60}$/.test(values[field]||'')) safe[field]=values[field];
    // Native GA4 contentId breaks down existing actions without a second event.
    // Forward only the fixed public action codes. Never use URL or form text.
    if (name === 'cta_click' && reportActions.has(safe.cta_id)) safe.content_id = safe.cta_id;
    if (name === 'form_complete' && /^contatto_(?:dwg|cad3d|revit|scan_cad|scan_bim|nuvole|docfa|meccanica|render|computo|servizi|studio|lezioni)$/.test(safe.form_id)) safe.content_id = safe.form_id;
    // Only the known public installer basename/version, never arbitrary filenames or URLs.
    if (name === 'plugin_installer_download') {
      const installer = /^AG_CAD_Tools_(\d+(?:\.\d+){1,3})_Setup\.exe$/.exec(values.file_name || '');
      if (!installer) return;
      safe.file_name = installer[0]; safe.plugin_version = installer[1];
    }
    if ([50,90].includes(values.percent_scrolled)) safe.percent_scrolled=values.percent_scrolled;
    const isLead = name === 'generate_lead' || name === 'service_quote_success';
    if (isLead) {
      if (!/^[a-f0-9-]{36}$/i.test(values.lead_id || '') || sent.has(values.lead_id)) return;
      sent.add(values.lead_id);
    }
    if (choice.analytics && ga4 && configuredGA) gtag('event',name,{...safe,send_to:ga4});
    if (isLead && choice.marketing && ads && configuredAds && cfg.conversionMode === 'direct' && /^[a-zA-Z0-9_-]+$/.test(cfg.adsLeadLabel||'')) {
      gtag('event','conversion',{send_to:ads+'/'+cfg.adsLeadLabel,transaction_id:values.lead_id,page_location:cleanLocation()});
    }
  }
  window.AGTracking = Object.freeze({track,getConsent:()=>({...choice}),isConfigured:()=>!!(ga4||ads),isTestSession:()=>testSession});
  function makeDialog() {
    const dialog = document.createElement('dialog'); dialog.className='ag-consent'; dialog.setAttribute('aria-labelledby','ag-consent-title');
    dialog.innerHTML='<h2 id="ag-consent-title">Le tue preferenze cookie</h2><p>Il sito funziona anche senza cookie statistici o pubblicitari. Puoi cambiare scelta in qualsiasi momento dal link a fondo pagina.</p><div class="ag-consent-options"><label><input type="checkbox" checked disabled> Necessari <small>Funzioni del sito e memorizzazione delle preferenze.</small></label><label><input id="ag-analytics" type="checkbox"> Statistiche <small>Misurazione delle visite e dell’utilizzo con Google Analytics.</small></label><label><input id="ag-marketing" type="checkbox"> Misurazione pubblicitaria <small>Attribuzione delle richieste alle campagne Google Ads. Nessuna personalizzazione pubblicitaria.</small></label></div><p class="ag-consent-inactive" hidden>Nessun servizio Google di misurazione è attualmente attivo.</p><a href="/privacy/">Leggi l’informativa privacy e cookie</a><div class="ag-consent-actions"><button type="button" data-choice="reject">Rifiuta facoltativi</button><button type="button" data-choice="all">Accetta tutti</button><button type="button" data-choice="save">Salva preferenze</button></div><button type="button" class="ag-consent-close" aria-label="Chiudi senza accettare">Chiudi</button>';
    document.body.append(dialog);
    const analytics=dialog.querySelector('#ag-analytics'),marketing=dialog.querySelector('#ag-marketing');
    analytics.disabled=!ga4;marketing.disabled=!allowAdPreference;
    if(adNeedsAnalytics)marketing.parentElement.querySelector('small').textContent += ' Solo su Home e Preventivo. Richiede anche il consenso alle statistiche.';
    if(privacyPage)dialog.querySelector('a[href="/privacy/"]').hidden=true;
    function syncCategories(){
      if(!adNeedsAnalytics)return;
      if(!analytics.checked)marketing.checked=false;
      marketing.disabled=!analytics.checked;
    }
    analytics.addEventListener('change',syncCategories);
    dialog.querySelector('.ag-consent-inactive').hidden=!!(ga4||ads);
    function close() {dialog.close();document.dispatchEvent(new Event('ag:consentclose'));}
    function open() {
      const current=readChoice(true)||choice;
      analytics.checked=current.analytics;
      marketing.checked=current.marketing;
      syncCategories();
      dialog.showModal();
      document.dispatchEvent(new Event('ag:consentopen'));
    }
    dialog.querySelectorAll('[data-choice]').forEach(button=>button.addEventListener('click',()=>{
      const action=button.dataset.choice;
      save(action==='all'?{analytics:true,marketing:true}:action==='reject'?{analytics:false,marketing:false}:{analytics:analytics.checked,marketing:marketing.checked});close();
    }));
    dialog.querySelector('.ag-consent-close').addEventListener('click',()=>{if(!readChoice()) save({analytics:false,marketing:false});close();});
    dialog.addEventListener('cancel',event=>{event.preventDefault();if(!readChoice()) save({analytics:false,marketing:false});close();});
    document.querySelectorAll('[data-consent-open]').forEach(button=>button.addEventListener('click',open));
    return open;
  }
  const previous=readChoice();if(previous){choice=previous;updateConsent();configure();}
  const openConsent=makeDialog();if(!previous&&!privacyPage&&(ga4||ads))openConsent();
  function trackReviewClick(anchor) {
    if (!anchor || document.body.dataset.pageType !== 'autocad_lessons') return;
    const destinations = {
      read:'https://www.letuelezioni.it/insegnanti/andrea-7596204.htm',
      write:'https://www.letuelezioni.it/opinion/andrea-7596204'
    };
    const action = anchor.dataset.reviewAction;
    if ((action === 'read' || action === 'write') && anchor.href === destinations[action]) {
      // Outbound clicks only: never a submitted review or a commercial conversion.
      track('review_' + action + '_click');
    }
  }
  document.addEventListener('click',event=>{
    const anchor=event.target.closest('a');if(!anchor)return;
    if(event.button === 0)trackReviewClick(anchor);
    if(anchor.dataset.cta)track('cta_click',{cta_id:anchor.dataset.cta});
    const href=anchor.getAttribute('href')||'';
    const method=href.startsWith('tel:')?'phone':href.startsWith('mailto:')?'email':/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)?'whatsapp':'';
    if(method) {
      track('contact_click',{contact_method:method});
      if(document.body.dataset.pageType==='preventivo' && anchor.closest('.direct-links'))track('quote_'+method+'_click');
    }
    try {
      const url=new URL(href,location.href);
      const installer=/^\/downloads\/ag-cad-tools\/(AG_CAD_Tools_\d+(?:\.\d+){1,3}_Setup\.exe)$/.exec(url.pathname);
      if(url.origin===location.origin && document.body.dataset.pageType==='plugin-ag-cad-tools'){
        const file=url.pathname.split('/').pop();
        if(url.pathname==='/downloads/ag-cad-tools/'+file){
          if(/^AG_CAD_Tools_\d+(?:\.\d+){1,3}_Windows_x64\.zip$/.test(file)) track('plugin_zip_click');
          if(/^Guida_AG_CAD_Tools_\d+(?:\.\d+){1,3}\.html\.download$/.test(file)) track('plugin_offline_guide_click');
          if(file==='AG_CAD_Tools_Help.html') track('plugin_web_guide_click');
        }
      }
      if(url.origin===location.origin&&installer)track('plugin_installer_download',{file_name:installer[1]});
    } catch (_) {}
  });
  document.addEventListener('auxclick',event=>{
    if(event.button === 1)trackReviewClick(event.target.closest('a'));
  });
  const scrolls=new Set();let scheduled=false;
  addEventListener('scroll',()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;const max=document.documentElement.scrollHeight-innerHeight;if(max<=0)return;const depth=scrollY/max*100;for(const percent of [50,90])if(depth>=percent&&!scrolls.has(percent)&&choice.analytics){scrolls.add(percent);track('scroll_depth',{percent_scrolled:percent});}});},{passive:true});
})();
