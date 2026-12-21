
const roleButtons = document.querySelectorAll(".role-btn");
const roleLabel = document.getElementById("roleLabel");
const password = document.getElementById("password");
const message = document.getElementById("message");

let selectedRole = "Student";

// Role Selection
roleButtons.forEach(button => {
    button.addEventListener("click", () => {
        roleButtons.forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");

        selectedRole = button.dataset.role;

        roleLabel.textContent = selectedRole + " Login";
        message.textContent = "";
    });
});

// Show / Hide Password
document.getElementById("togglePassword")
.addEventListener("click", function () {
    if (password.type === "password") {
        password.type = "text";
        this.textContent = "Hide";
    } else {
        password.type = "password";
        this.textContent = "Show";
    }
});

// Forgot Password
document.getElementById("forgotPassword")
.addEventListener("click", function (event) {
    event.preventDefault();

    message.style.color = "#d97706";
    message.textContent =
        "Please contact your coaching administrator for password reset.";
});

// Login Form
document.getElementById("loginForm")
.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const userPassword = password.value;

    if (!email || !userPassword) {
        message.style.color = "red";
        message.textContent = "Please fill all fields.";
        return;
    }

    if (userPassword.length < 6) {
        message.style.color = "red";
        message.textContent = "Password must contain at least 6 characters.";
        return;
    }

    // IMPORTANT: Save login session
    const session = {
        role: selectedRole.toLowerCase(),
        email: email,
        loginTime: new Date().toISOString()
    };

    localStorage.setItem("cciSession", JSON.stringify(session));

    message.style.color = "green";
    message.textContent = "Login successful! Redirecting...";

    // Redirect according to role
    if (selectedRole === "Student") {
        window.location.href = "student.html";
    }
    else if (selectedRole === "Teacher") {
        window.location.href = "teacher.html";
    }
    else if (selectedRole === "Admin") {
        window.location.href = "admin.html";
    }
});
