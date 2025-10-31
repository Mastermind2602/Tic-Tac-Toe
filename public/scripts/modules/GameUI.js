// This class manages all interactions with the DOM
export class GameUI {
    constructor(gameMode, cellClickHandler, resetClickHandler) {
        // Store gameMode
        this.gameMode = gameMode;

        // Select all DOM elements
        this.info = document.querySelector(".info");
        this.playerNameEl = document.getElementById("player-name");
        this.resetButton = document.getElementById("reset");
        this.mainMenuButton = document.getElementById("mainMenuBtn");
        this.boxes = document.getElementsByClassName("box");
        this.boxtexts = document.getElementsByClassName("boxtext");
        this.gameoverScreen = document.querySelector(".gameover");
        this.winnerMessage = document.getElementById("winner-message");
        this.excitedGif = document.querySelector(".imgbox img");

        // Audio elements
        this.audioTurn = new Audio("assets/ting.mp3");
        this.gameoverAudio = new Audio("assets/gameover.mp3");

        // Bind event listeners
        this.resetButton.addEventListener('click', resetClickHandler);
        Array.from(this.boxes).forEach((element, index) => {
            element.addEventListener('click', () => cellClickHandler(index));
        });
    }

    // Update a single cell on the board
    updateCell(index, symbol) {
        this.boxtexts[index].innerText = symbol;
        if (symbol !== "") {
            this.audioTurn.play();
        }
    }

    // Clear all text from the board
    clearBoard() {
        Array.from(this.boxtexts).forEach(element => {
            element.innerText = "";
        });
    }

    // Update the turn info text
    updateTurnInfo(text) {
        this.info.innerText = text;
    }

    // Show the game over screen with a message
    showGameOver(message) {
        this.winnerMessage.innerText = message;
        this.gameoverScreen.classList.add("show");
        this.gameoverAudio.play();

        if (message.includes("Wins")) {
            this.excitedGif.style.width = "200px";
        }
        
        if (this.gameMode === 'pvo') {
        this.resetButton.style.display = 'none';
        this.mainMenuButton.style.display = 'inline-block';
        } else {
            this.resetButton.style.display = 'inline-block';
            this.mainMenuButton.style.display = 'none';
        }
    }

    // Hide the game over screen and gif
    hideGameOver() {
        this.gameoverScreen.classList.remove("show");
        this.excitedGif.style.width = "0px";
        // Reset buttons to their default state
        this.resetButton.style.display = 'inline-block';
        this.mainMenuButton.style.display = 'none';
    }

    setPlayerName(name) {
    this.playerNameEl.innerText = `You are: ${name}`;
}

    // Hides the reset button (used for online mode)
    hideResetButton() {
        this.resetButton.style.display = 'none';
    }
}