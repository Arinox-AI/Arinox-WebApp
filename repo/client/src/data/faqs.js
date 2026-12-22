/* Questions on /infrastructure and /industries: visible on the page, sent as FAQPage
   schema and listed in llms.txt. Each answer stands on its own, so it can be quoted
   without the page around it, and restates copy already on this site. */
export const infrastructureFaq = {
  title: 'Questions about bundled infrastructure.',
  items: [
    { q: 'What is bundled infrastructure?', a: 'Bundled infrastructure is hosting, GPU capacity, KOGO OS and deployment supplied by Arinox as one system, in one proposal. You buy a working system instead of assembling one from separate suppliers.' },
    { q: 'Who provides the GPUs and hosting?', a: 'Our infrastructure partners provide the hosting and the GPU capacity. Arinox provides KOGO OS, the solution design and the deployment, and is the one team you call.' },
    { q: 'Do we have to buy hardware?', a: 'No. Bundled infrastructure is hosted on partner infrastructure and sized to your workload, so there is no hardware to buy or house. If your data cannot leave the premises, CommandCore is the appliance that runs inside your own building.' },
    { q: 'Can we train models on our own data?', a: 'Yes. GPU capacity for training and tuning models on your own data can be part of the bundle, next to the capacity reserved for running models every day.' },
  ],
};

export const productsFaq = {
  title: 'Questions about our products.',
  items: [
    { q: 'How do the Arinox products fit together?', a: 'KOGO OS is our flagship agentic operating system, which AI agents are built and run on. CommandCore is the appliance that runs it inside your building. Marketing OS, Fashion & Lifestyle OS, Manufacturing OS, Construction OS, Secure OS and Digital Twin++ each run one part of a business with AI agents.' },
    { q: 'How is KOGO OS different from a chatbot?', a: 'A chatbot answers questions. An agent on KOGO OS carries out a task, such as reviewing, reconciling, scheduling or deciding, inside your rules and approvals, and every step it takes is logged.' },
    { q: 'Where can KOGO OS run?', a: 'KOGO OS can run in your own public cloud, in a private cloud that Arinox hosts for you, or on CommandCore in your own building with no internet connection.' },
    { q: 'Does it replace our ERP or CRM?', a: 'No. KOGO OS connects to the ERP, CRM, HRMS and other systems you already run, with 500+ integrations, so there is no rip-and-replace.' },
  ],
};
