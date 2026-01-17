import { Response } from 'express';
import { ApiResponse } from '../types/index.js';
import { HTTP_STATUS, ERROR_CODES } from '../constants/index.js';

export function successResponse<T>(res: Response, data: T, status = HTTP_STATUS.OK): Response {
    const response: ApiResponse<T> = {
        success: true,
        data,
    };
    return res.status(status).json(response);
}

export function paginatedResponse<T>(
    res: Response,
    data: T[],
    page: number,
    limit: number,
    total: number
): Response {
    const response: ApiResponse<T[]> = {
        success: true,
        data,
        meta: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
    return res.status(HTTP_STATUS.OK).json(response);
}

export function errorResponse(
    res: Response,
    code: string,
    message: string,
    status = HTTP_STATUS.INTERNAL_ERROR,
    details?: Record<string, unknown>
): Response {
    const response: ApiResponse = {
        success: false,
        error: {
            code,
            message,
            details,
        },
    };
    return res.status(status).json(response);
}

export function unauthorizedResponse(res: Response, message = 'Unauthorized'): Response {
    return errorResponse(res, ERROR_CODES.UNAUTHORIZED, message, HTTP_STATUS.UNAUTHORIZED);
}

export function forbiddenResponse(res: Response, message = 'Forbidden'): Response {
    return errorResponse(res, ERROR_CODES.FORBIDDEN, message, HTTP_STATUS.FORBIDDEN);
}

export function notFoundResponse(res: Response, message = 'Resource not found'): Response {
    return errorResponse(res, ERROR_CODES.NOT_FOUND, message, HTTP_STATUS.NOT_FOUND);
}

export function validationErrorResponse(
    res: Response,
    details: Record<string, unknown>
): Response {
    return errorResponse(
        res,
        ERROR_CODES.VALIDATION_ERROR,
        'Validation failed',
        HTTP_STATUS.BAD_REQUEST,
        details
    );
}
