const language = document.querySelector('#language');

if (language) {
  const menu = document.querySelector('#menu');
  const header = document.querySelector('.site-header');
  const nav = document.querySelector('#navigation');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.hidden = !menu.hidden && !open;
  }
  function fitNavigation() {
    const open = menu.getAttribute('aria-expanded') === 'true';
    let compact = window.innerWidth <= 960;
    if (!compact) {
      // Measure the full row at the user's font size before deciding to collapse it.
      header.classList.remove('compact');
      menu.hidden = true;
      nav.hidden = false;
      compact = nav.scrollWidth > nav.clientWidth;
    }
    header.classList.toggle('compact', compact);
    menu.hidden = !compact;
    setMenu(compact && open);
  }
  menu.addEventListener('click', () => {
    setMenu(nav.hidden);
    if (!nav.hidden) nav.querySelector('a').focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    if (!menu.hidden && !menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!menu.hidden && !header.contains(event.target)) setMenu(false);
  });
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden && !nav.hidden) {
      setMenu(false);
      menu.focus();
    }
  });

  const translations = document.querySelectorAll('[data-zh]');
  for (const element of translations) element.dataset.en = element.textContent;

  function setLanguage(english) {
    document.documentElement.lang = english ? 'en' : 'zh-CN';
    language.title = english ? '切换至中文' : 'Switch to English';
    menu.title = english ? 'Menu' : '导航菜单';
    menu.setAttribute('aria-label', menu.title);
    language.querySelector('span').textContent = english ? '中文' : 'EN';
    for (const element of translations) {
      element.textContent = english ? element.dataset.en : element.dataset.zh;
    }
    fitNavigation();
  }

  language.hidden = false;
  const requestedLanguage = new URLSearchParams(location.search).get('lang');
  setLanguage(!/^zh(?:-|$)/i.test(requestedLanguage));
  const headerResize = new ResizeObserver(fitNavigation);
  headerResize.observe(header);
  headerResize.observe(header.querySelector('.brand'));
  language.addEventListener('click', () => {
    const english = document.documentElement.lang !== 'en';
    setLanguage(english);
    const url = new URL(location.href);
    if (english) url.searchParams.delete('lang');
    else url.searchParams.set('lang', 'zh');
    history.replaceState(null, '', url);
    highlightSection();
  });

  const links = [...document.querySelectorAll('.nav a')];
  const sections = links.map(link => document.querySelector(link.hash));
  function highlightSection() {
    const threshold = header.offsetHeight + 60;
    let current = sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      // The last sections can be shorter than the viewport.
      const target = links.findIndex(link => link.hash === location.hash);
      current = target > 0 && sections[target].getBoundingClientRect().top >= 0 ? target : links.length - 1;
    }
    links.forEach((link, index) => {
      if (index === Math.max(0, current)) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', highlightSection, { passive: true });
  window.addEventListener('resize', highlightSection);
  window.addEventListener('hashchange', highlightSection);
  highlightSection();
} else {
  // The note exporter places Projects before Blog in its navigation.
  const projects = document.querySelector('.nav a[href$="#projects"]');
  const blog = document.querySelector('.nav a:not([href*="#"])');
  if (projects && blog) {
    projects.before(blog);
    blog.setAttribute('aria-current', 'location');
  }
  const cover = document.querySelector('.article-cover img');
  const openingImage = document.querySelector('.article-content > :first-child img');
  if (cover && cover.src === openingImage?.src) {
    cover.closest('figure').hidden = true;
    openingImage.loading = 'eager';
  }
  window.lucide?.createIcons();
}

// Local file previews do not resolve directory indexes like GitHub Pages.
if (location.protocol === 'file:') {
  for (const link of document.querySelectorAll('a[href^="."]')) {
    if (link.pathname.endsWith('/')) link.pathname += 'index.html';
  }
}
