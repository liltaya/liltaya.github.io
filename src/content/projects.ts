// Project facts. Each statement is taken from the project's repository, the previous
// version of this site or the résumé, and the audit in docs/AUDIT.md records where each
// number was checked. Update `contribution` as the work changes; do not add numbers that
// have not been measured.
import type { ImageMetadata } from 'astro';

const images = import.meta.glob<{ default: ImageMetadata }>('../assets/img/*.{webp,jpg,png}', { eager: true });

export function image(name: string): ImageMetadata {
  const hit = Object.entries(images).find(([path]) => path.endsWith(`/${name}`));
  if (!hit) throw new Error(`Missing image: ${name}`);
  return hit[1].default;
}

export type ModelKey = 'forge' | 'aero' | 'buildscope' | 'construction' | 'platform' | 'robot' | 'virus';

export interface Shot {
  file: string;
  alt: string;
  caption: string;
  dark?: boolean;
}

export interface Project {
  slug: string;
  legacy: string;
  name: string;
  title: string;
  kind: string;
  period: string;
  year: string;
  team: string;
  line: string;
  summary: string;
  stack: string[];
  repo?: string;
  demo?: { href: string; label: string };
  model: ModelKey;
  modelNote: string;
  flagship: boolean;
  cover: string;
  metrics: { value: string; label: string }[];
  /** Three short facts for the home page showcase. */
  glance: { label: string; value: string }[];
  /** Background of the project's showcase screen: deep tone, mid tone, glow. */
  tone: [string, string, string];
  evidence?: { when: string; what: string };
  facts?: { term: string; detail: string }[];
  contribution: string[];
  limitations?: string[];
  shots?: Shot[];
  docs?: { label: string; href: string }[];
}

const gh = 'https://github.com/liltaya';

export const projects: Project[] = [
  {
    slug: 'forge',
    legacy: 'forge',
    name: 'FORGE',
    title: 'FORGE: a forging cell simulated from its equations',
    kind: 'Simulation and 3D',
    period: 'December 2026',
    year: '2026',
    team: 'Published as liltaya/forge',
    line: 'A forging cell that runs on physics. Break one machine and watch the fault travel through the others.',
    summary:
      'FORGE simulates a small aluminium forging cell: a conveyor, two robots, a hydraulic press and the coolant loop that keeps them from overheating. Block the cooling air of one pump motor and, 43 simulated minutes later, the motor trips, the coolant stops, the die overheats, the press holds and the belt fills up. None of that is scripted. It follows from the equations.',
    stack: ['C++20', 'WebAssembly', 'Python', 'FastAPI', 'SQLite', 'TypeScript', 'React', 'three.js'],
    repo: `${gh}/forge`,
    demo: { href: '/forge/', label: 'Run the engine in your browser' },
    model: 'forge',
    modelNote: 'A billet leaves the belt, one robot loads the press, the other takes the forging back, and the pump keeps coolant moving.',
    flagship: true,
    cover: 'forge-overview.webp',
    glance: [{ label: 'Coupled states', value: '25' }, { label: 'Energy balance residual', value: '4e-9' }, { label: 'Tests', value: '272' }],
    tone: ['#0a0f33', '#2b3aa8', '#ff7a45'],
    metrics: [
      { value: '25', label: 'coupled states, RK4 at 2 ms' },
      { value: '4e-9', label: 'energy balance residual over one simulated hour' },
      { value: '21', label: 'reference cases within tolerance' },
      { value: '272', label: 'tests across engine, service, interface and browser' },
    ],
    evidence: { when: 'Tested 23 Dec 2026', what: '99 engine, 136 service, 22 interface and 15 browser tests passed on Linux' },
    contribution: [
      'Published under my GitHub account and developed through six merged pull requests.',
      'Fifteen engineering decisions are recorded in the decision log, each with the alternatives considered and what the choice costs.',
      'The open validation list names the parameters that still need an engineer’s own measurement or judgement.',
    ],
    docs: [
      { label: 'Engineering models', href: `${gh}/forge/blob/main/docs/engineering-models.md` },
      { label: 'Architecture', href: `${gh}/forge/blob/main/docs/architecture.md` },
      { label: 'Decisions', href: `${gh}/forge/blob/main/docs/decisions.md` },
      { label: 'Validation', href: `${gh}/forge/blob/main/docs/validation.md` },
      { label: 'Experiment 001', href: `${gh}/forge/blob/main/docs/experiments/001-blocked-pump-motor.md` },
      { label: 'Roadmap', href: `${gh}/forge/blob/main/docs/roadmap.md` },
    ],
  },
  {
    slug: 'aero',
    legacy: 'aero',
    name: 'AERO',
    title: 'AERO: a flow solver that is validated before anything is drawn',
    kind: 'Computational fluid dynamics',
    period: 'December 2026, in progress',
    year: '2026',
    team: 'Published as liltaya/aero',
    line: 'A lattice Boltzmann flow solver checked against exact solutions and published benchmarks. First milestone: the solver and its evidence.',
    summary:
      'AERO is an interactive laboratory for incompressible flow. Its base is a two-dimensional lattice Boltzmann solver in C++20 that is checked against exact solutions and published benchmarks before anything is drawn on top of it. This is the first milestone: it contains the solver and its evidence, and no interface yet.',
    stack: ['C++20', 'OpenMP', 'Python', 'CMake'],
    repo: `${gh}/aero`,
    model: 'aero',
    modelNote: 'A tunnel section with a cylinder and tracer particles swinging into a vortex street. The motion in this model is drawn, not computed; the figures below are the solver’s own output.',
    flagship: false,
    cover: 'aero-wake.webp',
    glance: [{ label: 'Observed order of convergence', value: '2.00' }, { label: 'Strouhal number, Re 100', value: '-0.4 %' }, { label: 'Validation cases', value: '6' }],
    tone: ['#061a2a', '#1b6a8f', '#8fe3ff'],
    metrics: [
      { value: '2.00', label: 'observed order on the Taylor-Green vortex' },
      { value: '-0.4 %', label: 'Strouhal number against Schäfer and Turek, Re 100' },
      { value: '24.9 M', label: 'cell updates per second on one thread' },
    ],
    evidence: { when: 'Validation results in the repository', what: 'six cases written by python validation/run.py; 26 engine tests and 6 Python tests' },
    facts: [
      { term: 'State', detail: 'First milestone. The 2D solver (D2Q9, two relaxation times, OpenMP), its boundary conditions, force measurement, unit conversion, a Python module and six validation cases exist and are tested. The web service, the interface and a 3D solver do not exist yet.' },
      { term: 'Method', detail: 'Lattice Boltzmann, two dimensions first. Walls, moving walls, a velocity inlet, a pressure outlet and periodic edges; obstacles from a mask: circle, polygon and NACA four-digit sections. Lift and drag by momentum exchange.' },
      { term: 'Exact solutions', detail: 'Couette and Poiseuille flow: error at rounding level, below 1e-10. Taylor-Green vortex from 32 to 256 cells: observed order 2.04, 2.01, 2.00.' },
      { term: 'Benchmarks', detail: 'Lid-driven cavity at Re 100 against Ghia, Ghia and Shin (1982): within 0.005 U at all 17 points from 64 cells on. Cylinder at Re 100, 40 cells per diameter, against Schäfer and Turek (1996): Strouhal number -0.4 %, mean drag +1.9 %, lift amplitude +1.8 %.' },
      { term: 'Throughput', detail: '24.9 million cell updates per second on one thread and 32.1 on two, for 1024 x 512 cells on an Intel Xeon at 2.3 GHz with GCC 13.3.' },
    ],
    contribution: ['Published under my GitHub account. The plan in the repository lists nine phases; phases 1 and 2 are done.', 'A review by someone who did not write it is listed in the plan and has not started.'],
    limitations: [
      'No interface yet: there is nothing to interact with, only the solver and its results.',
      'At 20 cells per diameter the Re 100 errors are larger: mean drag +5.1 %, lift amplitude +9 %. Bodies are staircases of cells, and the forces show it.',
      'Weakly compressible, with no turbulence model. A 2D flow at high Reynolds number is not a model of a real one.',
      'Not for design decisions. This is a teaching and research tool.',
    ],
    shots: [
      { file: 'aero-wake.webp', alt: 'Colour map of vorticity behind a cylinder: alternating red and blue vortices shed downstream in a regular street.', caption: 'Computed vorticity at the end of the Re = 100 benchmark run. A field from the solver, taken from the repository.' },
      { file: 'aero-forces.webp', alt: 'Chart of lift and drag coefficients on the cylinder over time, settling into a regular oscillation.', caption: 'Lift and drag on the cylinder, from the stored validation results.' },
      { file: 'aero-cavity.webp', alt: 'Velocity along the centre lines of a lid-driven cavity, computed points lying on the reference points of Ghia, Ghia and Shin.', caption: 'Lid-driven cavity at Re 100 against Ghia, Ghia and Shin (1982).' },
      { file: 'aero-convergence.webp', alt: 'Log-log plot of error against grid size for the Taylor-Green vortex, falling with slope two.', caption: 'Taylor-Green vortex: error against resolution, second order.' },
    ],
    docs: [
      { label: 'Validation', href: `${gh}/aero/blob/main/docs/validation.md` },
      { label: 'Plan and phases', href: `${gh}/aero/blob/main/docs/plan.md` },
      { label: 'Architecture', href: `${gh}/aero/blob/main/docs/architecture.md` },
      { label: 'Lattice Boltzmann method notes', href: `${gh}/aero/blob/main/docs/numerical-methods/lattice-boltzmann.md` },
    ],
  },
  {
    slug: 'buildscope',
    legacy: 'buildscope',
    name: 'BuildScope',
    title: 'BuildScope: a CI runner that explains its own history',
    kind: 'Developer infrastructure',
    period: 'October to November 2026',
    year: '2026',
    team: 'Solo project, released as v0.1.0',
    line: 'A CI runner for your own machine that finds the commit that broke the build.',
    summary:
      'BuildScope runs CI pipelines on your own machine and keeps every attempt, test result and benchmark sample. From that history it answers the questions CI dashboards leave to you: which commit broke the build, which tests are flaky rather than broken, and which stage got slower and by how much.',
    stack: ['Python', 'FastAPI', 'SQLAlchemy', 'SQLite', 'JavaScript', 'C++20'],
    repo: `${gh}/buildscope-ai`,
    model: 'buildscope',
    modelNote: 'Six pipeline stages in front of the run matrix. The amber row is a stage that keeps failing.',
    flagship: true,
    cover: 'buildscope-dashboard.webp',
    glance: [{ label: 'pytest cases passing', value: '706' }, { label: 'Merged pull requests', value: '25' }, { label: 'Holdout ROC AUC', value: '0.84' }],
    tone: ['#06182e', '#155e8f', '#7fd4ff'],
    metrics: [
      { value: '706', label: 'pytest cases passing, 15 skipped' },
      { value: '25', label: 'merged pull requests' },
      { value: '0.84', label: 'holdout ROC AUC of the failure model, up from 0.10' },
      { value: '2', label: 'operating systems in CI: Ubuntu and macOS' },
    ],
    evidence: { when: 'Tested 28 Nov 2026', what: 'pytest: 706 passed, 15 skipped, in 1 min 18 s on Linux with Python 3.13' },
    contribution: [
      'Solo project: 25 merged pull requests, released as v0.1.0 on 7 November 2026.',
      'The pull request descriptions record each problem, the change and how it was tested.',
    ],
    docs: [
      { label: 'Architecture', href: `${gh}/buildscope-ai/blob/main/docs/architecture.md` },
      { label: 'Pipelines', href: `${gh}/buildscope-ai/blob/main/docs/pipelines.md` },
      { label: 'Release guide', href: `${gh}/buildscope-ai/blob/main/docs/release.md` },
      { label: 'Security model', href: `${gh}/buildscope-ai/blob/main/SECURITY.md` },
      { label: 'Changelog', href: `${gh}/buildscope-ai/blob/main/CHANGELOG.md` },
    ],
  },
  {
    slug: 'construction-dashboard',
    legacy: 'construction',
    name: 'Construction Dashboard',
    title: 'Construction Analytics Dashboard',
    kind: 'Desktop analytics',
    period: 'September to October 2026',
    year: '2026',
    team: 'Solo project',
    line: 'A Qt6 desktop app that shows budget overruns and overdue work at a glance.',
    summary:
      'A Qt6 desktop app that turns raw construction data into four views, so a project manager can see budget overruns and overdue work at a glance. Every CSV import is checked row by row, and saved all or nothing, before it reaches the database.',
    stack: ['C++20', 'Qt6', 'SQLite', 'CMake', 'GoogleTest'],
    repo: `${gh}/Construction-dashboard`,
    model: 'construction',
    modelNote: 'A tower going up under a crane, with planned and actual bars in front.',
    flagship: false,
    cover: 'construction-overview.webp',
    glance: [{ label: 'GoogleTest cases', value: '25 / 25' }, { label: 'Lines of C++20', value: '4,600' }, { label: 'Views', value: '4' }],
    tone: ['#161018', '#7a4a2a', '#ffc46b'],
    metrics: [
      { value: '25 / 25', label: 'GoogleTest cases passed' },
      { value: '4,600', label: 'lines of C++20, tests included' },
      { value: '4', label: 'views: overview, costs, schedule, workforce and safety' },
    ],
    evidence: { when: 'Built and run 13 Nov 2026', what: 'CMake, Qt 6.4 and GoogleTest: 25 of 25 tests passed' },
    facts: [
      { term: 'Problem', detail: 'Cost, schedule, labour and safety records live in separate CSV exports, so an overrun or an overdue task is only found by reading rows.' },
      { term: 'Approach', detail: 'A layered design: Qt widgets on top, a service layer, analytics, and repositories that own every SQL statement. Database handles are released by RAII.' },
      { term: 'Data safety', detail: 'Each import validates headers, field counts, IDs, statuses and budgets, reports errors by row number and commits in one SQLite transaction or not at all.' },
      { term: 'Charts', detail: 'The budget chart is drawn by hand with QPainter. Tables sort and filter as you type.' },
      { term: 'CI', detail: 'Two GitHub Actions jobs: a strict-warnings build, and the full test suite again under AddressSanitizer and UndefinedBehaviorSanitizer.' },
    ],
    contribution: ['Solo project: designed, built and tested every component.'],
    limitations: [
      'The sample dataset is small and synthetic (one project, Tower A).',
      'CSV files are not imported automatically; only the formats the importer supports are accepted.',
    ],
    shots: [
      { file: 'construction-overview.webp', alt: 'Overview tab: budget 1,200,000, actual cost 175,000, 50 percent complete, one overdue task, 15.5 labour hours, and a budget versus actual chart.', caption: 'Overview, captured from the app running on Linux with its sample project, Tower A.' },
      { file: 'construction-costs.webp', alt: 'Costs tab: costs by category chart, a search box and a table of cost entries.', caption: 'Costs by category, with search.' },
      { file: 'construction-schedule.webp', alt: 'Schedule tab: actual versus planned progress, task status, and a task table flagging an overdue task.', caption: 'Schedule, with the overdue task flagged.' },
      { file: 'construction-workforce.webp', alt: 'Workforce and Safety tab: 15.5 recorded labour hours, work logs and one recorded safety incident.', caption: 'Workforce and safety.' },
    ],
    docs: [{ label: 'README and architecture', href: `${gh}/Construction-dashboard#readme` }],
  },
  {
    slug: 'data-platform',
    legacy: 'platform',
    name: 'Data Platform',
    title: 'Operational Data Platform and Log Analyzer',
    kind: 'Backend and operations',
    period: 'July to August 2026',
    year: '2026',
    team: 'Solo project',
    line: 'A Flask and PostgreSQL API deployed like a production service, plus a log analyzer that flags attacks.',
    summary:
      'A Flask and PostgreSQL API deployed the way production services are: behind Nginx with systemd or in Docker Compose, with health checks and Prometheus metrics for Grafana. Beside it sits a command-line analyzer that reads server logs, reports error rates and flags attacks such as SQL injection and path traversal.',
    stack: ['Python', 'Flask', 'SQLAlchemy', 'PostgreSQL', 'Docker', 'Nginx', 'Prometheus', 'Grafana'],
    repo: `${gh}/Flask-service`,
    model: 'platform',
    modelNote: 'Requests flowing from the API to the database, a live graph, and a scanner flagging lines in the access log.',
    flagship: false,
    cover: 'platform-traffic.webp',
    glance: [{ label: 'Log lines per second', value: '61,673' }, { label: 'pytest cases', value: '38' }, { label: 'Coverage', value: '93 %' }],
    tone: ['#0d0b33', '#4a36b0', '#b9a6ff'],
    metrics: [
      { value: '61,673', label: 'log lines analysed per second' },
      { value: '38', label: 'pytest cases at 93% coverage' },
      { value: '4', label: 'CI jobs: lint, types, tests, coverage' },
    ],
    evidence: { when: 'Benchmarked 13 Nov 2026', what: '1,000,000 generated log lines (96.77 MiB) analysed in 16.2 s' },
    facts: [
      { term: 'Problem', detail: 'A tutorial API runs on a development server. This one had to survive the things production adds: a proxy, a service manager, a real database, health checks and alerting.' },
      { term: 'Service', detail: 'CRUD endpoints with input validation and structured JSON errors, a health endpoint that checks the database, and an unprivileged service user.' },
      { term: 'Operations', detail: 'Prometheus scrapes the API, Node Exporter and itself, and evaluates four alert rules: down, not ready, high error rate and high latency.' },
      { term: 'Analyzer', detail: 'Reads Nginx and Apache access logs and writes text, JSON or CSV reports with error rates and flagged requests.' },
    ],
    contribution: ['Solo project.'],
    limitations: ['The benchmark uses generated log lines, not production traffic.', 'The coverage job fails below 80%; the measured figure is for app.py.'],
    shots: [
      { file: 'platform-traffic.webp', alt: 'Prometheus graph of requests per second by status code over nine minutes of mixed traffic: mostly 200s peaking near 7 per second, with smaller lines for 201, 400, 404 and 415.', caption: 'Prometheus scraping the API behind Nginx with PostgreSQL, under nine minutes of mixed traffic.' },
      { file: 'platform-api.webp', alt: 'Terminal session through Nginx: the health check returns database connected, an item is created, empty and non-JSON input get 400 and 415, a missing item gets 404, and the request counters appear on the metrics endpoint.', caption: 'An API session through Nginx, with validation errors and the request counters.', dark: true },
      { file: 'platform-alerts.webp', alt: 'Prometheus alerts page: the four application alert rules, service down, not ready, high error rate and high latency, all inactive.', caption: 'The four alert rules: down, not ready, high error rate, high latency.' },
      { file: 'platform-report.webp', alt: 'Log analyzer report on the Nginx access log: 3,239 requests, 8.43 percent errors, and six flagged requests for path traversal, a .env probe, SQL injection, a scanner user agent and XSS.', caption: 'The analyzer’s report on that run’s access log, with six flagged requests.', dark: true },
    ],
    docs: [{ label: 'README and deployment guide', href: `${gh}/Flask-service#readme` }],
  },
  {
    slug: 'stair-robot',
    legacy: 'robot',
    name: 'Stair-Climbing Robot',
    title: 'Stair-Climbing Robot',
    kind: 'Robotics',
    period: 'December 2025',
    year: '2025',
    team: 'ENSC 100 team',
    line: 'A Raspberry Pi robot our team built to climb stairs. I helped assemble it and wrote its C++.',
    summary:
      'A robot our ENSC 100 team built to climb stairs, with its motors driven by a Raspberry Pi. I helped assemble it and wrote the C++ code that runs on the Pi.',
    stack: ['C++', 'Raspberry Pi', 'Motors', 'Wooden frame and leg linkage'],
    model: 'robot',
    modelNote: 'Our robot’s wooden deck and three-armed wheel linkage, climbing forever.',
    flagship: false,
    cover: 'stair-robot-poster.jpg',
    glance: [{ label: 'Course', value: 'ENSC 100' }, { label: 'Controller', value: 'Raspberry Pi' }, { label: 'Built', value: 'Dec 2025' }],
    tone: ['#071c1a', '#1f6f5f', '#9ff0d0'],
    metrics: [],
    contribution: ['Team project. My part: assembly and the Raspberry Pi code.'],
    limitations: ['The code is not in a public repository.'],
  },
  {
    slug: 'virus-exe',
    legacy: 'virus',
    name: 'Virus.exe',
    title: 'Virus.exe',
    kind: 'Card game',
    period: 'Fall 2026',
    year: '2026',
    team: 'ENSC 251 team of four',
    line: 'A two-player strategy card game in C++ where each suit attacks one part of a computer.',
    summary:
      'A two-player strategy card game for Software Design and Analysis for Engineers. Each player defends a computer made of four parts, CPU, memory, network and storage, and each suit of an ordinary 52-card deck targets one of them. Number cards deal damage, face cards make repairs and an ace raises a shield for one turn.',
    stack: ['C++', 'Object-oriented design'],
    repo: `${gh}/virus-exe`,
    model: 'virus',
    modelNote: 'The four parts each player defends, with health bars sized by the rules, a hand of cards and an ace’s shield.',
    flagship: false,
    cover: 'virus-turn.webp',
    glance: [{ label: 'Team', value: '4 people' }, { label: 'Deck', value: '52 cards' }, { label: 'Parts to defend', value: '4' }],
    tone: ['#1a0a24', '#7a2a68', '#ff9ac6'],
    metrics: [],
    facts: [
      { term: 'Rules', detail: 'Each turn starts with a draw. Take down all four of the other player’s parts to win; once the deck and both hands are used up, the computer with the most health left wins.' },
      { term: 'Fairness', detail: 'The win check runs after both players have moved, so both always get the same number of turns.' },
      { term: 'Status', detail: 'Playable in the terminal. The team joined the classes into one build in November, and a game takes about four minutes.' },
    ],
    contribution: [
      'Team of four. The repository’s README lists who wrote each class.',
      'My part: proposed the concept and rules, designed the class model, and wrote the Game class (turns, auto draw, card targeting, round-based win check) and the GameUI text interface.',
    ],
    shots: [
      { file: 'virus-turn.webp', alt: 'Terminal output of one turn: Player 2’s system and the enemy system with each part’s suit and health, the card just drawn, five cards in hand with what each would do, and an attack that takes the enemy’s storage from 15 to 11.', caption: 'One turn: both systems, the card just drawn, what each card in hand would do, then an attack.', dark: true },
      { file: 'virus-end.webp', alt: 'Terminal output at the end of a game: final health of both systems and the winner.', caption: 'The end of a game.', dark: true },
    ],
    docs: [{ label: 'README with rules and class ownership', href: `${gh}/virus-exe#readme` }],
  },
];

export const bySlug = (slug: string): Project => {
  const found = projects.find((project) => project.slug === slug);
  if (!found) throw new Error(`Unknown project: ${slug}`);
  return found;
};
