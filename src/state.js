import { normalizeId, validateDates, validateMember } from './rules.js';

export function createState() {
  return {
    members: new Map([['SOC-001', {
      id: 'SOC-001',
      name: 'Persona Demo',
      membership: { start: '2026-12-01', end: '2026-12-31' },
    }]]),
    selectedMemberId: null,
    demoDate: '2026-12-15',
  };
}

export function lookupMember(state, id) {
  return state.members.get(normalizeId(id)) ?? null;
}

export function registerMember(state, name, id) {
  const result = validateMember(name, id, state.members);
  if (!result.ok) return result;
  const member = { id: normalizeId(id), name: name.trim(), membership: null };
  state.members.set(member.id, member);
  return { ok: true, member };
}

export function associateMembership(state, memberId, start, end) {
  const result = validateDates(memberId, start, end, state.members);
  if (!result.ok) return result;
  const member = state.members.get(memberId);
  member.membership = { start, end };
  return { ok: true, member };
}

export function resetState(state) {
  const initial = createState();
  state.members = initial.members;
  state.selectedMemberId = initial.selectedMemberId;
  state.demoDate = initial.demoDate;
}
