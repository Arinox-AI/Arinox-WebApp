/* Bundled infrastructure: the bundled infrastructure offering (/infrastructure).
   Public copy only. No GPU models, capacity or uptime figures until confirmed. */

export const infrastructure = {
  name: 'AI infrastructure',
  titleLead: 'AI infrastructure, ',
  titleAccent: 'ready to run.',
  lead: 'Hosting, GPUs and KOGO OS, our flagship agentic operating system, bundled and set up by one team.',

  scope: [
    { scene: 'racks', title: 'Hosting for KOGO OS', desc: 'The agentic layer runs on infrastructure we arrange and set up with you, as part of the same engagement.' },
    { scene: 'gpu', title: 'Committed GPUs for inferencing', desc: 'Capacity reserved for running models locally, for workloads that need it to be there every day.' },
    { scene: 'train', title: 'GPU capacity for model training', desc: 'Compute for training and tuning models on your own data, when the use case calls for it.' },
  ],

  proposal: {
    title: 'One proposal. One team to call.',
    lead: 'The compute, the operating system and the deployment are scoped together, so the sizing matches what you are actually going to run.',
    /* top of the stack first: the order the sculpture ("stack") is drawn in */
    lines: [
      { item: 'Solution design and deployment', does: 'Your workflows, set up and put into production', from: 'Arinox', ours: true },
      { item: 'KOGO OS', does: 'Our flagship agentic operating system, which your agents run on', from: 'Arinox', ours: true },
      { item: 'GPUs for inferencing and training', does: 'Capacity sized to the models you will run', from: 'Infrastructure partner' },
      { item: 'Hosting for KOGO OS', does: 'The infrastructure everything above it sits on', from: 'Infrastructure partner' },
    ],
    total: 'All four, bundled and proposed by Arinox.',
    totalNote: 'One proposal to read, one team to call.',
  },

  where: {
    title: 'Choose where it runs.',
    options: [
      { name: 'Bundled infrastructure', desc: 'Hosted on partner infrastructure, sized to your workload. No hardware to buy or house.', art: '/images/scenes/centre.webp', alt: 'A partner data centre' },
      { name: 'CommandCore', desc: 'An appliance inside your own building, fully air-gapped. For data that cannot leave the premises.', art: '/images/commandcore/commandcore-xl2.webp', alt: 'The CommandCore XL appliance', to: '/commandcore', cta: 'See CommandCore' },
    ],
  },

  partners: {
    title: 'For data centre and infrastructure partners.',
    lead: 'Bring capacity. We bring the agentic OS, so your infrastructure carries a working solution and not only compute.',
    steps: [
      { who: 'You', what: 'Data centre hosting, committed GPU capacity and infrastructure operations.' },
      { who: 'Arinox', what: 'KOGO OS and packaged AI operating systems, solution design and deployment.' },
      { who: 'The client', what: 'A complete system, running on your infrastructure.' },
    ],
  },
};
