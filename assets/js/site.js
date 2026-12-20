(function () {
  'use strict';
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initLoader() {
    var loader = document.getElementById('loader');
    if (!loader) return;
    if (!root.classList.contains('is-loading')) { loader.remove(); return; }

    var bar = loader.querySelector('.loader-bar span');
    var MIN = 1700, MAX = 4500;
    var start = performance.now();
    var loaded = document.readyState === 'complete';
    var done = false;

    function finish() {
      if (done) return;
      done = true;
      bar.style.transform = 'scaleX(1)';
      root.classList.add('loader-done');
      setTimeout(function () {
        root.classList.remove('is-loading', 'loader-done');
        loader.remove();
      }, 500);
    }

    function tick() {
      if (done) return;
      var t = performance.now() - start;
      var p = Math.min(t / MIN, 1);
      p = 1 - Math.pow(1 - p, 2);
      bar.style.transform = 'scaleX(' + (loaded ? p : Math.min(p, 0.92)) + ')';
      if ((t >= MIN && loaded) || t >= MAX) return finish();
      requestAnimationFrame(tick);
    }

    window.addEventListener('load', function () { loaded = true; });
    loader.addEventListener('click', finish);
    document.addEventListener('keydown', finish, { once: true });
    requestAnimationFrame(tick);
  }

  function initFalcon() {
    var btn = document.getElementById('falcon');
    if (!btn) return;
    var img = btn.querySelector('img');
    var src = { down: btn.dataset.down, up: btn.dataset.up };
    var label = { down: 'Scroll to bottom', up: 'Back to top' };
    var dir = 'down';
    new Image().src = src.up;

    function maxScroll() { return root.scrollHeight - window.innerHeight; }

    function update() {
      var max = maxScroll();
      btn.hidden = max < 240;
      var next = window.scrollY >= max - 60 ? 'up' : 'down';
      if (next === dir) return;
      dir = next;
      btn.classList.add('is-swapping');
      setTimeout(function () {
        img.src = src[dir];
        btn.dataset.dir = dir;
        btn.setAttribute('aria-label', label[dir]);
        btn.title = label[dir];
        btn.classList.remove('is-swapping');
      }, reduceMotion ? 0 : 130);
    }

    btn.dataset.dir = dir;
    btn.addEventListener('click', function () {
      window.scrollTo({ top: dir === 'down' ? maxScroll() : 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', update);
    update();
  }

  function initHeader() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    function set() { header.classList.toggle('is-scrolled', window.scrollY > 4); }
    window.addEventListener('scroll', set, { passive: true });
    set();
  }

  function initProgress() {
    var content = document.querySelector('.post-single .post-content');
    if (!content) return;
    var wrap = document.createElement('div');
    wrap.className = 'read-progress';
    wrap.setAttribute('aria-hidden', 'true');
    var fill = document.createElement('span');
    wrap.appendChild(fill);
    document.body.appendChild(wrap);

    var ticking = false;
    function update() {
      var rect = content.getBoundingClientRect();
      var total = rect.height - window.innerHeight * 0.5;
      var seen = -rect.top + window.innerHeight * 0.1;
      var p = total > 0 ? Math.min(Math.max(seen / total, 0), 1) : 0;
      fill.style.transform = 'scaleX(' + p + ')';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  function initToc() {
    var toc = document.querySelector('.post-single .toc');
    var details = toc && toc.querySelector('details');
    if (details) {
      var mql = window.matchMedia('(min-width: 1100px)');
      function syncToc(e) {
        if (e.matches) details.setAttribute('open', '');
        else details.removeAttribute('open');
      }
      syncToc(mql);
      if (mql.addEventListener) mql.addEventListener('change', syncToc);
      else if (mql.addListener) mql.addListener(syncToc);
    }

    var links = document.querySelectorAll('.toc a[href^="#"]');
    if (!links.length) return;
    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      try { id = decodeURIComponent(id); } catch (e) {}
      map[id] = a;
    });
    var heads = [];
    document.querySelectorAll('.post-content h1[id], .post-content h2[id], .post-content h3[id], .post-content h4[id]').forEach(function (h) {
      if (map[h.id]) heads.push(h);
    });
    if (!heads.length) return;
    var current = null;

    function setActive(id) {
      if (current === id) return;
      current = id;
      links.forEach(function (a) { a.classList.remove('active'); });
      if (map[id]) map[id].classList.add('active');
    }

    function onScroll() {
      var line = window.innerHeight * 0.28, active = heads[0].id;
      for (var i = 0; i < heads.length; i++) {
        if (heads[i].getBoundingClientRect().top <= line) active = heads[i].id; else break;
      }
      setActive(active);
    }
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
    }, { passive: true });
    onScroll();
  }

  function initCode() {
    document.querySelectorAll('.post-content .highlight').forEach(function (block) {
      if (block.dataset.enhanced) return;
      block.dataset.enhanced = '1';
      var code = block.querySelector('code[data-lang]');
      var lang = code && code.getAttribute('data-lang');
      block.classList.add('has-bar');
      var bar = document.createElement('div');
      bar.className = 'code-bar';
      var span = document.createElement('span');
      span.className = 'code-lang';
      span.textContent = lang && lang !== 'text' ? lang : 'text';
      bar.appendChild(span);
      block.insertBefore(bar, block.firstChild);

      var pre = block.querySelector('pre');
      var text = (code ? code.textContent : (pre ? pre.textContent : '')) || '';
      var lines = text.replace(/\n$/, '').split('\n').length;
      if (pre && (lines > 28 || pre.scrollHeight > 520)) {
        block.classList.add('is-collapsible');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'code-collapse-btn';
        btn.setAttribute('aria-expanded', 'false');
        btn.textContent = 'Show full code (' + lines + ' lines)';
        btn.addEventListener('click', function () {
          var expanded = block.classList.toggle('is-expanded');
          btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
          btn.textContent = expanded ? 'Collapse code' : 'Show full code (' + lines + ' lines)';
        });
        block.appendChild(btn);
      }
    });
  }

  function initQuotes() {
    var wrap = document.querySelector('.footer-quotes');
    var quotes = wrap && wrap.querySelectorAll('.footer-quote');
    if (!quotes || quotes.length < 2) return;

    var index = 0;
    window.setInterval(function () {
      function swap() {
        quotes[index].hidden = true;
        index = (index + 1) % quotes.length;
        quotes[index].hidden = false;
        wrap.classList.remove('is-changing');
      }

      wrap.classList.add('is-changing');
      window.setTimeout(swap, reduceMotion ? 0 : 220);
    }, 180000);
  }

  function init() { initLoader(); initFalcon(); initHeader(); initProgress(); initToc(); initCode(); initQuotes(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
