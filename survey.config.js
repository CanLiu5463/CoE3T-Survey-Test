const yesNo = ['Yes', 'No'];
const unsure = 'Not sure';
const optional = { required: false };
const q = (id, label, options, extra) => ({ id, label, options, ...extra });
const text = (id, label, extra) => q(id, label, null, { type: 'text', ...optional, ...extra });
const number = (id, label, extra) => q(id, label, null, { type: 'number', min: 0, ...optional, ...extra });
export const purposes = {
  work: ['Work or a work appointment', 'Work / education'],
  school: ['School, college, or training', 'Work / education'],
  escort: ['Childcare, pickup, or taking someone to an appointment', 'Health / caregiving'],
  health: ['Medical, dental, or pharmacy', 'Health / caregiving'],
  shopping: ['Shopping, pickup, or returns', 'Shopping / meals / errands'],
  meals: ['Meals, coffee, or takeout', 'Shopping / meals / errands'],
  errands: ['Personal or household errands', 'Shopping / meals / errands'],
  recreation: ['Recreation, exercise, or entertainment', 'Leisure / social / community'],
  social: ['Visiting friends or family, or a social event', 'Leisure / social / community'],
  community: ['Religious or community activity', 'Leisure / social / community'],
  home: ['Returning home', 'Home / other'],
  other: ['Another purpose', 'Home / other']
};
export const modes = ['Drive', 'Ride in someone else’s car', 'Fixed-route bus or rail', 'On-demand transit', 'Taxi or ride-hailing', 'Walk', 'Bicycle or scooter', 'Other'];
export const flexibility = ['Another location could have worked', 'Another location could have worked under certain conditions', 'I needed to go to this exact location', 'I am not sure', 'I cannot recall this trip'];
export const modeNone = 'No other feasible travel plan';
export const checks = ['Faster travel', 'Lower cost', 'Same destination, different travel plan', 'Different destination'];
export const taskCount = 6;
export const flexibleWeight = 2;
export const optionLabels = ['Keep my original plan', 'Same destination, different travel plan', 'Go to a different destination A', 'Go to a different destination B'];
export const messages = {
  welcome: 'Welcome! We’d like to hear what you think about the trip suggestions Co-E3T could offer. Your feedback will help us improve transit service to better meet your everyday travel needs.',
  purposeReview: 'For each purpose below, think about the most recent trip you made for that purpose.',
  reference: 'Think back to the point when you knew where you planned to go and were deciding how to get there.',
  practice: 'Imagine making the same trip under the same constraints. Your original plan is still available. Each screen is a separate decision.',
  unavailable: 'Unavailable for this trip',
  comprehension: 'The same-destination option changes the travel plan while keeping the original destination.',
  done: 'Thank you for testing the survey. No response was sent.',
  ineligible: 'Thank you for your interest. This survey has ended.'
};
const likert = ['Strongly disagree', 'Disagree', 'Neither agree nor disagree', 'Agree', 'Strongly agree', 'Unable to judge'];
export const sections = {
  welcome: { title: 'Welcome', next: 'eligibility', questions: [
    text('participantId', 'Please enter the participant ID from your invitation.', { required: true, maxlength: 3, inputmode: 'numeric' })
  ] },
  eligibility: { title: 'Eligibility', next: 'purposes', questions: [
    q('consent', 'Do you agree to take part in this pilot?', yesNo),
    q('adult', 'Are you 18 years of age or older?', [...yesNo, 'Prefer not to answer'], { show: ['consent', 'Yes'] }),
    q('local', 'In the past 30 days, did you make a local trip in the study area?', [...yesNo, unsure], { show: ['adult', 'Yes'] })
  ] },
  purposes: { title: 'Recent trips', next: 'review', questions: [
    q('purposes', 'What were the main purposes of your local trips in the past 30 days? Select all that apply.', Object.entries(purposes).map(([value, [label]]) => ({ value, label })), { multi: true })
  ] },
  review: { title: 'Recall your last trip for each purpose', next: 'reference', questions: [] },
  reference: { title: 'Your reference trip', next: 'practice', questions: [
    text('activity', 'What were you going there to do?'),
    text('destination', 'What kind of place were you going to? For this pilot, use a generic description such as “my usual supermarket.”', { required: true, maxlength: 80 }),
    q('origin', 'Where did your trip start?', ['Home', 'Work', 'School', 'Another location', 'Don’t remember']),
    text('originZip', 'Starting ZIP code (optional).', { maxlength: 10 }),
    text('date', 'When did you make the trip?', { type: 'date' }),
    text('departure', 'What time did you plan to leave?', { type: 'time' }),
    q('mode', 'How did you originally plan to get there?', [...modes, 'Don’t remember']),
    number('minutes', 'Expected door-to-door time in minutes, including walking, waiting and transfers. Leave blank if you don’t remember.', { min: 1, max: 1440 }),
    number('cost', 'Expected one-way cost to you in dollars. Enter 0 for no additional payment. Leave blank if you don’t remember.', { step: '0.01' }),
    q('booked', 'Had you already booked or paid for your original travel plan?', [...yesNo, 'Don’t remember']),
    q('bookingChange', 'Could you change your booking?', ['Yes, free of charge', 'Yes, with a fee or loss of payment', 'No', 'Don’t know'], { show: ['booked', 'Yes'] }),
    number('fee', 'How much would the change fee or loss of payment be?', { step: '0.01', show: ['bookingChange', 'Yes, with a fee or loss of payment'] }),
    q('companions', 'Who was traveling with you?', ['Alone', 'Other adults', 'Children, with or without adults', 'Other', 'Don’t remember']),
    q('deadline', 'Did you need to arrive by a specific time?', [...yesNo, 'Don’t remember']),
    text('arrival', 'What was your latest acceptable arrival time?', { type: 'time', show: ['deadline', 'Yes'], required: true }),
    q('otherMode', 'Which other travel plan could you realistically have used to reach the same destination?', [...modes, 'Another route or service using my original mode', modeNone, unsure]),
    text('access', 'Were there any accessibility or other travel requirements?'),
    text('requirements', 'What would another location have needed to offer?'),
    text('placeA', 'First feasible alternative destination. Use a generic label or fictional name.'),
    text('placeB', 'Second feasible alternative destination. Use a generic label or fictional name.')
  ] },
  practice: { title: 'Practice choice', next: 'choices', questions: [] },
  choices: { title: 'Your travel choices', next: 'reason', questions: [] },
  reason: { title: 'Your choice', next: 'experience', questions: [
    q('reason', 'What was the main reason for your last choice?', ['Cost', 'Travel time or arrival time', 'Familiarity', 'Ability to complete the activity', 'Travel mode or accessibility', 'An existing commitment', 'Confidence in the recommendation', 'Other'], optional)
  ] },
  experience: { title: 'Travel experience', next: 'background', questions: [
    ...['Fixed-route bus or rail', 'On-demand transit', 'Taxi or ride-hailing'].map((mode, index) => number('usage' + index, 'On how many days did you use ' + mode.toLowerCase() + ' in the past 30 days?', { max: 30 })),
    q('usedRecommendation', 'Have you used an app or service that recommended how to make a trip or where to go?', [...yesNo, unsure]),
    q('accuracy', 'How often was the information accurate enough to plan your trip?', ['Never', 'Rarely', 'Sometimes', 'Usually', 'Always', 'Not enough experience to say'], { show: ['usedRecommendation', 'Yes'] }),
    ...['I am willing to try a new place when it meets my needs.', 'For this kind of trip, I usually go to the same place.', 'I would trust the service to provide accurate travel information.', 'I would trust the service to suggest a plan that fits my needs.'].map((label, index) => q('attitude' + index, label, likert, optional))
  ] },
  background: { title: 'About you', next: 'feedback', questions: [
    q('car', 'How often can you use a car when you need one for a local trip?', ['Always', 'Usually', 'Sometimes', 'Rarely', 'Never', 'Prefer not to answer'], optional),
    q('pass', 'Do you have a pass or benefit that reduces your transit fare?', [...yesNo, unsure, 'Prefer not to answer'], optional),
    q('age', 'What is your age group?', ['18–24', '25–34', '35–44', '45–54', '55–64', '65–74', '75 or older', 'Prefer not to answer'], optional),
    q('employment', 'Which describe your current situation?', ['Employed full-time', 'Employed part-time', 'Student', 'Looking for work', 'Retired', 'Caring for home or family', 'Other', 'Prefer not to answer'], { multi: true, ...optional }),
    number('household', 'Including yourself, how many people live in your household?', { min: 1 }),
    q('income', 'What was your total household income before taxes last year?', ['Under $25,000', '$25,000–$49,999', '$50,000–$74,999', '$75,000–$99,999', '$100,000–$149,999', '$150,000 or more', 'Prefer not to answer'], optional),
    { id: 'locationIntro', type: 'info', label: 'Knowing more about your neighborhood will help us put your transportation choices and opinions in context. Please give your address or, if you prefer, an intersection (two streets that cross) near your home.' },
    text('street', 'Street address or nearby intersection (optional)', { sensitive: true }),
    text('city', 'City (optional)', { sensitive: true }),
    text('zip', 'Zip Code (optional)', { sensitive: true, maxlength: 10 })
  ] },
  feedback: { title: 'Pilot feedback', next: 'done', questions: [
    q('recall', 'How easy or difficult was it to answer the questions about your recent trip?', ['Very easy', 'Somewhat easy', 'Neither easy nor difficult', 'Somewhat difficult', 'Very difficult'], optional),
    q('realism', 'How realistic were the options shown for your trip?', ['Very realistic', 'Somewhat realistic', 'Neither realistic nor unrealistic', 'Somewhat unrealistic', 'Very unrealistic'], { shownChoices: true, ...optional }),
    text('feedback', 'Was anything confusing, missing, or unrealistic?')
  ] }
};
export const reviewFields = ids => ids.flatMap(id => [
  q('flex-' + id, purposes[id][0] + ': Could another location have worked?', flexibility),
  q('count-' + id, 'How many other locations could have worked for this trip?', ['None', 'One', 'Two or more', unsure], {
    flexField: 'flex-' + id
  })
]);

// Set the confirmed study-area name and Google's iframe src before fielding.
export const studyArea = {
  name: 'North Birmingham, Alabama',
  example: true,
  embedUrl: ''
};
