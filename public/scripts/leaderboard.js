// Wait for the page to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
    const leaderboardBody = document.getElementById('leaderboard-body');

    // This function will fetch data from our API
    async function fetchLeaderboard() {
        try {
            const response = await fetch('/api/leaderboard');

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const stats = await response.json();

            // Clear the "Loading..." row
            leaderboardBody.innerHTML = '';

            // Check if the leaderboard is empty
            if (stats.length === 0) {
                leaderboardBody.innerHTML = '<tr><td colspan="3">No stats yet! Play an online game.</td></tr>';
                return;
            }

            // Loop through the stats and build the table
            stats.forEach((playerStat, index) => {
                const row = document.createElement('tr');

                // Add the Rank, Player, and Wins
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${playerStat.player}</td>
                    <td>${playerStat.wins}</td>
                `;

                leaderboardBody.appendChild(row);
            });

        } catch (error) {
            console.error('Failed to fetch leaderboard:', error);
            leaderboardBody.innerHTML = '<tr><td colspan="3">Error loading leaderboard.</td></tr>';
        }
    }

    // Call the function to get the data
    fetchLeaderboard();
});