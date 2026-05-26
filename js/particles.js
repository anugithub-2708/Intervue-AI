/* ========================================
   INTERVUE AI — Particle Background
   Lightweight canvas-based floating particles
   with mouse reactivity and subtle connections.
   ======================================== */

const Particles = {
  canvas: null,
  ctx: null,
  particles: [],
  mouse: { x: -1000, y: -1000 },
  animationId: null,
  config: {
    count: 60,
    maxSize: 2,
    minSize: 0.5,
    speed: 0.3,
    connectionDistance: 120,
    mouseRepelDistance: 100,
    color: { r: 0, g: 212, b: 255 },       // Cyan
    secondaryColor: { r: 77, g: 124, b: 254 }, // Electric blue
    opacity: 0.4
  },

  /** Initialize the particle system */
  init() {
    this.canvas = document.getElementById('particles-canvas');
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.canvas.id = 'particles-canvas';
      this.canvas.className = 'particles-canvas';
      document.body.prepend(this.canvas);
    }
    this.ctx = this.canvas.getContext('2d');

    // Respect reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.canvas.style.display = 'none';
      return;
    }

    this._resize();
    this._createParticles();
    this._bindEvents();
    this._animate();
  },

  /** Create particle objects */
  _createParticles() {
    this.particles = [];
    // Adjust count based on screen size for performance
    const count = window.innerWidth < 768 ? 30 : this.config.count;

    for (let i = 0; i < count; i++) {
      const useSecondary = Math.random() > 0.6;
      const color = useSecondary ? this.config.secondaryColor : this.config.color;

      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * this.config.speed,
        vy: (Math.random() - 0.5) * this.config.speed,
        size: Math.random() * (this.config.maxSize - this.config.minSize) + this.config.minSize,
        opacity: Math.random() * this.config.opacity * 0.5 + this.config.opacity * 0.3,
        color: color,
        pulseSpeed: Math.random() * 0.02 + 0.005,
        pulsePhase: Math.random() * Math.PI * 2
      });
    }
  },

  /** Bind window events */
  _bindEvents() {
    window.addEventListener('resize', () => {
      this._resize();
      this._createParticles();
    });

    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
      this.mouse.x = -1000;
      this.mouse.y = -1000;
    });

    // Pause when tab not visible
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(this.animationId);
      } else {
        this._animate();
      }
    });
  },

  /** Handle canvas resize */
  _resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  },

  /** Animation loop */
  _animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const time = Date.now() * 0.001;

    // Update and draw particles
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      // Mouse repulsion
      const dx = p.x - this.mouse.x;
      const dy = p.y - this.mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < this.config.mouseRepelDistance && dist > 0) {
        const force = (this.config.mouseRepelDistance - dist) / this.config.mouseRepelDistance;
        p.vx += (dx / dist) * force * 0.5;
        p.vy += (dy / dist) * force * 0.5;
      }

      // Apply velocity with damping
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.99;
      p.vy *= 0.99;

      // Wrap around edges
      if (p.x < -10) p.x = this.canvas.width + 10;
      if (p.x > this.canvas.width + 10) p.x = -10;
      if (p.y < -10) p.y = this.canvas.height + 10;
      if (p.y > this.canvas.height + 10) p.y = -10;

      // Pulsing opacity
      const pulseOpacity = p.opacity + Math.sin(time * p.pulseSpeed * 10 + p.pulsePhase) * 0.15;
      const finalOpacity = Math.max(0.05, Math.min(pulseOpacity, 0.6));

      // Draw particle
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(${p.color.r}, ${p.color.g}, ${p.color.b}, ${finalOpacity})`;
      this.ctx.fill();

      // Draw connections between nearby particles
      for (let j = i + 1; j < this.particles.length; j++) {
        const p2 = this.particles[j];
        const cdx = p.x - p2.x;
        const cdy = p.y - p2.y;
        const cdist = Math.sqrt(cdx * cdx + cdy * cdy);

        if (cdist < this.config.connectionDistance) {
          const lineOpacity = (1 - cdist / this.config.connectionDistance) * 0.15;
          this.ctx.beginPath();
          this.ctx.moveTo(p.x, p.y);
          this.ctx.lineTo(p2.x, p2.y);
          this.ctx.strokeStyle = `rgba(${this.config.color.r}, ${this.config.color.g}, ${this.config.color.b}, ${lineOpacity})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
    }

    this.animationId = requestAnimationFrame(() => this._animate());
  },

  /** Destroy the particle system */
  destroy() {
    cancelAnimationFrame(this.animationId);
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
    this.particles = [];
  }
};
