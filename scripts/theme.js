document.addEventListener('DOMContentLoaded', () => {
    const themeToggleButton = document.getElementById('theme-toggle');
    const themeKey = 'tic-tac-toe-theme';
    const darkThemeClass = 'dark-theme';

    // Function to apply the saved theme
    const applyTheme = () => {
        const savedTheme = localStorage.getItem(themeKey);
        if (savedTheme === 'dark') {
            document.documentElement.classList.add(darkThemeClass);
            if(themeToggleButton) themeToggleButton.innerText = "☀️";
        } else {
            document.documentElement.classList.remove(darkThemeClass);
            if(themeToggleButton) themeToggleButton.innerText = "🌙";
        }
    };

    // Function to toggle the theme
    const toggleTheme = () => {
        if (document.documentElement.classList.contains(darkThemeClass)) {
            // It's dark, switch to light
            document.documentElement.classList.remove(darkThemeClass);
            localStorage.setItem(themeKey, 'light');
            if(themeToggleButton) themeToggleButton.innerText = "🌙";
        } else {
            // It's light, switch to dark
            document.documentElement.classList.add(darkThemeClass);
            localStorage.setItem(themeKey, 'dark');
            if(themeToggleButton) themeToggleButton.innerText = "☀️";
        }
    };

    // Apply the theme as soon as the DOM is loaded
    applyTheme();

    // Add click listener to the button
    if (themeToggleButton) {
        themeToggleButton.addEventListener('click', toggleTheme);
    }
});