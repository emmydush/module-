document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded');
    // Setup form submissions immediately
    setupFormSubmissions();
    setupSocialButtons();
});

// Flag to prevent continuous redirects
let redirecting = false;

// Removed session checking on login page to prevent flickering
// Session status is determined by login form submission



function setupFormSubmissions() {
    console.log('Setting up form submissions');
    // Login form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;

        if (!username) {
            addFieldError('loginUsername', 'Username or email is required');
            return;
        }

        if (!password) {
            addFieldError('loginPassword', 'Password is required');
            return;
        }

        clearFieldErrors('loginForm');

        try {
            showLoading(true, 'login');

            const response = await fetch('api/auth/login.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',  // Ensure credentials are sent with the request
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            const result = await response.json();

            if (result.success) {
                // Fix the button selector - use the correct ID
                const loginButton = document.querySelector('#loginForm .btn-submit');
                if (loginButton) {
                    loginButton.style.background = 'var(--success)';
                }
                showToast('Login successful! Redirecting...', 'success');

                setTimeout(() => {
                    window.location.href = '/dashboard.php';
                }, 1500);
            } else {
                addFieldError('loginPassword', result.error || 'Login failed');
                showToast(result.error || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            showToast('An error occurred during login: ' + error.message, 'error');
        } finally {
            showLoading(false, 'login');
        }
        });
    }
    
    // Register form submission
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        console.log('Register form found, adding event listener');
        registerForm.addEventListener('submit', async (e) => {
            console.log('Register form submitted');
            e.preventDefault();

            const fullName = document.getElementById('registerFullName') ? document.getElementById('registerFullName').value.trim() : '';
            const username = document.getElementById('registerUsername') ? document.getElementById('registerUsername').value.trim() : '';
            const email = document.getElementById('registerEmail') ? document.getElementById('registerEmail').value.trim() : '';
            const password = document.getElementById('registerPassword') ? document.getElementById('registerPassword').value : '';
            const confirmPassword = document.getElementById('registerConfirmPassword') ? document.getElementById('registerConfirmPassword').value : '';
            // Business fields
            const businessName = document.getElementById('businessName') ? document.getElementById('businessName').value.trim() : '';
            const businessType = document.getElementById('businessType') ? document.getElementById('businessType').value : '';

            // Debug: Log form values
            console.log('Registration form values:', {
                fullName,
                username,
                email,
                password,
                confirmPassword,
                businessName,
                businessType
            });

            // Additional validation to ensure elements exist
            if (!document.getElementById('registerFullName')) {
                console.error('registerFullName element not found');
                showToast('Form error: Full name field not found', 'error');
                return;
            }

            if (!document.getElementById('registerUsername')) {
                console.error('registerUsername element not found');
                showToast('Form error: Username field not found', 'error');
                return;
            }

            if (!document.getElementById('registerEmail')) {
                console.error('registerEmail element not found');
                showToast('Form error: Email field not found', 'error');
                return;
            }

            if (!document.getElementById('registerPassword')) {
                console.error('registerPassword element not found');
                showToast('Form error: Password field not found', 'error');
                return;
            }

            if (!document.getElementById('registerConfirmPassword')) {
                console.error('registerConfirmPassword element not found');
                showToast('Form error: Confirm password field not found', 'error');
                return;
            }

            // Business field validation
            if (!document.getElementById('businessName')) {
                console.error('businessName element not found');
                showToast('Form error: Business name field not found', 'error');
                return;
            }

            if (!document.getElementById('businessType')) {
                console.error('businessType element not found');
                showToast('Form error: Business type field not found', 'error');
                return;
            }

            clearFieldErrors('registerForm');

            if (!fullName) {
                addFieldError('registerFullName', 'Full name is required');
                return;
            }

            if (!username) {
                addFieldError('registerUsername', 'Username is required');
                return;
            }

            if (username.length < 3) {
                addFieldError('registerUsername', 'Username must be at least 3 characters');
                return;
            }

            if (!email) {
                addFieldError('registerEmail', 'Email is required');
                return;
            }

            if (!isValidEmail(email)) {
                addFieldError('registerEmail', 'Please enter a valid email address');
                return;
            }

            if (!password) {
                addFieldError('registerPassword', 'Password is required');
                return;
            }

            if (password.length < 6) {
                addFieldError('registerPassword', 'Password must be at least 6 characters');
                return;
            }

            if (!confirmPassword) {
                addFieldError('registerConfirmPassword', 'Please confirm your password');
                return;
            }

            if (password !== confirmPassword) {
                addFieldError('registerConfirmPassword', 'Passwords do not match');
                return;
            }

            // Business field validation
            if (!businessName) {
                addFieldError('businessName', 'Business name is required');
                return;
            }

            if (!businessType) {
                addFieldError('businessType', 'Business type is required');
                return;
            }

            // Debug: Log data being sent
            const requestData = {
                full_name: fullName,
                username: username,
                email: email,
                password: password,
                business_name: businessName,
                business_type: businessType
            };
            
            console.log('Sending registration request:', requestData);

            try {
                showLoading(true, 'register');

                const response = await fetch('api/auth/signup.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(requestData)
                });

                // Check if response is OK
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const result = await response.json();
                console.log('Registration response:', result);

                if (result.success) {
                    const registerButton = document.querySelector('#registerForm .btn-submit');
                    if (registerButton) {
                        registerButton.style.background = 'var(--success)';
                    }
                    showToast('Account created successfully!', 'success');

                    // Reset form after successful registration
                    setTimeout(() => {
                        document.getElementById('registerForm').reset();
                        // Redirect to login page
                        window.location.href = '/login.php';
                    }, 1500);
                } else {
                    showToast(result.error || 'Registration failed', 'error');
                }
            } catch (error) {
                console.error('Registration error:', error);
                showToast('An error occurred during registration: ' + error.message, 'error');
            } finally {
                showLoading(false, 'register');
            }
        });
    }
}

function setupSocialButtons() {
    const socialButtons = document.querySelectorAll('.social-btn');
    socialButtons.forEach(button => {
        button.addEventListener('mouseenter', () => {
            button.style.transform = 'translateY(-5px)';
        });
        
        button.addEventListener('mouseleave', () => {
            button.style.transform = 'translateY(0)';
        });
        
        button.addEventListener('click', () => {
            button.style.transform = 'scale(0.9)';
            setTimeout(() => {
                button.style.transform = '';
                showToast('Social login not implemented yet', 'error');
            }, 150);
        });
    });
}

function showLoading(show, formType) {
    // Fix button selectors - use the correct class
    const loginButton = document.querySelector('#loginForm .btn-submit');
    const registerButton = document.querySelector('#registerForm .btn-submit');
    
    if (show) {
        if (formType === 'login' && loginButton) {
            loginButton.innerHTML = '<div class="spinner"></div> Signing In...';
            loginButton.disabled = true;
        } else if (formType === 'register' && registerButton) {
            registerButton.innerHTML = '<div class="spinner"></div> Creating Account...';
            registerButton.disabled = true;
        }
    } else {
        if (loginButton) {
            loginButton.innerHTML = 'Sign In';
            loginButton.disabled = false;
        }
        if (registerButton) {
            registerButton.innerHTML = 'Create Account';
            registerButton.disabled = false;
        }
    }
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    // Check if elements exist before trying to modify them
    if (!toast || !toastMessage) {
        console.error('Toast elements not found in DOM');
        return;
    }
    
    toast.className = 'toast ' + type;
    toastMessage.textContent = message;
    toast.classList.add('active');
    
    setTimeout(() => {
        toast.classList.remove('active');

    }, 3000);
}

function addFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (!field) return;

    field.classList.add('error');

    let errorElement = field.parentElement.querySelector('.field-error');
    if (!errorElement) {
        errorElement = document.createElement('small');
        errorElement.className = 'field-error';
        field.parentElement.appendChild(errorElement);
    }

    errorElement.textContent = message;
    errorElement.style.display = 'block';

    field.addEventListener('input', function() {
        field.classList.remove('error');
        if (errorElement) errorElement.style.display = 'none';
    }, { once: true });

    field.focus();
}

function clearFieldErrors(formId) {
    const form = document.getElementById(formId);
    form.querySelectorAll('.error').forEach(field => {
        field.classList.remove('error');
    });
    form.querySelectorAll('.field-error').forEach(error => {
        error.style.display = 'none';
    });
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Add CSS for field errors and additional animations
const style = document.createElement('style');
style.innerHTML = `
    .field-error {
        display: none;
        color: var(--danger);
        font-size: 0.8rem;
        margin-top: 0.25rem;
        animation: slideDown 0.3s ease;
    }

    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .form-group input.error {
        border-color: var(--danger);
        background: rgba(239, 68, 68, 0.05);
    }

    .form-group input.error:focus {
        box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
    }

    /* Add fadeInOut animation that was referenced */
    @keyframes fadeInOut {
        0% { opacity: 0; }
        20% { opacity: 1; }
        80% { opacity: 1; }
        100% { opacity: 0; }
    }
`;
document.head.appendChild(style);


