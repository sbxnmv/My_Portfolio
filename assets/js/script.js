'use strict';
/* Page behaviour: menu, filters, pop-up, project pages. Started by loader.js. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pages = $$('[data-page]'), navLinks = $$('[data-nav-link]');
  var detail = $('#project-detail-page'), current = 'about';

  function showPage(name) {
    current = name;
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
    var firstImage = p.images && p.images.length ? p.images[0] : null;
    hero.src = firstImage ? (typeof firstImage === 'string' ? firstImage : firstImage.src) : p.coverImage;
    hero.alt = firstImage && typeof firstImage === 'object' && firstImage.caption ? firstImage.caption : p.title;

    var box = $('#detail-model');
    show('model-section', !!p.modelUrl);
    if (p.modelUrl) {
      box.innerHTML = '';
      var mv = document.createElement('model-viewer');
      mv.setAttribute('src', p.modelUrl); mv.setAttribute('alt', p.title + ' 3D model');
      mv.setAttribute('camera-controls', ''); mv.setAttribute('auto-rotate', '');
      box.appendChild(mv);
    }

    var gallery = $('#detail-gallery'); gallery.innerHTML = '';
    p.images.slice(1).forEach(function (item) {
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
    show('gallery-section', p.images.length > 0);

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


