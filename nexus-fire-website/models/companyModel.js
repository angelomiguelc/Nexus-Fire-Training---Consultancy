const profile = {
  name: 'Nexus Fire Training and Consultancy Pte Ltd',
  shortName: 'Nexus Fire',
  email: 'info@nexusfire.sg',
  location: 'Singapore',
  tagline: 'Fire safety. First aid. A team ready to respond.',
  positioning: 'We are a practical safety and emergency readiness partner.',
  homeIntro:
    'We help Singapore building owners, MCSTs and employers build confident emergency response teams.',
  homeSectors: ['Offices', 'Industrial Sites', 'Schools', 'Hospitality', 'Property Management / MCSTs'],
  description:
    'Nexus Fire Training and Consultancy Pte Ltd is a Singapore-based company established to help building owners, property managers and employers assess fire risks, improve emergency procedures and prepare their teams to respond.',
  serviceOverview:
    'We support customers through practical fire safety training, first aid awareness, site-based consultancy and emergency drills tailored to workplace needs.',
  audienceIntro:
    'We work with the people responsible for keeping buildings and workplaces ready for emergencies.',
  buildingAudience:
    'Building owners, MCSTs, managing agents and facilities management teams.',
  operatorAudience:
    'Commercial and industrial workplaces, schools and hospitality operators.',
  goalsIntro:
    'Our goal is to help organisations reduce fire risks, improve workplace safety awareness and prepare their people to respond effectively during emergencies.',
  solutionsSummary:
    'Practical, site-relevant support from awareness to emergency response readiness.',
  solutions: [
    'Fire safety training.',
    'First aid training.',
    'Building fire safety consultancy.',
    'Emergency drills and exercises.'
  ],
  servicesIntro:
    'We support safer workplaces through practical training, consultancy and emergency readiness programmes.',
  approachIntro:
    'A structured, practical approach to deliver safer, more confident workplace response.',
  whyChooseIntro:
    'Your practical partner in safety and emergency readiness.',
  vision:
    'To be a trusted partner in creating safer buildings and workplaces across Singapore, where people can prevent fires and respond with confidence in an emergency.',
  mission:
    'Deliver practical fire safety and first aid training, help clients prioritise building fire safety risks, and strengthen emergency readiness through clear procedures and regular practice.',
  goals: [
    'Reduce fire risks.',
    'Improve emergency preparedness.',
    'Equip teams with practical response skills.',
    'Support stronger workplace safety culture.'
  ]
};

const values = [
  { title: 'Safety First', icon: 'shield', description: 'Put occupants, employees and visitors at the centre of every recommendation.' },
  { title: 'Integrity', icon: 'scale', description: 'Report findings clearly and explain the scope of our role.' },
  { title: 'Practical Learning', icon: 'spark', description: 'Use realistic workplace scenarios and hands-on practice.' },
  { title: 'Accountability', icon: 'check', description: 'Document actions and identify who is responsible for follow-up.' },
  { title: 'Continuous Improvement', icon: 'refresh', description: 'Use training and drill feedback to improve procedures.' }
];

const services = [
  {
    number: '01',
    title: 'Fire Safety Training',
    summary: 'Awareness, evacuation procedures and fire warden responsibilities.',
    description:
      'We help organisations strengthen workplace fire safety awareness and emergency preparedness through practical training and guided exercises.',
    details: [
      'Workplace fire awareness, common hazards, evacuation procedures, fire warden responsibilities, extinguisher familiarisation and supervised practice where suitable.'
    ],
    benefits: [
      'Better hazard awareness',
      'Improved evacuation readiness',
      'Greater confidence in first response actions',
      'Stronger role clarity for fire wardens'
    ],
    example:
      'Commercial office workplace - staff fire awareness and evacuation training with extinguisher familiarisation for office teams.',
    icon: 'flame'
  },
  {
    number: '02',
    title: 'First Aid Training',
    summary: 'CPR, AED familiarisation and practical workplace response.',
    description:
      'We help workplaces build practical emergency response capability through first aid awareness, CPR and AED familiarisation, and scenario-based learning.',
    details: [
      'Practical workplace first aid',
      'CPR and AED familiarisation',
      'Scenario-based training'
    ],
    benefits: [
      'Faster emergency response',
      'Improved confidence during incidents',
      'Stronger workplace preparedness',
      'Practical life-saving awareness'
    ],
    example:
      'Commercial workplace first aid session - employees learn CPR, AED familiarisation and common incident response in a practical training environment.',
    icon: 'heart'
  },
  {
    number: '03',
    title: 'Building Fire Safety Consultancy',
    summary: 'Site walkthroughs, risk reviews and emergency response plan support.',
    description:
      'We support clients in reviewing fire safety practices, evacuation arrangements and emergency procedures through practical, site-based consultancy.',
    details: [
      'Site walkthroughs',
      'Reviews of fire safety practices',
      'Evacuation arrangement reviews',
      'Emergency response plan support',
      'Prioritised recommendations',
      'Specialist coordination where required'
    ],
    benefits: [
      'Clearer site priorities',
      'Stronger emergency planning',
      'Better risk visibility',
      'Practical recommendations for follow-up'
    ],
    example:
      'Commercial building site review - walkthrough of emergency routes, procedures and fire safety arrangements with management and facilities teams.',
    icon: 'building'
  },
  {
    number: '04',
    title: 'Emergency Drills & Exercises',
    summary: 'Drill planning, tabletop exercises and post-drill debriefs.',
    description:
      'We help organisations test emergency readiness through structured fire drills, tabletop exercises and post-exercise debriefs.',
    details: [
      'Fire drill planning and coordination',
      'Tabletop exercises for management teams',
      'Observation of evacuation performance',
      'Post-drill debriefs',
      'Corrective action recommendations'
    ],
    benefits: [
      'Stronger readiness under pressure',
      'Better coordination during evacuations',
      'Clearer improvement actions',
      'More confident emergency response teams'
    ],
    example:
      'Office evacuation drill - coordinated building evacuation exercise with observation, timing review and corrective action debrief.',
    icon: 'route'
  }
];

const approach = [
  { number: '01', title: 'Understand', description: 'Understand customer requirements and workplace conditions.' },
  { number: '02', title: 'Assess', description: 'Review fire risks, existing procedures and training needs.' },
  { number: '03', title: 'Plan', description: 'Develop a customised service or training programme.' },
  { number: '04', title: 'Deliver', description: 'Conduct training, consultancy or emergency exercises.' },
  { number: '05', title: 'Evaluate', description: 'Review performance, identify gaps and recommend improvements.' },
  { number: '06', title: 'Support', description: 'Follow up with scheduled reviews, refresher training and continuous improvement.' }
];

const sectors = ['Offices', 'Industrial sites', 'Schools', 'Hospitality', 'Property management'];

const reasons = [
  'Practical training approach',
  'Site-based consultancy',
  'Tailored solutions',
  'Emergency readiness focus',
  'Clear reporting and follow-up',
  'Long-term support mindset'
];

function getCompanyProfile() {
  return {
    ...profile,
    goals: [...profile.goals],
    solutions: [...profile.solutions],
    homeSectors: [...profile.homeSectors]
  };
}

function getValues() {
  return values.map((value) => ({ ...value }));
}

function getServices() {
  return services.map((service) => ({
    ...service,
    details: [...service.details],
    benefits: [...service.benefits]
  }));
}

function getApproach() {
  return approach.map((step) => ({ ...step }));
}

function getSectors() {
  return [...sectors];
}

function getReasons() {
  return [...reasons];
}

module.exports = { getCompanyProfile, getValues, getServices, getApproach, getSectors, getReasons };
