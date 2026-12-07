import { formatDate, membershipStatus } from './rules.js';

const routes = {
  '#/socios/nuevo': { step: '01', title: 'Registrar socio', description: 'Crea una ficha ficticia con nombre e identificador. Los datos solo viven durante esta sesión.' },
  '#/membresias/asociar': { step: '02', title: 'Asociar fechas', description: 'Selecciona un socio y define el inicio y vencimiento de su membresía simulada.' },
  '#/socios/consultar': { step: '03', title: 'Consultar estado', description: 'Busca por identificador y prueba distintas fechas de demostración.' },
};

// Estas plantillas HTML son constantes locales; ningún valor introducido por el usuario se interpola aquí.
// Los datos de socios y fechas se insertan exclusivamente con textContent/value.
export function renderShell() {
  document.querySelector('#app').innerHTML = `
    <a class="skip-link" href="#content">Saltar al contenido</a>
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" href="#/socios/nuevo" aria-label="FitClub Manager, inicio">
          <span class="brand-mark" aria-hidden="true">F<span class="brand-line"></span></span>
          <span class="brand-name">FitClub <strong>Manager</strong></span>
        </a>
        <p class="edition">Maqueta académica · v1.0 · Datos ficticios</p>
      </div>
    </header>
    <div class="workspace">
      <aside class="sidebar" aria-label="Pasos de la demostración">
        <div class="sidebar-heading">Recorrido de recepción</div>
        <nav class="step-nav" aria-label="Pasos">
          <a href="#/socios/nuevo" data-route="#/socios/nuevo"><span class="step-number">1</span><span>Registrar socio</span></a>
          <a href="#/membresias/asociar" data-route="#/membresias/asociar"><span class="step-number">2</span><span>Asociar fechas</span></a>
          <a href="#/socios/consultar" data-route="#/socios/consultar"><span class="step-number">3</span><span>Consultar estado</span></a>
        </nav>
        <div class="sidebar-bottom">
          <p>Prueba el recorrido completo o entra directamente en cualquier paso.</p>
          <button type="button" id="reset-button" class="reset-button">Reiniciar demostración</button>
        </div>
      </aside>
      <main id="content" class="content" tabindex="-1">
        <div class="intro"><div class="intro-meta" id="step-meta"></div><h1 id="page-title" tabindex="-1"></h1><p id="page-description"></p></div>
        <div id="view" class="view"></div>
      </main>
    </div>
    <footer class="site-footer">Demostración local de interfaz. No guarda datos al recargar ni acredita validación de servidor, seguridad o uso operativo.</footer>
    <dialog id="reset-dialog" aria-labelledby="reset-title">
      <div class="dialog-inner"><h2 id="reset-title">¿Reiniciar la demostración?</h2>
      <p>Se perderán los socios y fechas agregados durante esta sesión. Volverás al escenario ficticio inicial.</p>
      <div class="dialog-actions"><button type="button" id="cancel-reset" class="button-quiet">Cancelar</button><button type="button" id="confirm-reset" class="button-primary">Confirmar reinicio</button></div></div>
    </dialog>`;
}

export function renderView(route, state) {
  const config = routes[route];
  document.querySelector('#step-meta').textContent = `Paso ${config.step} de 03 · MVP-01`;
  document.querySelector('#page-title').textContent = config.title;
  document.querySelector('#page-description').textContent = config.description;
  document.querySelectorAll('[data-route]').forEach((link) => {
    const current = link.getAttribute('data-route') === route;
    link.classList.toggle('is-current', current);
    if (current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const view = document.querySelector('#view');
  if (route === '#/socios/nuevo') {
    view.innerHTML = `
      <section class="form-panel" aria-labelledby="form-title"><div class="panel-head"><span class="panel-icon" aria-hidden="true">+</span><div><h2 id="form-title">Datos del socio</h2><p>Usa información de ejemplo, nunca datos personales reales.</p></div></div>
      <form id="registration-form" novalidate>
        <div class="fields"><div class="field"><label for="name">Nombre completo</label><input id="name" name="name" type="text" autocomplete="off" placeholder="Ej.: Ana Pérez" aria-describedby="name-hint name-error"><small id="name-hint">Nombre ficticio para la demostración</small><span class="field-error" id="name-error" role="alert"></span></div>
        <div class="field"><label for="id">Identificador</label><input id="id" name="id" type="text" autocomplete="off" placeholder="Ej.: SOC-004" aria-describedby="id-hint id-error"><small id="id-hint">Se ignorarán espacios exteriores y diferencias de mayúsculas</small><span class="field-error" id="id-error" role="alert"></span></div></div>
        <div class="form-actions"><button type="submit" class="button-primary">Registrar socio</button><button type="reset" class="button-quiet">Limpiar</button></div>
      </form></section><div id="feedback" aria-live="polite"></div>`;
  } else if (route === '#/membresias/asociar') {
    view.innerHTML = `
      <section class="form-panel" aria-labelledby="form-title"><div class="panel-head"><span class="panel-icon" aria-hidden="true">◇</span><div><h2 id="form-title">Fechas de membresía</h2><p>El intervalo incluye tanto el primer día como el último.</p></div></div>
      <form id="membership-form" novalidate>
        <div class="field"><label for="member">Socio</label><select id="member" name="member" aria-describedby="member-error"><option value="">Selecciona un socio</option></select><span class="field-error" id="member-error" role="alert"></span></div>
        <div class="fields"><div class="field"><label for="start">Fecha de inicio</label><input id="start" name="start" type="date" aria-describedby="start-error"><span class="field-error" id="start-error" role="alert"></span></div><div class="field"><label for="end">Fecha de vencimiento</label><input id="end" name="end" type="date" aria-describedby="end-error"><span class="field-error" id="end-error" role="alert"></span></div></div>
        <div class="form-actions"><button type="submit" class="button-primary">Guardar fechas</button></div>
      </form></section><div id="feedback" aria-live="polite"></div>`;
    const select = document.querySelector('#member');
    state.members.forEach((member) => {
      const option = document.createElement('option');
      option.value = member.id;
      option.textContent = `${member.name} · ${member.id}`;
      select.append(option);
    });
    select.value = state.selectedMemberId && state.members.has(state.selectedMemberId) ? state.selectedMemberId : '';
  } else {
    view.innerHTML = `
      <section class="form-panel" aria-labelledby="form-title"><div class="panel-head"><span class="panel-icon" aria-hidden="true">⌕</span><div><h2 id="form-title">Estado de la membresía</h2><p>La consulta usa una fecha ficticia elegida por ti, no la fecha del sistema.</p></div></div>
      <form id="consultation-form" novalidate><div class="fields"><div class="field"><label for="id">Identificador</label><input id="id" name="id" type="text" autocomplete="off" placeholder="Ej.: SOC-001" aria-describedby="id-error"><span class="field-error" id="id-error" role="alert"></span></div>
      <div class="field"><label for="demo-date">Fecha de demostración</label><input id="demo-date" name="demo-date" type="date" aria-describedby="demo-date-hint demo-date-error"><small id="demo-date-hint">Cambia la fecha y consulta de nuevo para ver otro estado</small><span class="field-error" id="demo-date-error" role="alert"></span></div></div>
      <div class="form-actions"><button type="submit" class="button-primary">Consultar</button></div></form></section>
      <div id="feedback" aria-live="polite"></div>
      <div class="next-actions"><button type="button" class="button-quiet" id="new-member">Registrar otro socio</button><button type="button" class="button-quiet" id="associate-dates">Asociar fechas</button></div>`;
    document.querySelector('#id').value = state.selectedMemberId ?? '';
    document.querySelector('#demo-date').value = state.demoDate;
  }
}

export function clearFeedback() {
  document.querySelector('#feedback').replaceChildren();
}

export function showNotice(message) {
  const notice = document.createElement('p');
  notice.className = 'notice';
  notice.id = 'query-message';
  notice.setAttribute('role', 'status');
  notice.textContent = message;
  document.querySelector('#feedback').replaceChildren(notice);
}

export function showResult({ id, heading, rows, action, onAction, status }) {
  const section = document.createElement('section');
  section.className = 'result-panel';
  section.id = id;
  section.setAttribute('role', 'status');
  const badge = document.createElement('span');
  badge.className = 'result-kicker';
  badge.textContent = 'Resultado de la demostración';
  const title = document.createElement('h2');
  title.textContent = heading;
  section.append(badge, title);
  if (status) {
    const tag = document.createElement('strong');
    tag.className = 'status-tag';
    tag.textContent = status;
    section.append(tag);
  }
  const list = document.createElement('dl');
  list.className = 'detail-list';
  rows.forEach(([label, value]) => {
    const item = document.createElement('div');
    const term = document.createElement('dt');
    term.textContent = label;
    const detail = document.createElement('dd');
    detail.textContent = value;
    item.append(term, detail);
    list.append(item);
  });
  section.append(list);
  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button-secondary';
    button.textContent = action;
    button.addEventListener('click', onAction);
    section.append(button);
  }
  document.querySelector('#feedback').replaceChildren(section);
}

export function showConsultation(member, date) {
  const membership = member.membership;
  const status = membershipStatus(membership, date);
  const explanations = {
    Vigente: 'La fecha elegida está dentro del intervalo de la membresía, incluidos sus extremos.',
    Pendiente: 'La fecha elegida es anterior al inicio de la membresía.',
    Vencida: 'La fecha elegida es posterior al vencimiento de la membresía.',
    'Sin membresía asignada': 'Este socio todavía no tiene fechas de membresía registradas en la demostración.',
  };
  showResult({
    id: 'member-result', heading: 'Ficha del socio', status,
    rows: [['Nombre', member.name], ['Identificador', member.id], ['Inicio', membership ? formatDate(membership.start) : 'Sin asignar'], ['Vencimiento', membership ? formatDate(membership.end) : 'Sin asignar'], ['Fecha consultada', formatDate(date)], ['Detalle', explanations[status]]],
  });
}
