const DISCORD_SERVER_URL = "https://discord.gg/23CFYzEYW6";

// 1. Populate Birthday Dropdowns & Restore Saved Login Credentials on Page Load
window.addEventListener("DOMContentLoaded", () => {
    populateBirthdayDropdowns();

    const isLoggedIn = sessionStorage.getItem("ro06_logged_in") === "true";
    const savedAccount = JSON.parse(localStorage.getItem("ro06_account"));
    const savedCreds = JSON.parse(localStorage.getItem("ro06_remembered_creds"));

    if (savedCreds) {
        const userField = document.getElementById("loginUsername");
        const passField = document.getElementById("loginPassword");
        const remCheck = document.getElementById("rememberMe");
        if (userField) userField.value = savedCreds.username || "";
        if (passField) passField.value = savedCreds.password || "";
        if (remCheck) remCheck.checked = true;
    }

    if (isLoggedIn && savedAccount) {
        checkDailyTixBonus(savedAccount);
        unlockSiteForUser(savedAccount);
    }
});

// Award +10 Daily Tix once per calendar day
function checkDailyTixBonus(account) {
    const today = new Date().toDateString();
    if (account.roney === undefined) account.roney = 10;
    if (account.tix === undefined) account.tix = 50;

    if (account.lastTixDate !== today) {
        account.tix += 10;
        account.lastTixDate = today;
        localStorage.setItem("ro06_account", JSON.stringify(account));
    }
}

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

// 2. Handle Classic 2006/2007 Account Creation (Starts with 10 Roney & 50 Tix)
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
        joinDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        roney: 10,
        tix: 50,
        lastTixDate: new Date().toDateString()
    };

    localStorage.setItem("ro06_account", JSON.stringify(newAccount));
    localStorage.setItem("ro06_remembered_creds", JSON.stringify({ username, password }));
    sessionStorage.setItem("ro06_logged_in", "true");

    alert(`Welcome to Ro06, ${username}! You received 10 Roney and 50 Tix!`);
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

        checkDailyTixBonus(savedAccount);
        sessionStorage.setItem("ro06_logged_in", "true");
        unlockSiteForUser(savedAccount);
    } else {
        alert("Incorrect Character Name or Password!");
    }
}

// 4. Unlock Ro06 Profile, Roney & Tix Display, and Discord Server Button
function unlockSiteForUser(account) {
    const authStatus = document.getElementById("AuthStatus");
    if (authStatus) {
        authStatus.innerHTML = `
            <strong>${account.username}</strong> | 
            <span class="CurrencyRoney" title="Roney">R$: ${account.roney}</span> | 
            <span class="CurrencyTix" title="Tix">Tx: ${account.tix}</span> | 
            <a href="#" onclick="logout(); return false;">Logout</a>
        `;
    }

    const loginPanel = document.getElementById("LoginPanel");
    if (loginPanel) {
        const genderColor = account.gender === "Boy" ? "#003399" : "#CC0066";
        loginPanel.innerHTML = `
            <p style="color: green; font-weight: bold; margin-top: 0;">&#10004; Welcome, ${account.username}!</p>
            <div class="CurrencyBox">
                <div><span class="CurrencyRoney">Roney:</span> <strong>${account.roney} R$</strong></div>
                <div><span class="CurrencyTix">Tix:</span> <strong>${account.tix} Tx</strong></div>
            </div>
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

    const clientArea = document.getElementById("ClientDownloadArea");
    if (clientArea) {
        clientArea.innerHTML = `
            <a href="${DISCORD_SERVER_URL}" target="_blank">
                <button class="DiscordButton">Join Discord Server</button>
            </a>
        `;
    }
}

// 5. Logout
function logout() {
    sessionStorage.removeItem("ro06_logged_in");
    window.location.reload();
}
