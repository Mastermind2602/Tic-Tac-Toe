// 1. Import required modules
const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');

// 2. Set up the Express app and HTTP server
const app = express();
const server = http.createServer(app);
const io = new Server(server);

// 3. Define the port
const PORT = process.env.PORT || 3000;

// 4. Serve our static game files
const staticPath = path.join(__dirname, '..', 'public');
app.use(express.static(staticPath));

// --- 5. NEW: Add Server State ---
let waitingPlayer = null;

// 6. Handle Socket.io connections 🌎
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // --- NEW: Handle 'findGame' event ---
    socket.on('findGame', () => {
        console.log(`User ${socket.id} is looking for a game.`);
        
        // Store the current socket in a closure
        const playerSocket = socket;

        if (waitingPlayer) {
            // --- Pair found! ---
            const opponentSocket = waitingPlayer;
            waitingPlayer = null; // Clear the waiting spot

            // Create a unique game room ID
            const gameId = `game_${playerSocket.id}_${opponentSocket.id}`;

            // Join both players to the room
            playerSocket.join(gameId);
            opponentSocket.join(gameId);

            // Store the gameId on the sockets for later
            playerSocket.gameId = gameId;
            opponentSocket.gameId = gameId;

            // Emit 'gameStart' to both players with their assigned roles
            // Opponent (who was waiting) is 'X'
            opponentSocket.emit('gameStart', {
                symbol: 'X',
                turn: 'X', // X always starts
                message: 'You are Player X. It is your turn!'
            });

            // Player who just joined is 'O'
            playerSocket.emit('gameStart', {
                symbol: 'O',
                turn: 'X', // X always starts
                message: 'You are Player O. Waiting for X to move.'
            });

            console.log(`Game started: ${gameId}`);

        } else {
            // --- No pair found, this player must wait ---
            waitingPlayer = playerSocket;
            playerSocket.emit('gameError', 'Waiting for an opponent...');
            console.log(`User ${socket.id} is waiting.`);
        }
    });

    // --- NEW: Handle 'makeMove' event ---
    socket.on('makeMove', (data) => {
        console.log(`User ${socket.id} made a move:`, data);
        
        // Make sure the player is in a game
        if (socket.gameId) {
            // Broadcast the move to the *other* player in the room
            // 'broadcast' sends to everyone in the room *except* the sender
            socket.broadcast.to(socket.gameId).emit('opponentMove', data);
        }
    });

    // --- NEW: Handle disconnections ---
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);

        // Check if the disconnected user was the one waiting
        if (waitingPlayer === socket) {
            waitingPlayer = null;
            console.log('Waiting player disconnected.');
        }

        // Check if the user was in a game
        if (socket.gameId) {
            // Tell the *other* player their opponent left
            socket.broadcast.to(socket.gameId).emit('opponentLeft');
            console.log(`Notifying game ${socket.gameId} that opponent left.`);
            // Note: We're not cleaning up the room here, but for a real
            // project, you'd have both players leave the room.
        }
    });
});

// 7. Start the server
server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});