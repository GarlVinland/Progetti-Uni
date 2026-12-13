# GameShelf

Applicazione per gestire la propria libreria personale di videogiochi

## Installazione

Una volta scaricato il file .zip, unzipparlo e spostarsi all'interno di:
./progetto_20044538

```bash
npm install
```

## Utilizzo

Ci si sposta nella cartella corretta:

```bash
cd ./application
```

Si fa partire il sito facendo:

```bash
node server.js
```

## Utenti presenti nel database

**====Utenti registrati====**\
**Email:** user@example.com\
**Pw:** Pass1234


**====Utente Admin=====**\
**Email:** admin@example.com\
**Pw:** Pass0000

## Creazione nuovo utente

**====Utente registrato====**\
Inserire email, password e confermare la password nella creazione account

**====Utente Admin=====**\
In aggiunta a email, password e confermare la password nella creazione account, usare il codice: **ADMIN2026**

## API key

sui siti:

https://isthereanydeal.com/
https://www.igdb.com/

creare l'account e generare CLIENT_ID e CLIENT_SECRET e inserirli nel file key.env
