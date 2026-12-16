/* ── Particles ─────────────────────────────────────────── */
(function() {
  var container = document.getElementById('particles');
  if (!container || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      container.closest('.hero').classList.toggle('hero--paused', !entry.isIntersecting);
    }).observe(container);
  }
  var count = window.innerWidth < 600 ? 18 : 36;
  for (var i = 0; i < count; i++) {
    var p = document.createElement('div');
    p.className = 'px-particle';
    p.style.cssText = [
      'left:' + (Math.random() * 100) + '%',
      'top:' + (40 + Math.random() * 55) + '%',
      '--d:' + (5 + Math.random() * 8) + 's',
      '--del:' + (Math.random() * 8) + 's',
      '--tx:' + ((Math.random() - 0.5) * 60) + 'px',
      'width:' + (Math.random() > 0.6 ? 4 : 2) + 'px',
      'height:' + (Math.random() > 0.6 ? 4 : 2) + 'px',
      'opacity:0'
    ].join(';');
    container.appendChild(p);
  }
})();

/* ── Scroll reveal ──────────────────────────────────────── */
(function() {
  var els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  // No IntersectionObserver (or reduced-motion): show everything immediately.
  if (!('IntersectionObserver' in window) ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    els.forEach(function(el) { el.classList.add('visible'); });
    return;
  }
  var io = new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
  els.forEach(function(el) { io.observe(el); });
})();

/* ── Reveal failsafe: nothing should ever stay invisible ── */
(function revealFailsafe() {
  window.addEventListener('load', function() {
    setTimeout(function() {
      document.querySelectorAll('.reveal:not(.visible)').forEach(function(el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('visible');
      });
    }, 400);
  });
})();

/* ── Mobile nav ─────────────────────────────────────────── */
(function() {
  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('navMobile');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', function() {
    var open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  menu.querySelectorAll('a').forEach(function(a) {
    a.addEventListener('click', function() { menu.classList.remove('open'); });
  });
})();

/* ── Language dropdown ──────────────────────────────────── */
(function() {
  var btn = document.getElementById('langBtn');
  var menu = document.getElementById('langMenu');
  if (!btn || !menu) return;
  btn.addEventListener('click', function(e) {
    e.stopPropagation();
    var open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', function(e) {
    if (!menu.contains(e.target) && e.target !== btn) {
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
})();

/* ── Nav border on scroll ───────────────────────────────── */
(function() {
  var nav = document.getElementById('nav');
  if (!nav) return;
  window.addEventListener('scroll', function() {
    nav.style.borderBottomColor = window.scrollY > 20 ? 'rgba(255,215,0,0.18)' : 'rgba(255,215,0,0.10)';
  }, { passive: true });
})();

// A gallery advances only when visible and when the reader allows motion.
function onGalleryVisibility(element, update) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = !('IntersectionObserver' in window);
  const sync = () => update(visible && !document.hidden && !reduce.matches);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(element);
  }
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
  sync();
}

/* ── About Background Carousel (crossfade) ──────────────── */
(function() {
  var track = document.getElementById('aboutBgTrack');
  var dotsContainer = document.getElementById('aboutDots');
  if (!track) return;
  var slides = track.querySelectorAll('.about__visual-slide');
  var total = slides.length;
  var current = 0;
  var timer;
  var running = false;
  function loadSlide(i) {
    var image = slides[(i + total) % total].querySelector('img[data-src]');
    if (image) { image.src = image.dataset.src; image.removeAttribute('data-src'); }
  }
  slides.forEach(function(_, i) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', slides[i].querySelector('img').alt);
    dot.className = 'about__dot' + (i === 0 ? ' active' : '');
    dot.onclick = function() { goTo(i); };
    dotsContainer.appendChild(dot);
  });
  function goTo(idx) {
    slides[current].classList.remove('active');
    slides[current].setAttribute('aria-hidden', 'true');
    current = (idx + total) % total;
    loadSlide(current); loadSlide(current + 1);
    slides[current].classList.add('active');
    slides[current].removeAttribute('aria-hidden');
    dotsContainer.querySelectorAll('.about__dot').forEach(function(d, i) {
      d.classList.toggle('active', i === current);
    });
    resetTimer();
  }
  function resetTimer() {
    clearInterval(timer);
    if (running) timer = setTimeout(function() { goTo(current + 1); }, 4000);
  }
  window.aboutCarouselMove = function(dir) { goTo(current + dir); };
  onGalleryVisibility(track, function(enabled) {
    running = enabled;
    if (running) loadSlide(current + 1);
    resetTimer();
  });
})();
function openClassModal(portraitImg, introImg, name, epithet, quote, unlock) {
  var overlay = document.getElementById('classModal');
  var imgEl = document.getElementById('classModalImg');
  document.getElementById('classModalName').textContent = name;
  document.getElementById('classModalEpithet').textContent = epithet;
  document.getElementById('classModalQuote').innerHTML = quote;
  document.getElementById('classModalUnlock').textContent = unlock;

  // The markup supplies the correct locale-relative URL. Reuse the loaded node.
  var img = new Image();
  img.className = 'class-modal__img';
  img.alt = name;
  img.onerror = function() {
    img.onerror = function() { imgEl.textContent = '⚔'; };
    img.style.aspectRatio = '1/1';
    img.src = portraitImg;
  };
  img.src = introImg;
  imgEl.replaceChildren(img);

  overlay.querySelector('.class-modal__body').scrollTop = 0;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeClassModal(e, force) {
  if (!force && e && e.target !== document.getElementById('classModal')) return;
  document.getElementById('classModal').classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeClassModal(null, true);
});

/* ── Classes Hero Carousel (auto + hover sync) ─────────── */
(function() {
  var visual = document.getElementById('classesVisual');
  if (!visual) return;
  var slides = visual.querySelectorAll('.classes__visual-slide');
  var labels = visual.querySelectorAll('.classes__visual-label');
  var rows = document.querySelectorAll('.class-row');
  var total = slides.length;
  var current = 0;
  var timer;
  var hovering = false;
  var running = false;
  // Intro art loads on demand: 24 full-size slides would be ~7 MB up front.
  function ensure(i) {
    var im = slides[(i + total) % total].querySelector('img[data-src]');
    if (im) { im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); }
  }

  function goTo(idx) {
    slides[current].classList.remove('active');
    slides[current].setAttribute('aria-hidden', 'true');
    labels[current].classList.remove('active');
    rows[current].classList.remove('active');
    current = (idx + total) % total;
    ensure(current); ensure(current + 1);
    slides[current].classList.add('active');
    slides[current].removeAttribute('aria-hidden');
    labels[current].classList.add('active');
    rows[current].classList.add('active');
    if (!hovering) resetTimer();
  }
  function resetTimer() {
    clearInterval(timer);
    if (running && !hovering) timer = setTimeout(function() { goTo(current + 1); }, 3500);
  }
  rows.forEach(function(row) {
    row.addEventListener('mouseenter', function() {
      hovering = true;
      clearInterval(timer);
      var idx = parseInt(row.getAttribute('data-class-idx'));
      if (!isNaN(idx)) goTo(idx);
    });
    row.addEventListener('mouseleave', function() {
      hovering = false;
      resetTimer();
    });
  });
  onGalleryVisibility(visual, function(enabled) {
    running = enabled;
    if (running) ensure(current + 1);
    resetTimer();
  });
})();



/* ── Morrowmarch clips: load and play only while on screen ── */
(function() {
  var vids = document.querySelectorAll('video[data-src]');
  if (!vids.length) return;
  // Defer the two distant posters, including when motion is disabled.
  function showPoster(video) {
    if (video.dataset.poster) {
      video.poster = video.dataset.poster;
      delete video.dataset.poster;
    }
  }
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        showPoster(entry.target);
        near.unobserve(entry.target);
      }
    }, { rootMargin: '480px' });
    vids.forEach(video => near.observe(video));
  } else {
    vids.forEach(showPoster);
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function load(v) {
    var src = v.getAttribute('data-src');
    if (src) { v.src = src; v.removeAttribute('data-src'); }
  }
  if (!('IntersectionObserver' in window)) {
    vids.forEach(function(v) { load(v); v.play && v.play().catch(function() {}); });
    return;
  }
  var io = new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      var v = e.target;
      if (e.isIntersecting) {
        load(v);
        var p = v.play();
        if (p && p.catch) p.catch(function() {});
      } else {
        v.pause();
      }
    });
  }, { rootMargin: '200px 0px' });
  vids.forEach(function(v) { io.observe(v); });
})();

/* Gameplay previews. Localized edits have slightly different chapter timings. */
(function() {
  const panel = document.querySelector('.game-film');
  if (!panel) return;
  const video = panel.querySelector('video');
  const formats = panel.querySelectorAll('[data-frames]');
  const chapters = panel.querySelectorAll('[data-scene]');
  let starts;
  function select(format) {
    starts = format.dataset.frames.split(',').map(frame => Number(frame) / 30);
    formats.forEach(item => item.setAttribute('aria-pressed', String(item === format)));
    chapters.forEach((button, i) => {
      button.querySelector('time').textContent = '0:' + String(Math.floor(starts[i])).padStart(2, '0');
    });
    video.setAttribute('aria-label', panel.dataset.title + ' · ' + format.textContent);
  }
  function mark() {
    chapters.forEach((button, i) => {
      const current = video.currentTime >= starts[i] && (i === starts.length - 1 || video.currentTime < starts[i + 1]);
      if (current) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }
  function startAt(time) {
    video.currentTime = time;
    video.play().catch(() => { /* Native controls remain available if playback is blocked. */ });
    const bounds = video.getBoundingClientRect();
    if (bounds.top < 60 || bounds.bottom > window.innerHeight) {
      video.scrollIntoView({ block: 'center' });
    }
  }
  formats.forEach(format => format.addEventListener('click', () => {
    if (format.getAttribute('aria-pressed') === 'true') return;
    const time = video.ended ? 0 : video.currentTime;
    const playing = !video.paused;
    const scene = Math.max(0, starts.filter(t => t <= time).length - 1);
    const offset = time - starts[scene];
    select(format);
    video.poster = format.dataset.cover;
    video.src = format.dataset.file;
    video.width = Number(format.dataset.width);
    video.height = Number(format.dataset.height);
    if (playing) startAt(starts[scene] + offset);
    else if (time) video.currentTime = starts[scene] + offset;
    mark();
  }));
  chapters.forEach((button, i) => button.addEventListener('click', () => startAt(starts[i])));
  select(formats[0]);
  video.addEventListener('timeupdate', mark);
  video.addEventListener('seeked', mark);
  mark();
  panel.querySelector('.game-film__links').hidden = false;
})();
