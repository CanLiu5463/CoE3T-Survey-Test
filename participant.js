export const testIds = new Set(Array.from({ length: 999 }, (_, index) => String(index + 1)));

const shared = new URLSearchParams(location.search).get('shared') === '1';
const storageKey = 'coe3t-pilot-completed-id-';
const duplicate = 'This participant ID has already been used to submit a response.';
const invalid = 'Enter a test participant ID from 1 to 999.';

async function check(id, action) {
  if (!testIds.has(id)) throw new Error(invalid);
  if (!shared) {
    if (localStorage.getItem(storageKey + id)) throw new Error(duplicate);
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
  if (response.status === 409) throw new Error(duplicate);
  if (!response.ok) throw new Error('We could not check your participant ID. Please try again.');
}

export const validateParticipant = id => check(id, 'check');
export const completeParticipant = id => check(id, 'complete');
