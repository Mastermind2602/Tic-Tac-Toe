// 1. Import required modules
const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');
const { MongoClient } = require('mongodb');
require('dotenv').config();

// 2. Set up the Express app and HTTP server
const app = express();
const server = http.createServer(app);
const io = new Server(server);

// 3. Define the port
const PORT = process.env.PORT || 3000;
const dbUrl = process.env.DATABASE_URL;
console.log("--- DEBUG ---");
console.log("Connecting with URL:", dbUrl);
console.log("--- END DEBUG ---");
let db;

// 4. Serve our static game files
const staticPath = path.join(__dirname, '..', 'public');
app.use(express.static(staticPath));

// --- 5. NEW: Add Database Connection Function ---
async function connectToDb() {
    try {
        const client = new MongoClient(dbUrl);
        await client.connect();
        console.log('Connected successfully to MongoDB Atlas');
        
        // Use a database named 'tictactoe' and a collection named 'leaderboard'
        db = client.db('tictactoe'); 
    } catch (err) {
        console.error('Failed to connect to database', err);
        process.exit(1); // Exit the app if DB connection fails
    }
}

// 6. Handle Socket.io connections 🌎
let waitingPlayer = null;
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

            // --- NEW: Generate and store player names ---
            const playerX_Name = "Player_" + opponentSocket.id.slice(0, 5);
            const playerO_Name = "Player_" + playerSocket.id.slice(0, 5);

            opponentSocket.playerName = playerX_Name;
            playerSocket.playerName = playerO_Name;

            // Store the gameId on the sockets for later
            playerSocket.gameId = gameId;
            opponentSocket.gameId = gameId;

            // Emit 'gameStart' to both players with their assigned roles
            // Opponent (who was waiting) is 'X'
            opponentSocket.emit('gameStart', {
                symbol: 'X',
                turn: 'X',
                myName: playerX_Name,
                message: 'You are Player X. It is your turn!'
            });

            // Player who just joined is 'O'
            playerSocket.emit('gameStart', {
                symbol: 'O',
                turn: 'X',
                myName: playerO_Name,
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

    // --- NEW: Handle Game Win ---
    socket.on('gameWin', async (data) => {
        // 'data' will be an object like { winner: 'X' }
        // const winnerSymbol = data.winner;
        const winnerName = socket.playerName;
        if (!winnerName || !db) {
            return; // No winner or no DB connection
        }
        
        try {
            // Find the player in the DB and increment their score
            await db.collection('stats').updateOne(
                { player: winnerName }, // The filter (find player 'X' or 'O')
                { 
                    $inc: { wins: 1 }, // The update (increment 'wins' by 1)
                    $set: { player: winnerName } // This sets the name if it's a new player
                },
                { upsert: true } // 'upsert' = Update if exists, Insert if not
            );
            console.log(`Recorded win for ${winnerName}`);
        } catch (err) {
            console.error('Failed to record win', err);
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

// --- 7. NEW: Create Leaderboard API Endpoint ---
// This is a "REST API" endpoint. Our frontend will fetch data from it.
app.get('/api/leaderboard', async (req, res) => {
    try {
        if (!db) {
            return res.status(500).send('Database not connected');
        }
        
        // Find all records in the 'stats' collection
        // Sort them by 'wins' in descending order
        // Limit to the top 10
        const stats = await db.collection('stats').find()
            .sort({ wins: -1 })
            .limit(10)
            .toArray();
            
        res.json(stats); // Send the data back as JSON
    } catch (err) {
        console.error('Failed to fetch leaderboard', err);
        res.status(500).send('Error fetching leaderboard');
    }
});

// --- 8. NEW: Start the Server (with DB) ---
// We first connect to the DB, and *then* start the server
async function startServer() {
    await connectToDb(); // Wait for DB connection
    
    server.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}

// Run the function to start everything
startServer();