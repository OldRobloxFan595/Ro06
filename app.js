const DISCORD_SERVER_URL = "https://discord.gg/EaJGvYf3Qy";

// 1. Populate Birthday Dropdowns & Restore Saved Login Credentials on Page Load
window.addEventListener("DOMContentLoaded", () => {
    populateBirthdayDropdowns();

    const isLoggedIn = sessionStorage.getItem("ro06_logged_in") === "true";
    const savedAccount = JSON.parse(localStorage.getItem("ro06_account"));
    const savedCreds = JSON.parse(localStorage.getItem("ro06_remembered_creds"));

    // Pre-fill login box when returning to the site after closing it
    if (savedCreds) {
        const userField = document.getElementById("loginUsername");
        const passField = document.getElementById("loginPassword");
        const remCheck = document.getElementById("rememberMe");
        if (userField) userField.value = savedCreds.username || "";
        if (passField) passField.value = savedCreds.password || "";
        if (remCheck) remCheck.checked = true;
    }

    // If already logged in during this visit, unlock the site
    if (isLoggedIn && savedAccount) {
        unlockSiteForUser(savedAccount);
    }
});

// Populate Day (1-31) and Year (2020 down to 1950)
function populateBirthdayDropdowns() {
    const daySelect = document.getElementById("bdayDay");
    const yearSelect = document.getElementById("bdayYear");
    if (!daySelect || !yearSelect) return;

    for (let d = 1; d <= 31; d++) {
        const opt = document.createElement("option");
        opt.value = d;
        opt.textContent = d;
        daySelect.appendChild(opt);
    }

    for (let y = 2020; y >= 1950; y--) {
        const opt = document.createElement("option");
        opt.value = y;
        opt.textContent = y;
        if (y === 2006) opt.selected = true;
        yearSelect.appendChild(opt);
    }
}

// 2. Handle Classic 2006/2007 Account Creation
function handleSignUp(event) {
    event.preventDefault();

    const username = document.getElementById("regUsername").value.trim();
    const password = document.getElementById("regPassword").value;
    const gender = document.querySelector('input[name="gender"]:checked').value;
    const month = document.getElementById("bdayMonth").value;
    const day = document.getElementById("bdayDay").value;
    const year = document.getElementById("bdayYear").value;

    if (/\s/.test(username)) {
        alert("Character Names in 2006 ROBLOX cannot contain spaces!");
        return;
    }

    const newAccount = {
        username: username,
        password: password,
        gender: gender,
        birthday: `${month} ${day}, ${year}`,
        joinDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    };

    localStorage.setItem("ro06_account", JSON.stringify(newAccount));
    localStorage.setItem("ro06_remembered_creds", JSON.stringify({ username, password }));
    sessionStorage.setItem("ro06_logged_in", "true");

    alert(`Welcome to Ro06, ${username}! Your character has been created.`);
    unlockSiteForUser(newAccount);
}

// 3. Handle Member Login
function handleLogin(event) {
    event.preventDefault();

    const usernameInput = document.getElementById("loginUsername").value.trim();
    const passwordInput = document.getElementById("loginPassword").value;
    const rememberMe = document.getElementById("rememberMe").checked;

    const savedAccount = JSON.parse(localStorage.getItem("ro06_account"));

    if (!savedAccount) {
        alert("No Ro06 account found on this device! Please create one in the Sign Up box below.");
        return;
    }

    if (
        usernameInput.toLowerCase() === savedAccount.username.toLowerCase() &&
        passwordInput === savedAccount.password
    ) {
        if (rememberMe) {
            localStorage.setItem("ro06_remembered_creds", JSON.stringify({
                username: savedAccount.username,
                password: savedAccount.password
            }));
        } else {
            localStorage.removeItem("ro06_remembered_creds");
        }

        sessionStorage.setItem("ro06_logged_in", "true");
        unlockSiteForUser(savedAccount);
    } else {
        alert("Incorrect Character Name or Password!");
    }
}

// 4. Unlock Ro06 Profile, Discord Server Button, and .rbxl Games
function unlockSiteForUser(account) {
    const authStatus = document.getElementById("AuthStatus");
    if (authStatus) {
        authStatus.innerHTML = `Logged in as <strong>${account.username}</strong> (<a href="#" onclick="logout(); return false;">Logout</a>)`;
    }

    const loginPanel = document.getElementById("LoginPanel");
    if (loginPanel) {
        const genderColor = account.gender === "Boy" ? "#003399" : "#CC0066";
        loginPanel.innerHTML = `
            <p style="color: green; font-weight: bold; margin-top: 0;">&#10004; Welcome, ${account.username}!</p>
            <p><strong>Gender:</strong> <span style="color: ${genderColor}; font-weight: bold;">${account.gender}</span></p>
            <p><strong>Birthday:</strong> ${account.birthday}</p>
            <p><strong>Joined:</strong> ${account.joinDate}</p>
            <div class="center" style="margin-top: 10px;">
                <button class="Button" onclick="logout()">Log Out</button>
            </div>
        `;
    }

    const signUpBox = document.getElementById("SignUpBox");
    if (signUpBox) {
        signUpBox.style.display = "none";
    }

    // Points only to your Discord server invite
    const clientArea = document.getElementById("ClientDownloadArea");
    if (clientArea) {
        clientArea.innerHTML = `
            <a href="${DISCORD_SERVER_URL}" target="_blank">
                <button class="DiscordButton">Join Discord Server</button>
            </a>
        `;
    }

    const warning = document.getElementById("GamesWarning");
    if (warning) {
        warning.style.display = "none";
    }

    document.querySelectorAll(".RbxlBtn").forEach(btn => {
        btn.disabled = false;
        btn.classList.remove("DisabledButton");
        btn.classList.add("Button");
        btn.innerText = "Download .rbxl";
        btn.onclick = () => {
            window.location.href = btn.getAttribute("data-file");
        };
    });
}

// 5. Logout (returns to login box with username & password pre-filled)
function logout() {
    sessionStorage.removeItem("ro06_logged_in");
    window.location.reload();
}
