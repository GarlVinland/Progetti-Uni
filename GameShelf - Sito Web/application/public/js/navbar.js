const btn_logout = document.getElementById('btn_logout');


if(btn_logout){
    btn_logout.addEventListener('click', async() => {

        try{
            await fetch('/auth/logout', {method: 'POST'});
            window.location.href = '/signin';
        } catch(err){
            console.error('logout error: ', err)
        }
    });
}
