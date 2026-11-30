export const testIds = new Set(Array.from({ length: 999 }, (_, index) => String(index + 1)));

const shared = new URLSearchParams(location.search).get('shared') === '1';
const storageKey = 'coe3t-pilot-completed-id-';
const seededIds = new Set(['123', '321']);
const duplicate = 'Our records show that a response has already been submitted for this participant ID. If you believe this is an error, please contact the study team.';
const invalid = 'We couldn’t find that participant ID. Please check your study invitation and try again.';

async function check(id, action) {
  if (!shared) {
    if (!testIds.has(id)) throw new Error(invalid);
    if (seededIds.has(id) || localStorage.getItem(storageKey + id)) throw new Error(duplicate);
    if (action === 'complete') localStorage.setItem(storageKey + id, '1');
    return;
  }
  let response;
  try {
    response = await fetch('./api/participants/' + action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
      signal: AbortSignal.timeout(10000)
    });
  } catch {
    throw new Error('We could not check your participant ID. Please try again.');
  }
  if (response.status === 400) throw new Error(invalid);
  if (response.status === 409) throw new Error(duplicate);
  if (!response.ok) throw new Error('We could not check your participant ID. Please try again.');
}

export const validateParticipant = id => check(id, 'check');
export const completeParticipant = id => check(id, 'complete');
