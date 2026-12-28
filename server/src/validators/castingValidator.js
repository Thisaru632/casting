import { body } from 'express-validator';
import { APPLICATION_STATUS_VALUES, CASTING_STATUS } from '../constants/enums.js';

export const createCastingValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Casting title is required')
    .isLength({ min: 3, max: 160 })
    .withMessage('Casting title must be between 3 and 160 characters'),
  body('productionName')
    .trim()
    .notEmpty()
    .withMessage('Production name is required')
    .isLength({ max: 150 })
    .withMessage('Production name cannot exceed 150 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 4000 })
    .withMessage('Description cannot exceed 4000 characters'),
  body('requiredTalentType')
    .notEmpty()
    .withMessage('Required talent type is required')
    .isIn(['actor_actress', 'model', 'both'])
    .withMessage('Invalid talent type'),
  body('gender')
    .optional()
    .isIn(['male', 'female', 'any'])
    .withMessage('Gender must be male, female, or any'),
  body('minAge')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100 })
    .withMessage('Minimum age must be between 1 and 100'),
  body('maxAge')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100 })
    .withMessage('Maximum age must be between 1 and 100')
    .custom((value, { req }) => {
      if (req.body.minAge && Number(value) < Number(req.body.minAge)) {
        throw new Error('Maximum age cannot be less than minimum age');
      }
      return true;
    }),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required')
    .isLength({ max: 120 }),
  body('applicationDeadline')
    .notEmpty()
    .withMessage('Application deadline is required')
    .isISO8601()
    .withMessage('Please provide a valid application deadline date'),
  body('contactInfo')
    .trim()
    .notEmpty()
    .withMessage('Contact information is required')
    .isLength({ max: 300 }),
];

export const updateCastingStatusValidator = [
  body('status')
    .notEmpty()
    .isIn(Object.values(CASTING_STATUS))
    .withMessage('Status must be published or closed'),
];

export const updateApplicationStatusValidator = [
  body('status')
    .notEmpty()
    .isIn(APPLICATION_STATUS_VALUES)
    .withMessage('Invalid application status'),
];
