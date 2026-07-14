// ---------- Theme toggle ----------
// Tries Claude's artifact storage first (works while previewing inside
// claude.ai), then falls back to localStorage (works once this site is
// opened directly in a browser or hosted for real) so the choice sticks
// across page navigations either way.
async function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  updateSwitchUI(theme);

  let savedViaArtifactStorage = false;
  try {
    await window.storage.set('portfolio-theme', theme);
    savedViaArtifactStorage = true;
  } catch (e) {
    // Not running inside claude.ai's artifact sandbox — that's fine.
  }

  if (!savedViaArtifactStorage) {
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch (e) {
      // Storage blocked entirely — toggle still works for this page view.
    }
  }
}

function updateSwitchUI(theme) {
  document.querySelectorAll('.theme-switch button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.theme === theme);
  });
}

async function initTheme() {
  let theme = null;

  try {
    const result = await window.storage.get('portfolio-theme');
    if (result && (result.value === 'clinical' || result.value === 'dark-sci')) {
      theme = result.value;
    }
  } catch (e) {
    // Not available — try localStorage next.
  }

  if (!theme) {
    try {
      const stored = localStorage.getItem('portfolio-theme');
      if (stored === 'clinical' || stored === 'dark-sci') theme = stored;
    } catch (e) {
      // Storage blocked entirely — will just use the default below.
    }
  }

  if (!theme) theme = 'clinical';
  document.documentElement.setAttribute('data-theme', theme);
  updateSwitchUI(theme);
}

document.querySelectorAll('.theme-switch button').forEach((btn) => {
  btn.addEventListener('click', () => setTheme(btn.dataset.theme));
});

initTheme();

// ---------- Mobile nav toggle ----------
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
}

// ---------- Active nav link ----------
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach((link) => {
  const href = link.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    link.classList.add('active');
  }
});

// ---------- Scroll reveal ----------
const revealEls = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && revealEls.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('in'));
}

// ---------- Footer year ----------
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
