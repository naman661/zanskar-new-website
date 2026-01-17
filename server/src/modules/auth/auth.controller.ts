import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service.js';
import { loginSchema, registerSchema } from './auth.validation.js';
import { successResponse, errorResponse, unauthorizedResponse } from '../../shared/utils/response.js';
import { HTTP_STATUS, ERROR_CODES } from '../../shared/constants/index.js';

export class AuthController {
    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const input = loginSchema.parse(req.body);
            const result = await authService.login(input);

            if (!result) {
                errorResponse(
                    res,
                    ERROR_CODES.INVALID_CREDENTIALS,
                    'Invalid email or password',
                    HTTP_STATUS.UNAUTHORIZED
                );
                return;
            }

            successResponse(res, {
                user: result.user,
                token: result.token,
                refreshToken: result.refreshToken,
            });
        } catch (error) {
            next(error);
        }
    }

    async register(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const input = registerSchema.parse(req.body);
            const user = await authService.register(input);

            successResponse(res, { user }, HTTP_STATUS.CREATED);
        } catch (error) {
            next(error);
        }
    }

    async me(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            if (!req.user) {
                unauthorizedResponse(res);
                return;
            }

            const user = await authService.getUserById(req.user.id);

            if (!user) {
                unauthorizedResponse(res, 'User not found');
                return;
            }

            successResponse(res, { user });
        } catch (error) {
            next(error);
        }
    }

    async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken) {
                errorResponse(
                    res,
                    ERROR_CODES.VALIDATION_ERROR,
                    'Refresh token required',
                    HTTP_STATUS.BAD_REQUEST
                );
                return;
            }

            const result = await authService.refreshToken(refreshToken);

            if (!result) {
                errorResponse(
                    res,
                    ERROR_CODES.INVALID_TOKEN,
                    'Invalid or expired refresh token',
                    HTTP_STATUS.UNAUTHORIZED
                );
                return;
            }

            successResponse(res, result);
        } catch (error) {
            next(error);
        }
    }

    async logout(req: Request, res: Response): Promise<void> {
        // With JWT, logout is handled client-side by removing the token
        // Here we just acknowledge the request
        successResponse(res, { message: 'Logged out successfully' });
    }
}

export const authController = new AuthController();
