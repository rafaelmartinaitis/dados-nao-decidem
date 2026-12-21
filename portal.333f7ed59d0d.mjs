const settings = JSON.parse(document.querySelector('#portal-settings').textContent);
const read = document.getElementById('read');
const resume = document.getElementById('resume');
function updateResume() {
  try {
    const prefix = settings.language === 'en' ? 'dnd-en:' : 'dnd:';
    const last = localStorage.getItem(prefix + 'last');
    const valid = settings.readerPages.includes(last);
    if (valid) resume.href = 'ler/' + settings.language + '/' + last;
    resume.hidden = !valid;
    read.hidden = valid;
  } catch { /* Reading remains available without browser storage. */ }
}
updateResume();
addEventListener('pageshow', updateResume);

const load = document.getElementById('load-form');
if (load && settings.formEmbed) {
  load.hidden = false;
  load.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = settings.formEmbed;
    iframe.title = settings.language === 'en' ? 'Request a book attachment by email' : 'Pedir o livro por e-mail';
    iframe.width = '100%';
    iframe.referrerPolicy = 'no-referrer';
    iframe.className = 'google-form';
    document.getElementById('form-host').replaceChildren(iframe);
    iframe.focus();
  });
}
function languageLinks() {
  const sections = ['#livro','#leitura','#downloads','#receber','#comprar','#apoiar'];
  for (const link of document.querySelectorAll('[data-language-switch]')) {
    link.hash = sections.includes(location.hash) ? location.hash : '';
  }
  if (location.hash === '#receber') document.getElementById('receber').open = true;
}
languageLinks();
addEventListener('hashchange', languageLinks);

// The file links always work natively. No redirect, timer, automatic scroll or payment step.
const thanks = document.querySelector('.thanks');
if (thanks) {
  for (const link of document.querySelectorAll('.hero a[download]')) {
    link.addEventListener('click', () => {
      thanks.previousElementSibling.hidden = true;
      thanks.hidden = false;
    });
  }
}
const invite = document.querySelector('.after');
if (invite) {
  for (const link of document.querySelectorAll('.download a[download]')) {
    link.addEventListener('click', () => { invite.hidden = false; });
  }
}

const copy = document.getElementById('copy-pix');
if (copy) {
  const key = document.getElementById('pix-key');
  const status = document.getElementById('pix-status');
  const instruction = status.textContent;
  const [defaultLabel, successLabel] = copy.children;
  let reset;
  function setCopied(success) {
    defaultLabel.hidden = success;
    successLabel.hidden = !success;
    status.textContent = success ? status.dataset.copied + '. ' + instruction : instruction;
  }
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(key.textContent);
      setCopied(true);
      reset = setTimeout(() => setCopied(false), 4500);
    } catch {
      setCopied(false);
      status.textContent = copy.dataset.manual;
      key.focus();
      window.getSelection()?.selectAllChildren(key);
    }
  });
}
