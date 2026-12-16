// The current portal's 17 knowledge base articles (read 16 Dec 2026), with the
// same facts in plainer words. This is safety advice: don't add or change a
// fact here without Adair.

export type TopicKey = 'teams' | 'roles' | 'alarm' | 'diagrams';

export const TOPICS: ReadonlyArray<{
  key: TopicKey;
  name: string;
  about: string;
}> = [
  {
    key: 'teams',
    name: 'Your emergency teams',
    about: 'Who plans for an emergency, and who takes charge in one.',
  },
  {
    key: 'roles',
    name: 'Warden roles',
    about: 'What each person is there to do.',
  },
  {
    key: 'alarm',
    name: 'When the alarm sounds',
    about: 'What each role does, from the first tone to all clear.',
  },
  {
    key: 'diagrams',
    name: 'Evacuation diagrams',
    about: 'How many you need, what they show and where they go.',
  },
];

export type Block =
  | { kind: 'text'; text: string }
  | { kind: 'list'; title?: string; items: string[] }
  /** Things done in this order. */
  | { kind: 'steps'; title?: string; items: string[] }
  /** Numbers worth seeing at a glance. */
  | { kind: 'facts'; items: { value: string; label: string }[] }
  | { kind: 'note'; text: string }
  | { kind: 'drawing'; drawing: 'eco' | 'height' };

export type Article = {
  slug: string;
  topic: TopicKey;
  title: string;
  /** The whole answer in a sentence or two. */
  short: string;
  body: Block[];
};

export const ARTICLES: readonly Article[] = [
  {
    slug: 'what-is-the-eco',
    topic: 'teams',
    title: 'What is the ECO?',
    short:
      'The Emergency Control Organisation, or ECO, is the team of wardens that manages an emergency in your building.',
    body: [
      { kind: 'drawing', drawing: 'eco' },
      {
        kind: 'text',
        text: 'The Chief Warden leads it, with a Deputy Chief Warden, a Communications Officer and their deputy. Floor or Area Wardens and Wardens are added as your building needs them.',
      },
    ],
  },
  {
    slug: 'what-is-the-epc',
    topic: 'teams',
    title: 'What is the EPC?',
    short:
      'The Emergency Planning Committee, or EPC, writes your emergency plan and procedures, puts them in place and keeps them and the training up to date.',
    body: [
      {
        kind: 'facts',
        items: [
          { value: 'Once a year', label: 'The least often it must meet' },
        ],
      },
      {
        kind: 'list',
        title: 'Its duties include',
        items: [
          'Working out what could cause an emergency',
          'Writing the emergency plan and procedures',
          'Managing the ECO',
          'Keeping the list of appointed wardens current',
          'Keeping training in line with AS 3745-2010',
        ],
      },
    ],
  },
  {
    slug: 'how-many-wardens',
    topic: 'teams',
    title: 'How many wardens do we need?',
    short:
      'Your EPC decides. A good guide is one warden for every 10 staff in a warehouse, or one for every 25 in an office.',
    body: [
      {
        kind: 'facts',
        items: [
          { value: '1 per 10', label: 'Warehouse or large open space' },
          { value: '1 per 25', label: 'Office' },
          {
            value: '1 per floor',
            label: 'Floor Wardens, in multi-level buildings',
          },
        ],
      },
      {
        kind: 'text',
        text: 'A larger warehouse complex also needs Area Wardens, each looking after a number of wardens.',
      },
      {
        kind: 'list',
        title: 'What the EPC should weigh up',
        items: [
          'The building: its structure, classification and layout',
          'How close other buildings are',
          'The ways out, and any hazards',
          'How many people there are, and how easily they can move and respond',
          'How well they know the emergency procedures',
        ],
      },
      {
        kind: 'note',
        text: 'The ECO must be big enough for the most people who could be on site in an emergency.',
      },
    ],
  },
  {
    slug: 'warden-responsibilities',
    topic: 'roles',
    title: 'What am I responsible for as a warden?',
    short:
      'You are part of the ECO. You help keep people safe, and in an emergency you carry out the duties you were trained for.',
    body: [
      {
        kind: 'list',
        title: 'Your role',
        items: [
          'Help keep the building safe',
          'Help manage an emergency as part of the ECO',
          'Carry out your duties as trained',
          'Look out for anything that does not meet AS 3745-2010, and report it through the ECO and EPC',
        ],
      },
    ],
  },
  {
    slug: 'floor-and-area-wardens',
    topic: 'roles',
    title: 'What is a Floor or Area Warden?',
    short:
      'A more senior warden who is in charge of one floor or area, and keeps it in touch with the master emergency control point.',
    body: [
      {
        kind: 'list',
        title: 'How they stay in touch',
        items: [
          'A Warden Intercommunication Point (WIP), the emergency phone',
          'Two-way radios',
          'Runners, who carry messages',
        ],
      },
      {
        kind: 'text',
        text: 'Your emergency response procedures say which to use. During an emergency, this warden has the final say in their own area.',
      },
    ],
  },
  {
    slug: 'communications-officer',
    topic: 'roles',
    title: 'What does the Communications Officer do?',
    short:
      'They handle every message in and out during an emergency, and write down what happens. Not every building appoints one.',
    body: [
      {
        kind: 'steps',
        items: [
          'Go to the master emergency control point with the Chief and Deputy Chief Warden.',
          'Control messages in and out, as the Chief Warden directs, including phone calls and WIP phones.',
          'Keep a written record of every message about the incident.',
          'Assist the Chief Warden.',
        ],
      },
    ],
  },
  {
    slug: 'alert-and-evacuation-tones',
    topic: 'alarm',
    title: 'What is the difference between the alert and evacuation tones?',
    short:
      'The alert tone is short, sharp beeps. The evacuation tone is a long, drawn-out whoop.',
    body: [
      {
        kind: 'facts',
        items: [
          { value: '“Beep beep”', label: 'Alert: get ready' },
          { value: '“Whoooop”', label: 'Evacuation: leave' },
        ],
      },
      {
        kind: 'text',
        text: 'Some systems also play a recorded message with the evacuation tone, such as “Evacuate now”.',
      },
    ],
  },
  {
    slug: 'chief-warden-on-alert',
    topic: 'alarm',
    title: 'What do the Chief and Deputy do on the alert tone?',
    short:
      'They go to the Fire Indicator Panel or the master emergency control point, and take control of the incident from there.',
    body: [],
  },
  {
    slug: 'warden-on-alert',
    topic: 'alarm',
    title: 'What does a warden do on the alert tone?',
    short:
      'Look for the cause of the alarm, and tell people to get ready in case they have to leave.',
    body: [
      {
        kind: 'steps',
        items: [
          'Look around for the source of the alarm.',
          'Tell staff and others there may be an emergency.',
          'Ask them to get ready to leave, and to collect their belongings if they are close by.',
        ],
      },
    ],
  },
  {
    slug: 'chief-warden-in-an-evacuation',
    topic: 'alarm',
    title: 'What do the Chief and Deputy do in an evacuation?',
    short:
      'The Chief Warden runs the incident with the Communications Officer. The Deputy assists and manages the assembly area.',
    body: [
      {
        kind: 'list',
        title: 'Chief Warden, with the Communications Officer',
        items: [
          'Manages the incident',
          'Gathers information as early as possible, to hand over to the emergency services',
        ],
      },
      {
        kind: 'list',
        title: 'Deputy Chief Warden',
        items: [
          'Assists the Chief Warden',
          'Manages the evacuation area',
          'Accounts for everyone from the building, where possible',
        ],
      },
      {
        kind: 'note',
        text: 'Some buildings can’t account for everyone at the assembly area, for example where the public comes and goes.',
      },
    ],
  },
  {
    slug: 'floor-warden-in-an-evacuation',
    topic: 'alarm',
    title: 'What does a Floor Warden do in an evacuation?',
    short:
      'They run the evacuation of their floor from one spot, keep the Chief Warden informed, and are the last to leave.',
    body: [
      {
        kind: 'steps',
        items: [
          'Set up at a fixed point on your floor, near a WIP phone if there is one.',
          'Direct the wardens on your floor.',
          'Tell the Chief Warden about any threats or problems, and how the evacuation is going.',
          'Report “Floor clear” once you are confident everyone has left.',
          'Leave last.',
        ],
      },
      { kind: 'note', text: 'Leave sooner if it becomes dangerous to stay.' },
    ],
  },
  {
    slug: 'area-warden-in-an-evacuation',
    topic: 'alarm',
    title: 'What does an Area Warden do in an evacuation?',
    short:
      'The same as a Floor Warden, for their own area: they direct the wardens there, keep the Chief Warden informed, and leave last.',
    body: [
      {
        kind: 'steps',
        items: [
          'Set up at a fixed point in your area, near a WIP phone if there is one.',
          'Direct the wardens in your area.',
          'Tell the Chief Warden about any threats or problems, and how the evacuation is going.',
          'Report “Area clear” once you are confident everyone has left.',
          'Leave last.',
        ],
      },
      { kind: 'note', text: 'Leave sooner if it becomes dangerous to stay.' },
    ],
  },
  {
    slug: 'warden-in-an-evacuation',
    topic: 'alarm',
    title: 'What does a warden do in an evacuation?',
    short:
      'When the order to evacuate comes, check all of your area, report what you find, then leave.',
    body: [
      {
        kind: 'steps',
        items: [
          'Sweep the whole of your area, including workspaces, common areas and toilets.',
          'Report the result to your Floor or Area Warden, or straight to the Chief Warden, as your emergency plan says.',
          'Once your area is clear, go to the exit yourself.',
        ],
      },
      { kind: 'note', text: 'Don’t sweep anywhere that is dangerous.' },
    ],
  },
  {
    slug: 'how-many-diagrams',
    topic: 'diagrams',
    title: 'How many evacuation diagrams do we need?',
    short:
      'Your EPC decides how many, and where. The guide below depends on the kind of building.',
    body: [
      {
        kind: 'facts',
        items: [
          { value: 'Every 20–25 m', label: 'Warehouse' },
          {
            value: '1 per floor',
            label: 'Multi-level office, at least, usually in the lift lobby',
          },
          { value: '1 per exit', label: 'Childcare facility' },
        ],
      },
      {
        kind: 'list',
        title: 'What the EPC should weigh up',
        items: [
          'What each diagram has to show',
          'How easy it is to reach and see',
          'The ways out',
          'Where people are',
        ],
      },
    ],
  },
  {
    slug: 'what-diagrams-show',
    topic: 'diagrams',
    title: 'What must an evacuation diagram show?',
    short:
      'Eight things are compulsory, from the “You are here” mark to the assembly area. Others are optional.',
    body: [
      {
        kind: 'list',
        title: 'Compulsory',
        items: [
          'A picture of the floor or area, in sections if it is large',
          'The title “Evacuation diagram”',
          'A “You are here” mark',
          'Exits',
          'The path of travel',
          'Emergency response, communication and firefighting equipment',
          'The date it is valid until',
          'The assembly area',
        ],
      },
      {
        kind: 'list',
        title: 'Optional',
        items: [
          'North',
          'The direction doors open',
          'Hazards',
          'Specialised evacuation devices',
          'Fire and smoke doors',
        ],
      },
    ],
  },
  {
    slug: 'diagram-height',
    topic: 'diagrams',
    title: 'How high should a diagram be on the wall?',
    short: 'Between 1200 mm and 1600 mm from the floor.',
    body: [{ kind: 'drawing', drawing: 'height' }],
  },
  {
    slug: 'diagram-size',
    topic: 'diagrams',
    title: 'What size must a diagram be?',
    short:
      'At least A4 with only the compulsory elements, or A3 when it has the optional ones too.',
    body: [
      {
        kind: 'facts',
        items: [
          { value: 'A4', label: 'Compulsory elements only' },
          { value: 'A3', label: 'Compulsory and optional elements' },
        ],
      },
      {
        kind: 'list',
        title: 'The picture of the floor must be at least',
        items: [
          'On A4 (210 × 297 mm): 200 × 150 mm, or an area of 30,000 mm²',
          'On A3 (297 × 420 mm): 300 × 200 mm, or an area of 60,000 mm²',
        ],
      },
    ],
  },
];
