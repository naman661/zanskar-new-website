import { Router } from 'express';
import { categoriesController } from './categories.controller.js';

const router = Router();

// Public route - get all categories
router.get('/', (req, res, next) =>
    categoriesController.getCategories(req, res, next)
);

export default router;
