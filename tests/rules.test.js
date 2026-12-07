import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeId, validateMember, validateDates, validIsoDate, membershipStatus, formatDate } from '../src/rules.js';
import { createState, registerMember, associateMembership, lookupMember, resetState } from '../src/state.js';

test('normaliza identificadores sin imponer formato adicional', () => {
  assert.equal(normalizeId('  soc-004 '), 'SOC-004');
  assert.equal(normalizeId(' a b '), 'A B');
});

test('rechaza campos vacíos conservando los demás datos', () => {
  const state = createState();
  assert.deepEqual(validateMember(' Ana Pérez ', '', state.members), { ok: false, field: 'id', message: 'Identificador obligatorio' });
  assert.deepEqual(validateMember('', 'SOC-004', state.members), { ok: false, field: 'name', message: 'Nombre obligatorio' });
  assert.equal(registerMember(state, 'Ana Pérez', '').ok, false);
  assert.equal(state.members.has('SOC-004'), false);
});

test('registra socio ficticio normalizado y rechaza duplicado sin alterar la ficha', () => {
  const state = createState();
  assert.deepEqual(registerMember(state, ' Ana Pérez ', ' soc-004 '), { ok: true, member: { id: 'SOC-004', name: 'Ana Pérez', membership: null } });
  assert.deepEqual(registerMember(state, 'Otro', 'soc-001'), { ok: false, field: 'id', message: 'El identificador ya existe en esta demostración' });
  assert.equal(lookupMember(state, ' soc-001 ').name, 'Persona Demo');
  assert.equal(lookupMember(state, 'soc-999'), null);
});

test('valida ISO real, campos obligatorios y rango antes de cambiar fechas', () => {
  const state = createState();
  const original = lookupMember(state, 'SOC-001').membership;
  assert.equal(validIsoDate('2026-02-30'), false);
  assert.equal(validIsoDate('2026-12-01'), true);
  assert.equal(validIsoDate('2028-02-29'), true);
  assert.equal(validIsoDate('2026-2-01'), false);
  assert.deepEqual(validateDates('', '2026-12-01', '2026-12-31', state.members), { ok: false, field: 'member', message: 'Selecciona un socio' });
  assert.deepEqual(validateDates('SOC-001', '', '2026-12-31', state.members), { ok: false, field: 'start', message: 'Fecha de inicio obligatoria' });
  assert.deepEqual(validateDates('SOC-001', '2026-12-01', '', state.members), { ok: false, field: 'end', message: 'Fecha de vencimiento obligatoria' });
  assert.deepEqual(associateMembership(state, 'SOC-001', '2026-12-31', '2026-12-01'), { ok: false, field: 'end', message: 'La fecha de vencimiento no puede ser anterior a la fecha de inicio' });
  assert.deepEqual(lookupMember(state, 'SOC-001').membership, original);
  assert.equal(associateMembership(state, 'SOC-999', '2026-12-01', '2026-12-31').ok, false);
  assert.equal(associateMembership(state, 'SOC-001', '2026-02-30', '2026-12-31').ok, false);
});

test('guarda fechas e interpreta inicio y vencimiento inclusivos', () => {
  const state = createState();
  const saved = associateMembership(state, 'SOC-001', '2026-12-01', '2026-12-31');
  assert.equal(saved.ok, true);
  assert.equal(formatDate(saved.member.membership.start), '01/12/2026');
  assert.equal(formatDate(saved.member.membership.end), '31/12/2026');
  assert.equal(membershipStatus(saved.member.membership, '2026-11-30'), 'Pendiente');
  assert.equal(membershipStatus(saved.member.membership, '2026-12-01'), 'Vigente');
  assert.equal(membershipStatus(saved.member.membership, '2026-12-15'), 'Vigente');
  assert.equal(membershipStatus(saved.member.membership, '2026-12-31'), 'Vigente');
  assert.equal(membershipStatus(saved.member.membership, '2027-01-01'), 'Vencida');
  assert.equal(membershipStatus(null, '2026-12-15'), 'Sin membresía asignada');
});

test('reiniciar restaura fixture, fecha y selección sin persistencia', () => {
  const state = createState();
  registerMember(state, 'Ana Pérez', 'SOC-004');
  state.demoDate = '2027-01-01';
  state.selectedMemberId = 'SOC-004';
  resetState(state);
  assert.deepEqual([...state.members.keys()], ['SOC-001']);
  assert.equal(state.demoDate, '2026-12-15');
  assert.equal(state.selectedMemberId, null);
  assert.deepEqual(lookupMember(state, 'SOC-001').membership, { start: '2026-12-01', end: '2026-12-31' });
});
