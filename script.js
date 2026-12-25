// ============ Our Year Together — interactions ============

(function () {
  'use strict';

  // ---- Scroll reveal ----
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });

    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // ---- Music toggle ----
  var song = document.getElementById('song');
  var musicBtn = document.getElementById('music-btn');
  var bottomBtn = document.getElementById('play-song-bottom');

  function setMusicState(playing) {
    musicBtn.classList.toggle('playing', playing);
    musicBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    musicBtn.setAttribute('aria-label', playing ? 'Pause our song: Mistletoe by Justin Bieber' : 'Play our song: Mistletoe by Justin Bieber');
    if (bottomBtn) {
      bottomBtn.innerHTML = playing ? '<span aria-hidden="true">❚❚</span> Pause our song' : '<span aria-hidden="true">♪</span> Play our song';
    }
  }

  function toggleSong() {
    if (song.paused) {
      var p = song.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          setMusicState(false);
        });
      }
    } else {
      song.pause();
    }
  }

  song.addEventListener('play', function () { setMusicState(true); });
  song.addEventListener('pause', function () { setMusicState(false); });

  musicBtn.addEventListener('click', toggleSong);
  if (bottomBtn) bottomBtn.addEventListener('click', toggleSong);

  // ---- Autoplay on load ----
  // Browsers may block sound until the first tap. Try at once, then retry on
  // the first tap or key press anywhere on the page.
  var musicTop = document.getElementById('music-top');

  function showTapHint(show) {
    musicBtn.classList.toggle('needs-tap', show);
    if (musicTop) musicTop.textContent = show ? 'Tap to play' : 'Our song';
  }

  function startSong() {
    if (!song.paused) { showTapHint(false); setMusicState(true); return; }
    var p = song.play();
    if (p && typeof p.then === 'function') {
      p.then(function () { showTapHint(false); setMusicState(true); })
        .catch(function () { showTapHint(true); });
    }
  }

  var autoplayDone = false;
  function onFirstTouch(e) {
    if (e.target && e.target.closest && e.target.closest('.music-btn, #play-song-bottom')) return;
    if (song.paused) startSong();
    if (!song.paused) stopWaiting();
  }
  function stopWaiting() {
    if (autoplayDone) return;
    autoplayDone = true;
    document.removeEventListener('pointerdown', onFirstTouch, true);
    document.removeEventListener('keydown', onFirstTouch, true);
  }

  song.addEventListener('play', function () { showTapHint(false); stopWaiting(); });

  startSong();
  document.addEventListener('pointerdown', onFirstTouch, true);
  document.addEventListener('keydown', onFirstTouch, true);

  // ---- Lightbox ----
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var lbClose = document.getElementById('lb-close');
  var lastFocus = null;

  function openLightbox(src, caption, alt) {
    lastFocus = document.activeElement;
    lbImg.src = src;
    lbImg.alt = alt || '';
    lbCap.textContent = caption || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lbImg.src = '';
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  document.querySelectorAll('.photo-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var img = btn.querySelector('img');
      openLightbox(btn.getAttribute('data-photo'), btn.getAttribute('data-caption'), img ? img.alt : '');
    });
  });

  lbClose.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
  });
})();
