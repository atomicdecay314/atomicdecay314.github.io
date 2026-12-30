import { dataProjects } from './project-data'

/** Where the site is published. Link previews need full addresses. */
export const siteUrl = 'https://atomicdecay314.github.io'

export const profile = {
  name: 'Akshay Chitre',
  initials: 'AC',
  status: 'Open to 2027 SWE / AI roles',
  /** `focus` is the part that glows in the hero. */
  headline: { lead: 'I build', focus: 'full-stack AI apps,', rest: 'from data model to deployment' },
  subheadline:
    'As an AI/ML Engineer Intern at Quandle Labs, I built and deployed two: a medical history tool for doctors and a booking assistant for dental clinics. I’m a final-year BTech CSE student at Manipal University Jaipur, Class\u00a0of\u00a02027.',
  location: 'Mumbai / Jaipur, India',
  email: 'akshayrchitre@gmail.com',
  github: 'https://github.com/atomicdecay314',
  linkedin: 'https://www.linkedin.com/in/akshayrchitre',
  resume: '/Akshay_Chitre_Resume.pdf',
}

export const contact = {
  title: 'Get in touch',
  body: 'I’m looking for software engineering and AI roles starting in 2027. Email me about a role, a project or anything on this page.',
}

export const bio = [
  'I was the primary engineer on two internship apps, MediTrace and Apex Dental Scheduler. Both have FastAPI backends, SQL databases and JavaScript frontends.',
  'In Apex, Gemini reads the booking request, and ordinary code works out which doctor, room and time are free. In MediTrace, every event keeps its source text, and conflicting doses or dates are flagged for a doctor to settle.',
  'Outside the internship, I’ve worked on satellite land cover mapping, option pricing and F1 race prediction.',
]

export const stack = [
  { group: 'AI & ML', items: ['Gemini', 'Groq Whisper', 'scikit-learn', 'XGBoost', 'Claude Code'] },
  { group: 'Backend & Data', items: ['Python', 'FastAPI', 'SQL', 'SQLAlchemy', 'Pydantic', 'uv'] },
  { group: 'Systems & Web', items: ['JavaScript', 'React / Next.js', 'Render', 'Docker', 'Git', 'Linux (Fedora / Hyprland)'] },
]

export type Project = {
  id: string
  title: string
  description: string
  /** One line for the project wheel; the description is used when missing. */
  tagline?: string
  tags: string[]
  github?: string
  live?: string
  /** What a visitor should know before looking for the demo or the code. */
  access?: string
  screenshots?: { src: string; preview: string; alt: string; caption: string; width: number; height: number }[]
  flagship?: boolean
  /** Everything below the opening of the project's own page. */
  study: {
    summary: string
    /** How it works, in order. Sits beside the project's diagram. */
    steps: string[]
    sections: { heading: string; points: string[] }[]
    role?: { position: string; company: string; period: string }
    context?: string
    /** The limits: sample data, private demos and so on. */
    note?: string
  }
}

// Projects from data.json are spread in below; edit that file to change them.
export const projects: Project[] = [
  ...dataProjects,
  {
    id: 'quantsim-pro',
    title: 'QuantSim Pro',
    tagline: 'Prices options by simulation, then checks the results against exact formulas.',
    description:
      'Full-stack quantitative finance simulator: GBM and Merton Jump Diffusion option pricing, Black-Scholes Greeks, and a Random Forest volatility model, backed by correctness tests for put-call parity.',
    tags: ['Python', 'FastAPI', 'React', 'scikit-learn'],
    github: 'https://github.com/atomicdecay314/MonteCarloSim-PPL-',
    screenshots: [
      {
        src: '/projects/quantsim-1.png',
        preview: '/projects/quantsim-1.webp',
        alt: 'QuantSim Pro showing simulated SPY price paths in 3D, white for geometric Brownian motion and orange for the Merton jump model, crossing a green plane marking the strike price.',
        caption: 'Simulated price paths for SPY over one year. The green plane is the strike price.',
        width: 1920,
        height: 1200,
      },
      {
        src: '/projects/quantsim-2.png',
        preview: '/projects/quantsim-2.webp',
        alt: 'QuantSim Pro pricing dashboard comparing call and put prices from two Monte Carlo simulations, Black-Scholes and the Merton formula, with a convergence chart and a sensitivity table.',
        caption: 'With 5,000 paths, the simulated call price is $79.23. Black-Scholes gives $79.36.',
        width: 1920,
        height: 1200,
      },
      {
        src: '/projects/quantsim-3.png',
        preview: '/projects/quantsim-3.webp',
        alt: 'QuantSim Pro Greeks page with four charts comparing Black-Scholes and Monte Carlo values for delta, gamma, vega and theta across a range of spot prices.',
        caption: 'The Greeks from Black-Scholes (yellow) and from simulation (blue). Gamma is the noisiest to simulate.',
        width: 1920,
        height: 1200,
      },
    ],
    study: {
      summary:
        'QuantSim Pro prices European options by Monte Carlo simulation and checks each result against a formula. The standard model should converge to the Black-Scholes price. Merton Jump Diffusion adds the sudden crashes that model leaves out, and has its own formula to check against.',
      steps: [
        'Simulate price paths with geometric Brownian motion or Merton jumps',
        'Average the payoffs and discount them back to today',
        'Compare the result with the Black-Scholes or Merton formula',
        'Calculate the Greeks, and predict volatility with a Random Forest',
      ],
      sections: [
        {
          heading: 'How it’s checked',
          points: ['An integrity test script covers put-call parity, the Greeks, jump direction and Monte Carlo convergence.'],
        },
      ],
    },
  },
  {
    id: 'f1-predictor',
    title: 'F1 Lap Time & Race Outcome Predictor',
    tagline: 'Predicts how long a lap will take, then which of five finishing groups a driver lands in.',
    description:
      'Two-stage ML pipeline on 2024 Formula 1 timing data. XGBoost predicts lap times with an R² of 0.92, and a BiLSTM predicts which of five finishing groups a driver lands in with about 80% accuracy, against a 20% random baseline.',
    tags: ['Python', 'XGBoost', 'BiLSTM', 'pandas'],
    github: 'https://github.com/atomicdecay314/f1-lap-prediction',
    study: {
      summary:
        'Two models run in sequence. The first predicts how long a lap should take. The second reads a driver’s race lap by lap, including how far each lap was from that prediction, and picks one of five finishing groups.',
      steps: [
        'Load 2024 timing data from FastF1',
        'Predict each lap time from tyres, fuel load, driver, team, circuit and weather with XGBoost',
        'Feed those predictions and their errors into a two-layer bidirectional LSTM',
        'Pick a finishing group, from P1 to P4 down to P17 to P20',
      ],
      sections: [
        {
          heading: 'Results',
          points: [
            'Lap time: R² of 0.92 and a mean error of 1.13 s, tested on a 10,457-lap dataset with an 80/20 split',
            'Finishing group: 74 of 93 correct (about 80%), against a 20% random baseline',
            '92 of 93 predictions were within one group of the right answer',
          ],
        },
      ],
    },
  },
]

export type TimelineItem = {
  id: string
  kind: 'work' | 'competition' | 'education'
  title: string
  org: string
  meta: string
  date: string
  points: string[]
}

export const timeline: TimelineItem[] = [
  {
    id: 'internship',
    kind: 'work',
    title: 'AI/ML Engineer Intern',
    org: 'Quandle Labs Limited (Choppr)',
    meta: 'Mumbai, India',
    date: 'May to July 2026',
    points: [
      'Primary engineer on two full-stack apps, from data modelling to deployment on Render, using FastAPI, SQL, REST APIs and JavaScript.',
      'Built MediTrace, an AI patient-intake agent that turns interviews and uploaded documents into a structured medical history with conflicts flagged.',
      'Built Apex Dental Scheduler, a chat-based booking assistant that finds the right doctor, room and time.',
      'Audited and fixed four critical production bugs (non-atomic reschedules, timezone misalignment, unauthenticated destructive endpoints, duplicate patients), then redesigned the data model behind them.',
    ],
  },
  {
    id: 'hackathons',
    kind: 'competition',
    title: 'Hackathons & Competitions',
    org: 'National-level',
    meta: 'India',
    date: '2026',
    points: ['HackWithInfy 2026', 'Adobe University Hackathon 2026', 'TVS Credit E.P.I.C 8.0'],
  },
  {
    id: 'btech',
    kind: 'education',
    title: 'BTech in Computer Science & Engineering',
    org: 'Manipal University Jaipur',
    meta: 'Jaipur, India',
    date: 'Expected 2027',
    points: ['Coursework: Machine Learning, NLP, Computer Vision, Digital Forensics & Cyber Crimes.'],
  },
]

export const sections = [
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]

/** The order used by the wheel, the grid and each page's "next project" link. The internship apps lead. */
export const orderedProjects = [...projects].sort((a, b) => Number(Boolean(b.flagship)) - Number(Boolean(a.flagship)))

export const projectPath = (id: string) => `/projects/${id}`
