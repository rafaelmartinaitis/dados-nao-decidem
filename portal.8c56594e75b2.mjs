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
  const sections = ['#livro','#leitura','#downloads','#receber','#comprar','#apoiar','#contato'];
  for (const link of document.querySelectorAll('[data-language-switch]')) {
    link.hash = sections.includes(location.hash) ? location.hash : '';
  }
  if (location.hash === '#receber') {
    if (request) request.open = true;
    else document.getElementById('downloads')?.scrollIntoView();
  }
}
languageLinks();
addEventListener('hashchange', languageLinks);

// Keep the native purchase link for new tabs and browsers without modal dialogs.
const printLink = document.getElementById('buy-print');
const printDialog = document.querySelector('dialog.print-dialog');
if (printLink && typeof printDialog?.showModal === 'function') {
  printLink.setAttribute('aria-haspopup', 'dialog');
  printLink.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    printDialog.showModal();
    event.preventDefault();
  });
  printDialog.addEventListener('click', event => {
    if (event.target === printDialog || event.target.closest('.close-print,button[data-dismiss]')) printDialog.close();
  });
  printDialog.addEventListener('close', () => printLink.focus({preventScroll:true}));
}
