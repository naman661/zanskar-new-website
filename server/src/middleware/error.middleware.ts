import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { errorResponse, validationErrorResponse } from '../shared/utils/response.js';
import { HTTP_STATUS, ERROR_CODES } from '../shared/constants/index.js';
import { env } from '../config/env.js';

export function errorMiddleware(
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    console.error('Error:', error);

    // Zod validation errors
    if (error instanceof ZodError) {
        const details = error.errors.reduce((acc, err) => {
            const path = err.path.join('.');
            acc[path] = err.message;
            return acc;
        }, {} as Record<string, string>);

        validationErrorResponse(res, details);
        return;
    }

    // Prisma errors
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        switch (error.code) {
            case 'P2002':
                // Unique constraint violation
                errorResponse(
                    res,
                    ERROR_CODES.CONFLICT,
                    'A record with this value already exists',
                    HTTP_STATUS.CONFLICT,
                    { field: error.meta?.target }
                );
                return;
            case 'P2025':
                // Record not found
                errorResponse(
                    res,
                    ERROR_CODES.NOT_FOUND,
                    'Record not found',
                    HTTP_STATUS.NOT_FOUND
                );
                return;
            default:
                errorResponse(
                    res,
                    ERROR_CODES.INTERNAL_ERROR,
                    'Database error',
                    HTTP_STATUS.INTERNAL_ERROR,
                    env.NODE_ENV === 'development' ? { code: error.code } : undefined
                );
                return;
        }
    }

    // Default error
    errorResponse(
        res,
        ERROR_CODES.INTERNAL_ERROR,
        env.NODE_ENV === 'development' ? error.message : 'Internal server error',
        HTTP_STATUS.INTERNAL_ERROR
    );
}

// 404 handler
export function notFoundMiddleware(req: Request, res: Response): void {
    errorResponse(
        res,
        ERROR_CODES.NOT_FOUND,
        `Route ${req.method} ${req.path} not found`,
        HTTP_STATUS.NOT_FOUND
    );
}
