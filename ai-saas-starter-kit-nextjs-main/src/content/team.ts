export type Founder = {
  name: string;
  short: string;
  role: string;
  title: string;
  email: string;
  image: string;
  linkedin: string;
  bio: string;
};

/**
 * DRAFT BIOS: the `bio` lines below were written from each job title only.
 * Replace them with real ones before launch.
 */
export const founders: Founder[] = [
  {
    name: 'Muhammad Raahim',
    short: 'Raahim',
    role: 'CEO',
    title: 'Chief Executive Officer',
    email: 'raahim@nexvect.com',
    image: '/images/team/raahim.jpg',
    linkedin: 'https://www.linkedin.com/in/muhammad-raahim-080b84226',
    bio: 'Sets the direction for Nexvect and works with manufacturers to turn problems on the floor into pilots.',
  },
  {
    name: 'Muhammad Taha Zahid',
    short: 'Taha',
    role: 'COO',
    title: 'Chief Operating Officer',
    email: 'taha@nexvect.com',
    image: '/images/team/taha.jpg',
    linkedin: 'https://www.linkedin.com/in/tahazahid114',
    bio: 'Runs delivery and operations, from the first site survey to rollout across lines.',
  },
  {
    name: 'Muhammad Basil Saleem',
    short: 'Basil',
    role: 'CTO',
    title: 'Chief Technology Officer',
    email: 'basil@nexvect.com',
    image: '/images/team/basil.jpg',
    linkedin: 'https://www.linkedin.com/in/basil-saleem-889a3a229',
    bio: 'Leads engineering across the vision models, edge deployments and the platform behind them.',
  },
];
