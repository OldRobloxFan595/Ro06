window.addEventListener("DOMContentLoaded", function() {
    var savedAccount = JSON.parse(localStorage.getItem("ro06_account"));
    var isMobileLoggedIn = sessionStorage.getItem("ro06_mobile_logged_in") === "true";
    if (savedAccount && isMobileLoggedIn) {
        showMobileProfile(savedAccount);
    } else {
        document.getElementById("MobileLoggedOut").style.display = "block";
        if (savedAccount) {
            document.getElementById("mLoginUser").value = savedAccount.username;
        }
    }
});
function handleMobileLogin(event) {
    event.preventDefault();
    var user = document.getElementById("mLoginUser").value.trim();
    var pass = document.getElementById("mLoginPass").value;
    var savedAccount = JSON.parse(localStorage.getItem("ro06_account"));
    if (savedAccount && user.toLowerCase() === savedAccount.username.toLowerCase() && pass === savedAccount.password) {
        sessionStorage.setItem("ro06_mobile_logged_in", "true");
        showMobileProfile(savedAccount);
    } else {
        alert("Invalid Character Name or Password (make sure your account was created on this device).");
    }
}
function showMobileProfile(account) {
    document.getElementById("MobileLoggedOut").style.display = "none";
    document.getElementById("MobileLoggedIn").style.display = "block";
    document.getElementById("mUsername").textContent = account.username;
    document.getElementById("mGender").textContent = account.gender;
    document.getElementById("mBirthday").textContent = account.birthday;
    document.getElementById("mRoney").textContent = (account.roney !== undefined ? account.roney : 10) + " R$";
    document.getElementById("mTix").textContent = (account.tix !== undefined ? account.tix : 50) + " Tx";
}
function mobileLogout() {
    sessionStorage.removeItem("ro06_mobile_logged_in");
    window.location.reload();
}
function switchMobileTab(tabName, el) {
    var tabs = document.querySelectorAll(".iOSTab");
    for (var i = 0; i < tabs.length; i++) {
        tabs[i].classList.remove("active");
    }
    var sections = document.querySelectorAll(".TabSection");
    for (var j = 0; j < sections.length; j++) {
        sections[j].classList.remove("active");
    }
    el.classList.add("active");
    document.getElementById("tab-" + tabName).classList.add("active");
}
