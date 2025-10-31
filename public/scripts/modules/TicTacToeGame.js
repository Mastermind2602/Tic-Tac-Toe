// Import all our new classes
import { Board } from './Board.js';
import { Player, AIPlayer } from './Player.js';
import { GameUI } from './GameUI.js';
import { NetworkManager } from './NetworkManager.js';

// This is the main "controller" class for the game
export class TicTacToeGame {
    constructor() {
        // --- 1. Get Game Mode ---
        const params = new URLSearchParams(window.location.search);
        this.gameMode = params.get('mode') || 'pvp';

        // --- 2. Create Components ---
        this.board = new Board();
        // Pass the gameMode to the UI
        this.ui = new GameUI(this.gameMode, this.handleCellClick.bind(this), this.resetGame.bind(this));
        
        // --- 3. Create Players ---
        this.playerX = new Player("X");
        // AIPlayer is only created if gameMode is 'pva'
        this.playerO = (this.gameMode === 'pva') ? new AIPlayer("O") : new Player("O");

        // --- 4. Set Initial State ---
        this.startingPlayerSymbol = "X";
        this.currentPlayer = this.playerX;
        this.isgameover = false;
        
        // --- 5. NEW: Handle Online Mode Setup ---
        this.network = null;
        this.mySymbol = null; // In online mode, this is 'X' or 'O'

        if (this.gameMode === 'pvo') {
            this.setupOnlineGame();
        } else {
            // For local games, just update the UI
            this.ui.updateTurnInfo(`Turn for ${this.currentPlayer.symbol}`);
        }
    }

    // --- NEW: Online Game Setup ---
    setupOnlineGame() {
        this.ui.updateTurnInfo("Connecting to server...");
        this.ui.hideResetButton(); // Hide reset button in online mode

        // Create the network callbacks
        const callbacks = {
            onGameStart: this.onGameStart.bind(this),
            onUpdateBoard: this.onUpdateBoard.bind(this),
            onOpponentLeft: this.onOpponentLeft.bind(this),
            onGameError: this.onGameError.bind(this)
        };
        
        this.network = new NetworkManager(callbacks);
        this.network.findGame(); // Tell the server we're ready
    }

    // --- Main Game Loop: Fired by UI click ---
    handleCellClick(index) {
        // --- NEW: Online "Is it my turn?" check ---
        if (this.gameMode === 'pvo' && this.currentPlayer.symbol !== this.mySymbol) {
            return; // Not your turn!
        }

        if (this.isgameover || this.board.state[index] !== "") {
            return; // Do nothing if game is over or cell is taken
        }

        // 1. Make the move on the board
        this.board.makeMove(index, this.currentPlayer.symbol);
        this.ui.updateCell(index, this.currentPlayer.symbol);

        // Send move to server if online
        if (this.gameMode === 'pvo') {
            this.network.sendMove(index);
        }

        // 2. Check for game over
        if (this.checkGameState()) {
            return; // If game ended, stop here
        }

        // 3. Switch to the next turn
        this.nextTurn();
    }

    nextTurn() {
        // Toggle the current player
        this.currentPlayer = (this.currentPlayer.symbol === "X") ? this.playerO : this.playerX;
        this.ui.updateTurnInfo(`Turn for ${this.currentPlayer.symbol}`);

        // If it's the AI's turn, make it move
        if (this.gameMode === 'pva' && this.currentPlayer.symbol === "O" && !this.isgameover) {
            this.ui.updateTurnInfo("AI is thinking...");
            
            // Add a small delay for realism
            setTimeout(() => {
                const aiMove = this.playerO.findBestMove([...this.board.state]); // Pass a copy
                this.handleCellClick(aiMove);
            }, 700);
        }
    }

    // Checks game state and updates UI if game is over
    checkGameState() {
        const gameState = this.board.checkGameState();
        
        if (gameState === "ongoing") {
            return false;
        }

        this.isgameover = true;
        let message = "";

        if (gameState === "draw") {
            message = "It's a Draw!";
        } else {
            // We have a winner
            let winnerName = "";
            if (this.gameMode === 'pvp') {
                winnerName = `Player ${gameState}`;
            } else {
                winnerName = (gameState === 'X') ? 'Player' : 'AI';
            }
            message = `${winnerName} Wins!`;
        }

        this.ui.showGameOver(message);
        return true;
    }

    // --- Reset Logic: Only for local games ---
    resetGame() {
        this.board.reset();
        this.startingPlayerSymbol = (this.startingPlayerSymbol === "X") ? "O" : "X";
        this.currentPlayer = (this.startingPlayerSymbol === "X") ? this.playerX : this.playerO;
        this.isgameover = false;
        
        this.ui.hideGameOver();
        this.ui.clearBoard();
        this.ui.updateTurnInfo(`Turn for ${this.currentPlayer.symbol}`);
        
        if (this.gameMode === 'pva' && this.currentPlayer.symbol === "O") {
            this.ui.updateTurnInfo("AI is thinking...");
            setTimeout(() => {
                const aiMove = this.playerO.findBestMove([...this.board.state]);
                this.handleCellClick(aiMove);
            }, 700);
        }
    }

    // --- NEW: METHODS FOR NETWORK EVENTS ---

    /**
     * Server told us the game is starting
     * @param {object} data - { symbol: 'X' or 'O', turn: 'X', message: '...' }
     */
    onGameStart(data) {
        this.mySymbol = data.symbol; // Store our symbol
        this.currentPlayer = (data.turn === 'X') ? this.playerX : this.playerO;
        this.ui.updateTurnInfo(data.message);
    }

    /**
     * Server told us the opponent made a move
     * @param {object} data - { index: 0-8 }
     */
    onUpdateBoard(data) {
        if (this.isgameover) return;

        // 1. Make the opponent's move on the board
        this.board.makeMove(data.index, this.currentPlayer.symbol);
        this.ui.updateCell(data.index, this.currentPlayer.symbol);

        // 2. Check for game over
        if (this.checkGameState()) {
            return;
        }

        // 3. Switch to our turn
        this.nextTurn();
    }

    /**
     * Server told us the opponent left
     */
    onOpponentLeft() {
        if (!this.isgameover) {
            this.isgameover = true;
            this.ui.showGameOver("Opponent disconnected. You win!");
        }
    }

    /**
     * Server sent an error or info message
     * @param {string} message - e.g., "Waiting for an opponent..."
     */
    onGameError(message) {
        this.ui.updateTurnInfo(message);
    }
}