// server.js (Node.js + Express + ws)
const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });
app.get('/', (req, res) => {
    res.send('WebSocket Server is Running Successfully!');
});

wss.on('connection', (ws) => {
    console.log('Device connected');
    
    ws.on('message', (message) => {
        try {
    const data = JSON.parse(message.toString());

    if (data.type === 'ping') {
        ws.send(JSON.stringify({
            type: 'pong',
            message: 'Connection successful!'
        }));
        return;
    }
} catch (error) {
    console.log('Invalid test message');
        }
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

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Server Running on Port ${PORT}`);
});
