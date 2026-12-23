const roleButtons = document.querySelectorAll(".role-btn");
const authTabs = document.querySelectorAll(".auth-tab");
const demoFillButtons = document.querySelectorAll(".demo-fill-btn");

const roleLabel = document.getElementById("roleLabel");
const cardTitle = document.getElementById("cardTitle");
const cardSubtitle = document.getElementById("cardSubtitle");
const submitBtn = document.getElementById("submitBtn");
const signupFields = document.getElementById("signupFields");
const studentClassGroup = document.getElementById("studentClassGroup");
const demoBox = document.getElementById("demoBox");

const fullNameInput = document.getElementById("fullName");
const studentClassSelect = document.getElementById("studentClass");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const message = document.getElementById("message");

let selectedRole = "Student";
let authMode = "login"; // "login" | "signup"

const DEFAULT_USERS = [
    // Admin
    { role: "admin", name: "CCI Admin", email: "admin@cci.demo", password: "password123" },
    // Teachers (matching admin.js)
    { role: "teacher", name: "Science Teacher", email: "science6@cci.demo", password: "password123" },
    { role: "teacher", name: "Maths Teacher", email: "math6@cci.demo", password: "password123" },
    { role: "teacher", name: "Physics Teacher", email: "physics12@cci.demo", password: "password123" },
    { role: "teacher", name: "Chemistry Teacher", email: "chemistry12@cci.demo", password: "password123" },
    // Students (matching admin.js)
    { role: "student", id: "CCI601", name: "Aarav Sharma", class: "6", email: "aarav@cci.demo", password: "password123" },
    { role: "student", id: "CCI701", name: "Priya Singh", class: "7", email: "priya@cci.demo", password: "password123" },
    { role: "student", id: "CCI1101", name: "Rahul Yadav", class: "11", email: "rahul@cci.demo", password: "password123" },
    { role: "student", id: "CCI1201", name: "Vikram Joshi", class: "12", email: "vikram@cci.demo", password: "password123" }
];

const DEMO_CREDENTIALS = {
    Student: { email: "aarav@cci.demo", password: "password123" },
    Teacher: { email: "science6@cci.demo", password: "password123" },
    Admin: { email: "admin@cci.demo", password: "password123" }
};

function readStorage(key, fallback) {
    try {
        const val = JSON.parse(localStorage.getItem(key));
        return val === null ? fallback : val;
    } catch {
        return fallback;
    }
}

function saveStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function ensureDemoUsers() {
    if (!localStorage.getItem("cciUsers")) {
        saveStorage("cciUsers", DEFAULT_USERS);
    }
}

ensureDemoUsers();

function updateUI() {
    const isSignup = authMode === "signup";
    signupFields.hidden = !isSignup;
    studentClassGroup.hidden = !isSignup || selectedRole !== "Student";
    demoBox.hidden = isSignup;

    cardTitle.textContent = isSignup ? "Create Account" : "Welcome Back!";
    cardSubtitle.textContent = isSignup
        ? "Sign up for your CCI EduConnect demo account"
        : "Login to your account";
    roleLabel.textContent = `${selectedRole} ${isSignup ? "Sign Up" : "Login"}`;
    submitBtn.textContent = isSignup ? "Create Account →" : "Login to Dashboard →";
    message.textContent = "";
}

// Auth Mode Tabs (Login / Sign Up)
authTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        authTabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        authMode = tab.dataset.mode;
        updateUI();
    });
});

// Role Selection
roleButtons.forEach(button => {
    button.addEventListener("click", () => {
        roleButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");
        selectedRole = button.dataset.role;
        updateUI();
    });
});

// Quick Demo Fill
demoFillButtons.forEach(button => {
    button.addEventListener("click", () => {
        const role = button.dataset.demoRole;
        const creds = DEMO_CREDENTIALS[role];
        if (!creds) return;

        // Switch role button to match
        roleButtons.forEach(btn => {
            btn.classList.toggle("active", btn.dataset.role === role);
        });
        selectedRole = role;
        updateUI();

        emailInput.value = creds.email;
        passwordInput.value = creds.password;
        message.style.color = "#1d4ed8";
        message.textContent = `Demo ${role} credentials filled. Click Login to continue.`;
    });
});

// Show / Hide Password
document.getElementById("togglePassword").addEventListener("click", function () {
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        this.textContent = "Hide";
    } else {
        passwordInput.type = "password";
        this.textContent = "Show";
    }
});

// Forgot Password
document.getElementById("forgotPassword").addEventListener("click", function (event) {
    event.preventDefault();
    message.style.color = "#d97706";
    message.textContent =
        "Demo password is 'password123' for all demo accounts, or create a new account via Sign Up.";
});

function redirectToDashboard(role) {
    const r = role.toLowerCase();
    if (r === "student") window.location.href = "student.html";
    else if (r === "teacher") window.location.href = "teacher.html";
    else if (r === "admin") window.location.href = "admin.html";
}

// Login / Sign Up Form Submit
document.getElementById("loginForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const email = emailInput.value.trim().toLowerCase();
    const userPassword = passwordInput.value;
    const roleKey = selectedRole.toLowerCase();

    if (!email || !userPassword) {
        message.style.color = "red";
        message.textContent = "Please fill all required fields.";
        return;
    }

    if (userPassword.length < 6) {
        message.style.color = "red";
        message.textContent = "Password must contain at least 6 characters.";
        return;
    }

    const users = readStorage("cciUsers", DEFAULT_USERS);

    if (authMode === "login") {
        const matched = users.find(
            u => u.email.toLowerCase() === email &&
                 u.password === userPassword &&
                 u.role.toLowerCase() === roleKey
        );

        if (!matched) {
            message.style.color = "red";
            message.textContent = `Invalid ${selectedRole} email or password. Try Quick Demo Fill or Sign Up.`;
            return;
        }

        const session = {
            role: roleKey,
            email: matched.email,
            name: matched.name,
            class: matched.class || "",
            id: matched.id || "",
            loginTime: new Date().toISOString()
        };

        saveStorage("cciSession", session);
        message.style.color = "green";
        message.textContent = "Login successful! Redirecting...";
        redirectToDashboard(roleKey);
        return;
    }

    // Sign Up Mode
    const fullName = fullNameInput.value.trim();
    if (!fullName) {
        message.style.color = "red";
        message.textContent = "Please enter your full name.";
        return;
    }

    const exists = users.some(u => u.email.toLowerCase() === email);
    if (exists) {
        message.style.color = "red";
        message.textContent = "An account with this email already exists. Please Login.";
        return;
    }

    const newUser = {
        role: roleKey,
        name: fullName,
        email: email,
        password: userPassword
    };

    if (roleKey === "student") {
        const cls = studentClassSelect.value || "6";
        const studentId = "CCI" + cls + Math.floor(10 + Math.random() * 89);
        newUser.class = cls;
        newUser.id = studentId;

        const students = readStorage("cciStudents", []);
        students.push({
            id: studentId,
            name: fullName,
            class: cls,
            email: email,
            phone: "",
            parent: ""
        });
        saveStorage("cciStudents", students);
    } else if (roleKey === "teacher") {
        const teachers = readStorage("cciTeachers", []);
        teachers.push({
            email: email,
            name: fullName,
            phone: "",
            passwordNote: "Signed up via demo"
        });
        saveStorage("cciTeachers", teachers);

        const assignments = readStorage("cciTeacherAssignments", []);
        assignments.push({
            email: email,
            name: fullName,
            assignments: []
        });
        saveStorage("cciTeacherAssignments", assignments);
    }

    users.push(newUser);
    saveStorage("cciUsers", users);

    const session = {
        role: roleKey,
        email: newUser.email,
        name: newUser.name,
        class: newUser.class || "",
        id: newUser.id || "",
        loginTime: new Date().toISOString()
    };

    saveStorage("cciSession", session);
    message.style.color = "green";
    message.textContent = "Account created! Redirecting to dashboard...";
    redirectToDashboard(roleKey);
});
