document.addEventListener('DOMContentLoaded', () => {

    // --- 1. STATE AND CONSTANTS ---
    let music = new Audio("assets/music.mp3");
    let audioTurn = new Audio("assets/ting.mp3");
    let gameoverAudio = new Audio("assets/gameover.mp3");
    
    let turn = "X";
    let startingPlayer = "X";
    let isgameover = false;
    let gameMode = "pvp"; // Default game mode
    let board = ["", "", "", "", "", "", "", "", ""]; // For AI logic

    // DOM Elements
    const info = document.querySelector(".info");
    const resetButton = document.getElementById("reset");
    const boxes = document.getElementsByClassName("box");
    const boxtexts = document.getElementsByClassName("boxtext");
    const gameoverScreen = document.querySelector(".gameover");
    const winnerMessage = document.getElementById("winner-message");
    const excitedGif = document.querySelector(".imgbox img");

    // --- 2. GAME MODE DETECTION ---
    // Check the URL for a 'mode' parameter
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    
    if (mode === 'pva') {
        gameMode = 'pva';
        info.innerText = "Turn for X (Player)";
    } else {
        gameMode = 'pvp';
        info.innerText = "Turn for X";
    }
    // music.play(); // Uncomment to play music

    // --- 3. CORE FUNCTIONS ---

    // Function to change the turn
    const changeTurn = () => {
        turn = (turn === "X") ? "O" : "X";
        info.innerText = "Turn for " + turn;
    };

    // Function to check for a win or draw
    const checkWin = () => {
        let wins = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6]  // Diagonals
        ];
        
        let winner = null;

        wins.forEach(e => {
            if ((board[e[0]] !== "") && (board[e[0]] === board[e[1]]) && (board[e[1]] === board[e[2]])) {
                winner = board[e[0]];
            }
        });

        // Check for draw
        if (winner === null && !board.includes("")) {
            isgameover = true;
            winnerMessage.innerText = "It's a Draw!";
            gameoverScreen.classList.add("show");
            gameoverAudio.play();
            return;
        }

        // If a winner is found
        if (winner !== null) {
            isgameover = true;
            let winnerName = (winner === 'X') ? 'Player X' : 'Player O';
            if (gameMode === 'pva' && winner === 'O') {
                winnerName = 'AI';
            }
            if (gameMode === 'pva' && winner === 'X') {
                winnerName = 'Player';
            }
            
            winnerMessage.innerText = `${winnerName} Wins!`;
            gameoverScreen.classList.add("show");
            gameoverAudio.play();
            excitedGif.style.width = "200px"; // Show the gif
        }
    };

    // --- 4. AI LOGIC (Only for 'pva' mode) ---
    
    // AI makes its move
    const makeAiMove = () => {
        if (isgameover) return;
        
        // Add a small delay for realism
        setTimeout(() => {
            let bestMove = findBestMove();
            
            if (bestMove !== -1) {
                board[bestMove] = "O";
                boxes[bestMove].querySelector('.boxtext').innerText = "O";
                audioTurn.play();
                checkWin();
                if (!isgameover) {
                    changeTurn();
                }
            }
        }, 700); // 700ms delay
    };

    // AI's strategy
    const findBestMove = () => {
        // 1. Check if AI can win
        for (let i = 0; i < 9; i++) {
            if (board[i] === "") {
                board[i] = "O";
                if (isWinning("O")) {
                    return i;
                }
                board[i] = ""; // Undo
            }
        }

        // 2. Check if Player can win (and block)
        for (let i = 0; i < 9; i++) {
            if (board[i] === "") {
                board[i] = "X";
                if (isWinning("X")) {
                    board[i] = ""; // Undo before returning
                    return i;
                }
                board[i] = ""; // Undo
            }
        }

        // 3. Take center if available
        if (board[4] === "") return 4;

        // 4. Take opposite corner
        if (board[0] === 'X' && board[8] === "") return 8;
        if (board[8] === 'X' && board[0] === "") return 0;
        if (board[2] === 'X' && board[6] === "") return 6;
        if (board[6] === 'X' && board[2] === "") return 2;

        // 5. Take any available corner
        let corners = [0, 2, 6, 8];
        for (let i of corners) {
            if (board[i] === "") return i;
        }

        // 6. Take any available side
        let sides = [1, 3, 5, 7];
        for (let i of sides) {
            if (board[i] === "") return i;
        }

        return -1; // Should not happen
    };

    // Helper for AI: checks if a player is winning
    const isWinning = (player) => {
        let wins = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        for (let win of wins) {
            if (board[win[0]] === player && board[win[1]] === player && board[win[2]] === player) {
                return true;
            }
        }
        return false;
    };


    // --- 5. EVENT LISTENERS ---

    // Game click logic
    Array.from(boxes).forEach((element, index) => {
        element.addEventListener('click', () => {
            if (board[index] === "" && !isgameover) {
                
                // Place the mark (X or O)
                board[index] = turn;
                element.querySelector('.boxtext').innerText = turn;
                audioTurn.play();
                checkWin();

                if (!isgameover) {
                    changeTurn();

                    // *** THIS IS THE KEY ***
                    // If mode is 'pva' and it's now O's turn, call the AI
                    if (gameMode === 'pva' && turn === 'O') {
                        info.innerText = "AI is thinking...";
                        makeAiMove();
                    }
                }
            }
        });
    });

    // Reset button logic
    resetButton.addEventListener('click', () => {
        // 1. Alternate the starting player for the NEXT game
        startingPlayer = (startingPlayer === "X") ? "O" : "X";
        
        // 2. Reset all game state variables
        board = ["", "", "", "", "", "", "", "", ""];
        turn = startingPlayer; // Set turn to the new starting player
        isgameover = false;
        
        // 3. Reset the UI
        info.innerText = "Turn for " + turn;
        excitedGif.style.width = "0px";
        gameoverScreen.classList.remove("show");

        // 4. Clear the board text
        Array.from(boxtexts).forEach(element => {
            element.innerText = "";
        });
        
        // 5. CRITICAL: If it's the AI's turn to start, make it move!
        if (gameMode === 'pva' && turn === 'O') {
            info.innerText = "AI is thinking...";
            makeAiMove();
        }
    });
});