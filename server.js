const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const users = {};

io.on('connection', (socket) => {
    console.log('New user connected:', socket.id);

    socket.on('user-joined', (username) => {
        users[socket.id] = username;
        socket.broadcast.emit('user-connected', username);
        io.emit('user-list', Object.values(users));
        console.log(`${username} joined the chat`);
    });

    socket.on('send-message', (message) => {
        const username = users[socket.id];
        io.emit('receive-message', {
            username: username,
            message: message,
            time: new Date().toLocaleTimeString()
        });
    });

    socket.on('typing', (isTyping) => {
        const username = users[socket.id];
        if (username) {
            socket.broadcast.emit('user-typing', {
                username: username,
                isTyping: isTyping
            });
        }
    });

    socket.on('disconnect', () => {
        const username = users[socket.id];
        if (username) {
            delete users[socket.id];
            io.emit('user-disconnected', username);
            io.emit('user-list', Object.values(users));
            console.log(`${username} disconnected`);
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});