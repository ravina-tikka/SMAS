document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            try {
                const data = await apiCall('/auth/login', 'POST', { email, password });
                
                // Save token and role
                localStorage.setItem('token', data.access_token);
                localStorage.setItem('role', data.role);
                
                showToast('Login successful!', 'success');
                
                // Redirect based on role
                setTimeout(() => {
                    if (data.role === 'admin') {
                        window.location.href = 'admin.html';
                    } else {
                        window.location.href = 'dashboard.html';
                    }
                }, 1000);
            } catch (error) {
                showToast(error.message, 'error');
            }
        });
    }
});
