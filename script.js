const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');
menuToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
}));
menuToggle.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    menuToggle.focus();
  }
});
document.getElementById('year').textContent = new Date().getFullYear();

const progress = document.getElementById('scrollProgress');
const backToTop = document.getElementById('backToTop');
const updateProgress = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
  const showBackToTop = window.scrollY > 420;
  backToTop.classList.toggle('is-visible', showBackToTop);
  backToTop.setAttribute('aria-hidden', String(!showBackToTop));
  backToTop.tabIndex = showBackToTop ? 0 : -1;
};
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();
backToTop.addEventListener('click', () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
});

const sectionLinks = [...nav.querySelectorAll('a[href^="#"]')];
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    sectionLinks.forEach(link => {
      const active = link.hash === `#${entry.target.id}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-25% 0px -65% 0px' });
sectionLinks.forEach(link => {
  const section = document.querySelector(link.hash);
  if (section) sectionObserver.observe(section);
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ---- Principles: typewriter text, replay on click, glow that follows the pointer ----
(() => {
  const cards = [...document.querySelectorAll('.principle')];
  if (!cards.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  cards.forEach(card => {
    card._parts = [...card.querySelectorAll(':scope > span, :scope > h3, :scope > p')].map(el => {
      const full = el.textContent;
      el.textContent = '';
      const t = document.createElement('span'); t.className = 't';
      const r = document.createElement('span'); r.className = 'r'; r.textContent = full;
      el.append(t, r);
      return { el, t, r, full, speed: el.tagName === 'H3' ? 60 : el.tagName === 'P' ? 22 : 32 };
    });
    card._run = 0;
  });
  async function play(card) {
    const run = ++card._run;
    card._parts.forEach(p => { p.t.textContent = ''; p.r.textContent = p.full; p.el.classList.remove('live'); });
    for (const p of card._parts) {
      if (reduced) { p.t.textContent = p.full; p.r.textContent = ''; continue; }
      p.el.classList.add('live');
      for (let i = 1; i <= p.full.length; i++) {
        if (card._run !== run) return;
        p.t.textContent = p.full.slice(0, i);
        p.r.textContent = p.full.slice(i);
        await sleep(p.speed);
      }
      p.el.classList.remove('live');
      await sleep(120);
    }
  }
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    setTimeout(() => play(e.target), cards.indexOf(e.target) * 350);
  }), { threshold: 0.6 });
  cards.forEach(card => {
    io.observe(card);
    const activate = () => { cards.forEach(c => c.classList.toggle('is-active', c === card)); play(card); };
    card.addEventListener('click', activate);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });
    card.addEventListener('pointermove', e => {
      const b = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - b.left) + 'px');
      card.style.setProperty('--my', (e.clientY - b.top) + 'px');
    });
  });
})();

// Shared, accessible feedback for small interactions across the page.
const feedback = document.createElement('div');
feedback.className = 'site-feedback';
feedback.setAttribute('role', 'status');
feedback.setAttribute('aria-live', 'polite');
document.body.append(feedback);
let feedbackTimer;

function announce(message) {
  feedback.textContent = message;
  feedback.classList.add('is-visible');
  window.clearTimeout(feedbackTimer);
  feedbackTimer = window.setTimeout(() => feedback.classList.remove('is-visible'), 2800);
}

function makeToolbar(section, labelText, className) {
  const toolbar = document.createElement('div');
  toolbar.className = `interactive-toolbar ${className}`;
  const label = document.createElement('span');
  label.className = 'toolbar-label';
  label.textContent = labelText;
  toolbar.append(label);
  const grid = section.querySelector('.interest-grid, .project-grid');
  if (grid) grid.insertAdjacentElement('beforebegin', toolbar);
  else section.append(toolbar);
  return toolbar;
}

function addToolbarButton(toolbar, text, selected, onSelect) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'toolbar-button';
  button.textContent = text;
  button.setAttribute('aria-pressed', String(selected));
  button.addEventListener('click', () => onSelect(button));
  toolbar.append(button);
  return button;
}

// Hero: a restrained pointer-responsive light on the abstract composition.
const heroArt = document.querySelector('.hero-art');
if (heroArt && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  heroArt.addEventListener('pointermove', event => {
    const bounds = heroArt.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroArt.style.setProperty('--float-x', `${(x * 14).toFixed(1)}px`);
    heroArt.style.setProperty('--float-y', `${(y * 14).toFixed(1)}px`);
    heroArt.style.setProperty('--code-x', `${(x * -6).toFixed(1)}px`);
    heroArt.style.setProperty('--code-y', `${(y * -6).toFixed(1)}px`);
    heroArt.style.setProperty('--idea-x', `${(x * -4).toFixed(1)}px`);
    heroArt.style.setProperty('--idea-y', `${(y * -4).toFixed(1)}px`);
  });
  heroArt.addEventListener('pointerleave', () => {
    heroArt.style.setProperty('--float-x', '0px');
    heroArt.style.setProperty('--float-y', '0px');
    heroArt.style.setProperty('--code-x', '0px');
    heroArt.style.setProperty('--code-y', '0px');
    heroArt.style.setProperty('--idea-x', '0px');
    heroArt.style.setProperty('--idea-y', '0px');
  });
}

// Interests: let visitors narrow the cards to a topic.
const interestsSection = document.getElementById('interests');
const interestCards = [...document.querySelectorAll('.interest-card')];
if (interestsSection && interestCards.length) {
  const topics = [...new Set(interestCards.map(card => {
    const text = card.querySelector(':scope > span')?.textContent || '';
    return text.split('/').pop().trim();
  }))];
  const toolbar = makeToolbar(interestsSection, 'EXPLORE BY TOPIC', 'interest-toolbar');
  const buttons = [];
  const selectTopic = topic => {
    interestCards.forEach(card => {
      const text = card.querySelector(':scope > span')?.textContent || '';
      card.hidden = topic !== 'All topics' && !text.endsWith(topic);
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.textContent === topic)));
  };
  buttons.push(addToolbarButton(toolbar, 'All topics', true, () => selectTopic('All topics')));
  topics.forEach(topic => buttons.push(addToolbarButton(toolbar, topic, false, () => selectTopic(topic))));
}

// Journey: make the current focus and next direction easy to inspect.
const timelineItems = [...document.querySelectorAll('.timeline-item')];
timelineItems.forEach((item, index) => {
  item.tabIndex = 0;
  item.setAttribute('role', 'button');
  item.setAttribute('aria-pressed', String(index === 0));
  const activate = () => {
    timelineItems.forEach(candidate => {
      const active = candidate === item;
      candidate.classList.toggle('is-current', active);
      candidate.setAttribute('aria-pressed', String(active));
    });
  };
  item.addEventListener('click', activate);
  item.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activate();
    }
  });
});
if (timelineItems.length) timelineItems[0].classList.add('is-current');

// Projects: dynamically build filters from the tags already shown on each card.
const projectsSection = document.getElementById('work');
const projectCards = [...document.querySelectorAll('.project-card')];
if (projectsSection && projectCards.length) {
  const categories = [...new Set(projectCards.flatMap(card =>
    [...card.querySelectorAll('.project-meta > span:not(.status-pill)')]
      .map(tag => tag.textContent.trim())
      .filter(Boolean)
  ))];
  const toolbar = makeToolbar(projectsSection, 'FILTER PROJECTS', 'project-toolbar');
  const buttons = [];
  const selectCategory = category => {
    projectCards.forEach(card => {
      const tags = [...card.querySelectorAll('.project-meta > span:not(.status-pill)')]
        .map(tag => tag.textContent.trim());
      card.hidden = category !== 'All projects' && !tags.includes(category);
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.textContent === category)));
  };
  buttons.push(addToolbarButton(toolbar, 'All projects', true, () => selectCategory('All projects')));
  categories.forEach(category => buttons.push(addToolbarButton(toolbar, category, false, () => selectCategory(category))));
}

// Growth: allow visitors to mark the areas they want to focus on.
document.querySelectorAll('.growth-tags').forEach(tagList => {
  tagList.querySelectorAll('span').forEach(tag => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'growth-tag';
    button.textContent = tag.textContent;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      const selected = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(selected));
      announce(`${button.textContent} ${selected ? 'added to' : 'removed from'} your focus areas.`);
    });
    tag.replaceWith(button);
  });
});

// Favorites: searchable shelf with a live result count.
const favoriteColumn = document.querySelector('.favorite-column');
const bookRows = [...document.querySelectorAll('.book-row')];
if (favoriteColumn && bookRows.length) {
  const search = document.createElement('input');
  search.className = 'favorite-search';
  search.type = 'search';
  search.placeholder = 'Search books or authors';
  search.setAttribute('aria-label', 'Search books by title, author, or description');
  const count = document.createElement('p');
  count.className = 'search-count';
  count.setAttribute('aria-live', 'polite');
  const heading = favoriteColumn.querySelector('.favorite-heading');
  heading.insertAdjacentElement('afterend', search);
  search.insertAdjacentElement('afterend', count);
  const updateBooks = () => {
    const query = search.value.trim().toLocaleLowerCase();
    let visible = 0;
    bookRows.forEach(row => {
      const matches = row.textContent.toLocaleLowerCase().includes(query);
      row.hidden = !matches;
      if (matches) visible += 1;
    });
    count.textContent = `${visible} ${visible === 1 ? 'book' : 'books'} shown`;
  };
  search.addEventListener('input', updateBooks);
  updateBooks();
}

// Quote band: copy the philosophy with clear success or failure feedback.
const quoteBand = document.querySelector('.quote-band');
const quote = quoteBand?.querySelector('p');
if (quoteBand && quote) {
  const copyQuote = document.createElement('button');
  copyQuote.type = 'button';
  copyQuote.className = 'quote-copy';
  copyQuote.textContent = 'Copy this thought';
  copyQuote.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(quote.innerText.replace(/\n+/g, ' ').trim());
      announce('Thought copied to clipboard.');
    } catch (error) {
      announce('Clipboard access is unavailable in this browser.');
    }
  });
  quote.insertAdjacentElement('afterend', copyQuote);
}

// Contact: add a one-click email copy action without requiring a mail app.
const emailLink = document.querySelector('.contact-link[href^="mailto:"]');
if (emailLink) {
  const copyEmail = document.createElement('button');
  copyEmail.type = 'button';
  copyEmail.className = 'copy-email';
  copyEmail.textContent = 'Copy email address';
  copyEmail.addEventListener('click', async () => {
    const email = emailLink.href.replace(/^mailto:/, '');
    try {
      await navigator.clipboard.writeText(email);
      announce('Email address copied.');
    } catch (error) {
      announce('Clipboard access is unavailable in this browser.');
    }
  });
  emailLink.insertAdjacentElement('afterend', copyEmail);
}

// Keep unconfigured social links honest without interrupting visitors with alerts.
document.querySelectorAll('.placeholder-link').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    announce(`${link.querySelector('span')?.textContent || 'This'} profile link has not been added yet.`);
  });
});
