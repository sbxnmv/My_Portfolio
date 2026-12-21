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

  var galleryLightbox = null, galleryLightboxImage = null, galleryZoomLabel = null;
  var galleryReturnFocus = null, galleryZoom = 1;

  function closeGalleryLightbox() {
    if (!galleryLightbox || galleryLightbox.hidden) { return; }
    galleryLightbox.hidden = true;
    document.body.classList.remove('gallery-lightbox-open');
    if (galleryReturnFocus) { galleryReturnFocus.focus(); }
  }

  function openGalleryLightbox(image, trigger) {
    if (!galleryLightbox) {
      galleryLightbox = document.createElement('div');
      galleryLightbox.className = 'gallery-lightbox';
      galleryLightbox.hidden = true;
      galleryLightbox.setAttribute('role', 'dialog');
      galleryLightbox.setAttribute('aria-modal', 'true');
      galleryLightbox.setAttribute('aria-label', 'Project image viewer');

      var closeButton = document.createElement('button');
      closeButton.type = 'button';
      closeButton.className = 'gallery-lightbox-close';
      closeButton.setAttribute('aria-label', 'Close image viewer');
      closeButton.textContent = '×';
      closeButton.addEventListener('click', closeGalleryLightbox);

      var stage = document.createElement('div');
      stage.className = 'gallery-lightbox-stage';
      galleryLightboxImage = document.createElement('img');
      galleryLightboxImage.className = 'gallery-lightbox-image';
      stage.appendChild(galleryLightboxImage);

      var controls = document.createElement('div');
      controls.className = 'gallery-lightbox-controls';
      var zoomOut = document.createElement('button');
      zoomOut.type = 'button';
      zoomOut.textContent = '−';
      zoomOut.setAttribute('aria-label', 'Zoom out');
      var resetZoom = document.createElement('button');
      resetZoom.type = 'button';
      resetZoom.textContent = '100%';
      resetZoom.setAttribute('aria-label', 'Reset zoom');
      galleryZoomLabel = resetZoom;
      var zoomIn = document.createElement('button');
      zoomIn.type = 'button';
      zoomIn.textContent = '+';
      zoomIn.setAttribute('aria-label', 'Zoom in');
      function updateZoom() {
        galleryLightboxImage.style.transform = 'scale(' + galleryZoom + ')';
        galleryZoomLabel.textContent = Math.round(galleryZoom * 100) + '%';
      }
      zoomOut.addEventListener('click', function () { galleryZoom = Math.max(0.5, galleryZoom - 0.25); updateZoom(); });
      zoomIn.addEventListener('click', function () { galleryZoom = Math.min(3, galleryZoom + 0.25); updateZoom(); });
      resetZoom.addEventListener('click', function () { galleryZoom = 1; updateZoom(); });
      controls.appendChild(zoomOut);
      controls.appendChild(resetZoom);
      controls.appendChild(zoomIn);

      galleryLightbox.appendChild(closeButton);
      galleryLightbox.appendChild(stage);
      galleryLightbox.appendChild(controls);
      galleryLightbox.addEventListener('click', function (event) {
        if (event.target === galleryLightbox) { closeGalleryLightbox(); }
      });
      document.body.appendChild(galleryLightbox);
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') { closeGalleryLightbox(); }
      });
    }

    galleryReturnFocus = trigger;
    galleryLightboxImage.src = image.currentSrc || image.src;
    galleryLightboxImage.alt = image.alt;
    galleryZoom = 1;
    galleryLightboxImage.style.transform = 'scale(1)';
    galleryZoomLabel.textContent = '100%';
    galleryLightbox.hidden = false;
    document.body.classList.add('gallery-lightbox-open');
    galleryLightbox.querySelector('.gallery-lightbox-close').focus();
  }

  function openProject(id) {
    var p = (window.PROJECTS_DATA || []).filter(function (x) { return x.id === id; })[0];
    if (!p) { showPage('portfolio'); return; }
    pages.forEach(function (x) { x.classList.remove('active'); });
    navLinks.forEach(function (b) { b.classList.toggle('active', b.textContent.trim().toLowerCase() === 'portfolio'); });
    set('detail-category', p.categoryLabel); set('detail-title', p.title);
    set('detail-summary', p.summary); set('detail-description', p.description);
    var firstDetailImage = p.images.length ? p.images[0] : null;
    var firstDetailSrc = typeof firstDetailImage === 'string' ? firstDetailImage : (firstDetailImage && firstDetailImage.src);
    var firstDetailCaption = typeof firstDetailImage === 'object' && firstDetailImage ? (firstDetailImage.caption || '') : '';
    var hero = $('#detail-hero-img');
    hero.src = firstDetailSrc || p.coverImage;
    hero.alt = firstDetailCaption || p.title;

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
    p.images.forEach(function (item, index) {
      if (index === 0 && firstDetailSrc) { return; }
      var src = typeof item === 'string' ? item : (item && item.src);
      var caption = typeof item === 'object' && item ? (item.caption || '') : '';
      if (!src) { return; }

      var figure = document.createElement('figure');
      figure.className = 'gallery-item';
      figure.tabIndex = 0;
      figure.setAttribute('role', 'button');
      figure.setAttribute('aria-label', 'Open image enlarged: ' + (caption || p.title));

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

      function openImage() { openGalleryLightbox(img, figure); }
      figure.addEventListener('click', openImage);
      figure.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openImage(); }
      });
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
