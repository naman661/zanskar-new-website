import Link from 'next/link';
import { Calendar, Trophy, Cpu, ArrowRight, Sparkles } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const categories = [
    {
        name: 'Cultural',
        slug: 'cultural',
        icon: Calendar,
        description: 'Music, dance, drama, and artistic expressions that celebrate our diverse heritage.',
        gradient: 'from-amber-500 to-orange-600',
        bgGradient: 'from-amber-50 to-orange-50',
    },
    {
        name: 'Sports',
        slug: 'sports',
        icon: Trophy,
        description: 'Compete, collaborate, and conquer in various sporting events and tournaments.',
        gradient: 'from-emerald-500 to-teal-600',
        bgGradient: 'from-emerald-50 to-teal-50',
    },
    {
        name: 'Technical',
        slug: 'technical',
        icon: Cpu,
        description: 'Hackathons, workshops, and tech talks to fuel your innovation and curiosity.',
        gradient: 'from-indigo-500 to-purple-600',
        bgGradient: 'from-indigo-50 to-purple-50',
    },
];

export default function HomePage() {
    return (
        <div className="animate-fade-in">
            {/* Hero Section */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-700" />
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />

                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
                    <div className="text-center">
                        <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 text-white/90 text-sm font-medium mb-6 backdrop-blur-sm">
                            <Sparkles className="w-4 h-4 mr-2" />
                            Welcome to Zanskar Hostel
                        </div>

                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
                            Where Memories are Made,
                            <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-300">
                                Legends are Born
                            </span>
                        </h1>

                        <p className="text-lg text-white/80 max-w-2xl mx-auto mb-8">
                            Experience the vibrant life at Zanskar Hostel. From cultural celebrations to
                            sporting victories and technical innovations — be part of something extraordinary.
                        </p>

                        <div className="flex flex-wrap justify-center gap-4">
                            <Link href="/cultural">
                                <Button size="lg" className="bg-white text-primary-700 hover:bg-gray-50">
                                    Explore Events
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </Button>
                            </Link>
                            <Link href="/auth/login">
                                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                                    Login to Dashboard
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Wave decoration */}
                <div className="absolute bottom-0 left-0 right-0">
                    <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="rgb(250, 250, 252)" />
                    </svg>
                </div>
            </section>

            {/* Categories Section */}
            <section className="py-16 lg:py-24">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                            Discover Our Events
                        </h2>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Explore the three pillars of hostel life — each offering unique
                            opportunities to learn, compete, and celebrate.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                        {categories.map((category) => {
                            const Icon = category.icon;

                            return (
                                <Link key={category.slug} href={`/${category.slug}`}>
                                    <Card
                                        variant="hover"
                                        padding="none"
                                        className="h-full overflow-hidden group cursor-pointer"
                                    >
                                        <div className={`h-32 bg-gradient-to-br ${category.bgGradient} flex items-center justify-center`}>
                                            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${category.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                                <Icon className="w-8 h-8 text-white" />
                                            </div>
                                        </div>
                                        <div className="p-6">
                                            <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                                                {category.name}
                                            </h3>
                                            <p className="text-gray-600 mb-4">
                                                {category.description}
                                            </p>
                                            <span className="inline-flex items-center text-primary-600 font-medium group-hover:gap-2 transition-all">
                                                View Events
                                                <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                                            </span>
                                        </div>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 bg-gray-50">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        {[
                            { value: '50+', label: 'Events per Year' },
                            { value: '500+', label: 'Active Members' },
                            { value: '100+', label: 'Achievements' },
                            { value: '10+', label: 'Years of Excellence' },
                        ].map((stat) => (
                            <div key={stat.label} className="text-center">
                                <div className="text-3xl lg:text-4xl font-bold text-primary-600 mb-2">
                                    {stat.value}
                                </div>
                                <div className="text-gray-600">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
