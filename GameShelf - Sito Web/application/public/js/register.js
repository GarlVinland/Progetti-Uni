document.getElementById('SignUp').addEventListener('submit', async (e) => {

    e.preventDefault();

    const res = await fetch('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            reg_mail: document.getElementById('reg_mail').value,
            reg_password: document.getElementById('reg_password').value,
            confirm_password: document.getElementById('confirm_password').value,
            admin_code: document.getElementById('admin_code').value
        })
    });

    const data = await res.json();
    const responseDiv = document.getElementById('response');

    /* clean dei messaggi */
    responseDiv.classList.remove('message-success', 'message-error');

    if (data.success) {
        responseDiv.classList.add('message-success');
        responseDiv.textContent = 'Registration complete!';
        setTimeout(() => window.location.href = "/signin", 1000);
    } else {
        responseDiv.classList.add('message-error');
        responseDiv.textContent = data.error;
    }
});