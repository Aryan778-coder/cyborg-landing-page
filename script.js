/**
 * CYBORG_OS - Cybernetics & Bionic Web Platform Architecture
 * Features: High-performance canvas particle matrix, Web Audio API feedback,
 * interactive telemetry calculator, keyboard navigation shortcuts.
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ------------------------------------------------------------------------
     1. Web Audio API SFX Synthesizer
     ------------------------------------------------------------------------ */
  let soundEnabled = true;
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playCyberSound(type = 'hover') {
    if (!soundEnabled) return;
    initAudio();
    if (!audioCtx) return;

    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const now = audioCtx.currentTime;

      if (type === 'hover') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.05);
        gain.gain.setValueAtTime(0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'click') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === 'success') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.1);
        osc.frequency.setValueAtTime(783.99, now + 0.2);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      }
    } catch (e) {
      console.warn('Audio playback error', e);
    }
  }

  function toggleSFX() {
    soundEnabled = !soundEnabled;
    const sfxBtn = document.getElementById('sfx-toggle-btn');
    if (sfxBtn) {
      sfxBtn.classList.toggle('active', soundEnabled);
      sfxBtn.innerHTML = soundEnabled 
        ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg> SFX: ON <span class="hotkey-badge">M</span>`
        : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"></line><path d="M9 9v6a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path></svg> SFX: OFF <span class="hotkey-badge">M</span>`;
    }
    if (soundEnabled) playCyberSound('success');
  }

  // SFX Toggle Handler
  const sfxBtn = document.getElementById('sfx-toggle-btn');
  if (sfxBtn) {
    sfxBtn.addEventListener('click', toggleSFX);
  }

  // Add audio feedback to interactive elements
  document.querySelectorAll('.btn, .nav-link, .filter-btn, .config-opt-btn, .faq-header, .spec-tab-btn').forEach(el => {
    el.addEventListener('mouseenter', () => playCyberSound('hover'));
    el.addEventListener('click', () => playCyberSound('click'));
  });


  /* ------------------------------------------------------------------------
     Theme Switcher Handler (Light Pearl Glass / Dark Holographic)
     ------------------------------------------------------------------------ */
  const themeBtn = document.getElementById('theme-toggle-btn');
  const themeText = document.getElementById('theme-text');

  function setTheme(theme) {
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
      if (themeText) themeText.textContent = 'LIGHT';
    } else {
      document.documentElement.removeAttribute('data-theme');
      if (themeText) themeText.textContent = 'DARK';
    }
    localStorage.setItem('cyborg_theme', theme);
  }

  // Default to 'dark' Deep Midnight Obsidian theme for luxury initial impression
  const savedTheme = localStorage.getItem('cyborg_theme') || 'dark';
  setTheme(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      setTheme(newTheme);
      playCyberSound('click');
    });
  }


  /* ------------------------------------------------------------------------
     2. Matrix Canvas Grid & Particle Background Loop
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('bg-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const particles = [];
    const particleCount = Math.floor(width < 768 ? 35 : 70);

    let mouse = { x: null, y: null };
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: Math.random() * 2 + 1,
        color: Math.random() > 0.3 ? 'rgba(56, 189, 248, ' : 'rgba(129, 140, 248, '
      });
    }

    function animateParticles() {
      ctx.clearRect(0, 0, width, height);

      const isLight = document.documentElement.getAttribute('data-theme') === 'light';

      // Draw subtle grid lines
      ctx.strokeStyle = isLight ? 'rgba(79, 70, 229, 0.06)' : 'rgba(56, 189, 248, 0.04)';
      ctx.lineWidth = 1;
      const gridSize = 60;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Render & update particles
      particles.forEach((p, index) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Mouse attraction
        if (mouse.x !== null) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            p.x += dx * 0.015;
            p.y += dy * 0.015;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color + '0.7)';
        ctx.fill();

        // Connect nearby particles
        for (let j = index + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = isLight
              ? `rgba(79, 70, 229, ${0.18 * (1 - dist / 110)})`
              : `rgba(56, 189, 248, ${0.15 * (1 - dist / 110)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      });

      requestAnimationFrame(animateParticles);
    }

    animateParticles();
  }


  /* ------------------------------------------------------------------------
     3. Navigation & Scroll Effects
     ------------------------------------------------------------------------ */
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Active Section Link Highlight
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 200;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav-link[href="#${id}"]`);

      if (scrollPos >= top && scrollPos < top + height) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        if (link) link.classList.add('active');
      }
    });
  });

  // Mobile Navigation Toggle
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      mobileToggle.textContent = navMenu.classList.contains('active') ? '✕' : '☰';
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        if (mobileToggle) mobileToggle.textContent = '☰';
      });
    });
  }


  /* ------------------------------------------------------------------------
     4. Augmentations Filter Logic
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const augCards = document.querySelectorAll('.aug-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      augCards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.style.display = 'flex';
          card.style.animation = 'fadeIn 0.4s ease';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });


  /* ------------------------------------------------------------------------
     5. Interactive Bionic Configurator Calculator
     ------------------------------------------------------------------------ */
  const configOptions = document.querySelectorAll('.config-opt-btn');
  const meterPower = document.getElementById('meter-power');
  const meterLatency = document.getElementById('meter-latency');
  const meterCombat = document.getElementById('meter-combat');
  const powerVal = document.getElementById('power-val');
  const latencyVal = document.getElementById('latency-val');
  const combatVal = document.getElementById('combat-val');
  const summaryCost = document.getElementById('summary-cost');

  const selectedConfig = {
    neural: { name: 'Neural Link v4', power: 25, latency: 0.02, combat: 40, price: 45000 },
    chassis: { name: 'Titanium Exo Frame', power: 35, latency: 0.10, combat: 55, price: 50000 },
    ocular: { name: 'Optical HUD Cyber-Retina', power: 15, latency: 0.01, combat: 25, price: 25000 },
    kinetic: { name: 'Kinetic Bio-Energy Core', power: -30, latency: 0.00, combat: 15, price: 30000 }
  };

  function updateConfigTotals() {
    let totalPower = 0;
    let totalLatency = 0;
    let totalCombat = 0;
    let totalPrice = 0;

    Object.values(selectedConfig).forEach(item => {
      totalPower += item.power;
      totalLatency += item.latency;
      totalCombat += item.combat;
      totalPrice += item.price;
    });

    // Clamp values
    totalPower = Math.max(10, Math.min(100, totalPower));
    totalCombat = Math.min(100, totalCombat);

    if (meterPower) meterPower.style.width = `${totalPower}%`;
    if (meterLatency) meterLatency.style.width = `${Math.min(100, (0.25 - totalLatency) * 400)}%`;
    if (meterCombat) meterCombat.style.width = `${totalCombat}%`;

    if (powerVal) powerVal.textContent = `${totalPower}% Load`;
    if (latencyVal) latencyVal.textContent = `${totalLatency.toFixed(2)} ms`;
    if (combatVal) combatVal.textContent = `${totalCombat} Index`;
    if (summaryCost) summaryCost.textContent = `$${totalPrice.toLocaleString()}`;
  }

  configOptions.forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.dataset.group;
      document.querySelectorAll(`.config-opt-btn[data-group="${group}"]`).forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');

      selectedConfig[group] = {
        name: btn.querySelector('.opt-name').textContent,
        power: parseInt(btn.dataset.power, 10),
        latency: parseFloat(btn.dataset.latency),
        combat: parseInt(btn.dataset.combat, 10),
        price: parseInt(btn.dataset.price, 10)
      };

      updateConfigTotals();
    });
  });

  updateConfigTotals();


  /* ------------------------------------------------------------------------
     6. System Telemetry Canvas (Neural Waveform Chart)
     ------------------------------------------------------------------------ */
  const telemetryCanvas = document.getElementById('telemetry-canvas');
  if (telemetryCanvas) {
    const tCtx = telemetryCanvas.getContext('2d');
    let tWidth = telemetryCanvas.width = telemetryCanvas.offsetWidth;
    let tHeight = telemetryCanvas.height = telemetryCanvas.offsetHeight;

    window.addEventListener('resize', () => {
      tWidth = telemetryCanvas.width = telemetryCanvas.offsetWidth;
      tHeight = telemetryCanvas.height = telemetryCanvas.offsetHeight;
    });

    let waveOffset = 0;

    function renderWaveform() {
      tCtx.clearRect(0, 0, tWidth, tHeight);

      // Grid lines
      tCtx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
      tCtx.lineWidth = 1;
      for (let y = 0; y < tHeight; y += 30) {
        tCtx.beginPath();
        tCtx.moveTo(0, y);
        tCtx.lineTo(tWidth, y);
        tCtx.stroke();
      }

      // Draw primary neural wave
      tCtx.beginPath();
      tCtx.strokeStyle = '#00f0ff';
      tCtx.lineWidth = 2.5;
      tCtx.shadowColor = '#00f0ff';
      tCtx.shadowBlur = 12;

      for (let x = 0; x < tWidth; x++) {
        const y = tHeight / 2 +
          Math.sin((x + waveOffset) * 0.03) * 35 +
          Math.sin((x + waveOffset * 1.5) * 0.08) * 15;
        if (x === 0) tCtx.moveTo(x, y);
        else tCtx.lineTo(x, y);
      }
      tCtx.stroke();
      tCtx.shadowBlur = 0;

      // Draw secondary purple spike wave
      tCtx.beginPath();
      tCtx.strokeStyle = '#7000ff';
      tCtx.lineWidth = 1.5;
      for (let x = 0; x < tWidth; x++) {
        const y = tHeight / 2 + Math.cos((x - waveOffset) * 0.02) * 25;
        if (x === 0) tCtx.moveTo(x, y);
        else tCtx.lineTo(x, y);
      }
      tCtx.stroke();

      waveOffset += 2;
      requestAnimationFrame(renderWaveform);
    }

    renderWaveform();
  }

  // Telemetry Tab Switcher
  const specTabBtns = document.querySelectorAll('.spec-tab-btn');
  const specTabContents = document.querySelectorAll('.spec-tab-content');

  specTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      specTabBtns.forEach(b => b.classList.remove('active'));
      specTabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const targetId = btn.dataset.tab;
      const targetContent = document.getElementById(targetId);
      if (targetContent) targetContent.classList.add('active');
    });
  });


  /* ------------------------------------------------------------------------
     7. FAQ Accordion Logic
     ------------------------------------------------------------------------ */
  const faqHeaders = document.querySelectorAll('.faq-header');

  faqHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const isActive = item.classList.contains('active');

      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));

      if (!isActive) {
        item.classList.add('active');
      }
    });
  });


  /* ------------------------------------------------------------------------
     8. Reservation Modal Logic
     ------------------------------------------------------------------------ */
  const modalOverlay = document.getElementById('reservation-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const openModalBtns = document.querySelectorAll('.open-modal-btn');
  const reservationForm = document.getElementById('reservation-form');
  const modalSuccessMsg = document.getElementById('modal-success-msg');

  function openModal() {
    if (modalOverlay) {
      modalOverlay.classList.add('active');
      if (modalSuccessMsg) modalSuccessMsg.style.display = 'none';
      if (reservationForm) reservationForm.style.display = 'block';
    }
  }

  function closeModal() {
    if (modalOverlay) modalOverlay.classList.remove('active');
  }

  openModalBtns.forEach(btn => btn.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  }));

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  if (reservationForm) {
    reservationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      playCyberSound('success');
      
      const code = 'CY-' + Math.floor(1000 + Math.random() * 9000) + '-X';
      const codeSpan = document.getElementById('conf-code');
      if (codeSpan) codeSpan.textContent = code;

      reservationForm.style.display = 'none';
      if (modalSuccessMsg) modalSuccessMsg.style.display = 'block';
    });
  }


  /* ------------------------------------------------------------------------
     9. Interactive Cyber Terminal Shell & Global Hotkeys
     ------------------------------------------------------------------------ */
  const termInput = document.getElementById('term-input');
  const termOutput = document.getElementById('term-output');

  if (termInput && termOutput) {
    const commands = {
      help: () => 'Available commands: [status, augments, specs, clear, developer, info]',
      status: () => 'SYSTEM STATUS: 100% OPERATIONAL. Synaptic Latency: 0.02ms. Shield: ACTIVE.',
      augments: () => 'Modules: 1. Neural Link v4 | 2. Titanium Exo Frame | 3. Optical Cyber-Retina | 4. Kinetic Core',
      specs: () => 'Architecture: Microkernel v4.9 | Bus: 10 Tbps | Encryption: End-to-End Hardware',
      developer: () => 'Engineered by Senior Web Developer. Built with Vanilla JavaScript & CSS Design System.',
      info: () => 'CYBORG_OS v4.9.0 - Next-Gen Bionic Operating System Platform.',
      clear: () => { termOutput.innerHTML = ''; return ''; }
    };

    termInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const cmd = termInput.value.trim().toLowerCase();
        termInput.value = '';

        if (!cmd) return;

        // Print command
        const cmdLine = document.createElement('div');
        cmdLine.innerHTML = `<span style="color: var(--cyan-neon);">> ${cmd}</span>`;
        termOutput.appendChild(cmdLine);

        // Process response
        let resp = '';
        if (commands[cmd]) {
          resp = commands[cmd]();
        } else {
          resp = `Command not recognized: '${cmd}'. Type 'help' for available commands.`;
        }

        if (resp) {
          const respLine = document.createElement('div');
          respLine.textContent = resp;
          termOutput.appendChild(respLine);
        }

        termOutput.scrollTop = termOutput.scrollHeight;
        playCyberSound('click');
      }
    });
  }

  // Global Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    // Ctrl + K or Cmd + K: Focus Terminal
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (termInput) {
        termInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        termInput.focus();
      }
    }
    // M key: Toggle SFX (when not typing in an input)
    if (e.key.toLowerCase() === 'm' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
      e.preventDefault();
      toggleSFX();
    }
    // Escape key: Close Modal
    if (e.key === 'Escape') {
      closeModal();
    }
  });

});
