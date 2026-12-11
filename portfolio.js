const filters = document.querySelector('.filters');
const projects = [...document.querySelectorAll('[data-category]')];
const filterStatus = document.querySelector('#filter-status');
const razmerikiLink = document.querySelector('#wheel-demo');
const allowMotion = window.matchMedia('(prefers-reduced-motion: no-preference)');

function arrive(element, delay = 0) {
  if (!allowMotion.matches || !element.animate) return;
  element.animate([
    { opacity: .35, transform: 'translateY(14px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 380, delay, easing: 'cubic-bezier(.2,.75,.3,1)' });
}

function showProjects(category) {
  filters.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  });

  let visibleProjects = 0;
  projects.forEach((project) => {
    project.hidden = category !== 'all' && project.dataset.category !== category;
    if (!project.hidden) {
      arrive(project, Math.min(visibleProjects, 4) * 35);
      visibleProjects += 1;
    }
  });
  filterStatus.textContent = `Показано проектов: ${visibleProjects} из ${projects.length}.`;
}

filters.hidden = false;
filters.addEventListener('click', (event) => {
  const button = event.target.closest('[data-filter]');
  if (button) showProjects(button.dataset.filter);
});

razmerikiLink.addEventListener('click', () => {
  if (document.querySelector('#razmeriki').hidden) showProjects('android');
});

const demoSwitch = document.querySelector('.demo-switch');
const demoButtons = demoSwitch.querySelectorAll('button');
demoSwitch.hidden = false;
demoButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    demoButtons.forEach((item) => {
      const selected = item === button;
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      item.setAttribute('aria-pressed', String(selected));
      panel.hidden = !selected;
      if (selected) arrive(panel);
    });
  });
});

const shiftTotal = document.querySelector('#shift-total');
const shiftCount = document.querySelector('#shift-count');
const undoJob = document.querySelector('#undo-job');
const currency = new Intl.NumberFormat('ru-RU');
let jobs = 0;

function updateShift(delta) {
  jobs = Math.max(0, jobs + delta);
  shiftTotal.textContent = currency.format(jobs * 2200) + ' ₽';
  shiftCount.textContent = 'Записей в журнале — ' + jobs;
  undoJob.disabled = jobs === 0;
  arrive(shiftTotal);
}

document.querySelector('#add-job').addEventListener('click', () => updateShift(1));
undoJob.addEventListener('click', () => updateShift(-1));

if ('IntersectionObserver' in window && allowMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      arrive(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: .08 });
  document.querySelectorAll('.project, .skill-grid article').forEach((card) => observer.observe(card));
}

const stops = [
  { id: 'shift-demo', title: 'Запиши первую работу', text: 'Нажми «Записать переобувку». Сумма смены изменится сразу. Так мастер может вести журнал на телефоне.' },
  { id: 'alavto', title: 'От прилавка до CRM', text: 'Здесь я собрал задачи двух филиалов в одной системе. Начни с витрины или открой код проекта на GitHub.' },
  { id: 'razmeriki', title: 'Размеры под рукой', text: 'Этот Android-справочник помогает посмотреть параметры шин и дисков по модели машины и году выпуска.' },
  { id: 'skills', title: 'Как я проверяю результат', text: 'В этом разделе — мои примеры QA. Один из них из шинного центра: проверить, поместится ли длинное название в печатный заказ.' }
];
const tourPanel = document.querySelector('#tour-panel');
const tourLaunch = document.querySelector('#tour-launch');
const startTour = document.querySelector('.start-tour');
const tourBack = document.querySelector('#tour-back');
const tourNext = document.querySelector('#tour-next');
let currentStop = 0;

function showStop(index) {
  currentStop = index;
  const stop = stops[index];
  const target = document.getElementById(stop.id);
  document.querySelector('.tour-target')?.classList.remove('tour-target');
  if (stop.id === 'shift-demo') {
    demoSwitch.querySelector('[aria-controls="shift-demo"]').click();
  }
  if (target.hidden && target.dataset.category) showProjects(target.dataset.category);
  document.querySelector('#tour-step').textContent = 'Остановка ' + (index + 1) + ' из ' + stops.length;
  document.querySelector('#tour-title').textContent = stop.title;
  document.querySelector('#tour-description').textContent = stop.text;
  tourBack.disabled = index === 0;
  tourNext.textContent = index === stops.length - 1 ? 'Завершить' : 'Дальше';
  target.classList.add('tour-target');
  target.scrollIntoView({ behavior: allowMotion.matches ? 'smooth' : 'auto', block: 'start' });
}

function openTour() {
  tourPanel.hidden = false;
  tourLaunch.setAttribute('aria-expanded', 'true');
  tourLaunch.hidden = true;
  showStop(0);
  arrive(tourPanel);
  tourNext.focus({ preventScroll: true });
}

function closeTour() {
  tourPanel.hidden = true;
  tourLaunch.hidden = false;
  tourLaunch.setAttribute('aria-expanded', 'false');
  document.querySelector('.tour-target')?.classList.remove('tour-target');
  tourLaunch.focus({ preventScroll: true });
}

document.querySelector('.tour').hidden = false;
startTour.hidden = false;
startTour.addEventListener('click', openTour);
tourLaunch.addEventListener('click', openTour);
document.querySelector('#tour-close').addEventListener('click', closeTour);
tourBack.addEventListener('click', () => showStop(currentStop - 1));
tourNext.addEventListener('click', () => {
  if (currentStop === stops.length - 1) closeTour();
  else showStop(currentStop + 1);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !tourPanel.hidden) closeTour();
});
