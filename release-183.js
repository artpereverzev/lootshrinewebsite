// The page stays readable with scripting disabled.
for (const feature of document.querySelectorAll('.release-spotlight')) {
  const selector = feature.querySelector('.release-picker');
  const buttons = [...selector.querySelectorAll('button')];
  function select(button) {
    for (const other of buttons) {
      const active = other === button;
      other.setAttribute('aria-pressed', String(active));
      document.getElementById(other.getAttribute('aria-controls')).hidden = !active;
    }
  }
  for (const button of buttons) button.addEventListener('click', () => select(button));
  select(buttons[0]);
  selector.hidden = false;
}

for (const directory of document.querySelectorAll('.directory')) {
  const form = directory.querySelector('.guide-filter');
  const search = form.querySelector('input');
  const facets = [...form.querySelectorAll('select')];
  const groups = [...directory.querySelectorAll('details')].map(element => ({
    element,
    entries: [...element.querySelectorAll('.guide-entry')].map(node => ({
      node, content: ((node.dataset.zone || '') + ' ' + node.textContent).toLowerCase()
    }))
  }));
  function filter() {
    const term = search.value.toLowerCase().trim();
    const filtering = term || facets.some(el => el.value);
    let count = 0;
    for (const {element, entries} of groups) {
      let matches = 0;
      for (const {node, content} of entries) {
        node.hidden = !content.includes(term) || facets.some(el =>
          el.value && el.value !== node.dataset[el.dataset.key]);
        if (!node.hidden) matches++;
      }
      element.hidden = !matches;
      element.open = Boolean(filtering && matches);
      count += matches;
    }
    form.querySelector('output').textContent = count ? count + (count === 1 ? ' entry' : ' entries') : 'No matches. Try another name or reset the filters.';
  }
  form.addEventListener('input', filter);
  form.querySelector('button').addEventListener('click', () => {
    search.value = '';
    for (const el of facets) el.value = '';
    filter();
    search.focus();
  });
  form.hidden = false;
  filter();
}
function revealGuideAnchor() {
  const target = document.getElementById(location.hash.slice(1));
  if (target && target.matches('.guide-group')) {
    if (target.hidden) target.closest('.directory').querySelector('.guide-filter button').click();
    target.open = true;
    target.scrollIntoView();
  }
}
window.addEventListener('hashchange', revealGuideAnchor);
revealGuideAnchor();
