async function loadDashboard() {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error || !data.session) {
        window.location.replace("index.html");
        return;
    }
    const user = data.session.user;
    document.getElementById("account-status").textContent = user.is_anonymous
        ? "You are using a private anonymous session"
        : "You are signed in with your registered account";
}
document.getElementById("logout").addEventListener("click", async function () {
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
        alert("Unable to log out: " + error.message);
        return;
    }
    window.location.replace("index.html");
});
loadDashboard();
supabaseClient.auth.onAuthStateChange((event, session) => {
    if (!session && event === "SIGNED_OUT") {
        window.location.replace("index.html");
    }
});