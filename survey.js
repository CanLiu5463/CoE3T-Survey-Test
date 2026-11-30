import { validateParticipant, completeParticipant } from './participant.js';
import { checks, messages, purposes, reviewFields, sections, studyArea } from './survey.config.js';
import { buildTasks } from './scenarios.js';
import { nextPage, selectTrip, visible } from './survey-flow.js';

const get = id => document.getElementById(id);
const form = get('survey');
const questions = get('questions');
const answers = {};
const state = { trip: null, tasks: [], selections: {}, index: 0, key: null };
const history = ['welcome'];
const draw = Math.random();
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const stages = { welcome: 1, eligibility: 1, purposes: 2, review: 2, reference: 3, practice: 4, choices: 5, reason: 5, experience: 6, background: 7, feedback: 7 };
let renderedFields = [];

function element(tag, content) {
  const node = document.createElement(tag);
  if (content != null) node.textContent = content;
  return node;
}

function addQuestion(field, parent = questions) {
  if (field.type === 'info') {
    parent.append(element('p', field.label));
    return;
  }
  if (field.options) {
    const group = element('fieldset');
    group.append(element('legend', field.label));
    for (const option of field.options) {
      const label = element('label');
      label.className = 'option';
      const input = element('input');
      input.type = field.multi ? 'checkbox' : 'radio';
      input.name = field.id;
      input.value = option.value ?? option;
      input.required = !field.multi && field.required !== false;
      input.checked = field.multi ? (answers[field.id] ?? []).includes(input.value) : answers[field.id] === input.value;
      label.append(input, option.label ?? option);
      group.append(label);
    }
    parent.append(group);
    renderedFields.push([field, group]);
    return;
  }
  const label = element('label', field.label);
  label.className = 'field';
  const input = element('input');
  input.name = field.id;
  input.type = field.type || 'text';
  input.required = field.required !== false;
  input.value = field.sensitive ? '' : answers[field.id] ?? '';
  if (field.sensitive) input.autocomplete = 'off';
  for (const attribute of ['min', 'max', 'step', 'maxlength', 'inputmode']) {
    if (field[attribute] != null) input.setAttribute(attribute, field[attribute]);
  }
  label.append(input);
  parent.append(label);
  renderedFields.push([field, label]);
}

function read(set, data) {
  const values = {};
  for (const [field] of set) {
    if (field.sensitive) continue;
    const value = (data.get(field.id) ?? '').trim();
    values[field.id] = field.multi ? data.getAll(field.id) : value === '' ? null : field.type === 'number' ? Number(value) : value;
  }
  return values;
}

function syncVisibility() {
  const draft = { ...answers, ...read(renderedFields, new FormData(form)) };
  for (const [field, node] of renderedFields) {
    node.hidden = !visible(field, draft, state);
    for (const input of node.querySelectorAll('input')) input.disabled = node.hidden;
  }
}

function showChoice(task, practice) {
  const group = element('fieldset');
  group.append(element('legend', 'Which option would you choose for this trip?'));
  const cards = element('div');
  cards.className = 'cards';
  for (const option of task.options) {
    const card = element('div');
    card.className = option.available ? 'card' : 'card unavailable';
    const label = element('label');
    label.className = 'option';
    const input = element('input');
    input.type = 'radio';
    input.name = 'choice';
    input.value = option.id;
    input.disabled = !option.available;
    input.required = option.available;
    input.checked = (practice ? state.practiceChoice : state.selections[task.id]) === option.id;
    input.setAttribute('aria-describedby', 'details-' + option.id);
    label.append(input, element('strong', option.label));
    const details = element('div');
    details.id = 'details-' + option.id;
    if (option.available) {
      details.append(element('p', 'Destination: ' + option.destination),
        element('p', 'Travel plan: ' + option.mode),
        element('p', 'Door-to-door time: ' + option.minutes + ' min'),
        element('p', 'Total one-way cost to you: ' + money.format(option.cost)));
    } else details.append(element('p', option.reason));
    card.append(label, details);
    cards.append(card);
  }
  group.append(cards);
  questions.append(group);
}

function showStudyArea() {
  if (!studyArea.name) return;
  const panel = element('details');
  panel.className = 'study-area';
  panel.append(element('summary', studyArea.example ? 'View example study area' : 'View study area'));
  panel.append(element('p', studyArea.name));
  const mapsUrl = new URL('https://www.google.com/maps/search/');
  mapsUrl.searchParams.set('api', '1');
  mapsUrl.searchParams.set('query', studyArea.name);
  const link = element('a', 'Open in Google Maps (new tab)');
  link.href = mapsUrl.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  panel.append(link);
  panel.addEventListener('toggle', () => {
    if (!panel.open || panel.querySelector('iframe') || !studyArea.embedUrl) return;
    let url;
    try {
      url = new URL(studyArea.embedUrl);
    } catch {
      return;
    }
    if (url.origin !== 'https://www.google.com' ||
        !['/maps/embed', '/maps/d/embed'].includes(url.pathname)) return;
    const frame = element('iframe');
    frame.title = 'Study area map: ' + studyArea.name;
    frame.referrerPolicy = 'no-referrer';
    frame.src = url.href;
    panel.append(frame);
  });
  questions.append(panel);
}

function render() {
  const page = history.at(-1);
  const title = get('title');
  get('status').textContent = '';
  questions.replaceChildren();
  renderedFields = [];
  if (page === 'done' || page === 'ineligible') {
    form.hidden = true;
    const complete = get('complete');
    complete.textContent = messages[page];
    complete.hidden = false;
    complete.focus();
    return;
  }
  const section = sections[page];
  title.textContent = page === 'choices' ? section.title + ' (' + (state.index + 1) + ' of ' + state.tasks.length + ')' : section.title;
  get('progress').value = stages[page];
  get('back').hidden = history.length === 1;
  get('next').textContent = page === 'feedback' ? 'Finish pilot' : 'Continue';
  if (messages[page] && page !== 'reference') questions.append(element('p', messages[page]));
  if (page === 'eligibility') showStudyArea();
  if (page === 'review') questions.append(element('p', messages.purposeReview));
  if (page === 'reference') questions.append(element('p', purposes[state.trip.id][0]), element('p', messages.reference));
  if (page === 'practice') {
    showChoice(state.tasks[0], true);
    addQuestion({ id: 'check', label: 'Which option keeps the original destination but changes how you get there?', options: checks });
    if (state.reminder) get('status').textContent = messages.comprehension;
  } else if (page === 'choices') {
    showChoice(state.tasks[state.index], false);
  } else {
    const fields = page === 'review' ? reviewFields(answers.purposes) : section.questions;
    for (const field of fields) addQuestion(field);
  }
  syncVisibility();
  title.focus();
}

function clearTripAnswers() {
  for (const field of sections.reference.questions) delete answers[field.id];
  state.tasks = [];
  state.key = null;
  delete answers.reason;
}

form.addEventListener('change', syncVisibility);
get('back').addEventListener('click', () => {
  const page = history.at(-1);
  if (page === 'choices' && state.index > 0) state.index--;
  else history.pop();
  render();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (get('next').disabled) return;
  const page = history.at(-1);
  const data = new FormData(form);
  const visibleFields = renderedFields.filter(([, node]) => !node.hidden);
  const draft = read(visibleFields, data);
  const missing = visibleFields.find(([field]) => field.multi && field.required !== false && !draft[field.id]?.length);
  if (missing) {
    get('status').textContent = 'Select at least one trip purpose to continue.';
    missing[1].querySelector('input').focus();
    return;
  }
  if (page === 'welcome' || page === 'feedback') {
    const id = page === 'welcome' ? draft.participantId : answers.participantId;
    const next = get('next');
    const back = get('back');
    next.disabled = back.disabled = true;
    get('status').textContent = '';
    try {
      if (page === 'welcome') await validateParticipant(id);
      else await completeParticipant(id);
    } catch (error) {
      get('status').textContent = error.message;
      return;
    } finally {
      next.disabled = back.disabled = false;
      if (get('status').textContent && page === 'welcome') form.elements.participantId.focus();
    }
  }
  for (const [field, node] of renderedFields) if (node.hidden) delete answers[field.id];
  Object.assign(answers, draft);
  if (page === 'review') {
    const previous = state.trip?.id;
    state.trip = selectTrip(answers, draw);
    if (previous !== state.trip?.id) clearTripAnswers();
  }
  if (page === 'reference') {
    const key = JSON.stringify([state.trip, sections.reference.questions.map(field => answers[field.id] ?? null)]);
    if (key !== state.key) {
      state.tasks = buildTasks(answers, state.trip);
      state.key = key;
      state.selections = {};
      state.practiceChoice = null;
      state.reminder = false;
      delete answers.check;
      delete answers.reason;
    }
    state.index = 0;
  }
  if (page === 'practice') {
    state.practiceChoice = data.get('choice');
    if (answers.check !== checks[2] && !state.reminder) {
      state.reminder = true;
      get('status').textContent = messages.comprehension;
      return;
    }
    state.index = 0;
  }
  if (page === 'choices') {
    state.selections[state.tasks[state.index].id] = data.get('choice');
    if (state.index + 1 < state.tasks.length) {
      state.index++;
      render();
      return;
    }
  }
  history.push(nextPage(page, answers, state));
  render();
});

render();
