
const loginForm = document.getElementById('loginForm');
const loginStatus = document.getElementById('loginStatus');
const loginButton = document.getElementById('loginButton');

loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    try {
        loginButton.disabled = true;
        loginButton.textContent = 'Logging in...';
        loginStatus.textContent = 'Checking your credentials...';
        loginStatus.style.color = 'blue';

        const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        loginStatus.textContent = result.message;
        loginStatus.style.color = 'green';

        window.location.href = '/admin/dashboard';

    } catch (error) {
        loginStatus.textContent = error.message;
        loginStatus.style.color = 'red';

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = 'Login';
    }
});
