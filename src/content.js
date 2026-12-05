// Page content that comes in lists. Edit here to add or change entries;
// the components only handle layout.

// "Writing" section. `file` is a path under public/.
export const writing = [
  {
    year: 2025,
    title: 'Master thesis',
    description: 'Prediction of epileptic seizures using volatile organic compound data.',
    kind: 'PDF, 106 pages',
    file: '/assets/documents/Masterarbeit_Alexander_Wolf.pdf',
  },
  {
    year: 2023,
    title: 'REST vs. GraphQL',
    description: 'Pros and cons of the two architecture styles across different use cases.',
    kind: 'PDF, 6 pages',
    file: '/assets/documents/PS_CE_Paper_Alexander_Wolf.pdf',
  },
  {
    year: 2022,
    title: 'Bachelor thesis',
    description: 'Architectures and frameworks for developing web-based integrated development environments.',
    kind: 'PDF, 41 pages',
    file: '/assets/documents/Bachelorarbeit_Alexander_Wolf.pdf',
  },
];

// "Work" section: projects, scrolled through horizontally in this order.
// `preview` is a screenshot under public/, shown at the end of a line off the name.
export const projects = [
  { name: 'EPILEPSIA', url: 'https://projekte.ffg.at/projekt/4348689', preview: '/images/projects/epilepsia.jpg' },
  { name: 'tstar.io', url: 'https://tstar.io', preview: '/images/projects/tstar.jpg' },
  { name: 'maldamaldort.com', url: 'https://maldamaldort.com', preview: '/images/projects/maldamaldort.jpg' },
  { name: 'latoscana.at', url: 'https://latoscana.at', preview: '/images/projects/latoscana.jpg' },
  { name: 'kremsmuenster.tennis', url: 'https://kremsmuenster.tennis', preview: '/images/projects/kremsmuenster.tennis.jpg' },
];

// "Path" section: two timelines side by side. `note` is optional.
export const experience = [
  {
    years: '2025–now',
    title: 'Machine Learning Engineer',
    org: 'TeamViewer',
  },
  {
    years: '2023–2025',
    title: 'Software Engineering Researcher',
    org: 'JKU Linz, Institute for Software Engineering',
    note: 'Machine learning, data collection and analytics with the neurology department at Neuromed Campus Linz.',
  },
  {
    years: '2021–2022',
    title: 'University Assistant',
    org: 'JKU Linz, Institute for Telecooperation',
    note: 'Teaching assistant for Software Development 2.',
  },
];

export const education = [
  {
    years: '2023–2025',
    title: 'MSc Business Informatics',
    org: 'JKU Linz',
    note: 'Merit scholarship in 2023 and 2024. Focus on hyperparameter optimization in medical machine learning, with specializations in Networks & Security and Intelligent Information Systems.',
  },
  {
    years: '2019–2022',
    title: 'BSc Business Informatics',
    org: 'JKU Linz',
    note: 'Merit scholarship in 2021 and 2022.',
  },
  {
    years: '2008–2016',
    title: 'Matura',
    org: 'Stiftsgymnasium Kremsmünster',
    note: 'Humanistic high school with a focus on languages.',
  },
];
