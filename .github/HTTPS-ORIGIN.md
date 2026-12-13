# HTTPS del sito

Il dominio canonico è https://andreagiaquinto.it/. Il nome con www reindirizza a quello canonico. Conservare indirizzi, parametri, redirect storici, sitemap e attributi canonical.

GitHub Pages pubblica dal ramo main e usa esclusivamente https://andreagiaqui-83.github.io/ con il certificato gestito da GitHub. Lasciare vuoto il dominio personalizzato nelle impostazioni Pages e non aggiungere il file CNAME. La verifica della proprietà del dominio può restare attiva. Non impostare il nome pubblico come origine TLS.

Cloudflare gestisce HTTPS sui due nomi pubblici. Il Worker usa il nome nativo GitHub Pages tramite HTTPS con verifica del certificato. In caso di errore di connessione, risposta 5xx o ritorno verso lo stesso indirizzo, è disponibile una copia di riserva dei file pubblici già verificati. Le risposte normali riportano X-AG-Origin con valore github-pages. Il prefisso github-recovery- identifica la riserva. Ogni aggiornamento dei contenuti richiede anche il riallineamento della riserva dopo il collaudo, altrimenti in emergenza apparirà l’ultima revisione confermata.

Il controllo quotidiano delle 06:21 UTC verifica i certificati pubblici e quello nativo sui quattro indirizzi IPv4 di Pages, i reindirizzamenti e la risposta dell’origine. Un errore di convalida, un certificato con meno di 21 giorni residui o una riserva ancora attiva provocano un errore del controllo su main. Verificare anche la quota giornaliera di Workers Free. La consegna delle notifiche dipende dalle preferenze di GitHub Actions.

Per il ripristino conservare insieme il modulo Cloudflare verificato, la configurazione delle route e l’elenco dei file della stessa revisione. Mantenere Full (strict) e il certificato pubblico attivo. Un ritorno al vecchio schema richiede prima una nuova emissione valida per entrambi i nomi pubblici su GitHub e controlli diretti su tutte le origini. Non ripristinare il solo CNAME.
