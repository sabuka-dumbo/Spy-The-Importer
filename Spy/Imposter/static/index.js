document.addEventListener('DOMContentLoaded', () => {
    const overlay = document.getElementById('playersOverlay');
    const editPlayerListBtn = document.getElementById('editPlayerListBtn');
    const closeOverlayBtn = document.getElementById('closePlayerOverlay');
    const addPlayerBtn = document.getElementById('addPlayerBtn');
    const playerList = document.getElementById('playerList');
    const playersTable = document.getElementById('playersTable');
    const impostorCountInput = document.querySelector('.impostor-count');

    // Load or default players
    let players = JSON.parse(localStorage.getItem('players')) || ["Player 1", "Player 2", "Player 3"];

    function renderPlayersOverlay() {
        playerList.innerHTML = "";
        players.forEach((player, index) => {
            const div = document.createElement('div');
            div.className = 'player-item';
            div.draggable = true;
            div.dataset.index = index;
            div.innerHTML = `
                <span class="drag-handle">☰</span>
                <span class="player-name">${player}</span>
                <span class="player-actions">
                    <button class="edit-btn">✏️</button>
                    <button class="delete-btn">🗑️</button>
                </span>
            `;
            playerList.appendChild(div);
        });
    }

    function renderPlayersTable() {
        playersTable.innerHTML = "";
        players.forEach(player => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="player-name">
                    ${player}
                    <input type="hidden" name="players" value="${player}">
                </td>
                <td class="player-actions">🗑️</td>
            `;
            playersTable.appendChild(tr);
        });
    }

    // Function to calculate max impostors based on number of players
    function calculateMaxImpostors(playerCount) {
        if (playerCount <= 5) return 1;
        if (playerCount <= 9) return 2;
        if (playerCount <= 13) return 3;
        if (playerCount <= 16) return 4;
        if (playerCount <= 20) return 5;
        return Math.floor(playerCount / 4);
    }

    function updateImpostorLimits() {
        if (!impostorCountInput) return;
        const min = 1;
        const max = calculateMaxImpostors(players.length);
        impostorCountInput.min = min;
        impostorCountInput.max = max;

        if (parseInt(impostorCountInput.value) > max) impostorCountInput.value = max;
        if (parseInt(impostorCountInput.value) < min) impostorCountInput.value = min;
    }

    // Save players and update impostor limits
    function savePlayers() {
        localStorage.setItem('players', JSON.stringify(players));
        renderPlayersTable();
        updateImpostorLimits();
        saveSettings(); // your function to save categories, settings, etc.
    }

    renderPlayersOverlay();
    renderPlayersTable();
    updateImpostorLimits();

    // Open overlay
    editPlayerListBtn.addEventListener('click', () => overlay.style.display = 'flex');

    // Close overlay
    closeOverlayBtn.addEventListener('click', () => {
        overlay.style.display = 'none';
        savePlayers();
    });

    // Add player
    addPlayerBtn.addEventListener('click', () => {
        const newName = prompt("New player name");
        if (newName) {
            players.push(newName);
            renderPlayersOverlay();
            savePlayers();
        }
    });

    // Edit & delete
    playerList.addEventListener('click', e => {
        const index = e.target.closest('.player-item')?.dataset.index;
        if (index === undefined) return;
        if (e.target.classList.contains('edit-btn')) {
            const newName = prompt("Edit player name", players[index]);
            if (newName) {
                players[index] = newName;
                renderPlayersOverlay();
                savePlayers();
            }
        }
        if (e.target.classList.contains('delete-btn')) {
            players.splice(index, 1);
            renderPlayersOverlay();
            savePlayers();
        }
    });

    // Drag and drop
    let draggedIndex = null;
    playerList.addEventListener('dragstart', e => {
        draggedIndex = e.target.dataset.index;
    });

    playerList.addEventListener('dragover', e => e.preventDefault());

    playerList.addEventListener('drop', e => {
        const targetIndex = e.target.closest('.player-item').dataset.index;
        if (draggedIndex !== null && targetIndex !== null) {
            const temp = players[draggedIndex];
            players.splice(draggedIndex, 1);
            players.splice(targetIndex, 0, temp);
            renderPlayersOverlay();
            savePlayers();
        }
    });

    function saveSettings() {
    // Save impostor count
    const impostorCount = parseInt(impostorCountInput.value) || 1;
    localStorage.setItem('impostorCount', impostorCount);

    // Save settings toggles
    const timeLimit = document.querySelector('.setting-toggle.time-limit')?.checked || false;
    const hintForImposter = document.querySelector('.setting-toggle.hint')?.checked || false;
    const trollMode = document.querySelector('.setting-toggle.troll')?.checked || false;

    localStorage.setItem('timeLimit', timeLimit);
    localStorage.setItem('hintForImposter', hintForImposter);
    localStorage.setItem('trollMode', trollMode);

    // Save categories
    const categories = Array.from(document.querySelectorAll('.category-toggle')).map(input => input.checked);
    localStorage.setItem('categories', JSON.stringify(categories));
}

// Load settings on page load
function loadSettings() {
    // Impostor count
    const savedCount = localStorage.getItem('impostorCount');
    if (savedCount && impostorCountInput) impostorCountInput.value = savedCount;

    // Toggles
    const timeLimitToggle = document.querySelector('.setting-toggle.time-limit');
    const hintToggle = document.querySelector('.setting-toggle.hint');
    const trollToggle = document.querySelector('.setting-toggle.troll');

    if (timeLimitToggle) timeLimitToggle.checked = localStorage.getItem('timeLimit') === 'true';
    if (hintToggle) hintToggle.checked = localStorage.getItem('hintForImposter') === 'true';
    if (trollToggle) trollToggle.checked = localStorage.getItem('trollMode') === 'true';

    // Categories
    const savedCategories = JSON.parse(localStorage.getItem('categories')) || [];
    document.querySelectorAll('.category-toggle').forEach((input, index) => {
        input.checked = savedCategories[index] ?? true;
    });
}

// Call on load
loadSettings();

// Optional: save settings whenever a toggle or category is changed
document.querySelectorAll('.setting-toggle, .category-toggle, .impostor-count').forEach(input => {
    input.addEventListener('change', saveSettings);
});

});
