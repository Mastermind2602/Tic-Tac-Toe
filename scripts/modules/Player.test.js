import { AIPlayer } from './Player.js';

describe('AIPlayer (Minimax)', () => {

    let aiPlayer;
    let playerSymbol;
    let aiSymbol;

    // 'beforeEach' is a setup function that runs before every test
    // This is perfect for creating a fresh AI player for each scenario
    beforeEach(() => {
        aiSymbol = 'O'; // Let's test with the AI as 'O'
        playerSymbol = 'X';
        aiPlayer = new AIPlayer(aiSymbol);
    });

    it('should take the winning move', () => {
        // 1. ARRANGE
        // Board: AI has two in a row, with one spot to win
        const boardState = [
            aiSymbol, aiSymbol, '',  // AI can win at index 2
            playerSymbol, playerSymbol, '',
            '', '', ''
        ];
        
        // 2. ACT
        const bestMove = aiPlayer.findBestMove(boardState);

        // 3. ASSERT
        // The AI *must* choose index 2
        expect(bestMove).toBe(2);
    });

    it('should block the player from winning', () => {
        // 1. ARRANGE
        // Board: Player has two in a row, with one spot to win
        const boardState = [
            playerSymbol, playerSymbol, '', // Player can win at index 2
            aiSymbol, '', '',
            aiSymbol, '', ''
        ];

        // 2. ACT
        const bestMove = aiPlayer.findBestMove(boardState);

        // 3. ASSERT
        // The AI *must* block by choosing index 2
        expect(bestMove).toBe(2);
    });
    it('should block a player fork (opposite corners trap)', () => {
    // 1. ARRANGE
    // This is a classic trap. The Player ('X') has two
    // opposite corners, and the AI ('O') has the center.
    // If the AI plays in *any* corner, the player will play
    // in the last corner and create a 2-way "fork" to win.
    // The AI's *only* correct move is to play on a side.
    const boardState = [
        playerSymbol, '', '',
        '', aiSymbol, '',
        '', '', playerSymbol
    ];

    // 2. ACT
    const bestMove = aiPlayer.findBestMove(boardState);

    // 3. ASSERT
    // The AI *must* choose a side (1, 3, 5, or 7)
    const correctMoves = [1, 3, 5, 7];
    expect(correctMoves).toContain(bestMove);
});

});