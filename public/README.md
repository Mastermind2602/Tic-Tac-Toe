Tic-Tac-Toe
A classic web-based Tic-Tac-Toe game built with HTML, CSS, and JavaScript. This project features multiple game modes, a theme selector, and a smart AI opponent.

![Game Board](assets/image.png)

## Features
Main Menu: A clean welcome screen to select your game mode.
Two Game Modes:
Player vs. Player (PvP): Play against a friend on the same screen.
Player vs. AI (PvA): Test your skills against a computer opponent.
Intelligent AI: The AI opponent will strategically try to win and block you from winning.
Dark/Light Theme: A toggle button ☀️/🌙 lets you switch between dark and light modes. Your preference is saved in your browser!
Fair Play: The starting player ("X" or "O") alternates with each rematch to ensure a fair game.
Responsive Design: The game looks and plays great on both desktop and mobile devices.

## How to Play
Open the index.html file or visit the live project URL.
From the main menu, select Player vs. Player or Player vs. AI.
Click on any empty square to place your mark.
The first player to get three of their marks in a row (horizontally, vertically, or diagonally) wins.
After a game ends, click the "Play Again?" button to start a new match. The first turn will go to the other player.
You can click the Main Menu link or the theme toggle icon at any time.

## Technologies Used
HTML5: For the structure of the game and menus.
CSS3: For all styling, including the responsive layout, game board, and dark/light themes using CSS Variables.
JavaScript (ES6+): For all game logic, including:
Win/draw detection
Game state management
AI logic (minimax-style blocking and winning)
DOM manipulation
Theme switching with localStorage