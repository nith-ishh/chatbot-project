<<<<<<< HEAD
// DOM Elements
const chatHistory = document.getElementById("chatHistory");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const typingIndicator = document.getElementById("typingIndicator");

// Send button click
sendButton.addEventListener("click", sendMessage);

// Enter key support
messageInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

function sendMessage() {
    const messageText = messageInput.value.trim();

    if (!messageText) return;

    addMessage(messageText, "user");

    messageInput.value = "";
    sendButton.disabled = true;

    showTypingIndicator();

    // 🔥 Send message to Flask backend
    fetch("http://127.0.0.1:5000/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: messageText })
    })
        .then(response => response.json())
        .then(data => {
            hideTypingIndicator();
            addMessage(data.reply, "bot");
            sendButton.disabled = false;
        })
        .catch(error => {
            console.error(error);
            hideTypingIndicator();
            addMessage("Error connecting to AI", "bot");
            sendButton.disabled = false;
        });
}

// Add message bubble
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

// Typing indicator
function showTypingIndicator() {
    typingIndicator.style.display = "flex";
}

function hideTypingIndicator() {
    typingIndicator.style.display = "none";
}
=======
// DOM Elements
const chatHistory = document.getElementById("chatHistory");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const typingIndicator = document.getElementById("typingIndicator");

// Send button click
sendButton.addEventListener("click", sendMessage);

// Enter key support
messageInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

function sendMessage() {
    const messageText = messageInput.value.trim();

    if (!messageText) return;

    addMessage(messageText, "user");

    messageInput.value = "";
    sendButton.disabled = true;

    showTypingIndicator();

    // 🔥 Send message to Flask backend
    fetch("http://127.0.0.1:5000/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: messageText })
    })
        .then(response => response.json())
        .then(data => {
            hideTypingIndicator();
            addMessage(data.reply, "bot");
            sendButton.disabled = false;
        })
        .catch(error => {
            console.error(error);
            hideTypingIndicator();
            addMessage("Error connecting to AI", "bot");
            sendButton.disabled = false;
        });
}

// Add message bubble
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

// Typing indicator
function showTypingIndicator() {
    typingIndicator.style.display = "flex";
}

function hideTypingIndicator() {
    typingIndicator.style.display = "none";
}
>>>>>>> ec60c280c142a2ad703f0a72263fb029d7de6f61
