// Create tech background elements
function createTechBackground() {
    // Create grid
    const grid = document.createElement('div');
    grid.className = 'grid';
    document.body.appendChild(grid);

    // Create glow effect
    const glow = document.createElement('div');
    glow.className = 'glow';
    document.body.appendChild(glow);

    // Create tech circles container
    const techCircles = document.createElement('div');
    techCircles.className = 'tech-circles';
    document.body.appendChild(techCircles);

    // Add circles
    for (let i = 0; i < 10; i++) {
        const circle = document.createElement('div');
        circle.className = 'circle';
        circle.style.width = Math.random() * 100 + 20 + 'px';
        circle.style.height = circle.style.width;
        circle.style.left = Math.random() * 100 + '%';
        circle.style.top = Math.random() * 100 + '%';
        circle.style.animationDelay = Math.random() * 5 + 's';
        circle.style.animationDuration = Math.random() * 10 + 10 + 's';
        techCircles.appendChild(circle);
    }

    // Add hexagons
    for (let i = 0; i < 8; i++) {
        const hexagon = document.createElement('div');
        hexagon.className = 'hexagon';
        hexagon.style.left = Math.random() * 100 + '%';
        hexagon.style.top = Math.random() * 100 + '%';
        hexagon.style.animationDelay = Math.random() * 5 + 's';
        hexagon.style.animationDuration = Math.random() * 10 + 15 + 's';
        techCircles.appendChild(hexagon);
    }

    // Create digital rain
    const digitalRain = document.createElement('div');
    digitalRain.className = 'digital-rain';
    document.body.appendChild(digitalRain);

    // Add rain columns
    for (let i = 0; i < 20; i++) {
        const column = document.createElement('div');
        column.className = 'rain-column';
        column.style.left = Math.random() * 100 + '%';
        column.style.animationDelay = Math.random() * 5 + 's';
        column.textContent = '01'.repeat(Math.floor(Math.random() * 10 + 5));
        digitalRain.appendChild(column);
    }
}

// Initialize background when the DOM is loaded
function startBackgroundColorCycle() {
    // Define a set of background themes (gradient + accent color)
    const themes = [
        {
            bg: 'linear-gradient(135deg, #0f1720 0%, #111827 50%, #19202a 100%)',
            accentRgb: '65,105,225',
            accentHex: '#4169e1'
        },
        {
            bg: 'linear-gradient(135deg, #071029 0%, #072036 50%, #0b2338 100%)',
            accentRgb: '94,154,255',
            accentHex: '#5e9aff'
        },
        {
            bg: 'linear-gradient(135deg, #08121a 0%, #0b1a27 50%, #10242f 100%)',
            accentRgb: '120,180,200',
            accentHex: '#78b4c8'
        },
        {
            bg: 'linear-gradient(135deg, #0b0f14 0%, #0f1519 50%, #162028 100%)',
            accentRgb: '150,170,210',
            accentHex: '#96aad2'
        }
    ];

    let idx = 0;
    function applyTheme(t) {
        const root = document.documentElement;
        root.style.setProperty('--bg', t.bg);
        root.style.setProperty('--accent-rgb', t.accentRgb);
        root.style.setProperty('--accent-hex', t.accentHex);
    }

    // Apply initial theme
    applyTheme(themes[idx]);

    // Cycle every 6 seconds
    setInterval(() => {
        idx = (idx + 1) % themes.length;
        applyTheme(themes[idx]);
    }, 6000);
}

document.addEventListener('DOMContentLoaded', () => {
    createTechBackground();
    startBackgroundColorCycle();
});