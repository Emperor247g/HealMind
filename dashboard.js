async function loadDashboard() {
    if (!window.supabaseClient) {
        window.location.replace("index.html");
        return;
    }
    const { data, error } = await window.supabaseClient.auth.getSession();
    if (error || !data.session) {
        window.location.replace("index.html");
        return;
    }
    const user = data.session.user;
    const welcome = document.getElementById("welcome-title");
    const status = document.getElementById("account-status");
    welcome.textContent = "Welcome to your safe space.";
    status.textContent = user.is_anonymous
        ? "You are using a private anonymous session"
        : "You are signed in to your personal recovery space";
}
const moodOptions = document.querySelectorAll(".mood-option");
const moodFeedback = document.getElementById("mood-feedback");
moodOptions.forEach(button => {
    button.addEventListener("click", () => {
        moodOptions.forEach(item => item.classList.remove("selected"));
        button.classList.add("selected");
        const mood = button.dataset.mood;
        moodFeedback.textContent = "Thank you for checking in. You selected: " + mood + ". You do not need to explain this feeling.";
    });
});
document.getElementById("skip-mood").addEventListener("click", () => {
    moodOptions.forEach(item => item.classList.remove("selected"));
    moodFeedback.textContent = "That's completely okay. You don't have to share anything.";
});
const chatPanel = document.getElementById("chat-panel");
document.getElementById("open-chat").addEventListener("click", () => {
    chatPanel.classList.remove("hidden");
});
document.getElementById("close-chat").addEventListener("click", () => {
    chatPanel.classList.add("hidden");

});
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");
const sendButton = document.getElementById("send-message");
function addChatMessage(message, sender) {
    const messageElement = document.createElement("p");
    messageElement.className = sender + "-message";
    messageElement.textContent = message;
    chatMessages.appendChild(messageElement);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}
chatForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const message = chatInput.value.trim();
    if (!message) {
        return;
    }
    addChatMessage(message, "user");
    chatInput.value = "";
    sendButton.disabled = true;
    sendButton.textContent = "Sending...";
    const typingIndicator = document.createElement("div");
    typingIndicator.className = "typing-indicator";
    typingIndicator.textContent = "HealMind AI is responding...";
    chatMessages.appendChild(typingIndicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    try {
        const response = await fetch("http://127.0.0.1:5000/chat",
            {
                method: "POST",
                headers:
                {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: message
                })
            }
        );
        const data = await response.json();
        if (!response.ok) {
            throw new Error(
                data.error || "Unable to process your message."
            );
        }
        if (typeof data.reply !== "string") {
            throw new Error("The server returned an invalid response.");
        }
        typingIndicator.remove();
        addChatMessage(data.reply, "assistant");
    }
    catch (error) {
        console.error("HealMind chat error: ", error);
        typingIndicator.remove();
        addChatMessage
            (
                "I'm having trouble connecting right now. Please try again shortly.", "assistant"
            );
    }
    finally {
        sendButton.disabled = false;
        sendButton.textContent = "Send";
        chatInput.focus();
    }
});
const exerciseMessages = {
    grounding: "Exploring gentle grounding techniques at your own pace.",
    "self-compassion": "You deserve kindness. You are not responsible for another person's decision to assault you.",
    boundaries: "You have the right to personal boundaries. You can decide what feels comfortable for you.",
    confidence: "Your experiences do not determine your worth.",
    emotions: "There is no correct way to feel after a difficult situation.",
    "daily-life": "Small everyday activities can be meaningful. Choose what feels manageable"
};
document.querySelectorAll("[data-feature]").forEach(button => {
    button.addEventListener("click", () => {
        const feature = button.dataset.feature;
        alert(
            exerciseMessages[feature] || "This recovery activity is coming soon."
        );
    });
});
document.getElementById("support-info").addEventListener("click", () => {
    alert("HealMind AI will provide verified professional " + "support resources and referral information in a later stage.");
});
document.getElementById("logout").addEventListener("click", async () => {
    if (!window.supabaseClient) {
        window.location.replace("index.html");
        return;
    }
    const { error } = await window.supabaseClient.auth.signOut();
    if (error) {
        alert("Unable to log out: " + error.message);
        return;
    }
    window.location.replace("index.html");
});
if (window.supabaseClient) {
    window.supabaseClient.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT") {
            window.location.replace("index.html");
        }
    });
}
loadDashboard();