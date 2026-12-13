(function () {

    const form = document.getElementById('profile-form');
    if (!form) {
        return;
    }
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const msg = document.getElementById('profile-message');

        try {
            const res = await fetch('/api/user/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username }),
                credentials: 'include' 
            });
            const data = await res.json();

            if (data.success) {
                msg.textContent = 'Profile updated successfully!';
                msg.className = 'message-success'; 
            } else {
                msg.textContent = data.error || 'Error updating profile';
                msg.className = 'message-error';
            }
        } catch (err) {
            console.error('Error updating profile:', err);
            msg.textContent = 'Network error';
            msg.className = 'message-error';
        }
    });
})();