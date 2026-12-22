/* =========================================================
   Ajolote mexicano · Interacciones
   ========================================================= */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ===== Año del pie de página ===== */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ===== Encabezado, progreso de lectura, parallax y enlace activo ===== */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress-bar');
  const heroBg = document.getElementById('hero-bg');
  const hero = document.getElementById('inicio');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  let scrollTicking = false;

  function updateOnScroll() {
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    if (header) header.classList.toggle('scrolled', y > 8);

    if (progressBar) {
      const progress = Math.min(1, Math.max(0, y / maxScroll));
      progressBar.style.width = `${(progress * 100).toFixed(2)}%`;
    }

    if (heroBg && hero && !prefersReducedMotion.matches) {
      const heroHeight = hero.offsetHeight;
      if (y < heroHeight) {
        // La foto se mueve más despacio que el contenido: efecto parallax.
        const shift = Math.min(y * 0.25, heroHeight * 0.07);
        heroBg.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.16)`;
      }
    }

    if (sections.length) {
      const probe = y + 160;
      let current = sections[0];

      sections.forEach((section) => {
        if (section.offsetTop <= probe) current = section;
      });

      const atBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = sections[sections.length - 1];

      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + current.id);
      });
    }

    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateOnScroll);
    }
  }, { passive: true });
  window.addEventListener('resize', updateOnScroll);
  updateOnScroll();

  /* ===== Menú móvil ===== */
  const menuToggle = document.getElementById('menu-toggle');
  const navList = document.getElementById('nav-links');

  function closeMenu() {
    if (!menuToggle || !navList) return;
    navList.classList.remove('open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú de navegación');
  }

  if (menuToggle && navList) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navList.classList.toggle('open');
      menuToggle.classList.toggle('open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    });

    navList.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (event) => {
      if (!navList.classList.contains('open')) return;
      if (navList.contains(event.target) || menuToggle.contains(event.target)) return;
      closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navList.classList.contains('open')) {
        closeMenu();
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  /* ===== Animaciones de entrada ===== */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));

  function finishReveal(el) {
    el.classList.add('visible');
    // Cuando termina la transición, quitamos las clases para que el hover
    // de las tarjetas use su propia transición rápida.
    window.setTimeout(() => {
      el.classList.remove('reveal', 'visible');
    }, 1050);
  }

  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => {
      el.classList.add('visible');
      el.classList.remove('reveal');
    });
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          finishReveal(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ===== Burbujas de fondo (canvas) ===== */
  const bubblesCanvas = document.getElementById('bubbles-canvas');

  if (bubblesCanvas && bubblesCanvas.getContext && !prefersReducedMotion.matches) {
    const ctx = bubblesCanvas.getContext('2d');
    let width = 0;
    let height = 0;
    let bubbles = [];
    let bubblesRaf = null;

    const randomBetween = (min, max) => min + Math.random() * (max - min);

    function makeBubble(initial) {
      const radius = randomBetween(2.5, 11);
      return {
        x: randomBetween(0, width),
        y: initial ? randomBetween(0, height) : height + radius * 3,
        radius,
        speed: randomBetween(0.25, 0.85) + radius * 0.045,
        drift: randomBetween(-0.22, 0.22),
        sway: randomBetween(0.4, 1.4),
        phase: randomBetween(0, Math.PI * 2),
        alpha: randomBetween(0.16, 0.42)
      };
    }

    function resizeBubbles() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      bubblesCanvas.width = Math.round(width * dpr);
      bubblesCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(28, Math.max(9, width / 60)));
      bubbles = Array.from({ length: count }, () => makeBubble(true));
    }

    function drawBubble(b) {
      if (b.radius > 6) {
        const grad = ctx.createRadialGradient(
          b.x - b.radius * 0.35, b.y - b.radius * 0.35, b.radius * 0.08,
          b.x, b.y, b.radius
        );
        grad.addColorStop(0, `rgba(255, 255, 255, ${(b.alpha * 1.3).toFixed(3)})`);
        grad.addColorStop(0.45, 'rgba(160, 240, 240, 0.05)');
        grad.addColorStop(1, `rgba(255, 255, 255, ${(b.alpha * 0.35).toFixed(3)})`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = `rgba(190, 245, 245, ${b.alpha.toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    function tickBubbles() {
      ctx.clearRect(0, 0, width, height);

      bubbles.forEach((b, i) => {
        b.phase += 0.012 * b.sway;
        b.y -= b.speed;
        b.x += b.drift + Math.sin(b.phase) * 0.35;

        if (b.y + b.radius < -12) {
          bubbles[i] = makeBubble(false);
        } else {
          drawBubble(b);
        }
      });

      bubblesRaf = window.requestAnimationFrame(tickBubbles);
    }

    function startBubbles() {
      if (bubblesRaf === null) bubblesRaf = window.requestAnimationFrame(tickBubbles);
    }

    function stopBubbles() {
      if (bubblesRaf !== null) {
        window.cancelAnimationFrame(bubblesRaf);
        bubblesRaf = null;
      }
    }

    resizeBubbles();
    startBubbles();

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resizeBubbles, 150);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopBubbles();
      else startBubbles();
    });
  }

  /* ===== Resplandor que sigue al cursor ===== */
  const cursorGlow = document.getElementById('cursor-glow');

  if (cursorGlow && finePointer.matches && !prefersReducedMotion.matches) {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let glowX = targetX;
    let glowY = targetY;
    let glowRaf = null;
    let glowVisible = false;

    const moveGlow = () => {
      glowX += (targetX - glowX) * 0.14;
      glowY += (targetY - glowY) * 0.14;
      cursorGlow.style.transform = `translate3d(${glowX.toFixed(1)}px, ${glowY.toFixed(1)}px, 0)`;

      if (Math.abs(targetX - glowX) > 0.5 || Math.abs(targetY - glowY) > 0.5) {
        glowRaf = window.requestAnimationFrame(moveGlow);
      } else {
        glowRaf = null;
      }
    };

    const queueGlow = () => {
      if (glowRaf === null) glowRaf = window.requestAnimationFrame(moveGlow);
    };

    window.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      targetX = event.clientX;
      targetY = event.clientY;

      if (!glowVisible) {
        glowVisible = true;
        glowX = targetX;
        glowY = targetY;
        cursorGlow.style.opacity = '1';
      }
      queueGlow();
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      glowVisible = false;
      cursorGlow.style.opacity = '0';
    });
  }

  /* ===== Foco luminoso en las tarjetas ===== */
  document.querySelectorAll('.card.spotlight').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(1)}px`);
      card.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(1)}px`);
    }, { passive: true });
  });

  /* ===== Contadores animados ===== */
  const counters = Array.from(document.querySelectorAll('.counter'));

  function formatCounter(el, value) {
    const prefix = el.getAttribute('data-prefix') || '';
    const useComma = el.getAttribute('data-comma') === '1';
    const numberText = useComma ? value.toLocaleString('en-US') : String(value);
    return prefix + numberText;
  }

  function animateCounter(el) {
    const target = Number(el.getAttribute('data-target')) || 0;
    const duration = 1600;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = formatCounter(el, Math.round(target * eased));
      if (t < 1) window.requestAnimationFrame(step);
    };

    window.requestAnimationFrame(step);
  }

  if (counters.length) {
    if (!('IntersectionObserver' in window) || prefersReducedMotion.matches) {
      counters.forEach((el) => {
        el.textContent = formatCounter(el, Number(el.getAttribute('data-target')) || 0);
      });
    } else {
      const counterObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.45 });

      counters.forEach((el) => counterObserver.observe(el));
    }
  }

  /* ===== Generador de datos curiosos ===== */
  const facts = [
    'Su nombre viene del náhuatl āxōlōtl y está ligado a Xólotl, el dios mexica del atardecer, que según el mito se transformó en ajolote para no ser sacrificado.',
    'Es carnívoro: se alimenta de pequeños invertebrados, insectos y peces diminutos.',
    'Puede regenerar una pata, la cola o un trozo de piel en pocos meses, y casi sin dejar cicatriz.',
    'Respira de tres formas: por sus branquias, por sus pulmones y a través de la piel.',
    'No tiene párpados, así que duerme con los ojos abiertos.',
    'Las hembras suelen ser más grandes que los machos y pueden medir hasta 30 centímetros.',
    'Los ajolotes silvestres suelen ser pardos o verdosos con manchas; el rosa es una variedad muy común en cautiverio.',
    'No se transforma por completo al crecer: conserva sus branquias y su cola de nadador toda la vida. Eso se llama neotenia.'
  ];

  const factText = document.getElementById('fact-text');
  const factCounter = document.getElementById('fact-counter');
  const factBtn = document.getElementById('fact-btn');
  const factDots = document.getElementById('fact-dots');
  let factIndex = Math.floor(Math.random() * facts.length);
  let factTimer = null;

  if (factDots) {
    facts.forEach(() => factDots.appendChild(document.createElement('span')));
  }

  function updateFactDots(index) {
    if (!factDots) return;
    Array.from(factDots.children).forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }

  function showFact(index, animate) {
    const apply = () => {
      factText.textContent = facts[index];
      factCounter.textContent = `Dato ${index + 1} de ${facts.length}`;
      updateFactDots(index);
      factText.classList.remove('switching');
    };

    if (!animate || prefersReducedMotion.matches) {
      apply();
      return;
    }

    factText.classList.add('switching');
    window.clearTimeout(factTimer);
    factTimer = window.setTimeout(apply, 190);
  }

  if (factText && factCounter && factBtn) {
    showFact(factIndex, false);

    factBtn.addEventListener('click', () => {
      let next = factIndex;
      while (next === factIndex) {
        next = Math.floor(Math.random() * facts.length);
      }
      factIndex = next;
      showFact(factIndex, true);
    });
  }

  /* ===== Galería: visor de fotografías ===== */
  const galleryItems = Array.from(document.querySelectorAll('[data-gallery-index]'));
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbCredit = document.getElementById('lb-credit');
  const lbCount = document.getElementById('lb-count');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  if (galleryItems.length && lightbox && lbImg) {
    const slides = galleryItems.map((item) => {
      const img = item.querySelector('img');
      const title = item.querySelector('.g-info strong');
      const small = item.querySelector('.g-info small');
      return {
        src: img ? img.getAttribute('src') : '',
        alt: img ? img.getAttribute('alt') : '',
        title: title ? title.textContent : '',
        credit: small ? small.textContent : ''
      };
    });

    let currentSlide = 0;
    let lastFocused = null;
    let lightboxOpen = false;
    let touchStartX = null;
    let touchStartY = null;

    function preloadSlide(index) {
      const slide = slides[(index + slides.length) % slides.length];
      if (!slide) return;
      const pre = new Image();
      pre.src = slide.src;
    }

    function renderSlide(index) {
      currentSlide = (index + slides.length) % slides.length;
      const slide = slides[currentSlide];

      lbImg.classList.add('is-loading');
      lbImg.onload = () => lbImg.classList.remove('is-loading');
      lbImg.onerror = () => lbImg.classList.remove('is-loading');
      lbImg.src = slide.src;
      lbImg.alt = slide.alt;
      if (lbImg.complete && lbImg.naturalWidth > 0) lbImg.classList.remove('is-loading');

      lbTitle.textContent = slide.title;
      lbCredit.textContent = slide.credit;
      lbCount.textContent = `${currentSlide + 1} / ${slides.length}`;

      preloadSlide(currentSlide + 1);
      preloadSlide(currentSlide - 1);
    }

    function openLightbox(index, trigger) {
      lastFocused = trigger || document.activeElement;
      lightboxOpen = true;
      lightbox.hidden = false;
      document.body.classList.add('no-scroll');
      renderSlide(index);
      window.requestAnimationFrame(() => lbClose.focus({ preventScroll: true }));
    }

    function closeLightbox() {
      if (!lightboxOpen) return;
      lightboxOpen = false;
      lightbox.hidden = true;
      document.body.classList.remove('no-scroll');
      lbImg.classList.remove('is-loading');

      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus({ preventScroll: true });
      }
    }

    galleryItems.forEach((item) => {
      item.addEventListener('click', () => {
        const index = Number(item.getAttribute('data-gallery-index')) || 0;
        openLightbox(index, item);
      });
    });

    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => renderSlide(currentSlide - 1));
    lbNext.addEventListener('click', () => renderSlide(currentSlide + 1));

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    // Deslizar con el dedo en pantallas táctiles.
    lightbox.addEventListener('touchstart', (event) => {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });

    lightbox.addEventListener('touchend', (event) => {
      if (touchStartX === null || !event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;

      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        renderSlide(currentSlide + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });

    document.addEventListener('keydown', (event) => {
      if (!lightboxOpen) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        renderSlide(currentSlide - 1);
      } else if (event.key === 'ArrowRight') {
        renderSlide(currentSlide + 1);
      } else if (event.key === 'Tab') {
        const focusables = [lbClose, lbPrev, lbNext];
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (!focusables.includes(document.activeElement)) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ===== Cuestionario ===== */
  const questions = [
    {
      question: '¿Qué tipo de animal es el ajolote?',
      options: ['Un pez de agua dulce', 'Un anfibio', 'Un reptil acuático', 'Un mamífero'],
      correct: 1,
      explanation: 'Es un anfibio, pariente de las salamandras. Aunque vive siempre en el agua, respira por branquias, pulmones y piel.'
    },
    {
      question: '¿De dónde es originario el ajolote?',
      options: [
        'De los ríos de la Amazonía',
        'De los canales de Xochimilco, en la Ciudad de México',
        'De las costas del Caribe mexicano',
        'De los lagos del norte de México'
      ],
      correct: 1,
      explanation: 'Solo existe de forma natural en los canales de Xochimilco y, antiguamente, en los de Chalco.'
    },
    {
      question: '¿Qué puede hacer el ajolote que muy pocos animales logran?',
      options: [
        'Cambiar de color según su estado de ánimo',
        'Regenerar patas, cola y partes de sus órganos',
        'Volar distancias cortas fuera del agua',
        'Dormir durante meses sin respirar'
      ],
      correct: 1,
      explanation: 'Si pierde una pata o un trozo de cola, puede volver a formarla. También regenera piel y parte de tejidos como el corazón.'
    },
    {
      question: '¿Por qué los ajolotes silvestres casi nunca son rosas?',
      options: [
        'Porque el rosa es una variedad de criadero',
        'Porque el sol los oscurece',
        'Porque solo las hembras son rosas',
        'Porque el agua fría les quita el color'
      ],
      correct: 0,
      explanation: 'En libertad suelen ser pardos o verdosos con manchas. El ajolote rosa es una variante muy común en cautiverio.'
    },
    {
      question: '¿Cuál es una de las principales amenazas para el ajolote en libertad?',
      options: [
        'La contaminación del agua',
        'Las especies invasoras como la carpa y la tilapia',
        'La destrucción de su hábitat',
        'Todas las anteriores'
      ],
      correct: 3,
      explanation: 'Las tres cosas lo afectan. Por eso la UICN lo considera en peligro crítico de extinción.'
    }
  ];

  const resultMessages = [
    {
      min: 5,
      emoji: '🏆',
      title: '¡Eres un experto en ajolotes!',
      message: 'Respondiste todo perfecto. Ahora te toca compartir lo que sabes y ayudar a protegerlos.'
    },
    {
      min: 3,
      emoji: '🌟',
      title: '¡Muy bien! Sabes bastante',
      message: 'Te faltó poquita cosa. Vuelve a repasar los datos curiosos y verás que la próxima te sale perfecto.'
    },
    {
      min: 0,
      emoji: '💪',
      title: '¡Buen intento!',
      message: 'Los ajolotes tienen mucho que enseñar. Repasa las secciones de arriba y prueba otra vez.'
    }
  ];

  const quizBody = document.getElementById('quiz-body');
  const quizProgressLabel = document.getElementById('quiz-progress-label');
  const quizScoreLabel = document.getElementById('quiz-score-label');
  const quizBar = document.getElementById('quiz-bar');
  const quizBarFill = document.getElementById('quiz-bar-fill');
  const quizQuestion = document.getElementById('quiz-question');
  const quizOptions = document.getElementById('quiz-options');
  const quizFeedback = document.getElementById('quiz-feedback');
  const quizNext = document.getElementById('quiz-next');
  const quizResult = document.getElementById('quiz-result');
  const resultEmoji = document.getElementById('result-emoji');
  const resultTitle = document.getElementById('result-title');
  const resultScore = document.getElementById('result-score');
  const resultMsg = document.getElementById('result-msg');
  const quizRestart = document.getElementById('quiz-restart');

  const optionLetters = ['A', 'B', 'C', 'D', 'E'];
  const quiz = { index: 0, score: 0, answered: false };

  function renderQuestion() {
    const total = questions.length;
    const current = questions[quiz.index];
    quiz.answered = false;

    quizBody.hidden = false;
    quizResult.hidden = true;

    quizProgressLabel.textContent = `Pregunta ${quiz.index + 1} de ${total}`;
    quizScoreLabel.textContent = `Aciertos: ${quiz.score}`;
    quizBarFill.style.width = `${((quiz.index + 1) / total) * 100}%`;
    quizBar.setAttribute('aria-valuenow', String(quiz.index + 1));
    quizBar.setAttribute('aria-valuemax', String(total));

    quizQuestion.textContent = current.question;
    quizOptions.innerHTML = '';

    current.options.forEach((optionText, optionIndex) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'option';

      const letter = document.createElement('span');
      letter.className = 'option-letter';
      letter.setAttribute('aria-hidden', 'true');
      letter.textContent = optionLetters[optionIndex] || String(optionIndex + 1);

      const label = document.createElement('span');
      label.className = 'option-text';
      label.textContent = optionText;

      const mark = document.createElement('span');
      mark.className = 'option-mark';
      mark.setAttribute('aria-hidden', 'true');

      button.append(letter, label, mark);
      button.addEventListener('click', () => selectAnswer(optionIndex));
      quizOptions.appendChild(button);
    });

    quizFeedback.hidden = true;
    quizFeedback.className = 'quiz-feedback';
    quizFeedback.textContent = '';

    quizNext.hidden = true;
    if (quiz.index === total - 1) {
      quizNext.innerHTML = 'Ver mi resultado <span aria-hidden="true">🎉</span>';
    } else {
      quizNext.innerHTML = 'Siguiente pregunta <span aria-hidden="true">→</span>';
    }
  }

  function selectAnswer(selectedIndex) {
    if (quiz.answered) return;
    quiz.answered = true;

    const current = questions[quiz.index];
    const optionButtons = Array.from(quizOptions.querySelectorAll('.option'));

    optionButtons.forEach((button, optionIndex) => {
      button.disabled = true;
      const mark = button.querySelector('.option-mark');

      if (optionIndex === current.correct) {
        button.classList.add('correct');
        mark.textContent = '✓';
      }

      if (optionIndex === selectedIndex && selectedIndex !== current.correct) {
        button.classList.add('wrong');
        mark.textContent = '✗';
      }
    });

    const isCorrect = selectedIndex === current.correct;

    if (isCorrect) {
      quiz.score += 1;
      quizFeedback.className = 'quiz-feedback correct';
      quizFeedback.innerHTML = `<strong>¡Exacto!</strong> ${current.explanation}`;
    } else {
      quizFeedback.className = 'quiz-feedback wrong';
      quizFeedback.innerHTML = `<strong>Casi.</strong> La respuesta correcta es «${current.options[current.correct]}». ${current.explanation}`;
    }

    quizScoreLabel.textContent = `Aciertos: ${quiz.score}`;
    quizFeedback.hidden = false;
    quizNext.hidden = false;

    quizFeedback.focus({ preventScroll: true });
  }

  function showResult() {
    const total = questions.length;
    const percent = Math.round((quiz.score / total) * 100);
    const result = resultMessages.find((item) => quiz.score >= item.min);

    quizBody.hidden = true;
    quizResult.hidden = false;

    resultEmoji.textContent = result.emoji;
    resultTitle.textContent = result.title;
    resultScore.textContent = `${quiz.score} / ${total} aciertos (${percent}%)`;
    resultMsg.textContent = result.message;

    quizRestart.focus({ preventScroll: true });
  }

  function startQuiz() {
    quiz.index = 0;
    quiz.score = 0;
    renderQuestion();
  }

  if (quizBody && quizQuestion && quizOptions) {
    quizNext.addEventListener('click', () => {
      quiz.index += 1;
      if (quiz.index >= questions.length) {
        showResult();
      } else {
        renderQuestion();
        quizQuestion.focus({ preventScroll: false });
      }
    });

    quizRestart.addEventListener('click', () => {
      startQuiz();
      quizQuestion.focus({ preventScroll: false });
    });

    startQuiz();
  }
})();
