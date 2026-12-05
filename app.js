// =========================================================
// CONFIGURATION - Paste your Discord Client ID & Worker URL
// =========================================================
const DISCORD_CLIENT_ID = "1578887949842386954";
const BACKEND_VERIFY_URL = "https://workers.dev";
const DISCORD_INVITE_URL = "https://discord.gg/EaJGvYf3Qy";

// Automatically grabs your exact GitHub Pages URL (e.g., https://github.io)
const CURRENT_PAGE_URL = window.location.origin + window.location.pathname;

// 1. Redirect user to Discord OAuth2
function loginWithDiscord() {
    if (DISCORD_CLIENT_ID === "PASTE_YOUR_DISCORD_CLIENT_ID_HERE" || !DISCORD_CLIENT_ID) {
        alert("Setup incomplete: Please add your Discord Application Client ID inside app.js first!");
        return;
    }

    const encodedRedirect = encodeURIComponent(CURRENT_PAGE_URL);
    const oauthUrl = `https://discord.com{DISCORD_CLIENT_ID}&redirect_uri=${encodedRedirect}&response_type=code&scope=identify%20guilds`;
    window.location.href = oauthUrl;
}

// 2. Run on page load to check login status or handle Discord redirect
window.addEventListener("DOMContentLoaded", async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get("code");

    // Check if user is already verified in localStorage
    const savedUser = JSON.parse(localStorage.getItem("ro06_user"));
    if (savedUser && savedUser.inServer) {
        unlockSiteForUser(savedUser);
        return;
    }

    // Handle return from Discord OAuth2
    if (code) {
        // Remove ?code= from the browser address bar
        window.history.replaceState({}, document.title, window.location.pathname);

        const authStatus = document.getElementById("AuthStatus");
        if (authStatus) {
            authStatus.innerText = "Checking Discord server...";
        }

        try {
            const response = await fetch(BACKEND_VERIFY_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    code: code,
                    redirect_uri: CURRENT_PAGE_URL
                })
            });

            const data = await response.json();

            if (data.inServer) {
                localStorage.setItem("ro06_user", JSON.stringify(data));
                unlockSiteForUser(data);
            } else {
                alert("Account creation failed: You are NOT in the Ro06 Discord server! Join discord.gg/EaJGvYf3Qy first.");
                if (authStatus) {
                    authStatus.innerHTML = `<a href="#" onclick="loginWithDiscord(); return false;">Retry Discord Login</a>`;
                }
            }
        } catch (err) {
            console.error("Verification error:", err);
            alert("Could not reach the verification backend. Make sure your Cloudflare Worker URL is set in app.js.");
            if (authStatus) {
                authStatus.innerHTML = `<a href="#" onclick="loginWithDiscord(); return false;">Login via Discord</a>`;
            }
        }
    }
});

// 3. Unlock Ro06 Account, Discord Client Link, and .rbxl Downloads
function unlockSiteForUser(user) {
    // Update top header bar
    const authStatus = document.getElementById("AuthStatus");
    if (authStatus) {
        authStatus.innerHTML = `Welcome, <strong>${user.username}</strong>! (<a href="#" onclick="logout(); return false;">Logout</a>)`;
    }

    // Update Account Box on index.html
    const accountPanel = document.getElementById("AccountPanel");
    if (accountPanel) {
        accountPanel.innerHTML = `
            <p style="color: green; font-weight: bold;">&#10004; Ro06 Account Active!</p>
            <p><strong>Player:</strong> ${user.username}</p>
            <p><strong>Discord ID:</strong> ${user.id}</p>
            <p class="SmallLink">Verified member of the Ro06 Discord server.</p>
        `;
    }

    // Point 2007 Studio box to your Discord server instead of a ZIP file
    const clientArea = document.getElementById("ClientDownloadArea");
    if (clientArea) {
        clientArea.innerHTML = `
            <a href="${DISCORD_INVITE_URL}" target="_blank">
                <button class="DiscordButton">Get 2007 Studio in Discord</button>
            </a>
        `;
    }

    // Hide warning banner on games.html
    const warning = document.getElementById("GamesWarning");
    if (warning) {
        warning.style.display = "none";
    }

    // Unlock all .rbxl map buttons on games.html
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

// 4. Logout function
function logout() {
    localStorage.removeItem("ro06_user");
    window.location.reload();
}
