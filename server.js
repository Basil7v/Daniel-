// server.js (Node.js + Express + ws)
const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
    console.log('Device connected');
    
    ws.on('message', (message) => {
        const msg = JSON.parse(message);
        if(msg.type === 'screenshot') {
            // Broadcast to admin dashboard
            broadcast(`{"type":"img","data":"${msg.data}"}`);
        }
        if(msg.command) {
            // Forward clicks back to device
            ws.send(JSON.stringify({ command: msg.command }));
        }
    });
});

function broadcast(data) {
    wss.clients.forEach(client => {
        if (client.readyState === 1) client.send(data);
    });
}

server.listen(3000, () => console.log('Spy Server Running'));
