const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Store connected devices (in memory for this example)
const devices = new Map();

app.use(express.static(path.join(__dirname, 'public')));

// API Endpoint: Receive data from APK (Messages, Emails, etc.)
app.post('/api/data', (req, res) => {
    const { deviceId, type, content } = req.body;
    
    // Save data to memory or database
    if (!devices.has(deviceId)) {
        devices.set(deviceId, []);
    }
    devices.get(deviceId).push({ type, content, timestamp: new Date() });
    
    console.log(`Received ${type} from ${deviceId}`);
    res.json({ status: 'ok' });
});

// WebSocket Connection: Real-time communication
wss.on('connection', (ws, req) => {
    const deviceId = req.url.split('=')[1]; // e.g., /?id=phone123
    if (!deviceId) return ws.close();

    devices.set(deviceId, []); // Initialize storage for this device
    console.log(`Device ${deviceId} connected`);

    // Send existing data to the new connection
    ws.send(JSON.stringify({ type: 'sync', data: devices.get(deviceId) }));

    ws.on('message', (message) => {
        const data = JSON.parse(message);
        
        // If the dashboard sends a command (e.g., "Open Camera")
        if (data.command) {
            console.log(`Command sent to ${deviceId}: ${data.command}`);
            // You can broadcast this to other clients if needed
        }
    });

    ws.on('close', () => {
        console.log(`Device ${deviceId} disconnected`);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Spy Dashboard running on port ${PORT}`);
});
