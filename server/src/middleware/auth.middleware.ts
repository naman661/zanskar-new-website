import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import prisma from '../config/database.js';
import { UserPayload, JwtPayload } from '../shared/types/index.js';
import { unauthorizedResponse } from '../shared/utils/response.js';
import { ERROR_CODES } from '../shared/constants/index.js';

// Extend Express Request to include user
declare global {
    namespace Express {
        interface Request {
            user?: UserPayload;
        }
    }
}

export async function authMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            unauthorizedResponse(res, 'No token provided');
            return;
        }

        const token = authHeader.split(' ')[1];

        try {
            const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

            // Verify user still exists and is active
            const user = await prisma.user.findUnique({
                where: { id: decoded.id },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    category: true,
                    isActive: true,
                },
            });

            if (!user || !user.isActive) {
                unauthorizedResponse(res, 'User not found or inactive');
                return;
            }

            req.user = {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                category: user.category,
            };

            next();
        } catch (error) {
            if (error instanceof jwt.TokenExpiredError) {
                res.status(401).json({
                    success: false,
                    error: {
                        code: ERROR_CODES.TOKEN_EXPIRED,
                        message: 'Token expired',
                    },
                });
                return;
            }

            unauthorizedResponse(res, 'Invalid token');
        }
    } catch (error) {
        next(error);
    }
}

// Optional auth - doesn't fail if no token, just doesn't set user
export async function optionalAuthMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            next();
            return;
        }

        const token = authHeader.split(' ')[1];

        try {
            const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

            const user = await prisma.user.findUnique({
                where: { id: decoded.id },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    category: true,
                    isActive: true,
                },
            });

            if (user && user.isActive) {
                req.user = {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    category: user.category,
                };
            }
        } catch {
            // Ignore token errors for optional auth
        }

        next();
    } catch (error) {
        next(error);
    }
}
