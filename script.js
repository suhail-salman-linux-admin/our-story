const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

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
  constructor(targetX, targetY, strength) {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.targetX = targetX;
    this.targetY = targetY;
    this.size = strength > 110 ? 2.0 : 1.4;
    this.ease = 0.035 + Math.random() * 0.03;
    this.color = strength > 120 ? '#fff8e1' : '#f5c77e';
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
    const hoverX = Math.cos(this.phase) * 0.6;
    const hoverY = Math.sin(this.phase) * 0.6;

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

  // Portrait ko center mein fit karein
  const maxH = canvas.height * 0.60;
  const scale = Math.min((canvas.width * 0.80) / img.width, maxH / img.height);
  const drawW = Math.floor(img.width * scale);
  const drawH = Math.floor(img.height * scale);
  const offsetX = Math.floor((canvas.width - drawW) / 2);
  const offsetY = Math.floor(canvas.height * 0.07);

  offCtx.drawImage(img, offsetX, offsetY, drawW, drawH);
  const imgData = offCtx.getImageData(offsetX, offsetY, drawW, drawH).data;

  // Grayscale array banayein
  const gray = new Float32Array(drawW * drawH);
  for (let i = 0; i < drawW * drawH; i++) {
    const idx = i * 4;
    gray[i] = 0.299 * imgData[idx] + 0.587 * imgData[idx + 1] + 0.114 * imgData[idx + 2];
  }

  // Sobel Edge Detection (Sirf face outlines, eyes, hair aur edges nikalne ke liye)
  const gap = canvas.width < 600 ? 4 : 5;
  for (let y = 2; y < drawH - 2; y += gap) {
    for (let x = 2; x < drawW - 2; x += gap) {
      // Photo ke outer border ko skip karein taaki box line na bane
      if (x < 6 || x > drawW - 6 || y < 6 || y > drawH - 6) continue;

      const gx =
        -gray[(y - 1) * drawW + (x - 1)] + gray[(y - 1) * drawW + (x + 1)] +
        -2 * gray[y * drawW + (x - 1)]     + 2 * gray[y * drawW + (x + 1)] +
        -gray[(y + 1) * drawW + (x - 1)] + gray[(y + 1) * drawW + (x + 1)];

      const gy =
        -gray[(y - 1) * drawW + (x - 1)] - 2 * gray[(y - 1) * drawW + x] - gray[(y - 1) * drawW + (x + 1)] +
         gray[(y + 1) * drawW + (x - 1)] + 2 * gray[(y + 1) * drawW + x] + gray[(y + 1) * drawW + (x + 1)];

      const edgeStrength = Math.hypot(gx, gy);

      // Threshold: Isse kam ya zyada karke detail control kar sakte hain (default 55)
      if (edgeStrength > 55) {
        particles.push(new Drone(offsetX + x, offsetY + y, edgeStrength));
      }
    }
  }

  // Niche SUHAIL naam ke dots add karein
  offCtx.clearRect(0, 0, offCanvas.width, offCanvas.height);
  const fontSize = Math.min(canvas.width * 0.10, 68);
  offCtx.font = `bold ${fontSize}px Arial`;
  offCtx.fillStyle = '#ffffff';
  offCtx.textAlign = 'center';
  offCtx.fillText(DISPLAY_NAME, canvas.width / 2, offsetY + drawH + fontSize * 1.15);

  const textData = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height).data;
  const textGap = canvas.width < 600 ? 5 : 6;
  for (let y = 0; y < offCanvas.height; y += textGap) {
    for (let x = 0; x < offCanvas.width; x += textGap) {
      const idx = (y * offCanvas.width + x) * 4;
      if (textData[idx + 3] > 128) {
        particles.push(new Drone(x, y, 150));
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
