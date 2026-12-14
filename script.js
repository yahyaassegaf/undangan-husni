(function () {
  const bgMusic = document.getElementById('bgMusic');
  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');
  const openInviteBtn = document.getElementById('openInviteBtn');
  const copyToast = document.getElementById('copyToast');

  let isPlaying = false;
  let userPaused = false;
  let toastTimer = null;

  function updateMusicUI() {
    musicToggle.classList.toggle('is-playing', isPlaying);
    musicLabel.textContent = isPlaying ? 'Jeda' : 'Musik';
  }

  function playMusic() {
    if (!bgMusic || !bgMusic.paused) {
      if (bgMusic && !bgMusic.paused) {
        isPlaying = true;
        updateMusicUI();
      }
      return;
    }
    bgMusic.play().then(() => {
      isPlaying = true;
      updateMusicUI();
    }).catch(() => {
      // Browser memblokir autoplay sebelum ada interaksi pengguna
    });
  }

  function toggleMusic() {
    if (!bgMusic) return;
    if (isPlaying) {
      userPaused = true;
      bgMusic.pause();
      isPlaying = false;
      updateMusicUI();
    } else {
      userPaused = false;
      playMusic();
    }
  }

  if (bgMusic) {
    bgMusic.addEventListener('play', () => {
      isPlaying = true;
      updateMusicUI();
    });
    bgMusic.addEventListener('pause', () => {
      isPlaying = false;
      updateMusicUI();
    });
  }

  // Coba autoplay secepat mungkin saat audio siap, lalu fallback pada interaksi pertama jika diblokir browser
  const unlockEvents = ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'];
  const unlockAutoplay = (e) => {
    if (userPaused || (e && musicToggle.contains(e.target))) return;
    playMusic();
    if (bgMusic && !bgMusic.paused) {
      unlockEvents.forEach((evt) => document.removeEventListener(evt, unlockAutoplay));
    }
  };

  if (bgMusic) {
    bgMusic.load();
    bgMusic.addEventListener('canplay', () => {
      if (!userPaused && bgMusic.paused) playMusic();
    }, { once: true });
  }
  playMusic();
  unlockEvents.forEach((evt) =>
    document.addEventListener(evt, unlockAutoplay, { passive: true })
  );

  musicToggle.addEventListener('click', toggleMusic);
  openInviteBtn.addEventListener('click', (e) => {
    playMusic();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const rect = openInviteBtn.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height / 2;
      for (let i = 0; i < 20; i++) {
        const petal = document.createElement('span');
        petal.className = 'burst-petal';
        const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.4;
        const dist = 70 + Math.random() * 140;
        const size = 7 + Math.random() * 7;
        petal.style.width = `${size}px`;
        petal.style.height = `${size * 0.65}px`;
        petal.style.left = `${originX}px`;
        petal.style.top = `${originY}px`;
        petal.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
        petal.style.setProperty('--ty', `${Math.sin(angle) * dist - 30}px`);
        petal.style.setProperty('--rot', `${(Math.random() - 0.5) * 520}deg`);
        petal.style.setProperty('--dur', `${0.9 + Math.random() * 0.7}s`);
        document.body.appendChild(petal);
        setTimeout(() => petal.remove(), 1700);
      }
    }
  });

  // Animasi muncul saat elemen masuk ke layar
  const revealItems = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealItems.forEach((el) => observer.observe(el));

  // Tombol salin nomor rekening / DANA
  document.querySelectorAll('.btn-copy').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.copy;
      if (!value) return;
      navigator.clipboard?.writeText(value).catch(() => {});
      const originalText = btn.textContent;
      btn.textContent = 'Tersalin ✓';
      setTimeout(() => {
        btn.textContent = originalText;
      }, 1800);
      copyToast.textContent = `Nomor ${value} berhasil disalin`;
      copyToast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        copyToast.classList.remove('show');
      }, 2200);
    });
  });

  // Hitung mundur menuju 26 Januari 2027 15:00 WIB (UTC+7)
  const targetDate = new Date('2027-01-26T15:00:00+07:00').getTime();
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');

  function updateCountdown() {
    if (!cdDays) return;
    const diff = Math.max(0, targetDate - Date.now());
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);
    const updateUnit = (el, val) => {
      const next = String(val).padStart(2, '0');
      if (el.textContent !== next) {
        el.textContent = next;
        el.classList.remove('is-tick');
        void el.offsetWidth;
        el.classList.add('is-tick');
        setTimeout(() => el.classList.remove('is-tick'), 260);
      }
    };
    updateUnit(cdDays, d);
    updateUnit(cdHours, h);
    updateUnit(cdMinutes, m);
    updateUnit(cdSeconds, s);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Helper toast
  function showToast(message) {
    if (!copyToast) return;
    copyToast.textContent = message;
    copyToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      copyToast.classList.remove('show');
    }, 2200);
  }

  // Personalisasi nama tamu dari URL (?to=..., ?nama=..., ?guest=..., ?tamu=...)
  const params = new URLSearchParams(window.location.search);
  const rawGuest =
    params.get('to') ||
    params.get('nama') ||
    params.get('guest') ||
    params.get('tamu') ||
    '';
  const guestParam = rawGuest.replace(/_/g, ' ').trim();
  const guestNameEl = document.getElementById('guestName');
  const rsvpNameInput = document.getElementById('rsvpName');
  if (guestParam) {
    if (guestNameEl) {
      guestNameEl.textContent = guestParam;
    }
    if (rsvpNameInput && !rsvpNameInput.value) {
      rsvpNameInput.value = guestParam;
    }
  }

  // Scroll progress bar & active navigation dock
  const scrollProgress = document.getElementById('scrollProgress');
  const navLinks = document.querySelectorAll('.floating-nav .nav-link');
  const sections = document.querySelectorAll('main .section[id]');

  const bgPattern = document.querySelector('.bg-pattern');

  function updateScrollUI() {
    if (bgPattern && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      bgPattern.style.transform = `translateY(${-(window.scrollY * 0.06).toFixed(1)}px)`;
    }
    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      scrollProgress.style.width = pct + '%';
    }

    if (sections.length && navLinks.length) {
      let currentId = sections[0].id;
      const marker = window.scrollY + window.innerHeight * 0.4;
      sections.forEach((sec) => {
        if (sec.offsetTop <= marker) {
          currentId = sec.id;
        }
      });
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.section === currentId);
      });
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // RSVP & Doa Ucapan (localStorage)
  const WISHES_KEY = 'husni2_wishes_v1';
  const rsvpForm = document.getElementById('rsvpForm');
  const wishesFeed = document.getElementById('wishesFeed');

  const defaultWishes = [
    {
      name: 'Dee',
      status: 'Hadir',
      guests: '2',
      message: 'Barakallahu lakuma wa baraka alaikuma. Semoga menjadi keluarga sakinah, mawaddah, warahmah.'
    },
    {
      name: 'Keluarga Besar Jakarta',
      status: 'Hadir',
      guests: '2',
      message: 'Selamat menempuh hidup baru Husni & Aisyah, semoga selalu dilimpahi keberkahan dan kebahagiaan.'
    }
  ];

  function loadWishes() {
    try {
      const saved = JSON.parse(localStorage.getItem(WISHES_KEY) || 'null');
      return Array.isArray(saved) && saved.length ? saved : defaultWishes;
    } catch {
      return defaultWishes;
    }
  }

  function renderWishes() {
    if (!wishesFeed) return;
    const wishes = loadWishes();
    wishesFeed.textContent = '';

    wishes.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'wish-item';

      const avatar = document.createElement('div');
      avatar.className = 'wish-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = (item.name || 'T').trim().charAt(0).toUpperCase();

      const body = document.createElement('div');
      body.className = 'wish-body';

      const head = document.createElement('div');
      head.className = 'wish-head';

      const author = document.createElement('strong');
      author.className = 'wish-author';
      author.textContent = item.name;

      const badge = document.createElement('span');
      const isAbsent = item.status === 'Berhalangan';
      badge.className = 'wish-badge' + (isAbsent ? ' is-absent' : '');
      badge.textContent = isAbsent ? 'Berhalangan' : `Hadir · ${item.guests || '1'} Org`;

      head.appendChild(author);
      head.appendChild(badge);

      const text = document.createElement('p');
      text.className = 'wish-text';
      text.textContent = item.message;

      body.appendChild(head);
      body.appendChild(text);
      card.appendChild(avatar);
      card.appendChild(body);
      wishesFeed.appendChild(card);
    });
  }

  if (wishesFeed) {
    renderWishes();
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('rsvpName')?.value.trim();
      const status = document.getElementById('rsvpStatus')?.value || 'Hadir';
      const guests = document.getElementById('rsvpGuests')?.value || '1';
      const message = document.getElementById('rsvpMessage')?.value.trim();

      if (!name || !message) return;

      const wishes = loadWishes();
      wishes.unshift({ name, status, guests, message });
      try {
        localStorage.setItem(WISHES_KEY, JSON.stringify(wishes.slice(0, 30)));
      } catch {
        // Abaikan jika storage penuh
      }

      renderWishes();
      rsvpForm.reset();
      showToast('Terima kasih! Konfirmasi & doa Anda telah tersimpan');
    });
  }

  // Kelopak bunga & kilau emas jatuh + efek tilt 3D halus pada kartu
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const particlesLayer = document.getElementById('particlesLayer');

  if (!prefersReduced && particlesLayer) {
    const petalCount = 18;
    for (let i = 0; i < petalCount; i++) {
      const petal = document.createElement('span');
      const isSage = i % 3 === 0;
      petal.className = `falling-petal ${isSage ? 'is-sage' : 'is-gold'}`;
      const size = 9 + Math.random() * 8;
      petal.style.width = `${size}px`;
      petal.style.height = `${size * 0.68}px`;
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.animationDuration = `${8 + Math.random() * 7}s`;
      petal.style.animationDelay = `${-Math.random() * 14}s`;
      petal.style.setProperty('--sway', `${(Math.random() - 0.5) * 90}px`);
      particlesLayer.appendChild(petal);
    }

    const sparkleCount = 12;
    for (let i = 0; i < sparkleCount; i++) {
      const sparkle = document.createElement('span');
      sparkle.className = 'falling-sparkle';
      const size = 5 + Math.random() * 5;
      sparkle.style.width = `${size}px`;
      sparkle.style.height = `${size}px`;
      sparkle.style.left = `${Math.random() * 100}%`;
      sparkle.style.animationDuration = `${7 + Math.random() * 6}s`;
      sparkle.style.animationDelay = `${-Math.random() * 12}s`;
      sparkle.style.setProperty('--sway', `${(Math.random() - 0.5) * 60}px`);
      particlesLayer.appendChild(sparkle);
    }
  }

  if (!prefersReduced && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.person-card, .event-card, .gift-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }
})();
