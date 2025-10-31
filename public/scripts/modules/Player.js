// This class represents a basic player (unchanged)
export class Player {
    constructor(symbol) {
        this.symbol = symbol;
    }
}

// The AIPlayer extends the base Player
export class AIPlayer extends Player {
    constructor(symbol) {
        super(symbol);
        // Determine the opponent's symbol
        this.playerSymbol = this.symbol === "X" ? "O" : "X";
        
        // Define the scores for the algorithm
        // We use +1, -1, 0. A higher number is better for the AI.
        this.scores = {
            [this.symbol]: 1,      // AI win
            [this.playerSymbol]: -1, // Player win
            'draw': 0             // Draw
        };
    }

    /**
     * This is the public method called by the game.
     * It finds the best possible move for the AI.
     */
    findBestMove(boardState) {
        let bestScore = -Infinity;
        let bestMove = -1;

        // Loop through all empty cells on the board
        for (let i = 0; i < 9; i++) {
            if (boardState[i] === "") {
                // 1. Make the move
                boardState[i] = this.symbol;
                
                // 2. Call minimax for the *opponent's* turn (minimizing)
                // We pass -Infinity and +Infinity for alpha and beta
                let score = this.minimax(boardState, 0, false, -Infinity, Infinity);
                
                // 3. Undo the move
                boardState[i] = "";

                // 4. Check if this move is better than the current best
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = i;
                }
            }
        }
        return bestMove; // Return the index of the best move
    }

    /**
     * The core Minimax algorithm with Alpha-Beta Pruning.
     * @param {Array} board - The current board state.
     * @param {number} depth - The current depth of the game tree.
     * @param {boolean} isMaximizing - True if it's the AI's (maximizer) turn, false for player (minimizer).
     * @param {number} alpha - The best score found so far for the maximizer.
     * @param {number} beta - The best score found so far for the minimizer.
     * @returns {number} - The best score (1, -1, or 0) from this position.
     */
    minimax(board, depth, isMaximizing, alpha, beta) {
        // --- 1. Check for a terminal state (win, lose, draw) ---
        let result = this.checkWinner(board);
        if (result !== null) {
            return this.scores[result]; // Return the score (+1, -1, 0)
        }

        // --- 2. Recursive exploration ---

        if (isMaximizing) {
            // --- AI's Turn (Maximizer) ---
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === "") {
                    board[i] = this.symbol;
                    let score = this.minimax(board, depth + 1, false, alpha, beta);
                    board[i] = "";
                    bestScore = Math.max(score, bestScore);
                    alpha = Math.max(alpha, bestScore); // Update alpha
                    
                    // Alpha-Beta Pruning
                    if (beta <= alpha) {
                        break;
                    }
                }
            }
            return bestScore;

        } else {
            // --- Player's Turn (Minimizer) ---
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === "") {
                    board[i] = this.playerSymbol;
                    let score = this.minimax(board, depth + 1, true, alpha, beta);
                    board[i] = "";
                    bestScore = Math.min(score, bestScore);
                    beta = Math.min(beta, bestScore); // Update beta

                    // Alpha-Beta Pruning
                    if (beta <= alpha) {
                        break;
                    }
                }
            }
            return bestScore;
        }
    }

    /**
     * A self-contained helper to check the board state.
     * This is needed for the AI's recursive simulation.
     * @returns {string|null} - 'X', 'O', 'draw', or null (ongoing)
     */
    checkWinner(board) {
        const wins = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];

        for (const e of wins) {
            if (board[e[0]] !== "" && board[e[0]] === board[e[1]] && board[e[1]] === board[e[2]]) {
                return board[e[0]]; // 'X' or 'O'
            }
        }

        if (!board.includes("")) {
            return "draw";
        }

        return null; // Game is not over
    }
}