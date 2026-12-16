# Mettere il sito online — Cloudflare Pages + dominio tripster-tales.com

Questa è la configurazione **da fare una volta sola**. Dopo, ogni `git push` aggiorna il
sito da solo.

**Situazione di partenza:**

- Dominio `tripster-tales.com` registrato su **Hostinger** (scadenza 25/02/2027)
- Nameserver già puntati a Cloudflare: `janet.ns.cloudflare.com` e `ned.ns.cloudflare.com`
- Codice del sito su GitHub: `JackGisto/tripster-site`

Questo significa che **il DNS è già gestito da Cloudflare**: la parte più noiosa è fatta.
Su Hostinger non devi toccare più nulla, se non rinnovare il dominio prima della scadenza.

---

## Passo 1 — Verificare che il dominio sia attivo su Cloudflare

1. Entra su [dash.cloudflare.com](https://dash.cloudflare.com)
2. Nell'elenco dei siti deve comparire **tripster-tales.com** con stato **Active**

Se lo stato è *Pending nameserver update*, aspetta: la propagazione può richiedere
fino a 24 ore dal cambio fatto su Hostinger.

Se il dominio **non compare affatto**, aggiungilo: **Add a site** → scrivi
`tripster-tales.com` → piano **Free**. Cloudflare rileverà che i nameserver puntano
già a lui.

> Importante: il dominio deve stare **nello stesso account Cloudflare** in cui creerai
> il progetto Pages. Altrimenti il collegamento del dominio personalizzato non funziona
> in automatico.

---

## Passo 2 — Creare il progetto Pages

1. Nel pannello Cloudflare: **Compute (Workers & Pages)** → **Create** → scheda **Pages**
2. **Connect to Git** → autorizza GitHub
3. Alla richiesta di permessi scegli **Only select repositories** e seleziona
   **JackGisto/tripster-site**
4. Seleziona il repository e premi **Begin setup**

### Impostazioni di build

Compila esattamente così:

| Campo | Valore |
|---|---|
| Project name | `tripster-tales` |
| Production branch | `main` |
| Framework preset | **Astro** |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | *(lascia vuoto)* |

### Variabile d'ambiente

Apri **Environment variables (advanced)** e aggiungi:

| Nome | Valore |
|---|---|
| `NODE_VERSION` | `22` |

Senza questa variabile Cloudflare potrebbe usare una versione di Node troppo vecchia
per Astro 5.

5. Premi **Save and Deploy**

La prima costruzione richiede 1-3 minuti. Al termine il sito è raggiungibile su un
indirizzo tipo `tripster-tales.pages.dev`. Aprilo e controlla che sia tutto a posto.

---

## Passo 3 — Collegare il dominio

1. Nel progetto appena creato: scheda **Custom domains** → **Set up a custom domain**
2. Scrivi `tripster-tales.com` → **Continue** → **Activate domain**

Poiché il dominio è già su Cloudflare, il record DNS viene creato **in automatico**
(un CNAME appiattito sulla radice). Non devi aggiungere nulla a mano.

3. Ripeti l'operazione per `www.tripster-tales.com`

Il certificato HTTPS viene emesso da solo. Può richiedere fino a 15 minuti: finché non
è pronto il browser mostra un avviso di sicurezza. È normale, aspetta.

### Far puntare www alla versione senza www

Per evitare di avere due siti identici su due indirizzi (cosa che Google penalizza):

1. Nel pannello del **dominio** (non del progetto Pages): **Rules** → **Redirect Rules**
   → **Create rule**
2. Nome: `www verso dominio principale`
3. Condizione: **Hostname** → **equals** → `www.tripster-tales.com`
4. Azione: **Dynamic redirect**
   - Type: **Dynamic**
   - Expression: `concat("https://tripster-tales.com", http.request.uri.path)`
   - Status code: **301**
5. **Deploy**

---

## Passo 4 — Verificare

Controlla che funzionino tutti e quattro:

- `https://tripster-tales.com`
- `https://www.tripster-tales.com` (deve reindirizzare al primo)
- `https://tripster-tales.com/racconti/`
- `https://tripster-tales.com/pagina-che-non-esiste` (deve mostrare la pagina 404)

Poi verifica che il lucchetto HTTPS sia presente e senza avvisi.

---

## Come funziona da qui in avanti

```
   modifichi un file
          ↓
   git add . && git commit -m "..." && git push
          ↓
   GitHub riceve le modifiche
          ↓
   Cloudflare Pages se ne accorge e ricostruisce (1-2 min)
          ↓
   il sito è aggiornato su tripster-tales.com
```

**Anteprime automatiche:** ogni ramo diverso da `main`, e ogni pull request, riceve un
suo indirizzo di anteprima (`<ramo>.tripster-tales.pages.dev`). Serve a controllare una
modifica importante prima di mandarla online sul dominio vero.

**Tornare indietro:** nella scheda **Deployments**, ogni versione precedente ha il
pulsante **Rollback to this deployment**. Rimette online quella versione in pochi secondi.

---

## Impostazioni consigliate nel pannello del dominio

Nella sezione **SSL/TLS** del dominio:

- **Encryption mode**: `Full (strict)`
- **Always Use HTTPS**: attivo
- **Automatic HTTPS Rewrites**: attivo
- **Minimum TLS Version**: `TLS 1.2`

Nella sezione **Speed → Optimization**: lascia tutto com'è. Il sito è già ottimizzato
in fase di costruzione, e la minificazione automatica di Cloudflare a volte crea
problemi senza portare vantaggi reali.

---

## Promemoria

| Cosa | Quando | Dove |
|---|---|---|
| Rinnovo del dominio | entro **25 febbraio 2027** | Hostinger |
| Aggiornamento delle dipendenze | ogni 3-6 mesi | `npm outdated`, poi `npm update` |
| Controllo dei link rotti | ogni tanto | [validator.w3.org/checklink](https://validator.w3.org/checklink) |

> Il rinnovo del dominio si fa su **Hostinger**, non su Cloudflare: lì il dominio è
> solo gestito, non registrato. Se scade su Hostinger, il sito diventa irraggiungibile
> anche se Cloudflare è configurato bene. Attiva il rinnovo automatico.

---

## Alternativa: GitHub Pages

Il repository ha GitHub Pages ancora attivo da prima. Non serve più e non dà fastidio,
ma per tenere le cose pulite puoi disattivarlo: su GitHub, **Settings → Pages →
Source → None**.

Se un domani volessi usare GitHub Pages al posto di Cloudflare, servirebbero un workflow
di GitHub Actions per la costruzione e un file `CNAME` in `public/`. Cloudflare Pages è
la scelta migliore qui: costruisce da solo, offre le anteprime per ogni modifica e serve
il sito dalla rete che già gestisce il dominio.
