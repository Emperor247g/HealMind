function showAccess(type) {
    const modal = document.getElementById("access-modal");
    const title = document.getElementById("modal-title");
    const description = document.getElementById("modal-description");
    if (type === "login") {
        title.textContent = "Welcome back";
        description.textContent = "Continue your personal healing journey.";
    }
    else {
        title.textContent = "Create your account";
        description.textContent = "A new chapter can begin today";
    }
    modal.classList.remove("hidden");
}
function closeAccess() {
    document.getElementById("access-modal").classList.add("hidden");
}
function startAnonymous() {
    alert("Anonymous access...");
}
document.getElementById("access-modal").addEventListener("click", function (event) {
    if (event.target === this) {
        closeAccess();
    }
});
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeAccess();
    }
});