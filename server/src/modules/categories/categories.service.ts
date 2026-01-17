import prisma from '../../config/database.js';

export class CategoriesService {
    async getAllCategories() {
        return prisma.category.findMany({
            orderBy: { name: 'asc' },
            select: {
                id: true,
                name: true,
                slug: true,
                description: true,
            },
        });
    }

    async getCategoryBySlug(slug: string) {
        return prisma.category.findUnique({
            where: { slug },
        });
    }

    async getCategoryById(id: string) {
        return prisma.category.findUnique({
            where: { id },
        });
    }
}

export const categoriesService = new CategoriesService();
