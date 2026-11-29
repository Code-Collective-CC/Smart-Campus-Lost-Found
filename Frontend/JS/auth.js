const API_URL = "https://smart-campus-lost-found-api.onrender.com";

async function apiCall(endpoint, data) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const text = await response.text();

    if (!response.ok) {
        throw new Error(text || "Request failed. Please try again.");
    }

    try {
        return text ? JSON.parse(text) : null;
    } catch {
        return text;
    }
}

// REGISTER
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword =
            document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        if (password.length < 8) {
            alert("Password must contain at least 8 characters.");
            return;
        }

        const button = registerForm.querySelector("button[type='submit']");
        button.disabled = true;
        button.textContent = "Creating account...";

        try {
            await apiCall("/api/auth/register", {
                name,
                email,
                password
            });

            alert("Registration successful! Please login.");

            window.location.href = "login.html";

        } catch (error) {
            alert("Registration failed: " + error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Create Account";
        }
    });
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const button = loginForm.querySelector("button[type='submit']");
        button.disabled = true;
        button.textContent = "Logging in...";

        try {
            const result = await apiCall("/api/auth/login", {
                email,
                password
            });

            if (!result || !result.token || !result.role) {
                throw new Error("Invalid authentication response.");
            }

            // Clear previous session data.
            localStorage.removeItem("loggedIn");
            localStorage.removeItem("campusUser");

            // Store the real backend authentication details.
            localStorage.setItem("token", result.token);
            localStorage.setItem("role", result.role);
            localStorage.setItem("email", email);
            localStorage.setItem("loggedIn", "true");

            alert("Login successful!");

            if (result.role === "ADMIN") {
                window.location.href = "admin.html";
            } else {
                window.location.href = "dashboard.html";
            }

        } catch (error) {
            alert("Login failed: " + error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Login";
        }
    });
}
