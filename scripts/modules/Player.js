// This class represents a basic player
export class Player {
    constructor(symbol) {
        this.symbol = symbol;
    }
}

// The AIPlayer extends the base Player
export class AIPlayer extends Player {
    constructor(symbol) {
        super(symbol);
    }

    // Main function for the AI to find its move
    findBestMove(boardState) {
        // 1. Check if AI can win
        for (let i = 0; i < 9; i++) {
            if (boardState[i] === "") {
                boardState[i] = this.symbol; // Test move
                if (this.isWinning(boardState, this.symbol)) {
                    boardState[i] = ""; // Undo
                    return i;
                }
                boardState[i] = ""; // Undo
            }
        }

        // 2. Check if Player can win (and block)
        const playerSymbol = this.symbol === "X" ? "O" : "X";
        for (let i = 0; i < 9; i++) {
            if (boardState[i] === "") {
                boardState[i] = playerSymbol; // Test move
                if (this.isWinning(boardState, playerSymbol)) {
                    boardState[i] = ""; // Undo
                    return i;
                }
                boardState[i] = ""; // Undo
            }
        }

        // 3. Take center
        if (boardState[4] === "") return 4;

        // 4. Take corners
        const corners = [0, 2, 6, 8];
        for (const i of corners) {
            if (boardState[i] === "") return i;
        }

        // 5. Take sides
        const sides = [1, 3, 5, 7];
        for (const i of sides) {
            if (boardState[i] === "") return i;
        }
        
        return -1; // Should not happen
    }

    // Helper to check for wins (used by AI)
    isWinning(board, player) {
        const wins = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        for (const win of wins) {
            if (board[win[0]] === player && board[win[1]] === player && board[win[2]] === player) {
                return true;
            }
        }
        return false;
    }
}