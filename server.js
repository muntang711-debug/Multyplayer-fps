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

// 모든 접속한 플레이어들의 실시간 위치 및 색상 데이터를 저장할 객체
const players = {};

// 플레이어가 게임에 접속했을 때 작동하는 구역입니다.
io.on('connection', (socket) => {
    console.log('새로운 플레이어가 접속했습니다. ID:', socket.id);

    // 새로운 플레이어의 초기 데이터(위치, 고유 색상 등)를 생성합니다.
    players[socket.id] = {
        id: socket.id,
        x: 0,
        y: 2,
        z: 0,
        color: Math.random() * 0xffffff // 플레이어마다 무작위 색상 부여
    };

    // 1. 새로 접속한 플레이어에게 기존에 먼저 들어와 있던 다른 플레이어들의 정보를 보냅니다.
    socket.emit('currentPlayers', players);

    // 2. 이미 접속해 있던 기존 플레이어들에게 새로운 플레이어가 들어왔다고 알립니다.
    socket.broadcast.emit('newPlayer', players[socket.id]);

    // 3. 플레이어가 키보드로 움직일 때 브라우저가 보내오는 위치 데이터를 받아 처리합니다.
    socket.on('playerMovement', (movementData) => {
        if (players[socket.id]) {
            players[socket.id].x = movementData.x;
            players[socket.id].y = movementData.y;
            players[socket.id].z = movementData.z;
            
            // 나를 제외한 다른 모든 플레이어들에게 나의 바뀐 위치를 실시간으로 전송합니다.
            socket.broadcast.emit('playerMoved', players[socket.id]);
        }
    });

    // 접속한 플레이어가 창을 닫거나 나갔을 때 작동합니다.
    socket.on('disconnect', () => {
        console.log('플레이어가 나갔습니다. ID:', socket.id);
        
        // 서버 저장소에서 해당 플레이어 데이터를 삭제합니다.
        delete players[socket.id];
        
        // 다른 플레이어들에게 누군가 나갔음을 알려 화면에서 캐릭터를 지우도록 합니다.
        io.emit('playerDisconnected', socket.id);
    });
});

// 3000번 포트에서 서버를 실행합니다.
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`서버가 성공적으로 열렸습니다! http://localhost:${PORT}`);
});