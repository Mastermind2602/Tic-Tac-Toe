// This class handles all communication with the server
export class NetworkManager {
    constructor(callbacks) {
        // Connect to the server
        this.socket = io();

        // Store the functions (callbacks) the game gives us
        this.onGameStart = callbacks.onGameStart;
        this.onUpdateBoard = callbacks.onUpdateBoard;
        this.onOpponentLeft = callbacks.onOpponentLeft;
        this.onGameError = callbacks.onGameError;

        // Set up all our listeners for server events
        this.setupListeners();
    }

    setupListeners() {
        // --- Server tells us the game is starting ---
        // 'data' will include our symbol (X or O) and whose turn it is
        this.socket.on('gameStart', (data) => {
            this.onGameStart(data);
        });

        // --- Server sends us a move from the opponent ---
        // 'data' will include the 'index' of the move
        this.socket.on('opponentMove', (data) => {
            this.onUpdateBoard(data);
        });

        // --- Server tells us the other player disconnected ---
        this.socket.on('opponentLeft', () => {
            this.onOpponentLeft();
        });

        // --- Server sends a general game error ---
        this.socket.on('gameError', (message) => {
            this.onGameError(message);
        });
    }

    // --- Public methods to SEND events to the server ---

    /**
     * Call this to tell the server we're ready to find a game
     */
    findGame() {
        this.socket.emit('findGame');
    }

    /**
     * Call this to send our move to the server
     * @param {number} index - The cell index (0-8)
     */
    sendMove(index) {
        this.socket.emit('makeMove', { index });
    }
}