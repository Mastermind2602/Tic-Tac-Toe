import { Board } from './Board.js';

describe('Board', () => {

    // 'it' (or 'test') defines a single test case
    it('should initialize with a clean, empty state', () => {
        
        // 1. ARRANGE - Set up the object
        const board = new Board();

        // 2. ACT - (No action needed for this test)

        // 3. ASSERT - Check if the result is what we expect
        const expectedState = ["", "", "", "", "", "", "", "", ""];
        
        // 'expect' is the core of a Jest test
        // .toEqual() is a "matcher" used to check arrays/objects
        expect(board.state).toEqual(expectedState);
    });

    it('should correctly identify a horizontal win for X', () => {
        // 1. ARRANGE - Set up the board in a winning state
        const board = new Board();
        board.state = ['X', 'X', 'X',  // Winning row
                    'O', 'O', '',
                    '', '', ''];

        // 2. ACT - Run the function we want to test
        const gameState = board.checkGameState();

        // 3. ASSERT - Check if it returned the correct winner
        expect(gameState).toBe('X');
    });
    it('should correctly identify a vertical win for O', () => {
        // 1. ARRANGE
        const board = new Board();
        board.state = ['X', 'O', 'X',
                    '', 'O', '',
                    '', 'O', 'X'];

        // 2. ACT
        const gameState = board.checkGameState();

        // 3. ASSERT
        expect(gameState).toBe('O');
    });
    it('should correctly identify a diagonal win for X', () => {
        // 1. ARRANGE
        const board = new Board();
        board.state = ['X', 'O', '',
                    'O', 'X', '',
                    '', 'O', 'X'];

        // 2. ACT
        const gameState = board.checkGameState();

        // 3. ASSERT
        expect(gameState).toBe('X');
    });
    it('should correctly identify a draw', () => {
        // 1. ARRANGE
        const board = new Board();
        board.state = ['X', 'O', 'X',
                    'X', 'O', 'O',
                    'O', 'X', 'X'];

        // 2. ACT
        const gameState = board.checkGameState();

        // 3. ASSERT
        expect(gameState).toBe('draw');
    });
});