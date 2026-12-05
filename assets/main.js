/* ============================================================
   CV interactivo — JavaScript vainilla
   Tema, navegación, acordeones, filtros y animaciones de entrada.
   ============================================================ */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Tema claro / oscuro ---------- */
  var themeToggle = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      var next = theme === 'dark' ? 'claro' : 'oscuro';
      themeToggle.setAttribute('aria-label', 'Cambiar a modo ' + next);
      themeToggle.setAttribute('title', 'Cambiar a modo ' + next);
    }
  }

  if (themeToggle) {
    applyTheme(root.getAttribute('data-theme') || 'light');

    themeToggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  /* ---------- 2. Header al hacer scroll ---------- */
  var header = document.getElementById('site-header');
  var ticking = false;

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
    ticking = false;
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    },
    { passive: true }
  );
  onScroll();

  /* ---------- 3. Menú móvil ---------- */
  var menuBtn = document.getElementById('menu-btn');
  var mobileMenu = document.getElementById('mobile-menu');
  var lastFocused = null;

  function setMenu(open) {
    if (!menuBtn || !mobileMenu) return;
    mobileMenu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.classList.toggle('menu-open', open);
    if (open) {
      lastFocused = document.activeElement;
      var first = mobileMenu.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    } else if (lastFocused) {
      lastFocused.focus({ preventScroll: true });
      lastFocused = null;
    }
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      setMenu(mobileMenu.hidden);
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        setMenu(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && !mobileMenu.hidden) setMenu(false);
    });
  }

  /* ---------- 4. Sección activa en la navegación ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
  var sections = navLinks
    .map(function (link) {
      return document.getElementById(link.getAttribute('data-nav'));
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            var active = link.getAttribute('data-nav') === entry.target.id;
            if (active) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* ---------- 5. Acordeones de experiencia ---------- */
  var triggers = Array.prototype.slice.call(document.querySelectorAll('.exp-trigger'));

  function setExpanded(trigger, expanded) {
    var item = trigger.closest('.exp-item');
    var panelId = trigger.getAttribute('aria-controls');
    var panel = panelId ? document.getElementById(panelId) : null;

    trigger.setAttribute('aria-expanded', String(expanded));
    if (item) item.classList.toggle('is-open', expanded);
    if (panel) {
      // El panel sigue en el DOM; el alto lo controla grid-template-rows.
      panel.setAttribute('aria-hidden', String(!expanded));
      panel.querySelectorAll('a, button').forEach(function (el) {
        if (expanded) el.removeAttribute('tabindex');
        else el.setAttribute('tabindex', '-1');
      });
    }
  }

  triggers.forEach(function (trigger) {
    var initiallyOpen = trigger.getAttribute('aria-expanded') === 'true';
    setExpanded(trigger, initiallyOpen);

    trigger.addEventListener('click', function () {
      var isOpen = trigger.getAttribute('aria-expanded') === 'true';
      setExpanded(trigger, !isOpen);
    });

    trigger.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        var index = triggers.indexOf(trigger);
        var next = triggers[index + (event.key === 'ArrowDown' ? 1 : -1)];
        if (next) next.focus();
      }
    });
  });

  /* ---------- 6. Filtros de proyectos ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var projects = Array.prototype.slice.call(document.querySelectorAll('#project-grid .project'));
  var status = document.getElementById('filter-status');

  function applyFilter(filter) {
    var visible = 0;

    projects.forEach(function (project) {
      var techs = (project.getAttribute('data-tech') || '').split(/\s+/);
      var match = filter === 'todos' || techs.indexOf(filter) !== -1;
      project.classList.toggle('is-filtered', !match);
      project.setAttribute('aria-hidden', String(!match));
      if (match) {
        visible += 1;
        if (!reduceMotion) {
          project.style.animation = 'none';
          void project.offsetWidth;
          project.style.animation = 'card-in 320ms cubic-bezier(0.16, 1, 0.3, 1)';
        }
      }
    });

    chips.forEach(function (chip) {
      chip.setAttribute('aria-pressed', String(chip.getAttribute('data-filter') === filter));
    });

    if (status) {
      status.textContent =
        filter === 'todos'
          ? 'Mostrando los ' + visible + ' proyectos.'
          : 'Mostrando ' + visible + ' proyecto' + (visible === 1 ? '' : 's') + ' de la categoría seleccionada.';
    }
  }

  // Los contadores se calculan desde el DOM para que nunca queden desfasados.
  var counts = { todos: projects.length };
  projects.forEach(function (project) {
    (project.getAttribute('data-tech') || '').split(/\s+/).forEach(function (tech) {
      if (!tech) return;
      counts[tech] = (counts[tech] || 0) + 1;
    });
  });

  chips.forEach(function (chip) {
    var count = counts[chip.getAttribute('data-filter')];
    var badge = chip.querySelector('.chip-count');
    if (badge && typeof count === 'number') badge.textContent = String(count);
    chip.setAttribute('aria-label', chip.textContent.trim().replace(/\s+/g, ' ') + ' proyectos');

    chip.addEventListener('click', function () {
      applyFilter(chip.getAttribute('data-filter'));
    });
  });

  /* ---------- 7. Animación de entrada ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) {
      el.classList.add('is-in');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- 8. Año del footer ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- 9. PDF: si falta el archivo, ofrecer la versión imprimible ---------- */
  var pdfLinks = Array.prototype.slice.call(document.querySelectorAll('[data-pdf-link]'));
  if (pdfLinks.length && window.fetch) {
    fetch(pdfLinks[0].getAttribute('href'), { method: 'HEAD' })
      .then(function (response) {
        if (response.ok) return;
        pdfLinks.forEach(function (link) {
          link.setAttribute('href', 'print/cv.html');
          link.setAttribute('target', '_blank');
          link.removeAttribute('download');
        });
      })
      .catch(function () {
        /* Sin red o file://: se mantiene el enlace original. */
      });
  }
})();
