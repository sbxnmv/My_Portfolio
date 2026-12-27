'use strict';
/* Page behaviour: menu, filters, pop-up, project pages. Started by loader.js. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pages = $$('[data-page]'), navLinks = $$('[data-nav-link]');
  var detail = $('#project-detail-page'), current = 'about';

  function showPage(name) {
    current = name;
    var sim = $('#sim-section'); if (sim) { sim.remove(); }
    detail.classList.remove('active');
    pages.forEach(function (p) { p.classList.toggle('active', p.dataset.page === name); });
    navLinks.forEach(function (b) { b.classList.toggle('active', b.textContent.trim().toLowerCase() === name); });
  }

  // sidebar (phones)
  $('[data-sidebar-btn]').addEventListener('click', function () { $('[data-sidebar]').classList.toggle('active'); });

  // top menu
  navLinks.forEach(function (b) {
    b.addEventListener('click', function () {
      if (location.hash) { history.replaceState(null, '', location.pathname + location.search); }
      showPage(b.textContent.trim().toLowerCase());
      window.scrollTo(0, 0);
    });
  });

  // portfolio filters
  var items = $$('[data-filter-item]'), selectBtn = $('[data-select]'), selectValue = $('[data-selecct-value]');
  function filter(label, source) {
    var key = label.trim().toLowerCase();
    items.forEach(function (i) { i.classList.toggle('active', key === 'all' || i.dataset.category === key); });
    $$('[data-filter-btn]').forEach(function (b) { b.classList.toggle('active', b.textContent.trim().toLowerCase() === key); });
    selectValue.textContent = label;
    var note = $('#filter-empty');
    if (note) { note.style.display = items.some(function (i) { return i.classList.contains('active'); }) ? 'none' : ''; }
  }
  selectBtn.addEventListener('click', function () { selectBtn.classList.toggle('active'); });
  $$('[data-filter-btn],[data-select-item]').forEach(function (b) {
    b.addEventListener('click', function () { filter(b.textContent); selectBtn.classList.remove('active'); });
  });

  // organization pop-up
  var modal = $('[data-modal-container]');
  function toggleModal() { modal.classList.toggle('active'); }
  $$('[data-testimonials-item]').forEach(function (card) {
    card.addEventListener('click', function () {
      $('[data-modal-img]').src = $('[data-testimonials-avatar]', card).src;
      $('[data-modal-title]').textContent = $('[data-testimonials-title]', card).textContent;
      $('[data-modal-text]').innerHTML = $('[data-testimonials-text]', card).innerHTML;
      toggleModal();
    });
  });
  $('[data-overlay]').addEventListener('click', toggleModal);
  $('[data-modal-close-btn]').addEventListener('click', toggleModal);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('active')) { toggleModal(); } });

  // profile photo: click to see the full picture
  var avatar = $('.avatar-box');
  if (avatar) {
    avatar.setAttribute('tabindex', '0');
    avatar.setAttribute('role', 'button');
    avatar.setAttribute('aria-label', 'View full photo');
    var viewer = document.createElement('div');
    viewer.className = 'photo-viewer';
    viewer.innerHTML = '<button class="photo-close" aria-label="Close">&times;</button><img alt="">';
    document.body.appendChild(viewer);
    var closeViewer = function () { viewer.classList.remove('active'); };
    var openViewer = function () {
      var img = $('img', viewer);
      img.src = $('img', avatar).src;
      img.alt = $('img', avatar).alt;
      viewer.classList.add('active');
    };
    avatar.addEventListener('click', openViewer);
    avatar.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViewer(); } });
    viewer.addEventListener('click', closeViewer);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeViewer(); } });
  }

  // project images: click to open a full-size viewer; click the image again to zoom to its natural size.
  var projectViewer = document.createElement('div');
  projectViewer.className = 'project-photo-viewer';
  projectViewer.setAttribute('aria-hidden', 'true');
  projectViewer.innerHTML = '<button type="button" class="project-photo-close" aria-label="Close image">&times;</button><div class="project-photo-stage"><img alt=""><p>Click the image to zoom in or out</p></div>';
  document.body.appendChild(projectViewer);
  var projectViewerImage = $('.project-photo-stage img', projectViewer);
  function closeProjectViewer() {
    projectViewer.classList.remove('active', 'zoomed');
    projectViewer.setAttribute('aria-hidden', 'true');
    projectViewerImage.removeAttribute('src');
  }
  document.addEventListener('click', function (event) {
    var target = event.target;
    if (target === projectViewer || target.closest('.project-photo-close')) { closeProjectViewer(); return; }
    if (target === projectViewerImage) { projectViewer.classList.toggle('zoomed'); return; }
    var image = target.closest('.project-detail-hero img, .project-gallery-grid img');
    if (!image) { return; }
    projectViewerImage.src = image.currentSrc || image.src;
    projectViewerImage.alt = image.alt || 'Project image';
    projectViewer.classList.add('active');
    projectViewer.setAttribute('aria-hidden', 'false');
  });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape') { closeProjectViewer(); } });
  // project detail page
  function set(id, text) { $('#' + id).textContent = text || ''; }
  function show(id, on) { $('#' + id).style.display = on ? '' : 'none'; }

  function openProject(id) {
    var p = (window.PROJECTS_DATA || []).filter(function (x) { return x.id === id; })[0];
    if (!p) { showPage('portfolio'); return; }
    pages.forEach(function (x) { x.classList.remove('active'); });
    navLinks.forEach(function (b) { b.classList.toggle('active', b.textContent.trim().toLowerCase() === 'portfolio'); });
    set('detail-category', p.categoryLabel); set('detail-title', p.title);
    set('detail-summary', p.summary); set('detail-description', p.description);
    var hero = $('#detail-hero-img');
    var projectImages = Array.isArray(p.images) ? p.images : [];
    var firstImage = projectImages.length ? projectImages[0] : null;
    hero.src = firstImage ? (typeof firstImage === 'string' ? firstImage : firstImage.src) : p.coverImage;
    hero.alt = firstImage && typeof firstImage === 'object' && firstImage.caption ? firstImage.caption : p.title;
    hero.style.display = firstImage ? '' : 'none';

    var box = $('#detail-model');
    show('model-section', !!p.modelUrl);
    if (p.modelUrl) {
      box.innerHTML = '';
      var mv = document.createElement('model-viewer');
      mv.setAttribute('src', p.modelUrl); mv.setAttribute('camera-orbit', '0deg 35deg auto'); mv.setAttribute('alt', p.title + ' 3D model');
      mv.setAttribute('camera-controls', ''); mv.setAttribute('auto-rotate', '');
      box.appendChild(mv);
    }

    // live simulations: tabs + the page itself inside a frame
    var oldSim = $('#sim-section'); if (oldSim) { oldSim.remove(); }
    var sims = p.simulations || [];
    if (sims.length) {
      var sec = document.createElement('section');
      sec.id = 'sim-section'; sec.className = 'project-detail-section';
      sec.innerHTML = '<div class="sim-tabs"></div><iframe class="sim-frame" allowfullscreen></iframe><a class="sim-open" target="_blank" rel="noopener">Open full screen</a>';
      var frame = $('iframe', sec), open = $('.sim-open', sec);
      var pick = function (i) {
        frame.src = sims[i].src; frame.title = sims[i].title; open.href = sims[i].src;
        $$('button', sec).forEach(function (b, j) { b.classList.toggle('active', i === j); });
      };
      sims.forEach(function (s, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = s.title;
        b.addEventListener('click', function () { pick(i); });
        $('.sim-tabs', sec).appendChild(b);
      });
      pick(0);
      detail.insertBefore(sec, $('#about-section'));
    }

    var gallery = $('#detail-gallery'); gallery.innerHTML = '';
    projectImages.slice(1).forEach(function (item) {
      var src = typeof item === 'string' ? item : (item && item.src);
      var caption = typeof item === 'object' && item ? (item.caption || '') : '';
      if (!src) { return; }

      var figure = document.createElement('figure');
      figure.className = 'gallery-item';

      var img = document.createElement('img');
      img.src = src;
      img.alt = caption || p.title;
      img.loading = 'lazy';
      figure.appendChild(img);

      if (caption) {
        var cap = document.createElement('figcaption');
        cap.className = 'gallery-caption';
        cap.textContent = caption;
        figure.appendChild(cap);
      }

      gallery.appendChild(figure);
    });
    show('gallery-section', projectImages.length > 1);

    var tech = $('#detail-technologies'); tech.innerHTML = '';
    p.technologies.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; tech.appendChild(li); });
    show('tech-section', p.technologies.length > 0);

    var links = $('#detail-links'); links.innerHTML = '';
    var all = Object.keys(p.links).map(function (k) { return [k, p.links[k]]; });
    if (p.stepFileUrl) { all.push(['STEP file', p.stepFileUrl]); }
    all.forEach(function (pair) {
      if (!pair[1]) { return; }
      var a = document.createElement('a');
      a.href = pair[1]; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.textContent = pair[0].charAt(0).toUpperCase() + pair[0].slice(1);
      links.appendChild(a);
    });
    show('links-section', links.children.length > 0);

    detail.classList.add('active');
    window.scrollTo(0, 0);
  }

  $('#back-to-portfolio').addEventListener('click', function () {
    history.replaceState(null, '', location.pathname + location.search);
    showPage('portfolio');
  });

  function route() {
    var m = /^#project\/(.+)$/.exec(location.hash);
    if (m) { openProject(decodeURIComponent(m[1])); } else { showPage(current); }
  }
  window.addEventListener('hashchange', route);
  route();
})();



/* ===== Visual effects (content is not changed) ===== */
(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  var board = document.createElement('canvas'), bctx = board.getContext('2d');
  var bar = document.createElement('div');
  canvas.id = 'fx-bg'; bar.id = 'fx-bar';
  document.body.prepend(canvas, bar);
  var W, H, traces = [], mouse = { x: -999, y: -999 };

  // background: circuit board traces with signals running along them
  function build() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    [canvas, board].forEach(function (c) { c.width = W * d; c.height = H * d; });
    ctx.setTransform(d, 0, 0, d, 0, 0); bctx.setTransform(d, 0, 0, d, 0, 0);
    traces = [];
    var count = Math.min(46, Math.round(W * H / 28000));
    for (var i = 0; i < count; i++) {
      var x = Math.round(Math.random() * W / 40) * 40, y = Math.round(Math.random() * H / 40) * 40;
      var pts = [[x, y]], dir = Math.random() < .5 ? 1 : -1;
      var a = 60 + Math.random() * 140, b = 40 + Math.random() * 80;
      x += a * dir; pts.push([x, y]);
      var s = Math.random() < .5 ? 1 : -1;
      x += b * dir; y += b * s; pts.push([x, y]);
      y += a * s; pts.push([x, y]);
      var len = 0, seg = [];
      for (var k = 1; k < pts.length; k++) {
        var l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
        seg.push(l); len += l;
      }
      traces.push({ pts: pts, seg: seg, len: len, pos: Math.random() * len, speed: 50 + Math.random() * 90 });
    }
    bctx.strokeStyle = 'rgba(111,240,194,.13)'; bctx.lineWidth = 2;
    traces.forEach(function (t) {
      bctx.beginPath();
      t.pts.forEach(function (p, j) { bctx[j ? 'lineTo' : 'moveTo'](p[0], p[1]); });
      bctx.stroke();
      [t.pts[0], t.pts[3]].forEach(function (p) {
        bctx.beginPath(); bctx.arc(p[0], p[1], 4, 0, 7); bctx.stroke();
      });
    });
    draw(0);
  }

  function at(t, d) {
    for (var k = 0; k < t.seg.length; k++) {
      if (d <= t.seg[k]) {
        var r = d / t.seg[k], p = t.pts[k], q = t.pts[k + 1];
        return [p[0] + (q[0] - p[0]) * r, p[1] + (q[1] - p[1]) * r];
      }
      d -= t.seg[k];
    }
    return t.pts[t.pts.length - 1];
  }

  function draw(dt) {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(board, 0, 0, W, H);
    var g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 220);
    g.addColorStop(0, 'rgba(111,240,194,.16)'); g.addColorStop(1, 'rgba(111,240,194,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    traces.forEach(function (t) {
      t.pos = (t.pos + t.speed * dt) % t.len;
      for (var j = 0; j < 8; j++) {
        var p = at(t, Math.max(0, t.pos - j * 5));
        ctx.fillStyle = 'rgba(240,196,90,' + (.9 - j * .11) + ')';
        ctx.beginPath(); ctx.arc(p[0], p[1], 2.6 - j * .2, 0, 7); ctx.fill();
      }
    });
  }

  var last = 0;
  function loop(now) {
    draw(Math.min((now - last) / 1000, .05)); last = now;
    requestAnimationFrame(loop);
  }
  build();
  window.addEventListener('resize', build);
  if (!calm) { requestAnimationFrame(loop); }

  window.addEventListener('scroll', function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
  }, { passive: true });
  window.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });

  if (calm) { return; }
  var each = function (s, fn) { Array.prototype.forEach.call(document.querySelectorAll(s), fn); };

  // cards: 3D tilt and light that follows the cursor
  each('.service-item,.org-card,.project-list a,.timeline,.skill-group,.blog-post-item>a,.contact-cards .contact-item', function (el) {
    el.classList.add('fx-card');
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') { return; }
      var r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
      if (!el.classList.contains('timeline')) {
        el.style.transform = 'perspective(800px) rotateX(' + (.5 - y / r.height) * 6 + 'deg) rotateY(' + (x / r.width - .5) * 6 + 'deg) translateY(-4px)';
      }
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  // elements appear as you scroll down
  var seen = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) { return; }
      e.target.animate([{ opacity: 0, translate: '0 36px' }, { opacity: 1, translate: '0 0' }],
        { duration: 650, delay: n++ * 90, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      seen.unobserve(e.target);
    });
  }, { threshold: .08 });
  each('.about-text p,.service-item,.testimonials-item,.timeline,.skill-group,.project-item,.blog-post-item,.contact-cards>li,.contact-form,.project-detail-section', function (el) { seen.observe(el); });
})();
