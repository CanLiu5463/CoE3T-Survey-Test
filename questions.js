import { demographics } from './demographics.js';

// Static questions can be edited without changing the flow or backend.
export const sections = {
  participant: { title: 'Participant ID', questions: [
    { id: 'participantId', label: 'Enter the ID provided with your invitation', type: 'text', maxlength: 64 }
  ] },
  demographics,
  trip: { title: 'Recall a recent trip', questions: [
    { id: 'tookTrip', label: 'Did you make a non-commute trip in the past seven days?', options: ['Yes', 'No'] }
  ] },
  details: { title: 'Tell us about your trip', questions: [
    { id: 'purpose', label: 'Trip purpose', options: ['Shopping', 'Dining', 'Recreation', 'Visiting friends or family', 'Other'] },
    { id: 'mode', label: 'Main travel mode', options: ['Car', 'Public transit', 'On-demand transit', 'Walking', 'Cycling', 'Other'] },
    { id: 'minutes', label: 'One-way travel time (minutes)', type: 'number', min: 1, max: 1440, step: 1 },
    { id: 'cost', label: 'One-way cost (USD)', type: 'number', min: 0, max: 10000, step: 0.01 }
  ] },
  choice: { title: 'Choose a travel option', questions: [] },
  attention: { title: 'Quick check', questions: [
    { id: 'attention', label: 'For this question, please select “Agree.”', options: ['Disagree', 'Neutral', 'Agree'] }
  ] }
};

export const routes = {
  participant: () => 'demographics',
  demographics: () => 'trip',
  trip: answers => answers.tookTrip === 'Yes' ? 'details' : 'attention',
  details: () => 'choice',
  choice: () => 'attention',
  attention: () => null
};

export function assessAttention(answers) {
  return { questionId: 'attention', passed: answers.attention === 'Agree' };
}

export function referenceTrip(answers) {
  return { purpose: answers.purpose, mode: answers.mode, minutes: answers.minutes, cost: answers.cost };
}
