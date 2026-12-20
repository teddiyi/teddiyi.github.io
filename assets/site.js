(() => {
  const root = document.documentElement;
  const theme = document.querySelector('.theme');
  const setTheme = dark => {
    root.dataset.theme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-pressed', dark);
  };
  try { setTheme(localStorage.getItem('yi-theme') === 'dark'); } catch { setTheme(false); }
  theme.hidden = false;
  theme.onclick = () => {
    setTheme(root.dataset.theme !== 'dark');
    try { localStorage.setItem('yi-theme', root.dataset.theme); } catch {}
  };

  const filters = document.querySelector('.filters');
  if (!filters) return;
  const papers = [...document.querySelectorAll('article')];
  const nav = [...document.querySelectorAll('nav a[href^="#"]')];
  const sections = nav.map(a => document.querySelector(a.hash));
  function updateNav() {
    const atEnd = window.scrollY + innerHeight >= root.scrollHeight - 2;
    const line = document.querySelector('header').offsetHeight + 40;
    const index = atEnd ? sections.length - 1 : sections.findLastIndex(el => el.getBoundingClientRect().top < line);
    nav.forEach((a,i) => {
      if (index === i) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', updateNav, { passive:true });
  addEventListener('resize', updateNav);
  updateNav();

  filters.hidden = false;
  filters.querySelectorAll('button').forEach(button => {
    button.onclick = () => {
      const kind = button.dataset.filter;
      filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
      papers.forEach(p => p.hidden = kind !== 'all' && p.dataset.kind !== kind);
      document.querySelector('#results').textContent = papers.filter(p => !p.hidden).length + ' publications';
      updateNav();
    };
  });

  const dialog = document.querySelector('dialog');
  const title = dialog.querySelector('h2');
  const citation = dialog.querySelector('.citation');
  const preview = dialog.querySelector('.preview');
  const picture = preview.querySelector('img');
  const message = citation.querySelector('[role=status]');
  const pre = citation.querySelector('pre');
  function show(isCitation) {
    title.textContent = isCitation ? 'BibTeX' : 'Research figure';
    citation.hidden = !isCitation;
    preview.hidden = isCitation;
    message.textContent = '';
    dialog.showModal();
  }
  papers.forEach(paper => {
    const cite = paper.querySelector('.cite-button');
    const figure = paper.querySelector('.figure');
    cite.hidden = false;
    cite.onclick = () => {
      pre.textContent = paper.querySelector('template').content.textContent;
      show(true);
    };
    figure.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      picture.alt = figure.querySelector('img').alt;
      picture.src = figure.dataset.figure;
      preview.querySelector('a').href = figure.href;
      show(false);
    };
  });
  dialog.querySelector('.dialog-bar button').onclick = () => dialog.close();
  dialog.onclose = () => picture.removeAttribute('src');
  dialog.onclick = e => {
    const r = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close();
  };
  dialog.querySelector('.copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent);
      message.textContent = 'Copied';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(pre);
      message.textContent = 'Text selected. Press ⌘C or Ctrl+C.';
    }
  };
})();
