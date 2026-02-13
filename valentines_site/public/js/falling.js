document.addEventListener('DOMContentLoaded', () => {
    const container = document.body;
    const elements = ['❤️', 'pw-rose', 'pw-rose-petal']; // Using emoji heart and classes for roses/petals if we had images, but let's stick to emojis for simplicity first, or CSS shapes.
    // Actually, user asked for "rose petals". I can use a simple CSS shape or an emoji 🌹.
    // Let's use a mix of emojis for now to be lightweight and reliable: ❤️, 🌹, 🌸

    const icons = ['❤️', '🌹', '🌸', '💖', '💗'];

    function createFallingElement() {
        const el = document.createElement('div');
        el.classList.add('falling-element');
        el.innerText = icons[Math.floor(Math.random() * icons.length)];

        el.style.left = Math.random() * 100 + 'vw';
        el.style.animationDuration = Math.random() * 3 + 4 + 's'; // 4-7s
        el.style.fontSize = Math.random() * 1.5 + 1 + 'rem'; // 1-2.5rem
        el.style.opacity = Math.random() * 0.5 + 0.3;

        container.appendChild(el);

        setTimeout(() => {
            el.remove();
        }, 7000);
    }

    setInterval(createFallingElement, 400); // New element every 400ms
});
