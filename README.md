# Quiz OSS PWA (Tema scuro + Timer)

Questo è un sito **PWA** (installabile su iPhone) per esercitarti con i quiz OSS.
Funziona **offline** dopo il primo caricamento e non richiede backend.

## Come usarlo in 2 minuti
1. Metti online la cartella (o lo ZIP scompattato) con **Netlify / Vercel / GitHub Pages**.
2. Apri l’URL con **Safari su iPhone**, poi: Condividi → **Aggiungi a Home**.
3. Apri l’icona nella Home: l’app sarà a schermo pieno e **offline**.

## Personalizzare le domande
- Modifica `domande.json` con il tuo elenco di domande.
- Oppure, nell’app: **⬆️ Importa** → carica un file JSON (verrà salvato in locale).  
  Puoi sempre **⬇️ Esportare** per scaricare il JSON corrente.

### Struttura di una domanda
```json
{
  "id": "igiene-001",
  "categoria": "Igiene",
  "domanda": "Testo domanda...",
  "opzioni": ["A", "B", "C", "D"],
  "corretta": 0,
  "spiegazione": "Perché questa è la risposta corretta..."
}
```

## Timer
Imposta minuti > 0 per attivare il **conto alla rovescia** (modalità esame o allenamento).
Scaduto il tempo, il test si chiude e appare il riepilogo.

## Modalità
- **Allenamento**: feedback immediato + spiegazione.
- **Esame**: nessun feedback durante il test; riepilogo con punteggio e spiegazioni alla fine.

## Statistiche
Le statistiche (punteggi) sono salvate in `localStorage` sul dispositivo: nessun dato esce dal tuo telefono.

## Sviluppo locale
- Puoi servire la cartella con un server statico (es. `python -m http.server`).  
- Apri `http://localhost:8000` per provare. Per testare il service worker, usa `http://localhost` o HTTPS.

Buon studio! 💪
