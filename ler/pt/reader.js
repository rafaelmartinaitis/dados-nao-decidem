/* Reader preferences remain on this browser; no account or external service. */
(() => {
  const chapter = document.body.dataset.section;
  if (chapter && !location.hash && location.protocol.startsWith('http') &&
      Array.prototype.findLastIndex && typeof HTMLDialogElement !== 'undefined') {
    location.replace('../../index.html#ler/' + chapter.split('-')[0]);
    return;
  }
  const root = document.documentElement;
  const store = {
    get(key) { try { return localStorage.getItem('dnd:' + key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem('dnd:' + key, value); } catch { /* Reading works without storage. */ } }
  };
  let size = Number(store.get('size')) || 19;
  size = Math.max(16, Math.min(28, size));
  const resize = delta => { size = Math.max(16, Math.min(28, size + delta)); root.style.setProperty('--reading-size', size + 'px'); store.set('size', String(size)); };
  resize(0);
  const theme = document.querySelector('#theme');
  const setTheme = value => { root.dataset.theme = value; theme.setAttribute('aria-pressed', String(value === 'dark')); store.set('theme', value); };
  setTheme(store.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  theme.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
  document.querySelector('#smaller').addEventListener('click', () => resize(-1));
  document.querySelector('#larger').addEventListener('click', () => resize(1));
  const menu = document.querySelector('#menu');
  const aside = document.querySelector('#indice');
  menu.addEventListener('click', () => { const open = aside.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && aside.classList.contains('open')) { aside.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.focus(); } });
  const dialog = document.querySelector('#figure-dialog');
  const zoomed = document.querySelector('#zoomed-image');
  let figureWidth = 720;
  for (const trigger of document.querySelectorAll('.figure-open')) {
    trigger.addEventListener('click', () => {
      const image = trigger.querySelector('img');
      zoomed.src = image.src; zoomed.alt = image.alt;
      document.querySelector('#diagram-description').textContent = image.alt;
      figureWidth = 720; zoomed.style.width = figureWidth + 'px';
      dialog.showModal();
    });
  }
  document.querySelector('#close-figure').addEventListener('click', () => dialog.close());
  document.querySelector('#zoom-in').addEventListener('click', () => { figureWidth = Math.min(1800, figureWidth + 180); zoomed.style.width = figureWidth + 'px'; });
  document.querySelector('#zoom-out').addEventListener('click', () => { figureWidth = Math.max(360, figureWidth - 180); zoomed.style.width = figureWidth + 'px'; });
  const section = document.body.dataset.section;
  const validPage = value => /^[0-9]{2}-[a-z0-9-]+\.html$/.test(value);
  if (section) {
    const previous = store.get('last');
    const position = Number(store.get('position:' + section)) || 0;
    if (previous === section + '.html' && !location.hash && position > 0) {
      requestAnimationFrame(() => scrollTo({top:position, behavior:'instant'}));
    }
    store.set('last', section + '.html');
    const save = () => store.set('position:' + section, String(Math.round(scrollY)));
    let timer;
    addEventListener('scroll', () => { clearTimeout(timer); timer = setTimeout(save, 180); }, {passive:true});
    addEventListener('pagehide', save);
  } else {
    const last = store.get('last');
    const resume = document.querySelector('#resume');
    if (last && validPage(last) && resume) { resume.href = last; resume.hidden = false; }
  }
  const input = document.querySelector('#search');
  const results = document.querySelector('#results');
  const status = document.querySelector('#search-status');
  const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  let indexPromise;
  let pending = 0;
  const search = async () => {
    const generation = ++pending;
    const query = fold(input.value.trim());
    results.replaceChildren();
    aside.classList.toggle('is-searching', query.length >= 2);
    if (query.length < 2) { status.textContent = query ? 'Digite pelo menos 2 caracteres.' : ''; return; }
    status.textContent = 'Buscando…';
    try {
      indexPromise ||= fetch('search-index.json').then(r => { if (!r.ok) throw Error('index'); return r.json(); });
      const index = await indexPromise;
      if (generation !== pending) return;
      const matches = index.filter(item => fold(item.title + ' ' + item.text).includes(query));
      status.textContent = `${matches.length} ${matches.length === 1 ? 'seção encontrada' : 'seções encontradas'}.`;
      for (const item of matches) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = item.url;
        link.textContent = item.title;
        const snippet = document.createElement('small');
        const at = Math.max(0, fold(item.text).indexOf(query));
        snippet.textContent = (at > 60 ? '…' : '') + item.text.slice(Math.max(0, at - 60), at + 150) + '…';
        link.append(snippet); li.append(link); results.append(li);
      }
    } catch { indexPromise = null; status.textContent = 'Não foi possível buscar agora. Use o sumário para continuar.'; }
  };
  let debounce;
  input.addEventListener('input', () => { clearTimeout(debounce); debounce = setTimeout(search, 180); });
  document.querySelector('#search-form').addEventListener('submit', event => { event.preventDefault(); clearTimeout(debounce); search(); });
})();
