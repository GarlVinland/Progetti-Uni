document.getElementById('SignIn').addEventListener('submit', async (e) => {

    e.preventDefault();

    const res = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            mail: document.getElementById('mail').value,
            password: document.getElementById('password').value
        })
    });

    const data = await res.json();
    const responseDiv = document.getElementById('response');

    /* clean dei messaggi */
    responseDiv.classList.remove('message-success', 'message-error');  


    if (data.success) {
        responseDiv.classList.add('message-success');
        responseDiv.textContent = 'Login successful!';
        setTimeout(() => window.location.href = "/home", 1000);
    } else {
        responseDiv.classList.add('message-error');
        responseDiv.textContent = data.error;
    }
});