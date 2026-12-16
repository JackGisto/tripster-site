# tripster-tales.com — come rimetterlo in piedi

## Lo stato di adesso, misurato

| Indirizzo | Risposta |
|---|---|
| `https://tripster-tales.com` | **Errore 1033** di Cloudflare |
| `https://www.tripster-tales.com` | **Errore 1033** di Cloudflare |
| `https://jackgisto.github.io/tripster-site/` | **200 OK** — il sito funziona |

Nameserver del dominio: `janet.ns.cloudflare.com`, `ned.ns.cloudflare.com`.
Registrato su Hostinger il 25/02/2025, scade il **25/02/2027**.

## Che cosa significa l'errore 1033

1033 è il codice di Cloudflare per **Cloudflare Tunnel non raggiungibile**. Non è un
problema di DNS, di certificato o di dominio scaduto: il dominio funziona, Cloudflare
risponde, il certificato HTTPS è valido.

Vuol dire una cosa sola: nel DNS esiste un record che punta a un **tunnel**
(`<identificativo>.cfargotunnel.com`), ma dall'altra parte **nessun `cloudflared` è
connesso**. Il tunnel è quello installato sul server di casa: se quella macchina è
spenta, se il servizio `cloudflared` non parte più, o se il tunnel è stato cancellato
dal pannello, chi visita il sito vede 1033.

Quindi il dominio è sano. Manca solo qualcosa che risponda dietro.

## Due strade

### A. Rimettere in funzione il server di casa

Sul server, da terminale:

```bash
sudo systemctl status cloudflared
```

Se non è attivo:

```bash
sudo systemctl enable --now cloudflared
```

Per vedere perché si era fermato:

```bash
sudo journalctl -u cloudflared -n 50 --no-pager
```

Nel pannello Cloudflare il tunnel si controlla in **Zero Trust → Networks → Tunnels**:
lo stato deve essere **HEALTHY**. Se il tunnel risulta **DOWN** o **INACTIVE**, il
problema è sulla macchina di casa; se non compare proprio, il tunnel è stato eliminato
e il record DNS punta a qualcosa che non esiste più.

**Cosa comporta questa strada:** il server deve restare acceso sempre. Consuma corrente,
dipende dalla tua linea di casa, e se salta la luce o il modem il sito va giù. Per un
sito statico come questo non porta alcun vantaggio.

### B. Spostare il sito su Cloudflare Pages (consigliato)

Il sito TRIPSTER è un **export statico**: solo file, nessun server, nessun database.
Cloudflare Pages lo ospita **gratis**, senza limiti pratici di traffico per un progetto
come questo, e si aggiorna da solo a ogni modifica su GitHub. Il server di casa può
essere spento.

1. Pannello Cloudflare → **Compute (Workers & Pages)** → **Create** → scheda **Pages**
2. **Connect to Git** → autorizza GitHub → seleziona `JackGisto/tripster-site`
3. Impostazioni di build:

| Campo | Valore |
|---|---|
| Production branch | `main` |
| Framework preset | **Next.js (Static HTML Export)** |
| Build command | `npm run build` |
| Build output directory | `out` |

4. In **Environment variables** aggiungi `NODE_VERSION` = `22`
5. **Save and Deploy**

Poi, e **questo è il passaggio che risolve l'errore 1033**:

6. Nel pannello del dominio → **DNS → Records**: trova il record di
   `tripster-tales.com` (e quello di `www`) che punta a `...cfargotunnel.com` e
   **cancellalo**. Finché c'è quello, il dominio continua a cercare il tunnel.
7. Nel progetto Pages → **Custom domains** → **Set up a custom domain** →
   `tripster-tales.com` → **Activate domain**. Cloudflare ricrea il record corretto da solo.
8. Ripeti per `www.tripster-tales.com`.

> Il passaggio 6 va fatto **prima** del 7: Cloudflare non sovrascrive un record
> esistente, e il collegamento del dominio fallirebbe con un messaggio di conflitto.

### C. Netlify — che risulta già collegato

Durante questo lavoro è emerso che il repository ha **già un progetto Netlify attivo**:
`chimerical-selkie-f0187e`. Costruisce il sito a ogni pull request e pubblica
un'anteprima (verificato: la build del 16/12/2026 è andata a buon fine).

Se quel progetto è tuo e lo vuoi usare, il dominio si collega da lì:

1. Netlify → il progetto → **Domain management** → **Add a domain** → `tripster-tales.com`
2. Netlify indica i record da creare; nel DNS di Cloudflare **cancella prima** il record
   del tunnel, poi aggiungi quelli che Netlify chiede
3. Imposta il proxy Cloudflare su **DNS only** (nuvoletta grigia) per quei record,
   altrimenti i certificati di Netlify non si emettono

Vale la pena decidere **una sola** destinazione fra Pages, Netlify e server di casa:
tenerne attive tre che costruiscono lo stesso sito confonde e basta.

### Se vuoi tenere il server di casa per altro

Le due cose non si escludono. Puoi tenere il tunnel attivo su un sottodominio
(`casa.tripster-tales.com`, `nas.tripster-tales.com`) per i servizi domestici, e lasciare
il dominio principale a Cloudflare Pages. Basta che il record del tunnel sia su quel
sottodominio e non sulla radice.

## Il sito punta ancora a un dominio diverso

In `src/content/site.ts` il campo `SITE.url` vale `https://tripster.life`, non
`tripster-tales.com`. Quel valore alimenta i link canonici, la sitemap e le anteprime
social: finché resta così, Google e i social indicano un dominio che non possiedi.

Va corretto in `https://tripster-tales.com`, e nel workflow
`.github/workflows/deploy.yml` va tolta la variabile `NEXT_PUBLIC_BASE_PATH` quando il
sito smette di stare in un sottopercorso.

Anche i contatti sono segnaposto: `@tripster` sui social e `ciao@tripster.life` come
email. Vanno sostituiti con quelli veri prima di pubblicizzare il sito.

## Promemoria

| Cosa | Quando | Dove |
|---|---|---|
| Rinnovo del dominio | entro il **25 febbraio 2027** | Hostinger |
| Verifica del tunnel (strada A) | se il sito torna a dare 1033 | Cloudflare Zero Trust |

Il rinnovo si fa su **Hostinger**, non su Cloudflare: lì il dominio è solo gestito, non
registrato. Conviene attivare il rinnovo automatico.
