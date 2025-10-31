# 🎮 Tic-Tac-Toe: Full-Stack AI & Multiplayer

This is a comprehensive, full-stack Tic-Tac-Toe application that goes beyond a simple frontend game. It features a unit-tested, unbeatable Minimax AI, real-time online multiplayer, and a persistent leaderboard.

<!-- **[Link to Your Deployed Game on Render]** <-- _(Add your link here when you deploy!)_ -->

---

## ✨ Features

* **3 Game Modes:**
    * **Player vs. Player:** Classic local multiplayer.
    * **Player vs. AI:** Play against an unbeatable Minimax algorithm.
    * **Player vs. Online:** Play against another person in real-time over the internet.
* **Persistent Leaderboard:** All online game wins are recorded in a cloud database and displayed on a Top 10 leaderboard.
* **Real-Time Multiplayer:** Uses a Node.js and Socket.io backend to handle matchmaking and relay moves instantly.
* **Modular Code:** The project is split into a `public/` frontend and a `server/` backend, with a clean, object-oriented, module-based design.
* **Unit Tested:** The core game logic and AI are validated by a Jest unit test suite to ensure they are bug-free.

---

## 🛠️ Technical Architecture

This project is a full-stack application with three main components:

1.  **Frontend (`/public`):** A static "client" built with vanilla HTML, CSS, and JavaScript (using ES Modules). It handles all the rendering, UI, and game logic for a single player.

2.  **Backend (`/server`):** A Node.js server built with **Express** and **Socket.io**.
    * **Express** serves the static frontend files and provides a REST API endpoint (`/api/leaderboard`).
    * **Socket.io** provides a real-time, event-based connection for the online multiplayer, handling matchmaking and broadcasting moves between two players.

3.  **Database (MongoDB Atlas):** A cloud-based, NoSQL database. It's used to store player stats for the persistent leaderboard. The Node.js server communicates with it using the `mongodb` driver.

---

## 🚀 How to Run Locally

To get this project running on your own machine, follow these steps.

### Prerequisites

* [Node.js](https://nodejs.org/) (which includes npm)
* A free [MongoDB Atlas](https://cloud.mongodb.com/) account for the database.

### 1. Clone & Install Dependencies

First, clone the repository and install all the `npm` packages for both the root (for testing) and the server (for running).

```bash
# Clone the repository
git clone [YOUR_REPOSITORY_LINK_HERE]
cd Tic-Tac-Toe

# Install root dependencies (for Jest)
npm install

# Install server dependencies
cd server
npm install
cd ..
```

### 2. Set Up Environment Variables
* **The server needs a secret key to connect to your MongoDB database.**
    * Create a new file in the /server folder named .env
    * Go to your MongoDB Atlas dashboard and get your Connection String.
    * Add the connection string to your .env file, creating a database user with read/write access.

File: `/server/.env`

### Replace with your own MongoDB connection string
```bash
DATABASE_URL="mongodb+srv://YOUR_USER:YOUR_PASSWORD@your_cluster.mongodb.net/tictactoe?appName=Cluster0&authSource=admin"
```

### 3. Run the Server
With the dependencies and .env file in place, you can start the server.

```Bash
# From the /server folder
cd server
node server.js

# Your server should now be running at http://localhost:3000
```

### 4. Run the Unit Tests
You can validate all game logic and AI code by running the test suite.

```Bash
# From the root "Tic-Tac-Toe" folder
npm test
```
---