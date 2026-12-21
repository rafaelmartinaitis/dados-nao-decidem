// Native links lead to the same confirmation as a standalone page if JS is unavailable.
const gate = document.querySelector('dialog.file-gate');
if (gate && typeof gate.showModal === 'function') {
  const choices = [...gate.querySelectorAll('[data-choice]')];
  let source;
  for (const link of document.querySelectorAll('a[data-download]')) {
    const choice = choices.find(el => el.dataset.choice === link.dataset.download);
    if (!choice) continue;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      source = link;
      for (const item of choices) item.hidden = item !== choice;
      gate.querySelector('details')?.removeAttribute('open');
      gate.showModal();
      event.preventDefault();
      gate.scrollTop = 0;
      choice.querySelector('a[download]').focus({preventScroll:true});
    });
  }
  gate.addEventListener('click', event => {
    if (event.target === gate || event.target.closest('.gate-close, .gate-save')) gate.close();
  });
  gate.addEventListener('close', () => {
    if (!gate.open) source?.focus({preventScroll:true});
  });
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
