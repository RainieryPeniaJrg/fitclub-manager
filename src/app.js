import { validIsoDate, formatDate } from './rules.js';
import { associateMembership, createState, lookupMember, registerMember, resetState } from './state.js';
import { clearFeedback, renderShell, renderView, showConsultation, showNotice, showResult } from './views.js';

const state = createState();
const home = '#/socios/nuevo';
const paths = new Set([home, '#/membresias/asociar', '#/socios/consultar']);
renderShell();

function routeTo(path) {
  if (location.hash === path) render();
  else location.hash = path;
}

function setFieldError(field, message) {
  const input = document.getElementById(field);
  document.getElementById(`${field}-error`).textContent = message;
  input.setAttribute('aria-invalid', 'true');
  input.focus();
}

function clearFieldErrors(form) {
  form.querySelectorAll('[aria-invalid]').forEach((input) => input.removeAttribute('aria-invalid'));
  form.querySelectorAll('.field-error').forEach((error) => { error.textContent = ''; });
}

function onRegistration() {
  const form = document.querySelector('#registration-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearFieldErrors(form);
    clearFeedback();
    const result = registerMember(state, form.elements.name.value, form.elements.id.value);
    if (!result.ok) return setFieldError(result.field, result.message);
    state.selectedMemberId = result.member.id;
    form.querySelector('[type="submit"]').disabled = true;
    showResult({
      id: 'registration-result', heading: 'Socio registrado',
      rows: [['Nombre', result.member.name], ['Identificador', result.member.id]],
      action: 'Asociar membresía', onAction: () => routeTo('#/membresias/asociar'),
    });
  });
  form.addEventListener('input', () => {
    form.querySelector('[type="submit"]').disabled = false;
    clearFeedback();
  });
  form.addEventListener('reset', () => {
    form.querySelector('[type="submit"]').disabled = false;
    clearFieldErrors(form);
    clearFeedback();
  });
}

function onMembership() {
  const form = document.querySelector('#membership-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearFieldErrors(form);
    clearFeedback();
    const result = associateMembership(state, form.elements.member.value, form.elements.start.value, form.elements.end.value);
    if (!result.ok) return setFieldError(result.field, result.message);
    state.selectedMemberId = result.member.id;
    showResult({
      id: 'membership-result', heading: 'Membresía asociada',
      rows: [['Socio', result.member.name], ['Identificador', result.member.id], ['Inicio', formatDate(result.member.membership.start)], ['Vencimiento', formatDate(result.member.membership.end)]],
      action: 'Consultar estado', onAction: () => routeTo('#/socios/consultar'),
    });
  });
}

function onConsultation() {
  const form = document.querySelector('#consultation-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearFieldErrors(form);
    clearFeedback();
    const id = form.elements.id.value.trim();
    const date = form.elements['demo-date'].value;
    if (!id) return setFieldError('id', 'Identificador obligatorio');
    if (!date) return setFieldError('demo-date', 'Fecha de demostración obligatoria');
    if (!validIsoDate(date)) return setFieldError('demo-date', 'Fecha de demostración inválida');
    state.demoDate = date;
    const member = lookupMember(state, id);
    if (!member) return showNotice('No se encontró un socio con ese identificador');
    showConsultation(member, date);
  });
  document.querySelector('#new-member').addEventListener('click', () => routeTo(home));
  document.querySelector('#associate-dates').addEventListener('click', () => routeTo('#/membresias/asociar'));
}

function render() {
  const path = paths.has(location.hash) ? location.hash : home;
  if (path !== location.hash) {
    location.replace(`${location.pathname}${location.search}${path}`);
    return;
  }
  renderView(path, state);
  document.title = `${document.querySelector('#page-title').textContent} · FitClub Manager`;
  document.querySelector('#page-title').focus();
  if (path === home) onRegistration();
  else if (path === '#/membresias/asociar') onMembership();
  else onConsultation();
}

window.addEventListener('hashchange', render);
document.querySelector('.skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  document.querySelector('#content').focus();
});
const dialog = document.querySelector('#reset-dialog');
document.querySelector('#reset-button').addEventListener('click', () => dialog.showModal());
document.querySelector('#cancel-reset').addEventListener('click', () => dialog.close());
document.querySelector('#confirm-reset').addEventListener('click', () => {
  dialog.close();
  resetState(state);
  routeTo(home);
});
render();
