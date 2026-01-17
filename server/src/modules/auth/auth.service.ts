import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../config/database.js';
import { env } from '../../config/env.js';
import { UserPayload } from '../../shared/types/index.js';
import { LoginInput, RegisterInput } from './auth.validation.js';

export class AuthService {
    async login(input: LoginInput): Promise<{ user: UserPayload; token: string; refreshToken: string } | null> {
        const user = await prisma.user.findUnique({
            where: { email: input.email },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                category: true,
                passwordHash: true,
                isActive: true,
            },
        });

        if (!user || !user.isActive) {
            return null;
        }

        const isValidPassword = await bcrypt.compare(input.password, user.passwordHash);
        if (!isValidPassword) {
            return null;
        }

        const userPayload: UserPayload = {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            category: user.category,
        };

        const token = this.generateToken(userPayload);
        const refreshToken = this.generateRefreshToken(userPayload);

        return { user: userPayload, token, refreshToken };
    }

    async register(input: RegisterInput): Promise<UserPayload> {
        const passwordHash = await bcrypt.hash(input.password, 12);

        const user = await prisma.user.create({
            data: {
                email: input.email,
                passwordHash,
                name: input.name,
                role: input.role,
                category: input.category,
            },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                category: true,
            },
        });

        return user;
    }

    async refreshToken(refreshToken: string): Promise<{ token: string; refreshToken: string } | null> {
        try {
            const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as UserPayload;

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
                return null;
            }

            const userPayload: UserPayload = {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                category: user.category,
            };

            const newToken = this.generateToken(userPayload);
            const newRefreshToken = this.generateRefreshToken(userPayload);

            return { token: newToken, refreshToken: newRefreshToken };
        } catch {
            return null;
        }
    }

    async getUserById(id: string): Promise<UserPayload | null> {
        const user = await prisma.user.findUnique({
            where: { id },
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
            return null;
        }

        return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            category: user.category,
        };
    }

    private generateToken(payload: UserPayload): string {
        return jwt.sign(payload, env.JWT_SECRET, {
            expiresIn: env.JWT_EXPIRES_IN,
        });
    }

    private generateRefreshToken(payload: UserPayload): string {
        return jwt.sign({ id: payload.id }, env.JWT_REFRESH_SECRET, {
            expiresIn: env.JWT_REFRESH_EXPIRES_IN,
        });
    }
}

export const authService = new AuthService();
