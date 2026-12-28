export const USER_TYPES = Object.freeze({
  PRODUCTION_TEAM: 'production_team',
  ACTOR_ACTRESS: 'actor_actress',
  MODEL: 'model',
});

export const USER_TYPE_VALUES = Object.values(USER_TYPES);

export const TALENT_USER_TYPES = [USER_TYPES.ACTOR_ACTRESS, USER_TYPES.MODEL];

export const POST_TYPES = Object.freeze({
  TEXT: 'text',
  IMAGE: 'image',
  VIDEO: 'video',
});

export const CONNECTION_STATUS = Object.freeze({
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
});

export const CASTING_STATUS = Object.freeze({
  PUBLISHED: 'published',
  CLOSED: 'closed',
});

export const APPLICATION_STATUS = Object.freeze({
  PENDING: 'pending',
  UNDER_REVIEW: 'under_review',
  SHORTLISTED: 'shortlisted',
  SELECTED: 'selected',
  REJECTED: 'rejected',
});

export const APPLICATION_STATUS_VALUES = Object.values(APPLICATION_STATUS);

export const NOTIFICATION_TYPES = Object.freeze({
  POST_LIKE: 'post_like',
  POST_COMMENT: 'post_comment',
  CONNECTION_REQUEST: 'connection_request',
  CONNECTION_ACCEPTED: 'connection_accepted',
  APPLICATION_STATUS: 'application_status',
});
