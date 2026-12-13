import page from 'https://cdn.jsdelivr.net/npm/page/page.mjs';

/* rende la funzione page accessibile agli altri script js del client*/
window.page = page;

/*selezione della content-area dedicata al caricamento delle pagine*/
const contentArea = document.getElementById('content-area');


async function loadPage(path) {
    try{

        /* allega cookie per distringuere utente loggato */ 
        const res = await fetch(path, {
            credentials: 'include',
            cache: 'no-store'
        });

        /* gestione errori */ 
        if(res.status === 401){
            sessionStorage.clear();
            window.location.href = '/signin';
            return;
        }
        
        
        if(res.status === 403){
            sessionStorage.clear();
            contentArea.innerHTML = `<div class="message-error">Access denied</div>`;
            return;
        }

        /* tutti gli altri errori*/ 
        if(!res.ok){
            throw new Error(`Error: can't load page ${res.status}`);
        }


        contentArea.innerHTML = await res.text();

        /*gestione script di EJS*/
        contentArea.querySelectorAll('script').forEach(oldScript => {
            const newScript = document.createElement('script');
            newScript.setAttribute('data-page', 'true');
            if (oldScript.src) {
                
                const existing = document.querySelector(`script[src="${oldScript.src}"]`);

                if(existing){
                    existing.remove();
                }
                newScript.src = oldScript.src;


            } else {
                newScript.textContent = oldScript.textContent;
            }
            document.body.appendChild(newScript);
            oldScript.remove();
        });

    }catch(err){
        contentArea.innerHTML = `<div class="message-error">Page not found</div>`
        
    }
}


/*aggiorna l'utl della barra degli indirizzi ma senza ricaricare la pagina*/
document.getElementById('searchGame').addEventListener('click', () => {
    const query = document.getElementById('gameName').value.trim();
    if(query){
        page(`/search?q=${encodeURIComponent(query)}`);
    }
});

/*simula un click di bottone quando viene premuto invio per il campo ricerca*/
document.getElementById('gameName').addEventListener('keydown', function(event)  {
    if(event.key === 'Enter'){
        document.getElementById('searchGame').click();
    }
});




/*rotte*/
page('/', () => page.redirect('/home'));                                            /*sia / che /home portano alla home*/
page('/home', () => loadPage('/pages/home'));                                       /*come / */
page('/about', () => loadPage('/pages/about'));                                     /*carica la pagina about con le informaizoni al sito*/
page('/library', () => loadPage('/pages/library'));                                 /*carica la pagina personale dove trovare e gestire le proprie plyalists*/
page('/signin', () => loadPage('/pages/signin'));                                   /*carica form accesso*/
page('/signup', () => loadPage('/pages/signup'));                                   /*carica form registrazione*/
page('/search', (ctx) => loadPage(`/pages/search?${ctx.querystring}`));             /*ricerca gioco con nome del gioco inserito, gestisce la parte dopo il ? nell'url*/
page('/dashboard', () => loadPage('/pages/dashboard'));                             /*dashboard privata admin*/
page('/review', () => loadPage('/pages/review'));                                   /*form per scrivere recensioni*/
page('/gameinfo', () => loadPage('/pages/gameinfo'));                               /* pagina informazioni giochi singoli*/ 
page('/reviews', () => loadPage('/pages/reviews'));                                 /* pagina per recensire*/ 
page('/reviews/:gameId', (ctx) => loadPage(`/pages/reviews/${ctx.params.gameId}`)); /* pagina per giochi recensiti*/ 
page('/profile', () => loadPage('/pages/profile'));                                 /* profilo personale*/


page('*', () => page.redirect('/home'));                                            /*qualunque altra rotta non esistene reindirizza alla home del sito*/


page();