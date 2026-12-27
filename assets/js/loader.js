'use strict';

/*
  loader.js builds the page from the files in the /data folder:
    data/profile.json   sidebar, About, Contact
    data/resume.json    Resume
    data/projects.json  Portfolio
    data/blog.json      Blog
  When the page is ready it starts script.js (page switching, filters, pop-ups).
*/

(function () {

  var FILES = {
    profile: './data/profile.json',
    resume: './data/resume.json',
    projects: './data/projects.json',
    blog: './data/blog.json'
  };

  var PLACEHOLDER = './assets/images/placeholder.svg';


  /* ---------- helpers ---------- */

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function list(value) {
    return Array.isArray(value) ? value : [];
  }

  function slug(text) {
    return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function shortUrl(url) {
    return String(url || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  }

  function formatDate(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value || '');
    if (!match) { return value || ''; }
    var date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  // An image that falls back to the placeholder if the file is missing.
  function image(src, alt, attrs) {
    return '<img src="' + esc(src || PLACEHOLDER) + '" alt="' + esc(alt) + '"' +
      (attrs ? ' ' + attrs : '') +
      ' onerror="this.onerror=null;this.src=\'' + PLACEHOLDER + '\';">';
  }

  function loadJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (response) {
      if (!response.ok) {
        throw new Error(url + ' could not be opened (error ' + response.status + ')');
      }
      return response.json().catch(function () {
        throw new Error(url + ' has a typing mistake (check commas, quotes and brackets)');
      });
    });
  }


  /* ---------- sidebar ---------- */

  function contactItem(icon, title, inner) {
    return '<li class="contact-item">' +
      '<div class="icon-box"><ion-icon name="' + esc(icon) + '"></ion-icon></div>' +
      '<div class="contact-info"><p class="contact-title">' + esc(title) + '</p>' + inner + '</div>' +
      '</li>';
  }

  function renderSidebar(profile) {
    var contacts = '';
    if (profile.email) {
      contacts += contactItem('mail-outline', 'Email',
        '<a href="mailto:' + esc(profile.email) + '" class="contact-link">' + esc(profile.email).replace('@', '<wbr>@') + '</a>');
    }
    if (profile.birthDate) {
      // age is calculated from the birth date, so it updates itself every year
      var born = profile.birthDate.split('-').map(Number), now = new Date();
      var age = now.getFullYear() - born[0];
      if (now.getMonth() + 1 < born[1] || (now.getMonth() + 1 === born[1] && now.getDate() < born[2])) { age--; }
      contacts += contactItem('calendar-outline', 'Age', '<address>' + age + '</address>');
    }
    if (profile.location) {
      contacts += contactItem('location-outline', 'Location', '<address>' + esc(profile.location) + '</address>');
    }

    var socials = list(profile.socials).map(function (item) {
      return '<li class="social-item">' +
        '<a href="' + esc(item.url) + '" class="social-link" target="_blank" rel="noopener noreferrer" title="' + esc(item.name) + '">' +
        '<ion-icon name="' + esc(item.icon) + '"></ion-icon></a></li>';
    }).join('');

    byId('sidebar').innerHTML =
      '<div class="sidebar-info">' +
        '<figure class="avatar-box">' + image(profile.avatar, profile.name, 'width="80"') + '</figure>' +
        '<div class="info-content">' +
          '<h1 class="name" title="' + esc(profile.name) + '">' + esc(profile.name) + '</h1>' +
          '<p class="title">' + esc(profile.title) + '</p>' +
        '</div>' +
        '<button class="info_more-btn" data-sidebar-btn>' +
          '<span>Show Contacts</span><ion-icon name="chevron-down"></ion-icon>' +
        '</button>' +
      '</div>' +
      '<div class="sidebar-info_more">' +
        '<div class="separator"></div>' +
        '<ul class="contacts-list">' + contacts + '</ul>' +
        '<div class="separator"></div>' +
        '<ul class="social-list">' + socials + '</ul>' +
      '</div>';
  }


  /* ---------- about ---------- */

  function renderAbout(profile) {
    byId('about-text').innerHTML = list(profile.about).map(function (text) {
      return '<p>' + esc(text) + '</p>';
    }).join('');

    var doing = list(profile.doing);
    byId('service-list').innerHTML = doing.map(function (item) {
      return '<li class="service-item">' +
        '<div class="service-icon-box">' + (item.image
          ? '<img src="' + esc(item.image) + '" alt="" width="44" height="44">'
          : '<ion-icon name="' + esc(item.icon) + '"></ion-icon>') + '</div>' +
        '<div class="service-content-box">' +
          '<h4 class="h4 service-item-title">' + esc(item.title) + '</h4>' +
          '<p class="service-item-text">' + esc(item.text) + '</p>' +
        '</div></li>';
    }).join('');
    if (!doing.length) { byId('service-section').style.display = 'none'; }

    var orgs = list(profile.organizations);
    byId('org-list').innerHTML = orgs.map(function (org) {
      var tag = org.link ? 'a' : 'div';
      var attrs = org.link ? ' href="' + esc(org.link) + '" target="_blank" rel="noopener noreferrer"' : '';
      return '<li class="testimonials-item"><' + tag + ' class="content-card org-card"' + attrs + '>' +
        '<figure class="org-logo">' + image(org.logo, org.name, 'width="72" height="72"') + '</figure>' +
        '<h4 class="h4 org-name">' + esc(org.name) + '</h4>' +
        (org.link ? '<ion-icon class="org-open" name="open-outline"></ion-icon>' : '') +
        '<p class="org-text">' + esc(org.text) + '</p>' +
        '</' + tag + '></li>';
    }).join('');
    if (!orgs.length) { byId('org-section').style.display = 'none'; }
  }


  /* ---------- resume ---------- */

  function timeline(title, icon, items) {
    if (!items.length) { return ''; }
    var html = '<section class="timeline">' +
      '<div class="title-wrapper"><div class="icon-box"><ion-icon name="' + icon + '"></ion-icon></div>' +
      '<h3 class="h3">' + esc(title) + '</h3></div><ol class="timeline-list">';
    items.forEach(function (item) {
      html += '<li class="timeline-item"><h4 class="h4 timeline-item-title">' + esc(item.title) + '</h4>';
      if (item.period) { html += '<span>' + esc(item.period) + '</span>'; }
      list(item.lines).forEach(function (line) {
        html += '<p class="timeline-text">' + esc(line) + '</p>';
      });
      html += '</li>';
    });
    return html + '</ol></section>';
  }

  function tagGroup(title, tags) {
    return '<div class="skill-group"><h4 class="h4 skill-group-title">' + esc(title) + '</h4>' +
      '<ul class="skill-tags">' + tags.map(function (tag) {
        return '<li class="skill-tag">' + esc(tag) + '</li>';
      }).join('') + '</ul></div>';
  }

  function renderResume(resume) {
    var html = '<header class="resume-header"><h2 class="h2 article-title">Resume</h2>';
    if (resume.cvFile) {
      html += '<a class="cv-download" href="' + esc(resume.cvFile) + '" target="_blank" rel="noopener noreferrer">Download CV (PDF)</a>';
    }
    html += '</header>';

    html += timeline('Education', 'book-outline', list(resume.education));
    html += timeline('Experience', 'briefcase-outline', list(resume.experience));

    var groups = list(resume.skills).map(function (group) {
      return tagGroup(group.title, list(group.items));
    }).join('');
    var languages = list(resume.languages).map(function (item) {
      return item.name + ' · ' + item.level;
    });
    if (languages.length) { groups += tagGroup('Languages', languages); }

    if (groups) {
      html += '<section class="skill"><h3 class="h3 skills-title">My skills</h3>' +
        '<div class="content-card skill-groups">' + groups + '</div></section>';
    }

    byId('resume-root').innerHTML = html;
  }


  /* ---------- portfolio ---------- */

  function normalizeProject(project) {
    return {
      id: project.id || slug(project.title),
      title: project.title || 'Untitled project',
      categoryLabel: project.categoryLabel || project.category || 'Other',
      summary: project.summary || '',
      description: project.description || '',
      coverImage: project.coverImage || PLACEHOLDER,
      images: list(project.images),
      technologies: list(project.technologies),
      links: project.links || {},
      simulations: list(project.simulations),
      modelUrl: project.modelUrl || null,
      stepFileUrl: project.stepFileUrl || null
    };
  }

  function renderProjects(rawProjects) {
    var projects = list(rawProjects).map(normalizeProject);

    // script.js reads the projects from this variable (project detail pages).
    window.PROJECTS_DATA = projects;

    var labels = [];
    projects.forEach(function (project) {
      if (labels.indexOf(project.categoryLabel) === -1) { labels.push(project.categoryLabel); }
    });

    // "Other" is always in the filter list, even before a project uses it.
    if (labels.indexOf('Other') === -1) { labels.push('Other'); }

    byId('filter-list').innerHTML =
      '<li class="filter-item"><button class="active" data-filter-btn>All</button></li>' +
      labels.map(function (label) {
        return '<li class="filter-item"><button data-filter-btn>' + esc(label) + '</button></li>';
      }).join('');

    byId('select-list').innerHTML =
      '<li class="select-item"><button data-select-item>All</button></li>' +
      labels.map(function (label) {
        return '<li class="select-item"><button data-select-item>' + esc(label) + '</button></li>';
      }).join('');

    var emptyNote = '<li class="empty-note" id="filter-empty" style="display:none">No projects in this category yet.</li>';

    if (!projects.length) {
      byId('project-list').innerHTML = '<li class="empty-note">No projects yet.</li>';
      return;
    }

    byId('project-list').innerHTML = emptyNote + projects.map(function (project) {
      return '<li class="project-item active" data-filter-item data-category="' + esc(project.categoryLabel.toLowerCase()) + '">' +
        '<a href="#project/' + esc(project.id) + '">' +
          '<figure class="project-img">' +
            '<div class="project-item-icon-box"><ion-icon name="eye-outline"></ion-icon></div>' +
            image(project.coverImage, project.title, 'loading="lazy"') +
          '</figure>' +
          '<h3 class="project-title">' + esc(project.title) + '</h3>' +
          '<p class="project-category">' + esc(project.categoryLabel) + '</p>' +
        '</a></li>';
    }).join('');
  }


  /* ---------- blog ---------- */

  function renderBlog(rawPosts) {
    var posts = list(rawPosts).slice().sort(function (a, b) {
      return String(b.date || '').localeCompare(String(a.date || ''));
    });

    if (!posts.length) {
      byId('blog-list').innerHTML = '<li class="empty-note">No posts yet.</li>';
      return;
    }

    byId('blog-list').innerHTML = posts.map(function (post) {
      var href = post.link ? ' href="' + esc(post.link) + '" target="_blank" rel="noopener noreferrer"' : '';
      return '<li class="blog-post-item"><a' + href + '>' +
        '<figure class="blog-banner-box">' + image(post.image, post.title, 'loading="lazy"') + '</figure>' +
        '<div class="blog-content">' +
          '<div class="blog-meta">' +
            '<p class="blog-category">' + esc(post.category) + '</p>' +
            '<span class="dot"></span>' +
            '<time datetime="' + esc(post.date) + '">' + esc(formatDate(post.date)) + '</time>' +
          '</div>' +
          '<h3 class="h3 blog-item-title">' + esc(post.title) + '</h3>' +
          '<p class="blog-text">' + esc(post.text) + '</p>' +
        '</div></a></li>';
    }).join('');
  }


  /* ---------- contact ---------- */

  function contactCard(icon, title, inner) {
    return contactItem(icon, title, inner);
  }

  function renderContact(profile) {
    var cards = '';
    if (profile.email) {
      cards += contactCard('mail-outline', 'Email',
        '<a href="mailto:' + esc(profile.email) + '" class="contact-link">' + esc(profile.email).replace('@', '<wbr>@') + '</a>');
    }
    list(profile.socials).forEach(function (item) {
      cards += contactCard(item.icon, item.name,
        '<a href="' + esc(item.url) + '" class="contact-link" target="_blank" rel="noopener noreferrer">' +
        esc(item.label || shortUrl(item.url)) + '</a>');
    });

    byId('contact-root').innerHTML =
      '<h3 class="h3 form-title">Get in touch</h3>' +
      (profile.contactIntro ? '<p class="contact-intro">' + esc(profile.contactIntro) + '</p>' : '') +
      '<ul class="contact-cards">' + cards + '</ul>' +
      messageForm(profile);

    bindForm(profile);
  }

  // Message form: sent through Web3Forms, which forwards it to your e-mail.
  function messageForm(profile) {
    if (!profile.formKey) { return ''; }
    return '<h3 class="h3 form-title">Send a message</h3>' +
      '<form class="contact-form" id="contact-form">' +
        '<input type="checkbox" name="botcheck" class="hp-field" tabindex="-1" autocomplete="off">' +
        '<div class="form-row">' +
          '<input type="text" name="name" placeholder="Your name" required>' +
          '<input type="email" name="email" placeholder="Your e-mail" required>' +
        '</div>' +
        '<textarea name="message" placeholder="Your message" rows="5" required></textarea>' +
        '<button type="submit" class="form-btn">Send message</button>' +
        '<p class="form-status" id="form-status" role="status"></p>' +
      '</form>';
  }

  function bindForm(profile) {
    var form = byId('contact-form');
    if (!form) { return; }
    var status = byId('form-status');
    var button = form.querySelector('button');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var body = {
        access_key: profile.formKey,
        subject: 'New message from your portfolio',
        from_name: 'Portfolio website'
      };
      new FormData(form).forEach(function (value, key) { body[key] = value; });
      button.disabled = true;
      status.className = 'form-status';
      status.textContent = 'Sending...';
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(body)
      }).then(function (response) { return response.json(); }).then(function (result) {
        if (!result.success) { throw new Error(result.message || 'rejected by the form service'); }
        form.reset();
        status.className = 'form-status ok';
        status.textContent = 'Thank you! Your message was sent.';
      }).catch(function (error) {
        status.className = 'form-status bad';
        status.textContent = 'The message could not be sent (' + ((error && error.message) || 'network error') +
          '). Please write to ' + profile.email + ' instead.';
      }).then(function () { button.disabled = false; });
    });
  }


  /* ---------- start ---------- */

  function showError(error) {
    var onFile = window.location.protocol === 'file:';
    var advice = onFile
      ? 'You opened index.html directly from the folder. Open the folder in VS Code and use "Open with Live Server", or publish the site with GitHub Pages.'
      : 'Check that the files in the data folder are in place and written correctly.';
    document.querySelector('.main-content').insertAdjacentHTML('afterbegin',
      '<div class="load-error"><strong>The site data could not be loaded.</strong><br>' +
      esc(advice) + '<br><small>' + esc(error && error.message) + '</small></div>');
  }

  function startTemplateScript() {
    var script = document.createElement('script');
    script.src = './assets/js/script.js';
    document.body.appendChild(script);
  }

  Promise.all([
    loadJson(FILES.profile),
    loadJson(FILES.resume),
    loadJson(FILES.projects),
    loadJson(FILES.blog)
  ]).then(function (data) {
    var profile = data[0];
    document.title = profile.name + ' - Portfolio';
    renderSidebar(profile);
    renderAbout(profile);
    renderResume(data[1]);
    renderProjects(data[2]);
    renderBlog(data[3]);
    renderContact(profile);
    startTemplateScript();
  }).catch(showError);

})();
