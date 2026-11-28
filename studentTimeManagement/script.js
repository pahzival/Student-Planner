
let currentEmail = "";
let currentUserName = "";
let currentPage = "home";
let previousPage = "home";

let tasks = JSON.parse(localStorage.getItem("studentTasks")) || [];

function getAccounts() {
    return JSON.parse(localStorage.getItem("studentAccounts")) || [];
}

function saveAccounts(accounts) {
    localStorage.setItem("studentAccounts", JSON.stringify(accounts));
}

function showRegister() {
    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("registerPage").classList.remove("hidden");
}

function showLogin() {
    document.getElementById("registerPage").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");
}

document.getElementById("registerForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!name || !email || !password || !confirmPassword) {
        alert("Please complete all fields.");
        return;
    }

    if (password.length < 6) {
        alert("Password must contain at least 6 characters.");
        return;
    }

    if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
    }

    const accounts = getAccounts();

    const existingAccount = accounts.find(account => account.email === email);

    if (existingAccount) {
        alert("This email is already registered!");
        return;
    }

    const newAccount = {
        name: name,
        email: email,
        password: password
    };

    accounts.push(newAccount);
    saveAccounts(accounts);

    alert("Account created successfully! You can now log in.");

    document.getElementById("registerForm").reset();

    showLogin();

    document.getElementById("email").value = email;
});

document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    const accounts = getAccounts();

    const account = accounts.find(user =>
        user.email === email && user.password === password
    );

    if (!account) {
        alert("Invalid email or password. Please check your login details.");
        return;
    }

    currentEmail = account.email;
    currentUserName = account.name;

    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("registerPage").classList.add("hidden");
    document.getElementById("appPage").classList.remove("hidden");

    currentPage = "home";
    previousPage = "home";

    updateDashboard();
    updateProfile();
    showPage("home");

    document.getElementById("password").value = "";
});

function logout() {
    if (confirm("Are you sure you want to log out?")) {
        document.getElementById("appPage").classList.add("hidden");
        document.getElementById("loginPage").classList.remove("hidden");

        document.getElementById("loginForm").reset();
        document.getElementById("registerForm").reset();

        currentEmail = "";
        currentUserName = "";
        currentPage = "home";
        previousPage = "home";
    }
}

function showPage(page) {
    const sections = ["home", "tasks", "profile"];

    if (!sections.includes(page)) {
        return;
    }

    if (page !== currentPage) {
        previousPage = currentPage;
    }

    sections.forEach(section => {
        document.getElementById(section + "Section").classList.add("hidden");
    });

    document.getElementById(page + "Section").classList.remove("hidden");

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.remove("active");
    });

    const titles = {
        home: ["Dashboard", "Welcome to your student planner!"],
        tasks: ["My Tasks", "Manage your school activities"],
        profile: ["My Profile", "Manage your account"]
    };

    document.getElementById("pageTitle").textContent = titles[page][0];
    document.getElementById("pageSubtitle").textContent = titles[page][1];

    const navItems = document.querySelectorAll(".nav-item");
    const navIndex = sections.indexOf(page);

    if (navItems[navIndex]) {
        navItems[navIndex].classList.add("active");
    }

    currentPage = page;

    updateBackButton();
    renderTasks();
    updateDashboard();
    updateProfile();
}

function goBack() {
    if (currentPage !== "home") {
        const destination = previousPage !== currentPage
            ? previousPage
            : "home";

        showPage(destination);
    }
}

function updateBackButton() {
    const backButton = document.getElementById("backButton");

    if (backButton) {
        backButton.style.display =
            currentPage === "home" ? "none" : "inline-flex";
    }
}

function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem("darkMode", isDark);

    const themeButton = document.getElementById("themeToggle");

    if (themeButton) {
        themeButton.textContent = isDark ? "☀️" : "🌙";
    }
}

function loadDarkMode() {
    const isDark = localStorage.getItem("darkMode") === "true";

    document.body.classList.toggle("dark-mode", isDark);

    const themeButton = document.getElementById("themeToggle");

    if (themeButton) {
        themeButton.textContent = isDark ? "☀️" : "🌙";
    }
}

function saveTasks() {
    localStorage.setItem("studentTasks", JSON.stringify(tasks));
}

function addTask() {
    const name = document.getElementById("taskName").value.trim();
    const subject = document.getElementById("taskSubject").value.trim();
    const time = document.getElementById("taskTime").value;
    const date = document.getElementById("taskDate").value;

    if (!name) {
        alert("Please enter a task name.");
        return;
    }

    const newTask = {
        id: Date.now(),
        name: name,
        subject: subject || "General",
        time: time || "Not scheduled",
        date: date || "No due date",
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    document.getElementById("taskName").value = "";
    document.getElementById("taskSubject").value = "";
    document.getElementById("taskTime").value = "";
    document.getElementById("taskDate").value = "";

    renderTasks();
    updateDashboard();
    updateProfile();

    alert("Task successfully added!");
}

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            task.completed = !task.completed;
        }

        return task;
    });

    saveTasks();

    renderTasks();
    updateDashboard();
    updateProfile();
}

function deleteTask(id) {
    if (confirm("Are you sure you want to delete this task?")) {
        tasks = tasks.filter(task => task.id !== id);

        saveTasks();

        renderTasks();
        updateDashboard();
        updateProfile();
    }
}

function renderTasks() {
    const taskList = document.getElementById("taskList");
    const homeList = document.getElementById("homeTaskList");

    if (!taskList || !homeList) {
        return;
    }

    taskList.innerHTML = "";
    homeList.innerHTML = "";

    const taskCount = document.getElementById("taskCount");

    if (taskCount) {
        taskCount.textContent = tasks.length + " Tasks";
    }

    if (tasks.length === 0) {
        taskList.innerHTML = '<p class="empty-text">No tasks yet. Add your first task!</p>';
        homeList.innerHTML = '<p class="empty-text">No tasks available.</p>';
        return;
    }

    const sortedTasks = [...tasks].sort((a, b) => {
        const dateA = a.date === "No due date" ? "9999-12-31" : a.date;
        const dateB = b.date === "No due date" ? "9999-12-31" : b.date;

        return (dateA + a.time).localeCompare(dateB + b.time);
    });

    sortedTasks.forEach((task, index) => {
        const card = document.createElement("div");
        card.className = "task-card";

        const checkbox = document.createElement("button");
        checkbox.className = "check-btn" + (task.completed ? " done" : "");
        checkbox.textContent = task.completed ? "✓" : "";
        checkbox.setAttribute("aria-label", "Complete task");
        checkbox.type = "button";
        checkbox.onclick = () => toggleTask(task.id);

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("h4");
        title.textContent = task.name;

        if (task.completed) {
            title.classList.add("completed");
        }

        const details = document.createElement("p");
        details.textContent =
            task.subject + " • " + task.time + " • " + task.date;

        info.appendChild(title);
        info.appendChild(details);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "🗑️";
        deleteButton.type = "button";
        deleteButton.setAttribute("aria-label", "Delete task");
        deleteButton.onclick = () => deleteTask(task.id);

        card.appendChild(checkbox);
        card.appendChild(info);
        card.appendChild(deleteButton);

        taskList.appendChild(card);

        if (index < 3) {
            const homeCard = card.cloneNode(true);

            homeCard.querySelector(".check-btn").onclick =
                () => toggleTask(task.id);

            homeCard.querySelector(".delete-btn").onclick =
                () => deleteTask(task.id);

            homeList.appendChild(homeCard);
        }
    });
}

function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const remaining = total - completed;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    const totalElement = document.getElementById("totalTasks");
    const completedElement = document.getElementById("completedTasks");
    const remainingElement = document.getElementById("remainingTasks");
    const progressPercent = document.getElementById("progressPercent");
    const progressFill = document.getElementById("progressFill");
    const progressText = document.getElementById("progressText");

    if (totalElement) {
        totalElement.textContent = total;
    }

    if (completedElement) {
        completedElement.textContent = completed;
    }

    if (remainingElement) {
        remainingElement.textContent = remaining;
    }

    if (progressPercent) {
        progressPercent.textContent = progress + "%";
    }

    if (progressFill) {
        progressFill.style.width = progress + "%";
    }

    if (progressText) {
        progressText.textContent =
            completed + " out of " + total + " tasks completed.";
    }
}

function updateProfile() {
    const profileName = document.getElementById("profileName");
    const profileHeading = document.querySelector(".profile-card h2");
    const profileEmail = document.getElementById("profileEmail");
    const accountEmail = document.getElementById("accountEmail");
    const profileTotal = document.getElementById("profileTotal");
    const profileCompleted = document.getElementById("profileCompleted");

    if (profileName) {
        profileName.textContent = currentUserName || "Student User";
    }

    if (profileHeading) {
        profileHeading.textContent = currentUserName || "Student User";
    }

    if (profileEmail) {
        profileEmail.textContent = currentEmail;
    }

    if (accountEmail) {
        accountEmail.textContent = currentEmail;
    }

    if (profileTotal) {
        profileTotal.textContent = tasks.length;
    }

    if (profileCompleted) {
        profileCompleted.textContent =
            tasks.filter(task => task.completed).length;
    }
}

loadDarkMode();
renderTasks();
updateDashboard();
