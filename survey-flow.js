import { flexibility, flexibleWeight, purposes, sections } from './survey.config.js';

export function selectTrip(answers, draw = Math.random()) {
  const candidates = (answers.purposes ?? []).flatMap(id => {
    const flex = answers['flex-' + id];
    if (!flex || flex === flexibility[4]) return [];
    const count = answers['count-' + id];
    return [{ id, stratum: purposes[id][1], flex, count,
      weight: flex === flexibility[0] && count === 'Two or more' ? flexibleWeight : 1 }];
  });
  const total = candidates.reduce((sum, row) => sum + row.weight, 0);
  let threshold = draw * total;
  for (const row of candidates) {
    threshold -= row.weight;
    if (threshold < 0) return { ...row, probability: row.weight / total, candidates };
  }
  return null;
}

export function visible(field, answers, state) {
  if (field.show && answers[field.show[0]] !== field.show[1]) return false;
  if (field.flexField && [flexibility[2], flexibility[4]].includes(answers[field.flexField])) return false;
  if (field.shownChoices && !state.tasks.length) return false;
  if (['requirements', 'placeA', 'placeB'].includes(field.id) && state.trip?.flex === flexibility[2]) return false;
  if (field.id === 'placeB' && state.trip?.count === 'One') return false;
  if (['placeA', 'placeB'].includes(field.id) && state.trip?.count === 'None') return false;
  return true;
}

export function nextPage(page, answers, state) {
  if (page === 'eligibility' && ['consent', 'adult', 'local'].some(id => answers[id] !== 'Yes')) return 'ineligible';
  if (page === 'review' && !state.trip) return 'ineligible';
  if (page === 'reference' && !state.tasks.length) return 'experience';
  return sections[page].next;
}
