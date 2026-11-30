// Set to the deployed HTTPS API origin to enable research data collection.
const API_BASE = '';
export const demoMode = API_BASE === '';

async function post(path, body) {
  const response = await fetch(API_BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000)
  });
  if (response.status === 409) throw new Error('This participant ID has already been used.');
  if (!response.ok) throw new Error('The server could not complete this request. Please try again.');
  return response.json();
}

export function checkParticipant(participantId) {
  return demoMode ? Promise.resolve({ available: true }) : post('/participants/check', { participantId });
}

export function getScenarios(participantId, trip) {
  if (!demoMode) return post('/scenarios', { participantId, trip });
  return Promise.resolve({ tasks: [{
    id: 'demo-task',
    options: [
      { id: 'original', label: trip.mode, minutes: trip.minutes, cost: trip.cost },
      { id: 'alternative', label: 'On-demand transit', minutes: trip.minutes + 5, cost: Math.max(0, trip.cost - 2) }
    ]
  }] });
}

export function submitResponse(response) {
  return demoMode ? Promise.resolve({ receiptId: 'demo' }) : post('/responses', response);
}
