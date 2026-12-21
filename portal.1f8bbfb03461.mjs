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

// The visitor chooses the channel before any requests to Google are made.
const request = document.getElementById('receber');
const load = document.getElementById('load-form');
if (load && settings.formEmbed) {
  const trigger = request.querySelector('summary');
  const panel = document.getElementById('request-confirm');
  const host = document.getElementById('form-host');
  const close = panel.querySelector('.close-request');
  let dialog;
  load.hidden = false;

  // The same content works inline for #receber, without scripts, or without dialog support.
  if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', event => {
      if (request.open || !host.hidden) return;
      event.preventDefault();
      dialog = document.createElement('dialog');
      dialog.className = 'request-dialog';
      dialog.setAttribute('aria-labelledby', 'confirm-title');
      dialog.setAttribute('aria-describedby', 'confirm-intro confirm-privacy');
      document.body.append(dialog);
      close.hidden = false;
      dialog.append(panel);
      dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener('close', () => {
        close.hidden = true;
        panel.querySelector('.request-coffee')?.removeAttribute('open');
        host.before(panel);
        dialog.remove();
        dialog = null;
        if (host.hidden) trigger.focus({preventScroll:true});
      }, {once:true});
      dialog.showModal();
      load.focus({preventScroll:true});
    });
    close.addEventListener('click', () => dialog?.close());
  }

  load.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = settings.formEmbed;
    iframe.title = host.dataset.title;
    iframe.width = '100%';
    iframe.referrerPolicy = 'no-referrer';
    iframe.className = 'google-form';
    const alternative = panel.querySelector('.external-form');
    dialog?.close();
    panel.hidden = true;
    trigger.removeAttribute('aria-haspopup');
    request.open = true;
    host.hidden = false;
    host.append(alternative, iframe);
    iframe.focus({preventScroll:true});
    host.scrollIntoView({block:'start',behavior:'instant'});
  }, {once:true});
}
function languageLinks() {
  const sections = ['#livro','#leitura','#downloads','#receber','#comprar','#apoiar'];
  for (const link of document.querySelectorAll('[data-language-switch]')) {
    link.hash = sections.includes(location.hash) ? location.hash : '';
  }
  if (location.hash === '#receber') request.open = true;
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

for (const controls of document.querySelectorAll('.pix-controls')) {
  const copy = controls.querySelector('button');
  const key = controls.querySelector('code');
  const status = controls.querySelector('[role="status"]');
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
