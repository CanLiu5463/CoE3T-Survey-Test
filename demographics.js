export const demographics = {
  title: 'About you',
  questions: [
    {
      id: 'birthYear', label: 'What year were you born?', type: 'number',
      min: 1900, max: new Date().getFullYear(), step: 1
    },
    {
      id: 'gender', label: 'How do you describe your gender?',
      options: ['Female', 'Male', 'Another gender']
    },
    {
      id: 'employment', label: 'Which option best describes your current employment or student status?',
      options: [
        'Working full-time for pay or profit',
        'Working part-time for pay or profit',
        'Looking for my first regular job',
        'Unemployed',
        'Elementary school student',
        'Middle or high school student',
        'Full-time college or university student',
        'Part-time college or university student',
        'Looking after my home or family',
        'Retired',
        'Unable to work due to a long-term illness or disability',
        'Other'
      ]
    },
    {
      id: 'education', label: 'What is the highest level of education you have completed?',
      options: [
        'Less than high school',
        'Some high school, no diploma or GED',
        'High school diploma or GED',
        'Some college or trade school, no degree or certificate',
        'Associate degree or trade school certificate',
        'Bachelor’s degree',
        'Master’s degree',
        'Professional or doctoral degree (e.g., MD, PhD, JD)'
      ]
    },
    {
      id: 'householdSize', label: 'Including yourself, how many people live in your household?',
      options: ['1', '2', '3 or more']
    },
    {
      id: 'householdIncome', label: 'What was your household’s total income last year?',
      hint: 'Include income from all household members and all sources, such as jobs, businesses, farms, rent, and Social Security. Amounts are in U.S. dollars.',
      options: [
        'Less than $25,000', '$25,000–$49,999', '$50,000–$74,999',
        '$75,000–$99,999', '$100,000–$124,999', '$125,000–$149,999',
        '$150,000 or more', 'Prefer not to answer'
      ]
    },
    {
      id: 'livingArea', label: 'What is the nearest street intersection or ZIP code to your home? (Optional)',
      hint: 'Please enter an intersection or ZIP code only.',
      type: 'text', maxlength: 120, required: false
    },
    {
      id: 'residenceYears', label: 'How many years have you lived at your current address?',
      hint: 'Enter 0 if you have lived there for less than one year. Round down to the nearest whole year.',
      type: 'number', min: 0, max: new Date().getFullYear() - 1900, step: 1
    }
  ]
};

export function readDemographics(answers) {
  return Object.fromEntries(demographics.questions.map(({ id }) => [id, answers[id] ?? null]));
}
