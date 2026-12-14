/**
 * LPF 2027 programme — the single source for the Programme page.
 *
 * HOW TO COMPLETE A SESSION
 * Edit the session below, then bump PROGRAMME_LAST_UPDATED. The page labels
 * every gap from these values, so no template change is needed:
 *   - registration: 'soon'      → "Registration opening soon"
 *     registration: { url }     → a Register button
 *   - description: 'tba'        → "Details to be announced"
 *   - speakers: 'tba'           → "Speakers to be announced"
 *   - speakersMore: 'tba'       → "More speakers to be announced" after the names
 *   - lineup: 'tba'             → "Full line-up to be announced"
 *   - hostedByTbc: [...]        → each name followed by "(to be confirmed)";
 *                                 once confirmed, move the names into hostedBy
 *                                 and add the organisation id to hosts
 *
 * Speakers are objects: { name, role?, organisation? }. Fill in role and
 * organisation when known; the page then prints "Name, Role, Organisation".
 *
 * `hosts` lists the ids of the confirmed host organisations (see
 * organisations.ts). It only drives the logo row: the visible host name is
 * always the `hostedBy` text. Organisations that are only mentioned in a
 * bracket or a description do not go in `hosts`.
 *
 * This repository is public. Never paste internal notes, working drafts or
 * email addresses here, not even in a comment.
 *
 * Copy is verbatim from the programme document. Strings may contain inline
 * HTML (<em>, <a>) and are rendered with set:html.
 */

/** Shown on the page as "Last updated". Bump it whenever a session changes. */
export const PROGRAMME_LAST_UPDATED = '2026-12-14';

/**
 * What the pages print for each session (team decision of 2 December 2026).
 * The data below is untouched: these switches only hide it.
 *   speakers      false → no speaker names and no "Speakers to be announced"
 *                 labels. Set to true in January when the line-ups are known.
 *   sessionLogos  false → no host logos on a session. The hosts of the online
 *                 sessions are shown once, in the wall under the online
 *                 programme (see onlineHostLogos in src/lib/programme.ts).
 */
export const PROGRAMME_DISPLAY = { speakers: false, sessionLogos: false };

export type ProgrammeFormat = 'in-person' | 'online';

export type ProgrammeDay = {
  id: string;
  format: ProgrammeFormat;
  /** ISO date, Paris. */
  date: string;
  /** The day's theme, as written in the programme document. */
  title: string;
  /** A day with no public schedule shows this notice instead of sessions. */
  notice?: string;
};

export type Registration =
  /** A live registration link. `note` qualifies it, e.g. "By application". */
  | { url: string; note?: string }
  /** Link not received yet. */
  | 'soon'
  /** Nothing to register for (in-person, by invitation). */
  | 'none';

export type Speaker = { name: string; role?: string; organisation?: string };

export type ProgrammeSession = {
  /** URL fragment for the session: /programme/#<id>. Do not change once shared. */
  id: string;
  day: string;
  /** 'HH:MM', Paris time (CET, UTC+1). */
  start: string;
  end: string;
  kind: 'session' | 'break';
  /** Shared heading for sessions that form one slot, e.g. "Parallel workshops". */
  slot?: string;
  /** Short prefix inside a slot, e.g. "Workshop 1". */
  label?: string;
  title: string;
  /** Text that follows "Hosted by". Inline HTML allowed. */
  hostedBy?: string;
  /** Co-hosts still to be confirmed. Text only: no logo until confirmed. */
  hostedByTbc?: string[];
  /** Ids of the confirmed host organisations (organisations.ts), in host-line order. */
  hosts?: string[];
  /** Paragraphs (inline HTML allowed), or 'tba' when no public copy exists yet. */
  description?: string[] | 'tba';
  /** Omit when the session lists no speakers; 'tba' when they are pending. */
  speakers?: Speaker[] | 'tba';
  /** 'tba' when the listed speakers are confirmed and more names are expected. */
  speakersMore?: 'tba';
  /** 'tba' when the description is only a summary of a line-up still to come. */
  lineup?: 'tba';
  registration: Registration;
  /** Short practical notes, e.g. "Up to 100 participants". */
  notes?: string[];
  /** Extra links given by the host. */
  links?: { label: string; url: string }[];
  /** A second item inside the same time slot. 'tba' → "Details to be announced". */
  also?: { title: string; description: string[] | 'tba' }[];
};

export const VENUE = {
  name: 'Learning Planet Institute',
  address: '8 bis rue Charles V, 75004 Paris',
} as const;

export const days: ProgrammeDay[] = [
  { id: 'mon-25', format: 'in-person', date: '2027-01-25', title: 'High-level opening day' },
  {
    id: 'tue-26',
    format: 'in-person',
    date: '2027-01-26',
    title: 'Working sessions with key partners',
    notice: 'Participants will be contacted directly.',
  },
  { id: 'wed-27', format: 'online', date: '2027-01-27', title: 'Hope, peace and kindness' },
  {
    id: 'thu-28',
    format: 'online',
    date: '2027-01-28',
    title: 'Purpose of learning and human flourishing',
  },
  { id: 'fri-29', format: 'online', date: '2027-01-29', title: 'Climate, AI and scaling impact' },
];

export const sessions: ProgrammeSession[] = [
  /* ---------------- Monday 25 January — in person ---------------- */
  {
    id: 'learning-morning',
    day: 'mon-25',
    start: '08:30',
    end: '10:00',
    kind: 'session',
    label: 'Learning Morning',
    title: 'Friction to Transformation: navigating conflicts as a learning organisation',
    description: [
      'Workplace conflict costs more than we think: employees and managers spend <a href="https://www.themyersbriggs.com/en-us/access-resources/news-press/time-spent-on-workplace-conflict-has-doubled-since-2008" target="_blank" rel="noopener">4.3 hours a week</a> dealing with it, <a href="https://www.forbes.com/sites/edwardsegal/2022/04/12/why-more-than-25-of-surveyed-employees-resigned-because-of-their-coworkers-new-survey/" target="_blank" rel="noopener">over a quarter</a> have quit because of co-workers, and poor psychosocial environments cost <a href="https://www.ilo.org/sites/default/files/2026-04/SafeDay%202026%20report%20%28embargo%29.pdf" target="_blank" rel="noopener">1.37% of global GDP</a> each year. Yet, handled well, friction can become a driver of learning and transformation.',
      'Opening the Learning Planet Festival, this Learning Morning brings participants into interactive exchanges with business leaders, conflict resolution practitioners and researchers to explore how to transform conflicts into opportunities, limit the damage they cause, and build peace into the day-to-day life of organisations. Participants will leave with practical tools to prevent, address and learn from conflict in their own teams.',
    ],
    registration: 'none',
  },
  {
    id: 'workshop-mood-climate-action',
    day: 'mon-25',
    start: '10:30',
    end: '12:30',
    kind: 'session',
    slot: 'Parallel workshops',
    label: 'Workshop 1',
    title: 'In the MOOD for Climate Action: from concern to effective local projects, at scale',
    speakers: [{ name: 'Iryna Nikolayeva' }],
    description: [
      'Climate education raises awareness, yet youth feel worried and helpless. International reports point to local action as a way to build agency. How do you help thousands of students act locally at once? In the MOOD for Climate Action takes on that challenge.',
      'Learners start from what matters to them, build a grounding in climate science, learn to manage climate emotions and team up on a local project whose impact they estimate. AI tools help mentors scale personal reflection and project feedback. The programme has already reached thousands of young people worldwide.',
      'In this workshop, experience the method and explore how its tools could strengthen your educational programmes on climate change.',
    ],
    registration: 'none',
  },
  {
    id: 'workshop-mood-intergenerational-leadership',
    day: 'mon-25',
    start: '10:30',
    end: '12:30',
    kind: 'session',
    slot: 'Parallel workshops',
    label: 'Workshop 2',
    title: 'In the MOOD for Intergenerational Leadership',
    description: [
      'What kind of leadership does the present moment require? In the MOOD for Intergenerational Stewardship brings young people and decision-makers together to learn how to be not just the best leaders in the world, but leaders for the world.',
      'Participants start from what matters to them and explore a challenge as a system. Together they work out who is responsible for what and identify a meaningful next step within their own sphere of influence. The programme was developed by the Learning Planet Institute with the UN Youth Office, as a demonstrator for the future UN Youth Compass Academy.',
      'In this session, hear insights from the first demonstrator, held at the UN Youth Townhall in Heidelberg in December 2026, and share your ideas for what could come next.',
    ],
    registration: 'none',
  },
  {
    id: 'workshop-student-led-session',
    day: 'mon-25',
    start: '10:30',
    end: '12:30',
    kind: 'session',
    slot: 'Parallel workshops',
    label: 'Workshop 3',
    title: 'What do young people really want to talk about? A student-led unconference',
    description: [
      'In this two-hour, student-led unconference, the agenda is set in the room: young people and those who work with them decide together what to discuss. We start with a live word cloud, then form small groups around the topics that matter most to us, in learning, society and beyond: Where are education’s blind spots? Which strengths and ways of learning do our systems overlook? What do we learn outside formal education, and what helps us feel we belong? Each group turns its discussion into something to share, in the medium of its choice: a text, an artwork, a song or a short performance. We end by sharing what we made, what we would change and who could help.',
    ],
    registration: 'none',
  },
  {
    id: 'lunch',
    day: 'mon-25',
    start: '12:30',
    end: '14:00',
    kind: 'break',
    title: 'Lunch',
    registration: 'none',
  },
  {
    id: 'plenaries',
    day: 'mon-25',
    start: '14:00',
    end: '16:30',
    kind: 'session',
    title: 'Plenary sessions',
    description: [
      'The afternoon features three plenary sessions: the first explores the future of higher education, bringing in youth voices from around the world to share their expectations and vision for the future of education; the second, <em>From AI Adoption to Planetary Agency: Reimagining the University After AI</em>, examines how universities can move beyond adopting AI tools to help learners shape futures within planetary limits; and the third offers an update on the Learning Planet Academy, one year after its launch.',
    ],
    lineup: 'tba',
    registration: 'none',
  },
  {
    id: 'coffee-break',
    day: 'mon-25',
    start: '16:30',
    end: '17:00',
    kind: 'break',
    title: 'Coffee break',
    registration: 'none',
  },
  {
    // The id is the page anchor. It keeps its first name so links shared
    // before the title changed (3 December 2026 document) still work.
    id: 'launch-of-the-peace-coalition',
    day: 'mon-25',
    start: '17:00',
    end: '19:00',
    kind: 'session',
    title: 'Teaching Peace at Global Scale',
    description: [
      // FLAG: the programme document writes "Love Force Foundation" here and
      // "LoveForce Foundation" in the Nonflict session. Both kept as written.
      'Peace is possible. It is an active and daily choice at the individual, organisational and societal level that is iterative, intergenerational, and nonlinear. No single organisation can build it alone. This conviction brings together a global coalition of youth-serving and civil society organisations — World YMCA, IFRC, JA Worldwide, Love Force Foundation, Family Enterprise Foundation, Million Peacemakers, and Learning Planet Institute — with a shared goal of equipping 250 million young people to become peacebuilders by 2035. This session explores how this coalition will engage with participants from different sectors, organisations, and industries to achieve that goal collaboratively, building on a shared conviction: peace can be taught, coexistence can be learned, and the tipping point for a culture of positive peace may be far smaller than we imagine.',
    ],
    also: [{ title: 'Launch of the Learning Planet certification platform', description: 'tba' }],
    registration: 'none',
  },
  {
    id: 'cocktail-and-networking',
    day: 'mon-25',
    start: '19:00',
    end: '21:00',
    kind: 'break',
    title: 'Cocktail and networking',
    registration: 'none',
  },

  /* ---------------- Wednesday 27 January — online ---------------- */
  {
    // The id is the page anchor; it keeps its first name (see above).
    id: 'no-limits-to-hope',
    day: 'wed-27',
    start: '13:00',
    end: '14:00',
    kind: 'session',
    title:
      'Constellations of Hope: furthering the conversation on transformative education for hope',
    hostedBy: 'the Club of Rome and the Fifth Element',
    hosts: ['club-of-rome', 'fifth-element'],
    description: [
      'How does transformative education play out on the ground, and what does it actually involve?',
      'Join us for a session building on <a href="https://thefifthelement.earth/publication/constellations-of-hope/" target="_blank" rel="noopener"><em>Constellations of Hope</em></a>, the latest report of the Club of Rome. With 32 contributions from 92 contributors across five continents, the report brings together evidence of education that is already changing how people act.',
      'In this session, four of those contributors take the conversation further. They will share how different pedagogies bring transformative education to life in their own contexts, and explore how these lessons can feed into a wider international conversation about hope.',
      '<em>Constellations of Hope</em> is the first publication from <a href="https://thefifthelement.earth/activity/no-limits-to-hope/" target="_blank" rel="noopener">No Limits to Hope</a>, an initiative by <a href="https://thefifthelement.earth/" target="_blank" rel="noopener">The Fifth Element</a> and the <a href="https://weecnetwork.org/" target="_blank" rel="noopener">World Environmental Education Congress Network (WEEC)</a>.',
    ],
    registration: {
      url: 'https://us02web.zoom.us/webinar/register/WN_DLookxajReytsZw7cnVy9w#/registration',
    },
  },
  {
    id: 'nonflict',
    day: 'wed-27',
    start: '14:30',
    end: '17:00',
    kind: 'session',
    title: 'Nonflict: The Art of Everyday Peacemaking',
    // FLAG: "LoveForce Foundation" here, "Love Force Foundation" on Monday. Both kept as written.
    hostedBy:
      'Million Peacemakers, as part of the Peace Coalition (bringing together the IFRC, JA Worldwide, the Learning Planet Institute, the LoveForce Foundation, Million Peacemakers and YMCA)',
    // Hosts only: the coalition members named in the bracket get no logo.
    hosts: ['million-peacemakers'],
    speakers: [{ name: 'Jonathan Moyal' }, { name: 'Stephen Hecht' }],
    description: [
      'Conflict is not the problem. How we handle it is. Nonflict is a practical method, developed by Dr Amir Kfir and Stephen Hecht, for turning disagreement into shared understanding at home, at work and in communities.',
      'In this live, interactive session, participants learn its core steps, practise them on situations from their own lives and leave with tools they can use right away. Participants receive a certificate of completion. No prior experience needed.',
    ],
    registration: { url: 'https://us02web.zoom.us/meeting/register/_1AflSxaQFibf3pMe8f1eA' },
  },
  {
    id: 'no-one-is-coming-to-save-us',
    day: 'wed-27',
    start: '16:00',
    end: '17:30',
    kind: 'session',
    title: 'No-one is coming to rescue us! Youth leadership in transforming education',
    hostedBy: 'the Global Student Forum, the Learning Planet Institute and Teach For All',
    description: [
      'Young people are taking to the streets worldwide. They are aware of the impact that climate change and AI will have on their future. They understand that doing well at school no longer guarantees them a good life. And they no longer trust that the generations who hold power have the solutions.',
      'In this session, we’ll hear from the young leaders around the world who are taking matters into their own hands to demand new systems of support that will enable them to develop as a generation who can shape a fairer and more sustainable future for themselves and all of us.',
      'What are the systems that young people desire? What is their role in transforming those systems? What can others across our sector do to support?',
    ],
    hosts: ['global-student-forum', 'learning-planet-institute', 'teach-for-all'],
    speakers: [{ name: 'Alex Beard' }, { name: 'Franco Mosso' }, { name: 'Jacob Blasius' }],
    registration: { url: 'https://luma.com/npuawsik' },
  },
  {
    id: 'global-kindness-season-wrap-up',
    day: 'wed-27',
    start: '17:00',
    end: '18:00',
    kind: 'session',
    title: 'Global Kindness Season Wrap-Up',
    hostedBy: 'Pass Kindness Forward',
    hosts: ['pass-kindness-forward'],
    description: [
      'Join us to celebrate the final week of Global Kindness Season, a 92-day campaign led by Pass Kindness Forward, to inspire one billion acts of kindness between 1 November 2026 and 31 January 2027. This season, the Learning Planet Festival joined forces with the campaign and invited partners and networks across the Learning Planet community to take part, bringing kindness into their schools, organisations and communities.',
      'In this session, ambassadors from around the world will share stories of kindness from their communities, and you will meet the young people, artists and leaders working towards a more loving, compassionate and kind world.',
    ],
    registration: { url: 'https://us06web.zoom.us/meeting/register/5t2_iBKyQ0OGpUHCOrifVw#/' },
  },

  /* ---------------- Thursday 28 January — online ---------------- */
  {
    id: 'equip-learners-to-shape-a-better-future',
    day: 'thu-28',
    start: '11:00',
    end: '12:00',
    kind: 'session',
    title: 'What will it take to equip learners to shape a better future?',
    hostedBy: 'the Reshaping Education Steering Group, coordinated by Salzburg Global',
    hosts: ['salzburg-global'],
    speakers: [{ name: 'Dominic Regester' }],
    speakersMore: 'tba',
    description: [
      'Education is the core driver of progress on climate, health, economic resilience and social cohesion. The education our children receive is predictive of the world we will live in. So what will it take to equip students to shape a better future? What role do all of us, including students, play, right now, to ensure that the next generation has the skills not only to navigate the world but to change it fundamentally for the better?',
    ],
    registration: { url: 'https://us02web.zoom.us/meeting/register/OLtFBs3RT3ixqWm_IIlrXw' },
  },
  {
    id: 'education-for-human-flourishing',
    day: 'thu-28',
    start: '14:00',
    end: '15:00',
    kind: 'session',
    title: 'Strong Foundations or Flourishing Lives? Why Education Doesn’t Have to Choose',
    hostedBy:
      'members of the OECD Education for Human Flourishing coalition, including Cambridge, HundrED, the International Baccalaureate, the Learning Planet Institute, the OECD, Salzburg Global and Teach For All',
    hosts: [
      'cambridge',
      'hundred',
      'international-baccalaureate',
      'learning-planet-institute',
      'oecd',
      'salzburg-global',
      'teach-for-all',
    ],
    speakers: [{ name: 'Yuri Belfali' }],
    description: [
      'Yuri Belfali, the OECD’s Head of Early Childhood and Schools, shares PISA lessons that reach further than expected. PISA now looks beyond academic scores, to curiosity, empathy and digital problem solving.',
      'In PISA 2025, reading and maths hit their lowest OECD average, and students grew less curious. Some call for a return to basics, but PISA suggests social and emotional skills <em>strengthen</em> reading and maths rather than <em>compete</em> with them. Literacy and numeracy alone are insufficient in the world of AI, as the growing movement for education for human flourishing recognises.',
      'UN representatives widen the lens to learning to live well within the planet’s limits. In PISA 2025, 62% of students also prioritised protecting the environment through their future work.',
    ],
    registration: { url: 'https://us06web.zoom.us/meeting/register/o-TMaqKzSimyjsfzMw_FsA' },
  },
  {
    id: 'flourishing-in-adversity',
    day: 'thu-28',
    start: '15:15',
    end: '16:30',
    kind: 'session',
    title: 'Flourishing in Adversity: Reimagining Learning Ecosystems in the Age of AI',
    hostedBy: 'Dream a Dream and the Learning Planet Institute, with Deeply Human and JanAI',
    hosts: ['dream-a-dream', 'learning-planet-institute', 'deeply-human', 'janai'],
    speakers: [
      { name: 'Sreehari Ravindranath' },
      { name: 'Madan Padaki' },
      { name: 'Iliana Grosse-Buening' },
    ],
    description: [
      'What does education for human flourishing look like in adversity, and how could AI strengthen the conditions for flourishing?',
      'This session unites AI and education innovators with rural, marginalised communities. We explore how AI and digital public infrastructure might strengthen community agency, expand opportunities and support the relationships through which learning and flourishing emerge.',
      'The session also launches <em>From System-Centric Reform to Learning Ecosystems</em>, a new working paper from Dream a Dream and the Learning Planet Institute, led by Sreehari Ravindranath. Drawing on learning ecosystems across Africa, Asia and Latin America, the paper offers a lens for the possibilities and limitations of AI in advancing human flourishing. Bring your questions and examples.',
    ],
    registration: { url: 'https://us06web.zoom.us/meeting/register/oSYQcQsOSSusdoeHse1EQQ' },
  },
  {
    id: 'whats-your-competency-profile',
    day: 'thu-28',
    start: '15:15',
    end: '16:30',
    kind: 'session',
    title:
      'What’s Your Competency Profile? Discover, Decode and Develop Your 21st-Century Competencies',
    hostedBy: 'Beyond Education',
    hosts: ['beyond-education'],
    speakers: [{ name: 'Nathan Roberson' }],
    description: [
      'What does your competency profile say about you? Grades and test scores show what learners know, but not whether they can generate new ideas, bounce back from setbacks or reflect on how they learn. Before the session, take a short demo of the CCI-21, a validated assessment across Skills, Character and Meta-Learning, then join Beyond Education live to decode your results. Explore the 12 competencies of CCR’s 4D Education Model, discover how your strengths can drive your growth, and see how schools and organisations around the world are measuring what truly matters. Interactive, practical and personal. Bring your report and your questions. The demo link will be sent to registered participants.',
    ],
    registration: {
      url: 'https://www.eventbrite.com/e/learning-planet-festival-whats-your-competency-profile-tickets-2005767981025?aff=oddtdtcreator&keep_tld=true',
    },
  },

  /* ---------------- Friday 29 January — online ---------------- */
  {
    id: 'from-learning-to-green-careers',
    day: 'fri-29',
    start: '10:00',
    end: '11:30',
    kind: 'session',
    title: 'From Learning to Green Careers: Turning Climate Concern into Action',
    hostedBy: 'Climate KIC',
    hosts: ['climate-kic'],
    description: [
      'Young people want to act on climate and are asking what it means for their working lives. This 90-minute workshop for young people and early-career professionals will help participants turn a climate concern into a first concrete step: an idea, a project, a role or a venture. Climate KIC Journey alumni will share their paths. Participants will work in small groups, using tools from the Journey to map a challenge they care about and a first move, then pitch for feedback from peers and alumni. Everyone will leave with a personal next-step plan and a pathway into Climate KIC Academy learning. Up to 100 participants.',
    ],
    notes: ['Up to 100 participants'],
    registration: {
      url: 'https://climate-kic-org.zoom.us/meeting/register/b8ZiHUagS2StQAZjWIUrSA#/registration',
    },
  },
  {
    id: 'designing-the-digital-future',
    day: 'fri-29',
    start: '12:00',
    end: '16:00',
    kind: 'session',
    title:
      'Designing the Digital Future: A Multi-Stakeholder Simulation on AI, Flourishing & Collective Action',
    hostedBy: 'Deeply Human',
    hosts: ['deeply-human'],
    speakers: [{ name: 'Iliana Grosse-Buening' }, { name: 'Alina Kukarina' }],
    description: [
      'What happens when we bring everyone who has a stake in the future of AI around the same table? In this four-hour online simulation, participants will become delegates at the fictional 2035 AI for Flourishing Assembly, representing technology companies, governments, investors, educators or civil society. They will develop their delegation’s position, negotiate with other groups and build alliances to agree on three commitments for a future in which AI serves people and the planet.',
      'No AI or policy background is required. Participation is by application; those who complete the simulation will receive a certificate of completion.',
    ],
    registration: { url: 'https://luma.com/deeply-cbii', note: 'By application' },
  },
  {
    id: 'experience-in-the-mood-for-climate-action',
    day: 'fri-29',
    start: '15:00',
    end: '16:30',
    kind: 'session',
    title:
      'Experience In the MOOD for Climate Action, a programme certified by a UNESCO Category 2 Institute',
    hostedBy: 'Learning Planet Institute',
    hosts: ['learning-planet-institute'],
    speakers: [{ name: 'Iryna Nikolayeva' }],
    description: [
      'Many young people feel worried, helpless or hopeless about the climate. In the MOOD for Climate Action helps them take effective local action. Developed by the Learning Planet Institute, a UNESCO Category 2 Institute and United Nations University hub, this free, hybrid programme lets learners aged 15 to 35 start from what matters to them, build climate knowledge, handle climate emotions and team up on a local project. AI tools help mentors scale personal reflection and feedback. It has reached more than 4,300 young people in over 100 countries.',
      'In this session, experience the method, find out how young people can apply and see how its tools could strengthen your programmes.',
    ],
    registration: {
      url: 'https://learningplanetinstitute.zoom.us/meeting/register/DlHDuHsqSqKJ5OWzY4VUeg',
    },
  },
  {
    id: 'learning-how-to-scale-impact',
    day: 'fri-29',
    start: '15:00',
    end: '16:30',
    kind: 'session',
    title:
      'Learning how to scale impact: a hands-on introduction to the Foundations of Scaling Course',
    hostedBy: 'Brookings Institution',
    hosts: ['brookings-institution'],
    speakers: [{ name: 'Molly Curtiss Wyss' }, { name: 'Brad Olsen' }],
    description: [
      'Many promising education programmes never move beyond the pilot stage. This interactive session introduces Foundations of Scaling Impact in Education, a free, self-paced, eight-module course developed by the Brookings Institution that translates a decade of research into practical tools for scaling what works. Built for practitioners, funders and researchers, the course was piloted with 100+ participants across 40+ countries and is released as a global public good in English, French and Spanish, with an offline option. Participants will work through a real scaling challenge, applying the course’s core frameworks, from the enabling environment to costing and working with the government. Attendees are encouraged to explore the modules beforehand.',
    ],
    links: [
      {
        label: 'Explore the course',
        url: 'https://www.brookings.edu/projects/millions-learning/foundations-of-scaling-for-impact-in-education/',
      },
    ],
    registration: { url: 'https://brookings.zoom.us/meeting/register/pyDSK9yBTNitYwbQ7qJXmA' },
  },
];
