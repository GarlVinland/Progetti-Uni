(function () {

    document.querySelectorAll('.btn-flag').forEach(button => {
        button.addEventListener('click', async (e) => {
            const btn = e.target;
            const reviewId = btn.dataset.id;
            if (!reviewId) return;

            btn.disabled = true;
            try {
                const res = await fetch(`/api/reviews/flag/${reviewId}`, { 
                    method: 'POST',
                    credentials: 'include' 
                });
                const data = await res.json();

                if (data.success) {
                    btn.textContent = 'Reported';
                    btn.classList.add('flagged');
                } else {
                    alert(data.error || 'Cannot flag this review');
                    btn.disabled = false;
                }
            } catch (err) {
                console.error('Error flagging review:', err);
                btn.disabled = false;
            }
        });
    });
})();