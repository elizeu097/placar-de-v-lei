// Estado do jogo
const gameState = {
    teamA: {
        name: "Time A",
        score: 0,
        sets: [0, 0, 0], // Apenas 3 sets
        setWins: 0
    },
    teamB: {
        name: "Time B",
        score: 0,
        sets: [0, 0, 0], // Apenas 3 sets
        setWins: 0
    },
    currentSet: 1,
    history: [],
    maxSets: 3,
    pointsToWinNormal: 25,
    pointsToWinFinalSet: 15,
    minLead: 2,
    gameEnded: false,
    setEnded: false
};

// Elementos DOM
const teamANameElement = document.getElementById('teamAName');
const teamBNameElement = document.getElementById('teamBName');
const teamAScoreElement = document.getElementById('teamAScore');
const teamBScoreElement = document.getElementById('teamBScore');
const teamASetsElement = document.getElementById('teamASets');
const teamBSetsElement = document.getElementById('teamBSets');
const currentSetElement = document.getElementById('currentSet');
const pointsInfoElement = document.getElementById('pointsInfo');
const setScoreElement = document.getElementById('setScore');
const historyLogElement = document.getElementById('historyLog');
const nextSetButton = document.getElementById('nextSet');

// Botões
const teamAPointButton = document.getElementById('teamAPoint');
const teamBPointButton = document.getElementById('teamBPoint');
const teamAUndoButton = document.getElementById('teamAUndo');
const teamBUndoButton = document.getElementById('teamBUndo');
const resetMatchButton = document.getElementById('resetMatch');

// Inicialização
function init() {
    updateDisplay();
    
    // Event listeners
    teamAPointButton.addEventListener('click', () => addPoint('teamA'));
    teamBPointButton.addEventListener('click', () => addPoint('teamB'));
    teamAUndoButton.addEventListener('click', () => undoPoint('teamA'));
    teamBUndoButton.addEventListener('click', () => undoPoint('teamB'));
    nextSetButton.addEventListener('click', nextSet);
    resetMatchButton.addEventListener('click', resetMatch);
    
    // Permitir edição dos nomes dos times
    teamANameElement.addEventListener('click', () => editTeamName('teamA'));
    teamBNameElement.addEventListener('click', () => editTeamName('teamB'));
    
    // Atalhos de teclado
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    updatePointsInfo();
}

// Manipulador de atalhos de teclado
function handleKeyboardShortcuts(event) {
    if (gameState.gameEnded) return;
    
    switch(event.key) {
        case '1':
            addPoint('teamA');
            break;
        case '2':
            addPoint('teamB');
            break;
        case 'q':
        case 'Q':
            undoPoint('teamA');
            break;
        case 'w':
        case 'W':
            undoPoint('teamB');
            break;
        case 'n':
        case 'N':
            if (event.ctrlKey && !nextSetButton.disabled) nextSet();
            break;
        case 'r':
        case 'R':
            if (event.ctrlKey) resetMatch();
            break;
    }
}

// Adicionar ponto
function addPoint(team) {
    if (gameState.gameEnded || gameState.setEnded) return;
    
    const otherTeam = team === 'teamA' ? 'teamB' : 'teamA';
    
    // Registrar no histórico
    const logEntry = `Set ${gameState.currentSet}: ${gameState[team].name} marcou ponto (${gameState[team].score + 1}-${gameState[otherTeam].score})`;
    gameState.history.unshift(logEntry);
    
    // Atualizar pontuação
    gameState[team].score++;
    
    // Adicionar efeito visual
    addScoreAnimation(team);
    
    // Verificar se o set terminou
    checkSetEnd(team);
    
    updateDisplay();
}

// Desfazer ponto
function undoPoint(team) {
    if (gameState[team].score > 0 && !gameState.gameEnded) {
        // Se o set tinha terminado, reativá-lo
        if (gameState.setEnded) {
            gameState.setEnded = false;
            nextSetButton.disabled = true;
            teamAPointButton.disabled = false;
            teamBPointButton.disabled = false;
        }
        
        gameState[team].score--;
        
        // Remover do histórico se possível
        if (gameState.history.length > 0) {
            gameState.history.shift();
        }
        
        updateDisplay();
    }
}

// Verificar fim do set
function checkSetEnd(team) {
    const otherTeam = team === 'teamA' ? 'teamB' : 'teamA';
    const isFinalSet = gameState.currentSet === gameState.maxSets;
    const pointsToWin = isFinalSet ? gameState.pointsToWinFinalSet : gameState.pointsToWinNormal;
    
    // Verificar condições de vitória no set
    const teamScore = gameState[team].score;
    const otherScore = gameState[otherTeam].score;
    
    let setWon = false;
    
    if (isFinalSet) {
        // Set final: vitória com 15 pontos e diferença de 2
        setWon = teamScore >= pointsToWin && (teamScore - otherScore) >= gameState.minLead;
    } else {
        // Sets normais: vitória com 25 pontos e diferença de 2
        // Ou se atingir 27-25, 28-26, etc (sem limite máximo)
        setWon = teamScore >= pointsToWin && (teamScore - otherScore) >= gameState.minLead;
    }
    
    if (setWon) {
        // Time venceu o set
        endSet(team);
    } else {
        // Verificar se algum time está com ponto de set
        checkSetPoint(team, otherTeam, pointsToWin);
    }
}

// Verificar ponto de set
function checkSetPoint(team, otherTeam, pointsToWin) {
    // Remover qualquer indicação anterior de ponto de set
    teamAScoreElement.classList.remove('set-point');
    teamBScoreElement.classList.remove('set-point');
    
    const teamScore = gameState[team].score;
    const otherScore = gameState[otherTeam].score;
    
    // Se o time está a 1 ponto de vencer o set e tem pelo menos 1 ponto de vantagem
    if (teamScore === pointsToWin - 1 && teamScore > otherScore) {
        const scoreElement = team === 'teamA' ? teamAScoreElement : teamBScoreElement;
        scoreElement.classList.add('set-point');
    }
}

// Finalizar set
function endSet(winningTeam) {
    const losingTeam = winningTeam === 'teamA' ? 'teamB' : 'teamA';
    
    gameState.setEnded = true;
    
    // Registrar vitória no set
    gameState[winningTeam].sets[gameState.currentSet - 1] = 1;
    gameState[winningTeam].setWins++;
    
    const logEntry = `Set ${gameState.currentSet} finalizado! ${gameState[winningTeam].name} venceu por ${gameState[winningTeam].score}-${gameState[losingTeam].score}`;
    gameState.history.unshift({text: logEntry, type: 'set-end'});
    
    // Verificar se o jogo terminou (melhor de 3)
    if (gameState[winningTeam].setWins >= 2) {
        endMatch(winningTeam);
    } else {
        // Habilitar botão do próximo set
        nextSetButton.disabled = false;
        teamAPointButton.disabled = true;
        teamBPointButton.disabled = true;
    }
    
    // Efeito visual no placar do time vencedor
    const winningScoreElement = winningTeam === 'teamA' ? teamAScoreElement : teamBScoreElement;
    winningScoreElement.classList.add('winning');
    
    updateDisplay();
}

// Próximo set
function nextSet() {
    if (gameState.currentSet < gameState.maxSets && !gameState.gameEnded) {
        gameState.currentSet++;
        gameState.teamA.score = 0;
        gameState.teamB.score = 0;
        gameState.setEnded = false;
        nextSetButton.disabled = true;
        teamAPointButton.disabled = false;
        teamBPointButton.disabled = false;
        
        // Remover efeitos visuais
        teamAScoreElement.classList.remove('winning', 'set-point');
        teamBScoreElement.classList.remove('winning', 'set-point');
        
        const logEntry = `Início do Set ${gameState.currentSet}`;
        gameState.history.unshift(logEntry);
        
        updatePointsInfo();
        updateDisplay();
    }
}

// Finalizar partida
function endMatch(winningTeam) {
    gameState.gameEnded = true;
    gameState.setEnded = true;
    
    const opponentSetWins = winningTeam === 'teamA' ? gameState.teamB.setWins : gameState.teamA.setWins;
    const logEntry = `FIM DE JOGO! ${gameState[winningTeam].name} venceu a partida por ${gameState[winningTeam].setWins} sets a ${opponentSetWins}!`;
    gameState.history.unshift({text: logEntry, type: 'match-end'});
    
    // Desabilitar todos os botões exceto reiniciar
    teamAPointButton.disabled = true;
    teamBPointButton.disabled = true;
    teamAUndoButton.disabled = true;
    teamBUndoButton.disabled = true;
    nextSetButton.disabled = true;
    
    updateDisplay();
    
    // Efeito de confete visual
    showVictoryEffect(winningTeam);
}

// Reiniciar partida
function resetMatch() {
    if (confirm("Tem certeza que deseja reiniciar a partida?")) {
        gameState.teamA.score = 0;
        gameState.teamB.score = 0;
        gameState.teamA.sets = [0, 0, 0];
        gameState.teamB.sets = [0, 0, 0];
        gameState.teamA.setWins = 0;
        gameState.teamB.setWins = 0;
        gameState.currentSet = 1;
        gameState.history = ["Jogo reiniciado. Boa sorte aos times!"];
        gameState.gameEnded = false;
        gameState.setEnded = false;
        
        // Reabilitar botões
        teamAPointButton.disabled = false;
        teamBPointButton.disabled = false;
        teamAUndoButton.disabled = false;
        teamBUndoButton.disabled = false;
        nextSetButton.disabled = true;
        
        // Remover efeitos visuais
        teamAScoreElement.classList.remove('winning', 'set-point');
        teamBScoreElement.classList.remove('winning', 'set-point');
        
        updatePointsInfo();
        updateDisplay();
    }
}

// Editar nome do time
function editTeamName(team) {
    if (gameState.gameEnded) return;
    
    const currentName = gameState[team].name;
    const newName = prompt(`Digite o novo nome para ${currentName}:`, currentName);
    
    if (newName && newName.trim() !== '') {
        gameState[team].name = newName.trim();
        
        // Atualizar histórico para refletir o novo nome
        gameState.history = gameState.history.map(entry => {
            if (typeof entry === 'string') {
                return entry.replace(new RegExp(currentName, 'g'), gameState[team].name);
            } else if (entry.text) {
                return {
                    ...entry,
                    text: entry.text.replace(new RegExp(currentName, 'g'), gameState[team].name)
                };
            }
            return entry;
        });
        
        updateDisplay();
    }
}

// Atualizar informação de pontuação
function updatePointsInfo() {
    const isFinalSet = gameState.currentSet === gameState.maxSets;
    const pointsToWin = isFinalSet ? gameState.pointsToWinFinalSet : gameState.pointsToWinNormal;
    
    pointsInfoElement.textContent = isFinalSet ? 
        `Set Decisivo: ${pointsToWin} pontos` : 
        `Pontuação: ${pointsToWin} pontos`;
}

// Adicionar animação de pontuação
function addScoreAnimation(team) {
    const scoreElement = team === 'teamA' ? teamAScoreElement : teamBScoreElement;
    scoreElement.classList.add('pulse');
    
    setTimeout(() => {
        scoreElement.classList.remove('pulse');
    }, 500);
}

// Mostrar efeito de vitória
function showVictoryEffect(winningTeam) {
    const winningTeamElement = winningTeam === 'teamA' ? teamAScoreElement : teamBScoreElement;
    winningTeamElement.style.color = '#27ae60';
    winningTeamElement.style.textShadow = '0 0 15px rgba(39, 174, 96, 0.7)';
}

// Atualizar display
function updateDisplay() {
    // Atualizar pontuações
    teamAScoreElement.textContent = gameState.teamA.score;
    teamBScoreElement.textContent = gameState.teamB.score;
    
    // Atualizar nomes dos times
    teamANameElement.textContent = gameState.teamA.name;
    teamBNameElement.textContent = gameState.teamB.name;
    
    // Atualizar informações do set
    currentSetElement.textContent = gameState.currentSet;
    setScoreElement.textContent = `${gameState.teamA.setWins} - ${gameState.teamB.setWins}`;
    
    // Atualizar círculos de sets
    const teamASetElements = teamASetsElement.querySelectorAll('.set');
    const teamBSetElements = teamBSetsElement.querySelectorAll('.set');
    
    for (let i = 0; i < gameState.maxSets; i++) {
        // Time A
        teamASetElements[i].textContent = gameState.teamA.sets[i];
        teamASetElements[i].classList.remove('won', 'current');
        if (gameState.teamA.sets[i] === 1) {
            teamASetElements[i].classList.add('won');
        }
        if (i === gameState.currentSet - 1 && !gameState.setEnded && !gameState.gameEnded) {
            teamASetElements[i].classList.add('current');
        }
        
        // Time B
        teamBSetElements[i].textContent = gameState.teamB.sets[i];
        teamBSetElements[i].classList.remove('won', 'current');
        if (gameState.teamB.sets[i] === 1) {
            teamBSetElements[i].classList.add('won');
        }
        if (i === gameState.currentSet - 1 && !gameState.setEnded && !gameState.gameEnded) {
            teamBSetElements[i].classList.add('current');
        }
    }
    
    // Atualizar histórico
    updateHistoryDisplay();
    
    // Atualizar estado dos botões
    updateButtonsState();
}

// Atualizar histórico - FUNÇÃO CORRIGIDA
function updateHistoryDisplay() {
    historyLogElement.innerHTML = '';
    
    gameState.history.forEach(entry => {
        const logElement = document.createElement('div');
        logElement.className = 'log-entry';
        
        let entryText = '';
        let entryType = '';
        
        if (typeof entry === 'string') {
            entryText = entry;
        } else {
            entryText = entry.text;
            entryType = entry.type;
        }
        
        // Destacar times no histórico - CÓDIGO CORRIGIDO
        let formattedEntry = entryText;
        if (entryText.includes(gameState.teamA.name)) {
            formattedEntry = formattedEntry.replace(
                new RegExp(gameState.teamA.name, 'g'), 
                `<span class="team-a">${gameState.teamA.name}</span>`
            );
        }
        if (entryText.includes(gameState.teamB.name)) {
            formattedEntry = formattedEntry.replace(
                new RegExp(gameState.teamB.name, 'g'), 
                `<span class="team-b">${gameState.teamB.name}</span>`
            );
        }
        
        // Adicionar classe especial para entradas importantes
        if (entryType === 'set-end') {
            logElement.classList.add('winner');
        } else if (entryType === 'match-end') {
            logElement.classList.add('winner');
            logElement.style.fontWeight = 'bold';
            logElement.style.fontSize = '1rem';
        }
        
        logElement.innerHTML = formattedEntry;
        historyLogElement.appendChild(logElement);
    });
}

// Atualizar estado dos botões
function updateButtonsState() {
    teamAUndoButton.disabled = gameState.teamA.score === 0 || gameState.gameEnded;
    teamBUndoButton.disabled = gameState.teamB.score === 0 || gameState.gameEnded;
}

// Inicializar o placar quando a página carregar
document.addEventListener('DOMContentLoaded', init);

// Exportar funções para uso global (se necessário)
window.VolleyballScoreboard = {
    gameState,
    addPoint,
    undoPoint,
    nextSet,
    resetMatch,
    editTeamName
};