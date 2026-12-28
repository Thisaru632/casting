import { body } from 'express-validator';

export const updateProfileValidator = [
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  body('username')
    .optional()
    .trim()
    .toLowerCase()
    .isLength({ min: 3, max: 40 })
    .withMessage('Username must be between 3 and 40 characters')
    .matches(/^[a-z0-9._-]+$/)
    .withMessage('Username can only contain lowercase letters, numbers, dots, underscores, and hyphens'),
  body('bio').optional().trim().isLength({ max: 1000 }).withMessage('Bio cannot exceed 1000 characters'),
  body('location').optional().trim().isLength({ max: 120 }).withMessage('Location cannot exceed 120 characters'),
  body('contactPhone').optional().trim().isLength({ max: 30 }).withMessage('Phone cannot exceed 30 characters'),
  body('contactEmail')
    .optional({ values: 'falsy' })
    .trim()
    .isEmail()
    .withMessage('Please provide a valid contact email'),
  body('gender')
    .optional()
    .isIn(['', 'male', 'female', 'other'])
    .withMessage('Invalid gender selection'),
  body('heightCm')
    .optional({ values: 'falsy' })
    .isFloat({ min: 50, max: 260 })
    .withMessage('Height must be between 50 and 260 cm'),
  body('experience')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Experience cannot exceed 2000 characters'),
  body('companyName')
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage('Company name cannot exceed 150 characters'),
  body('companyDescription')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Company description cannot exceed 2000 characters'),
];
