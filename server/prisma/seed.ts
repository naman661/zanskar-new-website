import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create categories
    const cultural = await prisma.category.upsert({
        where: { slug: 'cultural' },
        update: {},
        create: {
            name: 'Cultural',
            slug: 'cultural',
            description: 'Cultural events and activities',
        },
    });

    const sports = await prisma.category.upsert({
        where: { slug: 'sports' },
        update: {},
        create: {
            name: 'Sports',
            slug: 'sports',
            description: 'Sports events and competitions',
        },
    });

    const technical = await prisma.category.upsert({
        where: { slug: 'technical' },
        update: {},
        create: {
            name: 'Technical',
            slug: 'technical',
            description: 'Technical events and workshops',
        },
    });

    console.log('✅ Categories created:', { cultural, sports, technical });

    // Create default admin/warden user
    const hashedPassword = await bcrypt.hash('admin123', 12);

    const warden = await prisma.user.upsert({
        where: { email: 'warden@zanskar.edu' },
        update: {},
        create: {
            email: 'warden@zanskar.edu',
            passwordHash: hashedPassword,
            name: 'Hostel Warden',
            role: 'warden',
            isActive: true,
        },
    });

    console.log('✅ Warden user created:', { id: warden.id, email: warden.email });

    // Create sample secretary users
    const culturalSecretary = await prisma.user.upsert({
        where: { email: 'cultural.secretary@zanskar.edu' },
        update: {},
        create: {
            email: 'cultural.secretary@zanskar.edu',
            passwordHash: hashedPassword,
            name: 'Cultural Secretary',
            role: 'secretary',
            category: 'cultural',
            isActive: true,
        },
    });

    const sportsSecretary = await prisma.user.upsert({
        where: { email: 'sports.secretary@zanskar.edu' },
        update: {},
        create: {
            email: 'sports.secretary@zanskar.edu',
            passwordHash: hashedPassword,
            name: 'Sports Secretary',
            role: 'secretary',
            category: 'sports',
            isActive: true,
        },
    });

    const technicalSecretary = await prisma.user.upsert({
        where: { email: 'technical.secretary@zanskar.edu' },
        update: {},
        create: {
            email: 'technical.secretary@zanskar.edu',
            passwordHash: hashedPassword,
            name: 'Technical Secretary',
            role: 'secretary',
            category: 'technical',
            isActive: true,
        },
    });

    console.log('✅ Secretary users created');

    console.log('🎉 Seeding completed!');
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
