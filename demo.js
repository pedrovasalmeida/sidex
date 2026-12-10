const tabList = document.querySelector('.demo-tabs');
const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
const launcher = document.querySelector('.launcher');
const note = document.querySelector('.copy-note');
const copyButtons = launcher.querySelectorAll('.copy');

let activeIndex = 0;
let copyRequest = 0;
let noteTimer;

function hideNote() {
  clearTimeout(noteTimer);
  note.removeAttribute('data-visible');
}

function selectTab(index) {
  if (activeIndex === index) return;
  copyRequest += 1;
  hideNote();
  note.textContent = '';
  activeIndex = index;
  tabs.forEach((tab, position) => {
    const selected = position === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[position].hidden = !selected;
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(index));
});

tabList.addEventListener('keydown', (event) => {
  const positions = {
    ArrowLeft: (activeIndex + tabs.length - 1) % tabs.length,
    ArrowRight: (activeIndex + 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  };
  if (!Object.hasOwn(positions, event.key)) return;
  event.preventDefault();
  const next = positions[event.key];
  selectTab(next);
  tabs[next].focus();
});

for (const button of copyButtons) {
  if (!navigator.clipboard?.writeText) break;
  button.hidden = false;
  button.addEventListener('click', async () => {
    const request = ++copyRequest;
    const value = panels[activeIndex].querySelector('output').textContent;
    let message = 'Copiado v';
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      message = 'Não foi possível copiar.';
    }
    if (request !== copyRequest) return;
    clearTimeout(noteTimer);
    note.textContent = message;
    note.setAttribute('data-visible', '');
    noteTimer = setTimeout(hideNote, 1350);
  });
}

tabList.hidden = false;

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    launcher.classList.add('launch-ready');
    observer.disconnect();
  }, { threshold: 0.4 });
  observer.observe(launcher);
}
