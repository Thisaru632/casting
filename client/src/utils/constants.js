export const USER_TYPES = {
  PRODUCTION_TEAM: 'production_team',
  ACTOR_ACTRESS: 'actor_actress',
  MODEL: 'model',
};

export const USER_TYPE_LABELS = {
  production_team: 'Production Team',
  actor_actress: 'Actor / Actress',
  model: 'Model',
};

export const USER_TYPE_OPTIONS = [
  {
    value: USER_TYPES.ACTOR_ACTRESS,
    label: 'Actor / Actress',
    description: 'Showcase your acting portfolio, reels, and apply for film, TV & theater roles.',
  },
  {
    value: USER_TYPES.MODEL,
    label: 'Model',
    description: 'Build your modeling portfolio, share lookbooks, and discover brand & runway calls.',
  },
  {
    value: USER_TYPES.PRODUCTION_TEAM,
    label: 'Production Team',
    description: 'For producers, directors & casting callers. Post casting calls and shortlist talent.',
  },
];

export const APPLICATION_STATUS_META = {
  pending: { label: 'Pending', color: 'bg-slate-100 text-slate-700 border-slate-200' },
  under_review: { label: 'Under Review', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  shortlisted: { label: 'Shortlisted', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  selected: { label: 'Selected', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rejected: { label: 'Rejected', color: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export const CASTING_STATUS_META = {
  published: { label: 'Open', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  closed: { label: 'Closed', color: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export const SRI_LANKA_CITIES = [
  'Colombo',
  'Kandy',
  'Galle',
  'Negombo',
  'Gampaha',
  'Dehiwala-Mount Lavinia',
  'Maharagama',
  'Kotte',
  'Matara',
  'Kurunegala',
  'Jaffna',
  'Anuradhapura',
  'Ratnapura',
  'Batticaloa',
  'Trincomalee',
];
