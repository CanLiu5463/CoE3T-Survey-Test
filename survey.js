import { readDemographics } from './demographics.js';
import { sections, routes, assessAttention, referenceTrip } from './questions.js';
import { demoMode, checkParticipant, getScenarios, submitResponse } from './api.js';

const form = document.querySelector('#survey');
const title = document.querySelector('#title');
const questions = document.querySelector('#questions');
const status = document.querySelector('#status');
const back = document.querySelector('#back');
const next = document.querySelector('#next');
const complete = document.querySelector('#complete');
const answers = {};
const history = ['participant'];
const responseId = crypto.randomUUID();
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
let scenarios;
let scenarioKey;

document.querySelector('#mode').textContent = demoMode ? 'Demo mode. Answers are processed in this tab only.' : '';

function fields(section) {
  if (section !== 'choice') return sections[section].questions;
  return scenarios.tasks.map((task, index) => ({
    id: 'choice-' + task.id,
    label: 'Which option would you choose for the same trip? (' + (index + 1) + ' of ' + scenarios.tasks.length + ')',
    options: task.options.map(option => ({
      value: option.id,
      text: option.label + ' · ' + option.minutes + ' min · ' + dollars.format(option.cost)
    }))
  }));
}

function render() {
  const section = history.at(-1);
  title.textContent = sections[section].title;
  questions.replaceChildren();
  status.textContent = '';
  back.hidden = history.length === 1;
  next.textContent = section === 'attention' ? 'Submit response' : 'Continue';
  for (const field of fields(section)) {
    const hint = field.hint ? document.createElement('small') : null;
    if (hint) {
      hint.id = 'hint-' + field.id;
      hint.textContent = field.hint;
    }
    if (field.options) {
      const group = document.createElement('fieldset');
      const legend = document.createElement('legend');
      legend.textContent = field.label;
      group.append(legend);
      if (hint) {
        group.setAttribute('aria-describedby', hint.id);
        group.append(hint);
      }
      for (const option of field.options) {
        const value = option.value ?? option;
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = field.id;
        input.value = value;
        input.required = field.required !== false;
        input.checked = answers[field.id] === value;
        label.append(input, ' ' + (option.text ?? option));
        group.append(label);
      }
      questions.append(group);
    } else {
      const label = document.createElement('label');
      label.textContent = field.label;
      const input = document.createElement('input');
      input.name = field.id;
      input.type = field.type;
      input.required = field.required !== false;
      input.value = answers[field.id] ?? '';
      for (const attribute of ['min', 'max', 'step', 'maxlength']) {
        if (field[attribute] !== undefined) input.setAttribute(attribute, field[attribute]);
      }
      if (hint) input.setAttribute('aria-describedby', hint.id);
      label.append(input);
      if (hint) label.append(hint);
      questions.append(label);
    }
  }
  title.focus();
}

back.addEventListener('click', () => {
  history.pop();
  render();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (next.disabled) return;
  const section = history.at(-1);
  const data = new FormData(form);
  for (const field of fields(section)) {
    const value = (data.get(field.id) ?? '').trim();
    answers[field.id] = value === '' ? null : field.type === 'number' ? Number(value) : value;
  }
  next.disabled = back.disabled = true;
  status.textContent = '';
  try {
    if (section === 'participant') {
      if (!answers.participantId) throw new Error('Enter your participant ID.');
      const { available } = await checkParticipant(answers.participantId);
      if (!available) throw new Error('This participant ID is unavailable. Check your invitation.');
    }
    if (section === 'details') {
      const trip = referenceTrip(answers);
      const key = JSON.stringify([answers.participantId, trip]);
      if (key !== scenarioKey) {
        const updated = await getScenarios(answers.participantId, trip);
        if (!updated.tasks?.length || updated.tasks.some(task => !task.options || task.options.length < 2)) {
          throw new Error('No complete choice tasks were returned. Please try again.');
        }
        for (const field of Object.keys(answers)) {
          if (field.startsWith('choice-')) delete answers[field];
        }
        scenarios = updated;
        scenarioKey = key;
      }
    }
    const destination = routes[section](answers);
    if (destination) {
      history.push(destination);
      render();
    } else {
      const hasTrip = answers.tookTrip === 'Yes';
      const receipt = await submitResponse({
        responseId,
        version: '1.1',
        demographics: readDemographics(answers),
        participantId: answers.participantId,
        tookTrip: hasTrip,
        trip: hasTrip ? referenceTrip(answers) : null,
        scenarioSetId: hasTrip ? scenarios.scenarioSetId ?? null : null,
        tasks: hasTrip ? scenarios.tasks.map(task => ({
          ...task, selectedOptionId: answers['choice-' + task.id]
        })) : [],
        attention: assessAttention(answers)
      });
      if (!receipt.receiptId) throw new Error('No submission receipt was returned. Please try again.');
      form.hidden = true;
      complete.hidden = false;
      complete.textContent = demoMode ? 'Demo complete. No response was sent.' : 'Thank you. Your response has been received.';
      complete.focus();
    }
  } catch (error) {
    status.textContent = error.message || 'Please try again.';
  } finally {
    next.disabled = back.disabled = false;
  }
});

render();
