(() => {
  const MIN_STAGE = 1;
  const MAX_STAGE = 5;

  const btnMailslot = document.getElementById('btn-mailslot');
  const btnClosedEnvelope = document.getElementById('btn-closed-envelope');
  const btnOpenEnvelope = document.getElementById('btn-open-envelope');
  const btnReplay = document.getElementById('btn-replay');
  const confettiCanvas = document.getElementById('confetti-canvas');

  let currentStage = 1;
  let confettiAnimId = null;

  function parseStageFromHash() {
    const match = window.location.hash.match(/^#page-([1-5])$/);
    return match ? Number(match[1]) : 1;
  }

  function setStage(stage, { updateHash = true } = {}) {
    const clamped = Math.max(MIN_STAGE, Math.min(MAX_STAGE, stage));
    const prevStage = currentStage;
    currentStage = clamped;
    document.body.setAttribute('data-stage', String(clamped));

    if (updateHash) {
      const targetHash = `#page-${clamped}`;
      if (window.location.hash !== targetHash) {
        history.pushState({ stage: clamped }, '', targetHash);
      }
    }

    if (clamped === 5 && prevStage !== 5) {
      launchConfetti();
    } else if (clamped !== 5) {
      stopConfetti();
    }

    if (clamped === 5) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  function advanceStage() {
    if (currentStage < MAX_STAGE) {
      setStage(currentStage + 1);
    }
  }

  // Interactive Click Handlers
  btnMailslot.addEventListener('click', () => {
    if (currentStage === 1) {
      setStage(2);
    }
  });

  btnClosedEnvelope.addEventListener('click', () => {
    if (currentStage === 2) {
      setStage(3);
    }
  });

  btnOpenEnvelope.addEventListener('click', () => {
    if (currentStage === 3) {
      setStage(4);
    } else if (currentStage === 4) {
      setStage(5);
    }
  });

  btnReplay.addEventListener('click', () => {
    setStage(1);
  });

  // Browser Back / Forward sync
  window.addEventListener('hashchange', () => {
    const hashStage = parseStageFromHash();
    if (hashStage !== currentStage) {
      setStage(hashStage, { updateHash: false });
    }
  });

  window.addEventListener('popstate', () => {
    const hashStage = parseStageFromHash();
    if (hashStage !== currentStage) {
      setStage(hashStage, { updateHash: false });
    }
  });

  // Keyboard accessibility: Enter / Space advances when focused on body
  window.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target === document.body && currentStage < MAX_STAGE) {
      e.preventDefault();
      advanceStage();
    }
  });

  // ==================== CELEBRATORY CONFETTI (STAGE 5) ====================
  function stopConfetti() {
    if (confettiAnimId) {
      cancelAnimationFrame(confettiAnimId);
      confettiAnimId = null;
    }
    const ctx = confettiCanvas.getContext('2d');
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }

  function launchConfetti() {
    stopConfetti();
    const ctx = confettiCanvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      confettiCanvas.width = window.innerWidth * dpr;
      confettiCanvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const colors = ['#f497b6', '#cfc4e8', '#a8cbe4', '#bdd8c4', '#ffd966', '#ef4c99', '#f7b2c4'];
    const particles = Array.from({ length: 72 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * 260,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 1.4,
      vy: 1.5 + Math.random() * 2.2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.12,
      opacity: 0.9,
    }));

    const startTime = performance.now();
    const duration = 4200;

    function tick(now) {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      let alive = false;
      for (const p of particles) {
        p.x += p.vx + Math.sin(elapsed * 0.002 + p.rot) * 0.4;
        p.y += p.vy;
        p.rot += p.vrot;
        if (elapsed > duration - 1200) {
          p.opacity = Math.max(0, p.opacity - 0.018);
        }
        if (p.opacity > 0.01 && p.y < window.innerHeight + 30) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }

      if (alive && elapsed < duration) {
        confettiAnimId = requestAnimationFrame(tick);
      } else {
        stopConfetti();
      }
    }

    confettiAnimId = requestAnimationFrame(tick);
  }

  // Initialize from current URL hash
  const initialStage = parseStageFromHash();
  if (!window.location.hash) {
    history.replaceState({ stage: 1 }, '', '#page-1');
  }
  setStage(initialStage, { updateHash: false });
  if (initialStage === 5) {
    launchConfetti();
  }
})();
