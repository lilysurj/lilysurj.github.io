// Entries on the projects page. Add a project by adding an object to one of these lists.
export type Project = { name: string; tags: string[]; blurb: string; stack?: string; links: { label: string; href: string }[] };

export const STARTUPS: Project[] = [
  {
    name: 'andy',
    tags: ['e-commerce', 'personalization', 'fashion'],
    blurb:
      "a personal shopper for people who know their taste but don't have time to dig for it. andy builds a taste profile from your pinterest boards and gives you a short set of picks, each with a reason, instead of an endless scroll. i'm a co-founder on a three-person team and lead front end and brand. we're currently beta testing with about 15 people, with around 50 on the waitlist.",
    stack: 'supabase, vercel, posthog, pinterest api, stripe',
    links: [{ label: 'site', href: 'https://www.shopandy.app/' }],
  },
];

export const RESEARCH: Project[] = [
  {
    name: 'secure memory',
    tags: ['computer architecture', 'memory security'],
    blurb:
      "CXL lets servers pool memory across machines, but encrypting and verifying data in far memory adds latency to every access. i'm studying placement policies that decide which data lives in local vs. CXL memory to shrink that overhead. i run experiments in the gem5 simulator on SPEC CPU2017 benchmarks at pomona's computer architecture lab with prof. samuel thomas.",
    stack: 'gem5, SPEC CPU2017',
    links: [{ label: 'lab', href: 'https://pomona-pcal.github.io/' }],
  },
  {
    name: 'survivor nlp',
    tags: ['nlp', 'statistics'],
    blurb:
      "i led a four-person team at cmc's stats lab studying how survivor players talk in confessionals. we started inductively, running n-gram counts, tf-idf, and word co-occurrence over about 900 confessionals from six seasons to see what players actually talk about. from that we built weighted keyword lexicons for eight themes, including strategic threat, trust and betrayal, and group belonging, and scored every confessional. we then correlated each player's average scores with how long they lasted in their season, and compared seasons where tribes were split by race, age, or gender against standard ones. talking about strategic threats had the strongest link to lasting longer.",
    stack: 'python, pandas, scikit-learn, matplotlib',
    links: [{ label: 'lab', href: 'https://www.statslabatcmc.com/' }],
  },
];

export const HACKATHONS: Project[] = [
  {
    name: 'prana',
    tags: ['multi-agent', 'voice ai', 'healthcare'],
    blurb:
      "a voice-first healthcare triage app for people navigating the us system in english, spanish, or mandarin. a gpt-4o-mini router assigns an urgency level and care path with cost ranges for insured and uninsured patients. nine fetch.ai agents then search pharmacies and clinics and rank options under budget. sessions are keyed to a world id nullifier hash, so users stay anonymous. we built it at la hacks 2026.",
    stack: 'next.js, fastapi, sqlite, fetch.ai uagents, livekit, deepgram, elevenlabs, world id, browseruse, stripe',
    links: [
      { label: 'github', href: 'https://github.com/aidanchen00/la_hacks' },
      { label: 'demo', href: 'https://youtu.be/2k9k6ddk0Dg' },
      { label: 'devpost', href: 'https://devpost.com/software/prana-29zosj' },
    ],
  },
  {
    name: 'walkwise',
    tags: ['geospatial', 'public safety'],
    blurb:
      "a walking router for los angeles that ranks routes by safety. it pulls three mapbox routes and scores each from 0 to 100, weighting three years of lapd incidents within 150m of the path (70%) and street light density from 222,000 city records (30%), with a boost for live foot traffic. walk with me shares your location with a trusted contact and alerts them if you leave the route or don't arrive. we built it at the claremont accelathon and won best technical product.",
    stack: 'react, vite, express, mapbox gl js, mapbox directions + geocoding, la open data (lapd crime + street lights), besttime, claude haiku 4.5',
    links: [{ label: 'github', href: 'https://github.com/kavyaummethala/WalkWise' }],
  },
];
