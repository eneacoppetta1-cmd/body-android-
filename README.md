# BODY — app Android (calisthenics, alimentazione, idratazione, sonno)

App Android nativa (Activity Java) che mostra l'interfaccia locale in un WebView sicuro (WebViewAssetLoader): nessun server, nessun backend, nessuna CDN. Tutti i dati restano sul telefono.

## Come ottenere l'APK
**Opzione A – GitHub Actions (senza installare nulla)**
1. Crea un repository GitHub e carica il contenuto di questa cartella (compresa `.github`).
2. Tab *Actions* → workflow *Build APK* (parte da solo a ogni push, oppure "Run workflow").
3. A fine build scarica l'artefatto `BODY-debug-apk` e installa `app-debug.apk` sul telefono.

**Opzione B – Android Studio**
Apri la cartella `android/`, lascia sincronizzare Gradle (genera il wrapper da solo) ed esegui *Build > Build APK*.

## Gemini (foto del piatto)
In Alimentazione > Foto, la prima volta l'app chiede la tua API key Gemini (Google AI Studio). La chiave è salvata solo sul dispositivo ed esclusa dall'export dati.

## Struttura
- `www/` interfaccia (HTML/CSS/JS, font e icone inclusi). Copia già presente in `android/app/src/main/assets/www`: se modifichi `www/`, ricopiala lì.
- `android/app/src/main/java/app/body/fit/MainActivity.java` bridge nativo: vibrazione/haptics, barra di sistema chiara/scura, condivisione export, scanner codici a barre (ML Kit), fotocamera, tasto indietro, safe area.

## Limiti da conoscere
- L'APK **non è stato compilato nel mio ambiente** (niente Android SDK né accesso a Maven/Google). L'interfaccia, il piano, il 3D, l'onboarding, il salvataggio sessioni e il flusso Gemini (simulato) sono stati provati in Chromium a 390x844; il codice Java nativo non è stato eseguito. Se la build segnala un errore, mandamelo e lo correggo.
- Il wrapper Gradle non è incluso (non generabile offline): il workflow usa Gradle 8.14.3, Android Studio ne crea uno proprio.
- Open Food Facts (ricerca/codice a barre) non era raggiungibile dal mio ambiente: non testato online; senza rete resta l'elenco locale (voci "Stimato").
- Nessun backup online né accesso Google, come richiesto.
