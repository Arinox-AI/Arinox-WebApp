/* Customer testimonials. REAL quotes only.
   An entry goes in here only after the customer has approved the exact
   wording in writing (keep that email). Never write a quote on a customer's
   behalf or add claims they did not make. While this list is empty the Home
   section does not render at all.

   { quote, company, logo?, name?, role? }   name and role are optional: add them
   only when the customer has agreed to be named.

   2026-12-04: the three quotes below were supplied by the customers and then
   lightly edited for plainer wording (no facts added). The edited text still
   needs each customer's written OK before this ships to production. */
export const testimonials = [
  {
    company: 'Minera Steel and Power',
    logo: { src: '/images/logos/dark/minera.webp', w: 119, h: 35 },
    quote:
      'Working with Arinox AI has been a good experience. They took the time to understand our business challenges and turned them into practical AI solutions. The team has been responsive and collaborative, and focused on solutions that create real value.',
  },
  {
    company: 'Blackberrys',
    logo: { src: '/images/logos/dark/blackberrys.webp', w: 150, h: 19 },
    quote:
      'What we appreciate about Arinox AI is that they look beyond the technology to what the business actually needs. Their approach opens up interesting possibilities for improving processes, working more efficiently and making better use of data. The team has been supportive and proactive throughout.',
  },
  {
    company: 'HPE',
    logo: { src: '/images/logos/dark/hpe.webp', w: 100, h: 42 },
    quote:
      'Arinox AI brings an interesting perspective to enterprise AI adoption. Their focus on intelligent automation, workflow optimisation and practical implementation makes them a valuable technology partner. We appreciate their collaborative approach and their commitment to solving real enterprise challenges.',
  },
];
