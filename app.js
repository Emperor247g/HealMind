function showAccess(type) {
    const modal = document.getElementById("access-modal");
    const title = document.getElementById("modal-title");
    const description = document.getElementById("modal-description");
    const submit = document.getElementById("auth-submit");
    const password = document.getElementById("auth-password");
    const isLogin = type === "login";
    title.textContent = isLogin
        ? "Welcome back"
        : "Create your account";
    description.textContent = isLogin
        ? "Continue your your healing journey."
        : "Take your first step towards a beginning.";
    submit.textContent = isLogin
        ? "Log in"
        : "Create account";
    password.autocomplete = isLogin
        ? "current-password"
        : "new-password";
    document.getElementById("auth-form").dataset.mode = type;
    document.getElementById("auth-message").textContent = "";
    modal.classList.remove("hidden");
}
function closeAccess() {
    document.getElementById("access-modal").classList.add("hidden");
}
async function startAnonymous() {
    try {
        if (typeof supabaseClient === "undefined") {
            throw new Error("Authentication service failed to load. Please refresh and try again.");
        }
        const { data, error } = await supabaseClient.auth.signInAnonymously();
        if (error) throw error;
        window.location.href = "dashboard.html";
    }
    catch (error) {
        alert("Unable to start your private session: " + error.message);
    }
}
document.getElementById("auth-form").addEventListener
    (
        "submit",
        async function (event) {
            event.preventDefault();
            const mode = this.dataset.mode;
            const email = document.getElementById("auth-email").value.trim();
            const password = document.getElementById("auth-password").value;
            const message = document.getElementById("auth-message");
            const submit = document.getElementById("auth-submit");
            message.textContent = "";
            submit.disabled = true;
            submit.textContent = "Please wait...";
            try {
                if (typeof supabaseClient === "undefined") {
                    throw new Error("Authentication service failed to load. Please refresh and try again.");
                }
                if (mode === "register") {
                    const { data, error } = await supabaseClient.auth.signUp({
                        email,
                        password,
                        options: {
                            emailRedirectTo:
                                window.location.origin + "/dashboard.html"
                        }
                    });
                    if (error) throw error;
                    if (data.session) {
                        window.location.href = "dashboard.html";
                        return;
                    }
                    message.textContent = "Account created. Check your email to confirm your account.";
                }
                else {
                    const { error } = await supabaseClient.auth.signInWithPassword({
                        email,
                        password
                    });
                    if (error) throw error;
                    window.location.href = "dashboard.html";
                    return;
                }
            }
            catch (error) {
                message.textContent = error.message;
            }
            finally {
                submit.disabled = false;
                submit.textContent = mode === "login"
                    ? "Log in"
                    : "Create account";
            }
        }
    );
document.getElementById("access-modal").addEventListener
    (
        "click",
        function (event) {
            if (event.target === this) closeAccess();
        }
    );
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeAccess();
});