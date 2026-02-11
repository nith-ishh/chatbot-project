// DOM Elements
const chatHistory = document.getElementById("chatHistory");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const typingIndicator = document.getElementById("typingIndicator");

sendButton.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

async function sendMessage() {
    const messageText = messageInput.value.trim();

    if (!messageText) return;

    addMessage(messageText, "user");

    messageInput.value = "";
    sendButton.disabled = true;

    showTypingIndicator();

    try {

        // ✅ CALL VERCEL BACKEND
        const response = await fetch("/generate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ prompt: messageText })
        });

        const data = await response.json();

        hideTypingIndicator();
        addMessage(data.response, "bot");

    } catch (error) {

        console.error(error);
        hideTypingIndicator();
        addMessage("Error connecting to AI", "bot");

    }

    sendButton.disabled = false;
}

function addMessage(text, sender) {

    const messageDiv = document.createElement("div");
    messageDiv.classList.add("message", `${sender}-message`);

    const time = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });

    messageDiv.innerHTML = `
        <div class="message-content">
            <div class="message-text">${text}</div>
            <div class="message-time">${time}</div>
        </div>
        <div class="message-avatar">
            <i class="fas fa-${sender === "user" ? "user" : "robot"}"></i>
        </div>
    `;

    chatHistory.appendChild(messageDiv);
    chatHistory.scrollTop = chatHistory.scrollHeight;
}

function showTypingIndicator() {
    typingIndicator.style.display = "flex";
}

function hideTypingIndicator() {
    typingIndicator.style.display = "none";
}
