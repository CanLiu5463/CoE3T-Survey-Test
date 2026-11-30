import { flexibility, messages, modeNone, optionLabels, taskCount } from './survey.config.js';

const levels = [[-5, 1], [5, -1], [0, 1], [10, -2], [-3, 0], [3, -0.5]];
const timeInMinutes = value => {
  if (!value) return null;
  const [hours, minutes] = value.split(':').map(Number);
  return 60 * hours + minutes;
};

export function buildTasks(answers, trip) {
  const { mode, minutes, cost, destination, otherMode } = answers;
  if (!mode || mode === 'Don’t remember' || !(minutes > 0) || cost == null || !destination) return [];
  const canChangeBooking = answers.booked !== 'Yes' || answers.bookingChange === 'Yes, free of charge' ||
    (answers.bookingChange === 'Yes, with a fee or loss of payment' && answers.fee != null);
  const fee = answers.booked === 'Yes' && answers.bookingChange === 'Yes, with a fee or loss of payment' ? answers.fee : 0;
  const departure = timeInMinutes(answers.departure);
  const deadline = timeInMinutes(answers.arrival);
  const budget = answers.deadline === 'Yes' && departure != null && deadline != null ? (deadline - departure + 1440) % 1440 : null;
  const alternateMode = otherMode && ![mode, modeNone, 'Not sure'].includes(otherMode) ? otherMode : null;
  const places = trip.flex === flexibility[2] || trip.count === 'None' ? [] :
    [...new Set([answers.placeA, trip.count === 'One' ? null : answers.placeB].filter(place => place && place.toLowerCase() !== destination.toLowerCase()))];

  return levels.slice(0, taskCount).flatMap(([timeDelta, costDelta], taskIndex) => {
    const original = { destination, mode, minutes, cost };
    const make = (place, plan, delta, price) => {
      if (!place || !plan || !canChangeBooking) return null;
      const total = Math.max(1, minutes + delta);
      if (answers.deadline === 'Yes' && (budget == null || total > budget)) return null;
      return { destination: place, mode: plan, minutes: total, cost: Math.max(0, cost + price) + fee };
    };
    const profiles = [original, make(destination, alternateMode, timeDelta, costDelta),
      make(places[0], mode, -timeDelta, -costDelta), make(places[1], mode, timeDelta + 2, -costDelta - 0.5)];
    const options = profiles.map((profile, index) => ({
      id: ['original', 'same-destination', 'destination-a', 'destination-b'][index],
      label: optionLabels[index],
      available: Boolean(profile),
      ...profile,
      ...(profile ? {} : { reason: messages.unavailable })
    }));
    return profiles.some((profile, index) => index > 0 && profile) ? [{ id: 'pilot-' + (taskIndex + 1), source: 'hypothetical', options }] : [];
  });
}
