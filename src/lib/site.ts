// Facts used on more than one page. Each one is stated on the previous site, the résumé
// or a repository README; nothing here is estimated.
export const site = {
  url: 'https://liltaya.github.io',
  name: 'Taisiia Mamenko',
  short: 'Taya',
  role: 'Engineering Science student, Simon Fraser University',
  headline: 'Engineering beyond the screen.',
  positioning:
    'I study Engineering Science at Simon Fraser University and build software systems that model, analyse and interact with the physical world.',
  description:
    'Taisiia (Taya) Mamenko, Engineering Science student at Simon Fraser University. Simulation, developer infrastructure and tested software. Available for a co-op from December 2026 to August 2027.',
  email: 'tma133@sfu.ca',
  github: 'https://github.com/liltaya',
  linkedin: 'https://www.linkedin.com/in/taya-mamenko-2978b4323',
  resume: '/Taisiia_Mamenko_Resume.pdf',
  location: 'Burnaby, British Columbia',
  availability: 'December 2026 to August 2027',
  availabilityNote: 'Full-time software or engineering co-op',
  workStatus: 'Authorized to work in Canada',
  education: {
    school: 'Simon Fraser University',
    degree: 'BASc, Engineering Science',
    cgpa: '3.87',
    graduating: 'May 2029',
  },
} as const;

export const nav = [
  { href: '/work/', label: 'Work' },
  { href: '/lab/', label: 'Lab' },
  { href: '/notes/', label: 'Notes' },
  { href: '/recruiter/', label: 'Recruiter view' },
] as const;

/** The four kinds of demonstration on this site. Every interactive piece carries one. */
export const demoKinds = {
  live: {
    label: 'Live computational system',
    note: 'The project’s own engine computes every value while you watch.',
  },
  model: {
    label: 'Simplified interactive model',
    note: 'A reduced version of the project’s equations, solved in your browser.',
  },
  recorded: {
    label: 'Recorded data',
    note: 'Output written by the project itself, replayed here without changes.',
  },
  illustration: {
    label: 'Illustrative visualization',
    note: 'A drawing that explains the system. It computes nothing.',
  },
} as const;

export type DemoKind = keyof typeof demoKinds;
