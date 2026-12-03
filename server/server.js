const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Serve the HTML control panel
app.use(express.static('public'));

let clients = []; // Array of connected WebSocket clients

wss.on('connection', (ws) => {
    console.log('Client connected');
    clients.push(ws);

    ws.on('message', (message) => {
        // Check if the message is a video frame (Buffer) or JSON
        if (Buffer.isBuffer(message)) {
            // It's a video frame from the phone
            // Broadcast to all other clients (your PC)
            clients.forEach(client => {
                if (client !== ws && client.readyState === 1) {
                    client.send(message);
                }
            });
        } else {
            // It's a JSON command (like clicks)
            const data = JSON.parse(message.toString());
            
            if (data.type === 'click') {
                // Send click from PC to Phone
                // Note: In this setup, the phone is also a client, so we broadcast clicks too
                clients.forEach(client => {
                    if (client !== ws && client.readyState === 1) {
                        client.send(JSON.stringify(data));
                    }
                });
            }
        }
    });

    ws.on('close', () => {
        console.log('Client disconnected');
        clients = clients.filter(c => c !== ws);
    });
});

server.listen(8080, () => {
    console.log('Spy Server running on port 8080');
});
