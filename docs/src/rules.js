export function normalizeId(value) {
  return value.trim().toUpperCase();
}

export function validateMember(name, id, members) {
  if (!name.trim()) return { ok: false, field: 'name', message: 'Nombre obligatorio' };
  const normalized = normalizeId(id);
  if (!normalized) return { ok: false, field: 'id', message: 'Identificador obligatorio' };
  if (members.has(normalized)) {
    return { ok: false, field: 'id', message: 'El identificador ya existe en esta demostración' };
  }
  return { ok: true };
}

export function validIsoDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= days[month - 1];
}

export function validateDates(memberId, start, end, members) {
  if (!memberId || !members.has(memberId)) return { ok: false, field: 'member', message: 'Selecciona un socio' };
  if (!start) return { ok: false, field: 'start', message: 'Fecha de inicio obligatoria' };
  if (!validIsoDate(start)) return { ok: false, field: 'start', message: 'Fecha de inicio inválida' };
  if (!end) return { ok: false, field: 'end', message: 'Fecha de vencimiento obligatoria' };
  if (!validIsoDate(end)) return { ok: false, field: 'end', message: 'Fecha de vencimiento inválida' };
  if (end < start) {
    return { ok: false, field: 'end', message: 'La fecha de vencimiento no puede ser anterior a la fecha de inicio' };
  }
  return { ok: true };
}

export function membershipStatus(membership, date) {
  if (!membership) return 'Sin membresía asignada';
  if (date < membership.start) return 'Pendiente';
  if (date > membership.end) return 'Vencida';
  return 'Vigente';
}

export function formatDate(value) {
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}
