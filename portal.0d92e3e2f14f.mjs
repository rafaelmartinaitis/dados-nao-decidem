/* Reading preferences only. Requests are handled inside the native Google Form. */
const settings = JSON.parse(document.querySelector('#portal-settings').textContent);
try {
  const prefix = settings.language === 'en' ? 'dnd-en:' : 'dnd:';
  const last = localStorage.getItem(prefix + 'last');
  if (settings.readerPages.includes(last)) {
    const link = document.querySelector('#resume');
    link.href = `ler/${settings.language}/${last}`;link.hidden = false;
  }
} catch { /* Reading remains available without browser storage. */ }
const load = document.querySelector('#load-form');
if (load) load.addEventListener('click', () => {
  const iframe = document.createElement('iframe');
  iframe.src = settings.formEmbed;
  iframe.title = settings.language === 'en' ? 'Request a book attachment — Google Forms' : 'Pedir o livro por anexo — Google Forms';
  iframe.width = '100%';iframe.height = '1050';iframe.referrerPolicy = 'no-referrer';
  iframe.className = 'google-form';
  document.querySelector('#form-host').replaceChildren(iframe);
  load.hidden = true;
});

// Keep the selected section when switching the landing-page language.
const sections = new Set(['#livro','#leitura','#downloads','#receber','#comprar','#apoiar']);
function languageLinks() {
  for (const link of document.querySelectorAll('[data-language-switch]')) {
    const url = new URL(link.href);
    url.hash = sections.has(location.hash) ? location.hash : '';
    link.href = url.href;
  }
}
languageLinks();
addEventListener('hashchange', languageLinks);

const copyPix = document.getElementById('copy-pix');
if (copyPix) {
  const key = document.getElementById('pix-key');
  const status = document.getElementById('pix-status');
  copyPix.hidden = false;
  copyPix.addEventListener('click', async () => {
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(key.textContent);
      status.textContent = copyPix.dataset.success;
    } catch {
      status.textContent = copyPix.dataset.manual;
      key.focus();
      window.getSelection()?.selectAllChildren(key);
    }
  });
}

function revealRequest() {
  if (location.hash === '#receber') document.querySelector('#receber')?.setAttribute('open', '');
}
revealRequest();
addEventListener('hashchange', revealRequest);
