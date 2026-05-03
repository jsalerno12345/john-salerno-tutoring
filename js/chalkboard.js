// ─── CHALKBOARD CANVAS ANIMATION ──────────────────────────────────────────────
(function () {
  const canvas = document.getElementById('chalkboard-canvas');
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  window.addEventListener('resize', () => { resize(); initItems(); draw(); });
  resize();

  // Chalk color variants — white, soft yellow, pale blue, soft green, soft pink
  const chalkColors = [
    'rgba(255,255,255,',
    'rgba(230,210,140,',
    'rgba(160,200,220,',
    'rgba(150,210,170,',
    'rgba(220,180,180,',
  ];

  // Math expressions to scatter across the board
  const expressions = [
    '∫₀^∞ e^{-x²} dx = √π/2',
    'f\'(x) = lim_{h→0} [f(x+h)-f(x)]/h',
    'e^{iπ} + 1 = 0',
    '∑_{n=1}^∞ 1/n² = π²/6',
    'P(A|B) = P(B|A)·P(A) / P(B)',
    'det(A) = ad - bc',
    'd/dx [sin x] = cos x',
    '∇²f = ∂²f/∂x² + ∂²f/∂y²',
    'σ² = E[X²] - (E[X])²',
    'F(x) = ∫ f(x) dx + C',
    'a² + b² = c²',
    'x = (-b ± √(b²-4ac)) / 2a',
    '∂u/∂t = α ∂²u/∂x²',
    'Σ xᵢ/n = x̄',
    'lim_{x→0} sin(x)/x = 1',
    'f(x) = Σ f^(n)(a)(x-a)ⁿ/n!',
    '∮ F·dr = ∬(∇×F)·dS',
    'rank(A) + nullity(A) = n',
    'Var(X+Y) = Var(X)+Var(Y)+2Cov(X,Y)',
    'dy/dx + P(x)y = Q(x)',
  ];

  let items = [];

  function randColor(alpha) {
    const base = chalkColors[Math.floor(Math.random() * chalkColors.length)];
    return base + alpha + ')';
  }

  function initItems() {
    items = [];
    const W = canvas.width, H = canvas.height;

    // Place math expression items
    const count = Math.max(10, Math.floor((W * H) / 55000));
    for (let i = 0; i < count; i++) {
      items.push({
        type: 'text',
        text: expressions[Math.floor(Math.random() * expressions.length)],
        x: Math.random() * W,
        y: Math.random() * H,
        size: 13 + Math.random() * 10,
        angle: (Math.random() - 0.5) * 0.35,
        color: randColor(0.13 + Math.random() * 0.18),
        progress: Math.random(),
        speed: 0.0008 + Math.random() * 0.0012,
      });
    }

    // Place small graph sketch items
    const graphs = Math.max(4, Math.floor((W * H) / 130000));
    for (let i = 0; i < graphs; i++) {
      items.push({
        type: 'graph',
        kind: ['sine', 'parabola', 'line', 'bell'][Math.floor(Math.random() * 4)],
        x: 60 + Math.random() * (W - 120),
        y: 60 + Math.random() * (H - 120),
        size: 55 + Math.random() * 35,
        color: randColor(0.12 + Math.random() * 0.12),
        progress: Math.random(),
        speed: 0.0004 + Math.random() * 0.0006,
      });
    }
  }

  // Chalk stroke helper — jitters the path to look hand-drawn
  function chalkLine(x1, y1, x2, y2) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 3));
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const jx = (Math.random() - 0.5) * 0.8;
      const jy = (Math.random() - 0.5) * 0.8;
      ctx.lineTo(x1 + (x2 - x1) * t + jx, y1 + (y2 - y1) * t + jy);
    }
    ctx.stroke();
  }

  function drawGraph(item) {
    const { x, y, size, color, progress, kind } = item;
    const s = size;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;

    // Draw axes
    chalkLine(-s, 0, s, 0);
    chalkLine(0, -s * 0.75, 0, s * 0.75);

    // Draw curve clipped to current progress
    const pts = 60;
    const drawn = Math.floor(pts * Math.min(progress * 2, 1));

    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= drawn; i++) {
      const t = (i / pts) * 2 - 1; // range -1 to 1
      const px = t * s;
      let py;
      if (kind === 'sine')          py = -Math.sin(t * Math.PI * 1.5) * s * 0.5;
      else if (kind === 'parabola') py = (t * t - 0.5) * s * 0.9;
      else if (kind === 'bell')     py = -Math.exp(-t * t * 3) * s * 0.6;
      else                          py = t * s * 0.55; // straight line

      const jx = (Math.random() - 0.5) * 0.6;
      const jy = (Math.random() - 0.5) * 0.6;
      if (!started) { ctx.moveTo(px + jx, py + jy); started = true; }
      else ctx.lineTo(px + jx, py + jy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawText(item) {
    const { x, y, size, angle, color, text, progress } = item;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.font = `${size}px 'Courier New', monospace`;
    ctx.fillStyle = color;
    ctx.globalAlpha = 1;
    // Reveal characters progressively based on progress
    const partial = text.slice(0, Math.ceil(text.length * Math.min(progress * 1.5, 1)));
    ctx.fillText(partial, 0, 0);
    ctx.restore();
  }

  // Render the chalkboard green base with grain texture and vignette
  function drawBase() {
    ctx.fillStyle = '#1e3320';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle noise grain
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imageData.data;
    for (let i = 0; i < d.length; i += 4) {
      const noise = (Math.random() - 0.5) * 12;
      d[i]     = Math.max(0, Math.min(255, d[i]     + noise));
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + noise));
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + noise));
    }
    ctx.putImageData(imageData, 0, 0);

    // Radial vignette
    const vg = ctx.createRadialGradient(
      canvas.width / 2, canvas.height / 2, canvas.height * 0.2,
      canvas.width / 2, canvas.height / 2, canvas.height
    );
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  let lastTime = 0;
  function draw(ts = 0) {
    const dt = ts - lastTime;
    lastTime = ts;

    drawBase();

    items.forEach(item => {
      item.progress += item.speed * dt;
      if (item.progress > 1.6) {
        // Respawn at a new random position
        item.progress = 0;
        item.x = Math.random() * canvas.width;
        item.y = Math.random() * canvas.height;
        if (item.type === 'text') {
          item.text  = expressions[Math.floor(Math.random() * expressions.length)];
          item.angle = (Math.random() - 0.5) * 0.35;
        }
        item.color = randColor(0.12 + Math.random() * 0.18);
      }

      if (item.type === 'text') drawText(item);
      else drawGraph(item);
    });

    requestAnimationFrame(draw);
  }

  initItems();
  requestAnimationFrame(draw);
})();
