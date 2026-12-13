(function() {

    /*gestione bottone dashboard che appare solo in caso di login admin*/
    document.addEventListener('click', async (e) => {

        /*intercetta click sul bottone per rimuovere una recensione */
        if (e.target.classList.contains('btn-remove')) {
            const id = e.target.dataset.id;
            const res = await fetch(`/api/reviews/reject/${id}`, { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                const card = document.getElementById(`review-${id}`);
                card.innerHTML = `<p class="message-error">Review Removed</p>`;
                setTimeout(() => card.remove(), 1500);
            }
        }
    });
})();