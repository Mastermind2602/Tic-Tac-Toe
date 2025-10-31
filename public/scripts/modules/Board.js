// This class manages the game board's state and logic
export class Board {
    constructor() {
        // Initialize an empty board
        this.reset();
    }

    reset() {
        this.state = ["", "", "", "", "", "", "", "", ""];
    }

    // Check for a winner or a draw
    checkGameState() {
        const wins = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6]  // Diagonals
        ];

        for (const e of wins) {
            if (this.state[e[0]] !== "" && 
                this.state[e[0]] === this.state[e[1]] && 
                this.state[e[1]] === this.state[e[2]]) {
                return this.state[e[0]]; // Returns 'X' or 'O'
            }
        }

        // Check for draw
        if (!this.state.includes("")) {
            return "draw";
        }

        // If no winner and no draw, the game is ongoing
        return "ongoing";
    }

    // Attempt to make a move on the board
    makeMove(index, playerSymbol) {
        if (this.state[index] === "") {
            this.state[index] = playerSymbol;
            return true; // Move was successful
        }
        return false; // Move was invalid
    }
}