/* ============================================================
   PARTICLES
============================================================ */
const canvas = document.getElementById('particles');
const ctx    = canvas.getContext('2d');

// fewer particles on mobile for performance
const isMobile = window.innerWidth < 600;
const COUNT    = isMobile ? 14 : 28;
const EMOJIS   = ['🌸','💗','✨','🌷','💫','🩷','🌺'];

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas, { passive: true });

class Particle {
  constructor() { this.reset(true); }
  reset(initial = false) {
    this.x        = Math.random() * canvas.width;
    this.y        = initial ? Math.random() * canvas.height : canvas.height + 40;
    this.vy       = -(0.35 + Math.random() * 0.6);
    this.vx       = (Math.random() - .5) * 0.3;
    this.size     = 12 + Math.random() * 8;
    this.alpha    = 0;
    this.target   = 0.45 + Math.random() * 0.3;
    this.emoji    = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    this.rot      = Math.random() * Math.PI * 2;
    this.rotV     = (Math.random() - .5) * 0.012;
    this.life     = 0;
    this.maxLife  = 200 + Math.random() * 180;
  }
  update() {
    this.life++;
    this.y   += this.vy;
    this.x   += this.vx;
    this.rot += this.rotV;
    const half = this.maxLife / 2;
    if      (this.life < 40)          this.alpha = (this.life / 40) * this.target;
    else if (this.life > half)        this.alpha = ((this.maxLife - this.life) / half) * this.target;
    else                              this.alpha = this.target;
    if (this.life >= this.maxLife) this.reset();
  }
  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.font = `${this.size}px serif`;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.fillText(this.emoji, -this.size / 2, this.size / 2);
    ctx.restore();
  }
}

const particles = Array.from({ length: COUNT }, () => new Particle());

function particleLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(particleLoop);
}
particleLoop();

/* ============================================================
   SCROLL REVEAL
============================================================ */
function checkAOS() {
  document.querySelectorAll('[data-aos]:not(.aos-animate)').forEach(el => {
    const delay = parseFloat(el.dataset.aosDelay || 0);
    if (el.getBoundingClientRect().top < window.innerHeight - 60) {
      setTimeout(() => el.classList.add('aos-animate'), delay);
    }
  });
}
window.addEventListener('scroll',  checkAOS, { passive: true });
window.addEventListener('resize',  checkAOS, { passive: true });
// slight delay so fonts load first
setTimeout(checkAOS, 120);

/* ============================================================
   HERO PARALLAX (desktop only, subtle)
============================================================ */
if (!isMobile) {
  const orbs = document.querySelectorAll('.hero-bg-orb');
  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    if (orbs[0]) orbs[0].style.transform = `translate(${sy*.04}px,${-sy*.07}px)`;
    if (orbs[1]) orbs[1].style.transform = `translate(${-sy*.03}px,${sy*.05}px)`;
  }, { passive: true });
}

/* ============================================================
   GALLERY LIGHTBOX
============================================================ */
const overlay = document.createElement('div');
overlay.style.cssText = [
  'position:fixed','inset:0',
  'background:rgba(25,8,12,.88)',
  'display:none','align-items:center','justify-content:center',
  'z-index:9000','opacity:0','transition:opacity .3s',
  'cursor:zoom-out',
  'backdrop-filter:blur(10px)','-webkit-backdrop-filter:blur(10px)',
  'padding:1rem'
].join(';');

const lbImg = document.createElement('img');
lbImg.style.cssText = [
  'max-width:92vw','max-height:88vh',
  'border-radius:18px',
  'box-shadow:0 24px 70px rgba(0,0,0,.55)',
  'transform:scale(.88)','transition:transform .3s',
  'object-fit:contain'
].join(';');

overlay.appendChild(lbImg);
document.body.appendChild(overlay);
overlay.addEventListener('click', closeLB);

function openLB(src) {
  lbImg.src = src;
  overlay.style.display = 'flex';
  requestAnimationFrame(() => {
    overlay.style.opacity  = '1';
    lbImg.style.transform  = 'scale(1)';
  });
}
function closeLB() {
  overlay.style.opacity = '0';
  lbImg.style.transform = 'scale(.88)';
  setTimeout(() => { overlay.style.display = 'none'; }, 300);
}

document.querySelectorAll('.g-item').forEach(item => {
  item.addEventListener('click', () => {
    const img = item.querySelector('img');
    if (img && img.style.display !== 'none' && img.complete && img.naturalWidth > 0) {
      openLB(img.src);
    }
  });
});

/* swipe to close lightbox on mobile */
let touchStartY = 0;
overlay.addEventListener('touchstart', e => { touchStartY = e.touches[0].clientY; }, { passive: true });
overlay.addEventListener('touchend',   e => {
  if (Math.abs(e.changedTouches[0].clientY - touchStartY) > 60) closeLB();
});
