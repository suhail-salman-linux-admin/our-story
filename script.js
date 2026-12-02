const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Photo ka exact filename aur niche dikhne wala naam
const IMAGE_SRC = 'photo.jpg';
const DISPLAY_NAME = 'SUHAIL';

let particles = [];
const mouse = { x: null, y: null, radius: 90 };

window.addEventListener('mousemove', (e) => {
  mouse.x = e.x;
  mouse.y = e.y;
});

window.addEventListener('touchmove', (e) => {
  if (e.touches.length > 0) {
    mouse.x = e.touches[0].clientX;
    mouse.y = e.touches[0].clientY;
  }
});

class Drone {
  constructor(targetX, targetY, brightness) {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.targetX = targetX;
    this.targetY = targetY;
    this.size = brightness > 170 ? 2.1 : 1.5;
    this.ease = 0.03 + Math.random() * 0.03;
    this.color = brightness > 180 ? '#fff6d6' : '#f5c77e';
    this.phase = Math.random() * Math.PI * 2;
  }

  update() {
    if (mouse.x !== null) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < mouse.radius) {
        const angle = Math.atan2(dy, dx);
        const force = (mouse.radius - dist) / mouse.radius;
        this.x -= Math.cos(angle) * force * 18;
        this.y -= Math.sin(angle) * force * 18;
      }
    }

    this.phase += 0.04;
    const hoverX = Math.cos(this.phase) * 0.7;
    const hoverY = Math.sin(this.phase) * 0.7;

    this.x += (this.targetX + hoverX - this.x) * this.ease;
    this.y += (this.targetY + hoverY - this.y) * this.ease;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#ffbe55';
    ctx.fill();
  }
}

function buildDroneShow(img) {
  particles = [];
  const offCanvas = document.createElement('canvas');
  const offCtx = offCanvas.getContext('2d');

  offCanvas.width = canvas.width;
  offCanvas.height = canvas.height;

  const maxH = canvas.height * 0.58;
  const scale = Math.min((canvas.width * 0.75) / img.width, maxH / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const offsetX = (canvas.width - drawW) / 2;
  const offsetY = canvas.height * 0.08;

  offCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

  const fontSize = Math.min(canvas.width * 0.11, 72);
  offCtx.font = `bold ${fontSize}px Arial`;
  offCtx.fillStyle = '#ffffff';
  offCtx.textAlign = 'center';
  offCtx.fillText(DISPLAY_NAME, canvas.width / 2, offsetY + drawH + fontSize * 1.15);

  const imageData = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height).data;
  const gap = canvas.width < 600 ? 6 : 8;

  for (let y = 0; y < offCanvas.height; y += gap) {
    for (let x = 0; x < offCanvas.width; x += gap) {
      const index = (y * offCanvas.width + x) * 4;
      const r = imageData[index];
      const g = imageData[index + 1];
      const b = imageData[index + 2];
      const a = imageData[index + 3];

      const brightness = (r + g + b) / 3;

      if (a > 128 && brightness > 95) {
        particles.push(new Drone(x, y, brightness));
      }
    }
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.shadowBlur = 0;

  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].draw();
  }
  requestAnimationFrame(animate);
}

const img = new Image();
img.src = IMAGE_SRC;
img.onload = () => {
  buildDroneShow(img);
  animate();
};

window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  if (img.complete) buildDroneShow(img);
});
