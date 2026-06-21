const socket = io();

const loginContainer = document.getElementById('loginContainer');
const chatContainer = document.getElementById('chatContainer');
const usernameInput = document.getElementById('usernameInput');
const joinBtn = document.getElementById('joinBtn');
const errorMsg = document.getElementById('errorMsg');
const messages = document.getElementById('messages');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const userList = document.getElementById('userList');
const userCount = document.getElementById('userCount');
const typingIndicator = document.getElementById('typingIndicator');

let currentUser = '';
let typingTimeout = null;

joinBtn.addEventListener('click', joinChat);
usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') joinChat();
});

function joinChat() {
    const username = usernameInput.value.trim();
    if (!username) {
        showError('Please enter a username');
        return;
    }
    if (username.length > 20) {
        showError('Username must be less than 20 characters');
        return;
    }

    currentUser = username;
    socket.emit('user-joined', username);
    loginContainer.style.display = 'none';
    chatContainer.style.display = 'block';
    document.title = `Chat - ${username}`;
    messageInput.focus();
}

function showError(message) {
    errorMsg.textContent = message;
    setTimeout(() => {
        errorMsg.textContent = '';
    }, 3000);
}

socket.on('user-connected', (username) => {
    addSystemMessage(`${username} joined the chat`);
});

socket.on('user-disconnected', (username) => {
    addSystemMessage(`${username} left the chat`);
});

socket.on('receive-message', (data) => {
    addMessage(data.username, data.message, data.time);
});

socket.on('user-list', (users) => {
    updateUserList(users);
});

socket.on('user-typing', (data) => {
    if (data.isTyping) {
        typingIndicator.textContent = `${data.username} is typing...`;
    } else {
        typingIndicator.textContent = '';
    }
});

function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;

    socket.emit('send-message', message);
    addMessage('You', message, new Date().toLocaleTimeString(), true);
    messageInput.value = '';
    messageInput.focus();
    socket.emit('typing', false);
}

sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

messageInput.addEventListener('input', () => {
    if (messageInput.value.trim()) {
        socket.emit('typing', true);
        clearTimeout(typingTimeout);
        typingTimeout = setTimeout(() => {
            socket.emit('typing', false);
        }, 1000);
    } else {
        socket.emit('typing', false);
    }
});

function addMessage(username, message, time, isOwn = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isOwn ? 'own' : ''}`;
    
    const usernameSpan = document.createElement('div');
    usernameSpan.className = 'username';
    usernameSpan.textContent = isOwn ? 'You' : username;
    
    const textSpan = document.createElement('div');
    textSpan.className = 'text';
    textSpan.textContent = message;
    
    const timeSpan = document.createElement('div');
    timeSpan.className = 'time';
    timeSpan.textContent = time;
    
    messageDiv.appendChild(usernameSpan);
    messageDiv.appendChild(textSpan);
    messageDiv.appendChild(timeSpan);
    messages.appendChild(messageDiv);
    messages.scrollTop = messages.scrollHeight;
}

function addSystemMessage(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'system-message';
    messageDiv.textContent = text;
    messages.appendChild(messageDiv);
    messages.scrollTop = messages.scrollHeight;
}

function updateUserList(users) {
    userList.innerHTML = '';
    users.forEach(user => {
        const li = document.createElement('li');
        li.textContent = user;
        userList.appendChild(li);
    });
    userCount.textContent = users.length;
}