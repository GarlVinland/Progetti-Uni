(function () {

    /* recupera dati dal sessionStorage*/
    const game = JSON.parse(sessionStorage.getItem('reviewGame'));

    const reviewResponse = document.getElementById('review-response');

    /* clean messaggi */ 
    reviewResponse.classList.remove('message-error', 'message-success');
    
    /*se non si passano dati ritorna alla libreria*/
    if(!game){
        window.location.href = '/library';
        return;
    }

    /*popola dinamicamente la sezione con i dati recuperati in precedenza.*/
    document.getElementById('game-info').innerHTML = `
        <img src="${game.game_image}" alt="${game.game_name}">
        <h2>${game.game_name}</h2>    
    `;

    /*invio recensione*/
    document.getElementById('btn-submit-review').addEventListener('click', async () => {
        const text = document.getElementById('review-text').value.trim();
        const rating = document.getElementById('review-rating').value;

        if(!text || !rating){
            reviewResponse.classList.add('message-error');
            reviewResponse.textContent = 'Compile all fields';
            return;
        }

        const res = await fetch('/api/reviews/add', {
            method: 'POST',
            headers: {'Content-Type': 'application/json' },
            body: JSON.stringify({
                game_id: game.game_id,
                game_name: game.game_name,
                game_image: game.game_image,
                text,
                rating
            })
        });

        const data = await res.json();
        
        if(data.success){
            sessionStorage.removeItem('reviewGame');
            reviewResponse.classList.add('message-success');
            reviewResponse.textContent = 'Review submitted!';
            setTimeout(() => window.location.href = '/library', 1000);
        }else{
            reviewResponse.classList.add('message-error');
            reviewResponse.textContent = data.error;
        }

    });
})();