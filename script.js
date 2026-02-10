const canvas = document.getElementById('neuralCanvas');
const ctx = canvas.getContext('2d');

let nodes = [];
const mouse = { x: null, y: null, radius: 150 }; // Radius for mouse interaction

// Configuration - Change these to experiment!
const NODE_COUNT = 1000;
const CONNECTION_DISTANCE = 100;
const NODE_SPEED = 0.3;

// Resize canvas to fill window
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    init(); // Re-initialize nodes on resize to prevent gaps
}

window.addEventListener('resize', resize);
window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

// Touch support for tablets/phones
window.addEventListener('touchmove', (e) => {
    mouse.x = e.touches[0].clientX;
    mouse.y = e.touches[0].clientY;
});

class Node {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * NODE_SPEED;
        this.vy = (Math.random() - 0.5) * NODE_SPEED;
        this.radius = 2;
    }

    update() {
        // Move node
        this.x += this.vx;
        this.y += this.vy;

        // Bounce off walls
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

        // Interaction with mouse
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        // If mouse is close, draw a line and make node glow
        if (distance < mouse.radius) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0, 255, 200, ${1 - distance/mouse.radius})`;
            ctx.lineWidth = 1;
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
            this.glow = true;
        } else {
            this.glow = false;
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.glow ? '#00ffc8' : '#555';
        ctx.fill();
    }
}

function init() {
    nodes = [];
    // Adjust node count based on screen size (fewer on mobile)
    const count = canvas.width < 600 ? NODE_COUNT / 2 : NODE_COUNT;
    for (let i = 0; i < count; i++) {
        nodes.push(new Node());
    }
}

function connectNodes() {
    for (let a = 0; a < nodes.length; a++) {
        for (let b = a; b < nodes.length; b++) {
            let dx = nodes[a].x - nodes[b].x;
            let dy = nodes[a].y - nodes[b].y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < CONNECTION_DISTANCE) {
                // Lines get more transparent the further apart they are
                let opacity = 1 - distance / CONNECTION_DISTANCE;
                ctx.strokeStyle = `rgba(100, 100, 100, ${opacity})`;
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(nodes[a].x, nodes[a].y);
                ctx.lineTo(nodes[b].x, nodes[b].y);
                ctx.stroke();
            }
        }
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    connectNodes();
    nodes.forEach(node => {
        node.update();
        node.draw();
    });

    requestAnimationFrame(animate);
}

resize();
animate();

/**
 * Fetches news items from an external HTML file and 
 * injects them into the news container.
 */
async function loadNews() {
    const container = document.getElementById('news-container');
    
    try {
        // 1. Request the news.html file
        const response = await fetch('news.html');
        
        // 2. Check if the file exists
        if (!response.ok) {
            throw new Error('Could not find news.html');
        }

        // 3. Convert response to text
        const data = await response.text();

        // 4. Inject the text into our container
        container.innerHTML = data;
    } catch (error) {
        console.error('Error loading news:', error);
        container.innerHTML = '<p>Check back later for updates.</p>';
    }
}

// Call the function when the page loads
window.addEventListener('DOMContentLoaded', loadNews);