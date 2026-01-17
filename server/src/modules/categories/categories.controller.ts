import { Request, Response, NextFunction } from 'express';
import { categoriesService } from './categories.service.js';
import { successResponse } from '../../shared/utils/response.js';

export class CategoriesController {
    async getCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const categories = await categoriesService.getAllCategories();
            successResponse(res, categories);
        } catch (error) {
            next(error);
        }
    }
}

export const categoriesController = new CategoriesController();
