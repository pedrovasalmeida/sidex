const tabList = document.querySelector('.demo-tabs');
const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
const preview = document.querySelector('#demo-preview');
const query = document.querySelector('#demo-query');
const answer = document.querySelector('#demo-answer');
const value = document.querySelector('#demo-value');
const context = document.querySelector('#demo-context');
const results = document.querySelector('#demo-results');
const copy = document.querySelector('#demo-copy');
const copyLabel = document.querySelector('#demo-copy-label');
const open = document.querySelector('#demo-open');
const status = document.querySelector('#demo-status');

const demos = {
  calculo: { query: '128 × 3,5', value: '448' },
  cambio: { query: '150 usd', value: 'R$ 855,71', context: 'Cotação ilustrativa' },
  busca: { query: 'pasta: projetos' },
};

let activeTab = tabs[0];
let copyTimer;

function resetCopy() {
  clearTimeout(copyTimer);
  copyLabel.textContent = 'Copiar';
  status.textContent = '';
}

function select(tab) {
  activeTab = tab;
  const demo = demos[tab.dataset.demo];
  for (const item of tabs) {
    item.setAttribute('aria-selected', String(item === tab));
    item.tabIndex = item === tab ? 0 : -1;
  }
  preview.setAttribute('aria-labelledby', tab.id);
  query.textContent = demo.query;
  answer.hidden = !demo.value;
  results.hidden = Boolean(demo.value);
  copy.hidden = !demo.value;
  open.hidden = Boolean(demo.value);
  value.textContent = demo.value ?? '';
  context.textContent = demo.context ?? '';
  context.hidden = !demo.context;
  resetCopy();
}

tabList.addEventListener('click', (event) => {
  const tab = event.target.closest('[role="tab"]');
  if (tab) select(tab);
});

tabList.addEventListener('keydown', (event) => {
  const index = tabs.indexOf(activeTab);
  const count = tabs.length;
  const positions = { ArrowLeft: (index + count - 1) % count, ArrowRight: (index + 1) % count, Home: 0, End: count - 1 };
  if (!Object.hasOwn(positions, event.key)) return;
  event.preventDefault();
  const next = tabs[positions[event.key]];
  select(next);
  next.focus();
});

copy.addEventListener('click', async () => {
  const selected = activeTab;
  try {
    await navigator.clipboard.writeText(value.textContent);
    if (activeTab !== selected) return;
    copyLabel.textContent = 'Copiado v';
    status.textContent = 'Resultado copiado.';
  } catch {
    if (activeTab !== selected) return;
    copyLabel.textContent = 'Falha ao copiar';
    status.textContent = 'Não foi possível acessar a área de transferência.';
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(resetCopy, 1000);
});

select(activeTab);
tabList.hidden = false;
