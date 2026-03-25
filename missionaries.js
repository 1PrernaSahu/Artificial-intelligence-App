// Game State Variables
let mLeft = 3, cLeft = 3;
let mRight = 0, cRight = 0;
let mBoat = 0, cBoat = 0;
let boatSide = 'left'; // 'left' or 'right'
let gameActive = true;

const ICON_M = '🤠'; // Missionary
const ICON_C = '👹'; // Cannibal

// DOM Elements
const leftChars = document.getElementById('leftChars');
const rightChars = document.getElementById('rightChars');
const boatChars = document.getElementById('boatChars');
const boat = document.getElementById('boat');
const moveBoatBtn = document.getElementById('moveBoatBtn');
const statusMsg = document.getElementById('statusMessage');
const solutionSteps = document.getElementById('solutionSteps');

// --- Initialization & Rendering ---

function initGame() {
    mLeft = 3; cLeft = 3;
    mRight = 0; cRight = 0;
    mBoat = 0; cBoat = 0;
    boatSide = 'left';
    gameActive = true;
    boat.setAttribute('data-side', 'left');
    moveBoatBtn.textContent = 'Row Boat ➔';
    statusMsg.textContent = "Get everyone across the river! Watch out for Cannibals!";
    statusMsg.style.color = "white";
    solutionSteps.classList.remove('active');
    solutionSteps.innerHTML = '';
    render();
}

function render() {
    // Clear containers
    leftChars.innerHTML = '';
    rightChars.innerHTML = '';
    boatChars.innerHTML = '';

    // Render Left Bank
    for(let i=0; i<mLeft; i++) addChar(leftChars, 'M', 'left');
    for(let i=0; i<cLeft; i++) addChar(leftChars, 'C', 'left');

    // Render Right Bank
    for(let i=0; i<mRight; i++) addChar(rightChars, 'M', 'right');
    for(let i=0; i<cRight; i++) addChar(rightChars, 'C', 'right');

    // Render Boat
    for(let i=0; i<mBoat; i++) addChar(boatChars, 'M', 'boat');
    for(let i=0; i<cBoat; i++) addChar(boatChars, 'C', 'boat');

    // Check button state
    moveBoatBtn.disabled = (mBoat + cBoat === 0) || !gameActive;
}

function addChar(container, type, location) {
    const el = document.createElement('div');
    el.className = 'char';
    el.textContent = type === 'M' ? ICON_M : ICON_C;
    el.onclick = () => handleCharClick(type, location);
    container.appendChild(el);
}

// --- Interaction Logic ---

function handleCharClick(type, location) {
    if (!gameActive) return;

    if (location === 'left' && boatSide === 'left') {
        if (mBoat + cBoat < 2) {
            if (type === 'M' && mLeft > 0) { mLeft--; mBoat++; }
            if (type === 'C' && cLeft > 0) { cLeft--; cBoat++; }
        }
    } else if (location === 'right' && boatSide === 'right') {
        if (mBoat + cBoat < 2) {
            if (type === 'M' && mRight > 0) { mRight--; mBoat++; }
            if (type === 'C' && cRight > 0) { cRight--; cBoat++; }
        }
    } else if (location === 'boat') {
        if (boatSide === 'left') {
            if (type === 'M') { mBoat--; mLeft++; }
            if (type === 'C') { cBoat--; cLeft++; }
        } else {
            if (type === 'M') { mBoat--; mRight++; }
            if (type === 'C') { cBoat--; cRight++; }
        }
    }
    render();
}

moveBoatBtn.onclick = () => {
    if (mBoat + cBoat === 0 || !gameActive) return;

    if (boatSide === 'left') {
        boatSide = 'right';
        boat.setAttribute('data-side', 'right');
        moveBoatBtn.textContent = 'Row Boat ⬅';
    } else {
        boatSide = 'left';
        boat.setAttribute('data-side', 'left');
        moveBoatBtn.textContent = 'Row Boat ➔';
    }

    // Move people from boat to the new bank automatically to simply rules
    if (boatSide === 'left') {
        mLeft += mBoat; cLeft += cBoat;
    } else {
        mRight += mBoat; cRight += cBoat;
    }
    mBoat = 0; cBoat = 0;

    render();
    checkGameState();
};

document.getElementById('restartBtn').onclick = initGame;

function checkGameState() {
    const totalLeftM = mLeft + (boatSide === 'left' ? mBoat : 0);
    const totalLeftC = cLeft + (boatSide === 'left' ? cBoat : 0);
    const totalRightM = mRight + (boatSide === 'right' ? mBoat : 0);
    const totalRightC = cRight + (boatSide === 'right' ? cBoat : 0);

    // Rule: Missionaries cannot be outnumbered by Cannibals on either side
    if ((totalLeftM > 0 && totalLeftC > totalLeftM) || 
        (totalRightM > 0 && totalRightC > totalRightM)) {
        gameActive = false;
        statusMsg.textContent = "Game Over! The Cannibals ate the Missionaries! 💀";
        statusMsg.style.color = "var(--danger-color)";
        return;
    }

    // Winning Condition
    if (totalRightM === 3 && totalRightC === 3) {
        gameActive = false;
        statusMsg.textContent = "You Win! Everyone crossed safely! 🎉";
        statusMsg.style.color = "var(--secondary-color)";
    }
}

// --- AI Solver using Breadth-First Search (Unit 2 Concept) ---

function isValidState(m, c) {
    if (m < 0 || c < 0 || m > 3 || c > 3) return false;
    // Check left bank
    if (m > 0 && c > m) return false;
    // Check right bank
    const mR = 3 - m;
    const cR = 3 - c;
    if (mR > 0 && cR > mR) return false;
    return true;
}

function bfsSolve() {
    // Current state representation: [mLeft, cLeft, boatPos] (1 for left, 0 for right)
    // Assuming boat is empty before finding next move
    
    // First empty the boat directly to whatever bank it is on
    let startM = mLeft + (boatSide === 'left' ? mBoat : 0);
    let startC = cLeft + (boatSide === 'left' ? cBoat : 0);
    let startB = boatSide === 'left' ? 1 : 0;
    
    let initialState = [startM, startC, startB];
    let queue = [ { state: initialState, path: [] } ];
    let visited = new Set();
    visited.add(initialState.toString());

    const moves = [
        [1, 0], [2, 0], [0, 1], [0, 2], [1, 1] // [M, C] in boat
    ];

    while (queue.length > 0) {
        let { state, path } = queue.shift();
        let [m, c, b] = state;

        if (m === 0 && c === 0 && b === 0) {
            return path;
        }

        for (let move of moves) {
            let dm = move[0];
            let dc = move[1];
            
            let newM = b === 1 ? m - dm : m + dm;
            let newC = b === 1 ? c - dc : c + dc;
            let newB = b === 1 ? 0 : 1;

            if (isValidState(newM, newC)) {
                let newState = [newM, newC, newB];
                if (!visited.has(newState.toString())) {
                    visited.add(newState.toString());
                    let stepDescription = b === 1 
                        ? `Row Right with ${dm}M and ${dc}C`
                        : `Row Left with ${dm}M and ${dc}C`;
                    
                    queue.push({
                        state: newState,
                        path: [...path, { text: stepDescription, state: newState }]
                    });
                }
            }
        }
    }
    return null; // No solution
}

function applyState(stateArray) {
    let [m, c, b] = stateArray;
    mLeft = m;
    cLeft = c;
    boatSide = b === 1 ? 'left' : 'right';
    mRight = 3 - m;
    cRight = 3 - c;
    mBoat = 0;
    cBoat = 0;
    if (boatSide === 'left') {
        boat.setAttribute('data-side', 'left');
    } else {
        boat.setAttribute('data-side', 'right');
    }
    render();
    checkGameState();
}

let solveInterval = null;

document.getElementById('solveBtn').onclick = () => {
    if (!gameActive) return;
    if (solveInterval) clearInterval(solveInterval);
    
    // First, force everyone off the boat so BFS calculates from a clean state.
    if (mBoat > 0 || cBoat > 0) {
        if (boatSide === 'left') { mLeft += mBoat; cLeft += cBoat; }
        else { mRight += mBoat; cRight += cBoat; }
        mBoat = 0; cBoat = 0;
        render();
    }

    statusMsg.textContent = "AI is computing the shortest path using Breadth-First Search...";
    
    setTimeout(() => {
        const path = bfsSolve();
        solutionSteps.classList.add('active');
        solutionSteps.innerHTML = '<h3>Optimal Path Found (BFS):</h3>';
        
        if (path) {
            statusMsg.textContent = "Solution generated! Executing steps automatically...";
            let stepIndex = 0;

            solveInterval = setInterval(() => {
                if (stepIndex >= path.length) {
                    clearInterval(solveInterval);
                    return;
                }

                const step = path[stepIndex];
                
                // Add to text log
                const el = document.createElement('div');
                el.className = 'step';
                el.textContent = `Step ${stepIndex + 1}: ${step.text}`;
                solutionSteps.appendChild(el);
                
                // Animate state
                applyState(step.state);

                stepIndex++;
            }, 1200); // Wait 1.2s between steps

        } else {
            statusMsg.textContent = "No solution found from this current state. Restart to try again.";
        }
    }, 500);
};

// Start
initGame();
