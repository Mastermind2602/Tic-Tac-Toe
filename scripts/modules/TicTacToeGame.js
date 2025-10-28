// Import all our new classes
import { Board } from './Board.js';
import { Player, AIPlayer } from './Player.js';
import { GameUI } from './GameUI.js';

// This is the main "controller" class for the game
export class TicTacToeGame {
    constructor() {
        // --- 1. Get Game Mode ---
        const params = new URLSearchParams(window.location.search);
        this.gameMode = params.get('mode') === 'pva' ? 'pva' : 'pvp';

        // --- 2. Create Components ---
        this.board = new Board();
        // Pass the *bound* methods to the UI
        this.ui = new GameUI(this.handleCellClick.bind(this), this.resetGame.bind(this));
        
        // --- 3. Create Players ---
        this.playerX = new Player("X");
        this.playerO = (this.gameMode === 'pvp') ? new Player("O") : new AIPlayer("O");

        // --- 4. Set Initial State ---
        this.startingPlayerSymbol = "X";
        this.currentPlayer = this.playerX;
        this.isgameover = false;

        this.ui.updateTurnInfo(`Turn for ${this.currentPlayer.symbol}`);
    }

    // --- Main Game Loop: Fired by UI click ---
    handleCellClick(index) {
        if (this.isgameover || this.board.state[index] !== "") {
            return; // Do nothing if game is over or cell is taken
        }

        // 1. Make the move on the board
        this.board.makeMove(index, this.currentPlayer.symbol);
        this.ui.updateCell(index, this.currentPlayer.symbol);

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

    // --- Reset Logic: Fired by UI click ---
    resetGame() {
        // 1. Reset logical board
        this.board.reset();

        // 2. Alternate the starting player
        this.startingPlayerSymbol = (this.startingPlayerSymbol === "X") ? "O" : "X";
        this.currentPlayer = (this.startingPlayerSymbol === "X") ? this.playerX : this.playerO;

        // 3. Reset game state
        this.isgameover = false;
        
        // 4. Reset the UI
        this.ui.hideGameOver();
        this.ui.clearBoard();
        this.ui.updateTurnInfo(`Turn for ${this.currentPlayer.symbol}`);
        
        // 5. If AI starts, make it move
        if (this.gameMode === 'pva' && this.currentPlayer.symbol === "O") {
            this.ui.updateTurnInfo("AI is thinking...");
            setTimeout(() => {
                const aiMove = this.playerO.findBestMove([...this.board.state]);
                this.handleCellClick(aiMove);
            }, 700);
        }
    }
}