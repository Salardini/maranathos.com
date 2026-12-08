/* Lectures: the menu on small screens, "play from this slide", the line that says which slide
   the video is on, and the highlight in the slide list. The pages read fully without this script. */
(function () {
  'use strict';
  var menu = document.getElementById('menu');
  var nav = document.getElementById('sitenav');
  if (menu && nav) {
    menu.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var video = document.getElementById('lecture-video');
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide[data-start]'));
  if (!slides.length) return;

  var starts = slides.map(function (s) { return parseFloat(s.getAttribute('data-start')); });
  var titles = slides.map(function (s) { return s.querySelector('h3').textContent; });
  var now = document.getElementById('now');
  var playing = -1;

  function indexAt(t) {
    var i = 0;
    for (var k = 0; k < starts.length; k++) { if (t >= starts[k] - 0.05) i = k; }
    return i;
  }
  function showPlaying(i) {
    if (i === playing) return;
    if (playing >= 0) slides[playing].classList.remove('playing');
    playing = i;
    slides[i].classList.add('playing');
    if (now) {
      now.innerHTML = '';
      var b = document.createElement('b');
      b.textContent = 'Slide ' + (i + 1) + ' of ' + slides.length;
      var a = document.createElement('a');
      a.href = '#' + slides[i].id;
      a.textContent = titles[i];
      now.appendChild(b); now.appendChild(a);
    }
  }

  if (video) {
    video.addEventListener('timeupdate', function () { showPlaying(indexAt(video.currentTime)); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button.seek') : null;
      if (!b) return;
      var t = parseFloat(b.getAttribute('data-t'));
      var go = function () {
        try { video.currentTime = t; } catch (err) { /* not seekable yet */ }
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      };
      if (video.readyState >= 1) go();
      else { video.addEventListener('loadedmetadata', go, { once: true }); video.load(); }
      var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      video.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
      video.focus({ preventScroll: true });
    });
  }

  /* the slide list follows the reader */
  var links = {};
  Array.prototype.forEach.call(document.querySelectorAll('.toc a[href^="#s"]'), function (a) {
    links[a.getAttribute('href').slice(1)] = a;
  });
  if ('IntersectionObserver' in window && Object.keys(links).length) {
    var current = null;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var a = links[en.target.id];
        if (!a || a === current) return;
        if (current) current.removeAttribute('aria-current');
        current = a;
        a.setAttribute('aria-current', 'true');
        var box = a.closest('.toc');
        if (box && box.scrollHeight > box.clientHeight) {
          var top = a.offsetTop - box.clientHeight / 2;
          box.scrollTop = Math.max(0, top);
        }
      });
    }, { rootMargin: '-20% 0px -65% 0px' });
    slides.forEach(function (s) { io.observe(s); });
  }
})();
