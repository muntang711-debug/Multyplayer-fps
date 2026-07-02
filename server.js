// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// public 폴더 안의 파일들을 웹 브라우저에 그대로 노출하도록 설정합니다.
app.use(express.static(path.join(__dirname, 'public')));

// 플레이어가 게임에 접속했을 때 작동하는 구역입니다.
io.on('connection', (socket) => {
    console.log('새로운 플레이어가 접속했습니다. ID:', socket.id);

    // 접속한 플레이어가 창을 닫거나 나갔을 때 작동합니다.
    socket.on('disconnect', () => {
        console.log('플레이어가 나갔습니다. ID:', socket.id);
    });
});

// 3000번 포트에서 서버를 실행합니다.
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`서버가 성공적으로 열렸습니다! http://localhost:${PORT}`);
});