const urlParams = new URLSearchParams(window.location.search);
const proposalId = urlParams.get('id');

const canvas = document.getElementById('scratch-pad');
const ctx = canvas.getContext('2d');
const card = document.getElementById('card');
const responseActions = document.getElementById('response-actions');
const yesBtn = document.getElementById('yes-btn');
const noBtn = document.getElementById('no-btn');
const proposalText = document.getElementById('proposal-text');
const proposalImg = document.getElementById('proposal-img');
const mainContainer = document.getElementById('main-container');
const landingContainer = document.getElementById('landing-container');
const errorContainer = document.getElementById('error-container');
const mainTitle = document.getElementById('main-title');

let isRevealed = false;
let isDrawing = false;

// Resistance Messages (Funny & Cute)
const noMessages = [
    "No? 😢",
    "Are you suuure?",
    "Pookie please? 🥺",
    "Don't break my heart! 💔",
    "Think again! 💭",
    "I'll give you chocolate! 🍫",
    "You don't mean that! 😭",
    "Pretty please? 🎀",
    "Click the other one! 👉",
    "My heart... 🚑"
];

// Name Modal Elements
const nameModal = document.getElementById('name-modal');
const modalOverlay = document.getElementById('modal-overlay');
const nameForm = document.getElementById('name-form');
const viewerNameInput = document.getElementById('viewer-name');

let viewerName = localStorage.getItem('viewerName_' + proposalId); // Per-proposal name or global? Let's do per proposal mostly or just one.
// Actually, simple is best. Just session/local storage for this flow.

// Initialize
async function init() {
    // If no ID, show Landing Page
    if (!proposalId) {
        mainContainer.classList.add('hidden');
        landingContainer.classList.remove('hidden');
        return;
    }

    // Check for Name
    if (!viewerName) {
        nameModal.style.display = 'block';
        modalOverlay.style.display = 'block';
        mainContainer.classList.add('hidden'); // Ensure main is hidden until name

        nameForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = viewerNameInput.value.trim();
            if (name) {
                viewerName = name;
                localStorage.setItem('viewerName_' + proposalId, name);
                nameModal.style.display = 'none';
                modalOverlay.style.display = 'none';
                mainContainer.classList.remove('hidden');
                loadProposal(); // Proceed to load
            }
        });
        return;
    }

    loadProposal();
}

async function loadProposal() {
    try {
        const res = await fetch(`/api/proposals/${proposalId}`);
        if (!res.ok) throw new Error('Not Found');

        const data = await res.json();

        proposalText.textContent = data.message;
        if (data.imageUrl) {
            proposalImg.src = data.imageUrl;
            proposalImg.classList.remove('hidden');
        }

        // Initialize Canvas
        initCanvas();
        setupCanvasEvents();

        // Track View with Name
        fetch(`/api/proposals/${proposalId}/view`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ viewerName })
        });

    } catch (err) {
        console.error(err);
        mainContainer.classList.add('hidden');
        landingContainer.classList.add('hidden');
        nameModal.style.display = 'none';
        modalOverlay.style.display = 'none';
        errorContainer.classList.remove('hidden');
    }
}

function initCanvas() {
    if (isRevealed) return;

    const width = card.offsetWidth;
    const height = card.offsetHeight;

    canvas.width = width;
    canvas.height = height;

    // Fill with Grey/Dark Scratch Texture (to match chalkboard/desk theme)
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(0, 0, width, height);

    // Add noise/texture to scratch layer
    for (let i = 0; i < 5000; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        ctx.fillStyle = Math.random() > 0.5 ? '#555' : '#333';
        ctx.fillRect(x, y, 2, 2);
    }

    // Add "Scratch Here" text
    ctx.font = "30px 'Permanent Marker', cursive";
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.fillText("Scratch Here!", width / 2, height / 2);
}

function setupCanvasEvents() {
    // Event Listeners
    canvas.addEventListener('mousedown', startScratch);
    canvas.addEventListener('touchstart', startScratch);

    // Handle Window Resize
    window.addEventListener('resize', () => {
        if (!isRevealed) {
            initCanvas();
        }
    });

    canvas.addEventListener('mousemove', scratch);
    canvas.addEventListener('touchmove', scratch);

    canvas.addEventListener('mouseup', stopScratch);
    canvas.addEventListener('touchend', stopScratch);
}

function startScratch(e) {
    isDrawing = true;
    scratch(e);
}

function stopScratch() {
    isDrawing = false;
    checkReveal();
}

function scratch(e) {
    if (!isDrawing) return;

    e.preventDefault(); // Prevent scrolling on touch

    const rect = canvas.getBoundingClientRect();
    const x = (e.pageX || e.touches[0].pageX) - rect.left - window.scrollX;
    const y = (e.pageY || e.touches[0].pageY) - rect.top - window.scrollY;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
}

function checkReveal() {
    if (isRevealed) return;

    // Check pixels
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    let transparent = 0;

    for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] === 0) transparent++;
    }

    const percentage = (transparent / (pixels.length / 4)) * 100;

    if (percentage > 50) {
        revealFull();
    }
}

function revealFull() {
    isRevealed = true;
    canvas.style.transition = 'opacity 1s';
    canvas.style.opacity = '0';
    setTimeout(() => {
        canvas.style.display = 'none';
        responseActions.classList.remove('hidden');
        // Update Title
        if (mainTitle) mainTitle.innerText = "Will you?";
    }, 1000);
}

// Button Interactions
noBtn.addEventListener('click', () => {
    // Change Text
    const randomMsg = noMessages[Math.floor(Math.random() * noMessages.length)];
    noBtn.textContent = randomMsg;

    // Grow Yes Button
    const currentSize = parseFloat(window.getComputedStyle(yesBtn).fontSize);
    yesBtn.style.fontSize = `${currentSize * 1.2}px`;
    yesBtn.style.padding = `${parseFloat(window.getComputedStyle(yesBtn).paddingTop) * 1.1}px ${parseFloat(window.getComputedStyle(yesBtn).paddingRight) * 1.1}px`;

    // Move No Button (optional, keep it simple for now)

    // Track Reject
    if (proposalId && viewerName) {
        fetch(`/api/proposals/${proposalId}/reject`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ viewerName })
        }).catch(err => console.error('Error tracking reject:', err));
    }
});

yesBtn.addEventListener('click', async () => {
    // Confetti
    confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
    });

    // Update UI
    mainContainer.innerHTML = `
        <h1 style="font-size: 2.5rem; margin-bottom: 20px;">YAY! ❤️</h1>
        
        <div style="font-size: 5rem; margin: 20px 0;">💐</div>
        <p style="font-size: 1.5rem;">Best. Day. Ever.</p>

        <div style="margin-top: 30px; border-top: 1px solid #aaa; padding-top: 20px;">
            <p style="font-size: 1rem; color: #444;">Want to make your own?</p>
            <a href="create.html" class="btn" style="background-color: var(--accent-gold); font-size: 1rem;">Create Proposal</a>
        </div>
    `;

    // API Call
    await fetch(`/api/proposals/${proposalId}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ viewerName })
    });
});

init();
