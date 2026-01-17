import Link from 'next/link';
import { Users, ArrowRight, Building2, Heart, Star } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function AlumniPage() {
    return (
        <div className="animate-fade-in">
            {/* Hero */}
            <section className="bg-gradient-to-br from-purple-600 to-indigo-700 py-16 lg:py-24">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
                    <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-6">
                        <Users className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                        Alumni Network
                    </h1>
                    <p className="text-lg text-white/80 max-w-2xl mx-auto">
                        Connect with generations of Zanskar Hostel alumni. Share experiences,
                        mentor current students, and stay connected with your hostel family.
                    </p>
                </div>
            </section>

            {/* Coming Soon Content */}
            <section className="py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <span className="inline-flex items-center px-4 py-2 rounded-full bg-purple-100 text-purple-700 text-sm font-medium mb-4">
                            Coming Soon
                        </span>
                        <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">
                            We're Building Something Special
                        </h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            The Alumni Network is under development. Soon you'll be able to
                            register, connect, and contribute to the Zanskar community.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                        {[
                            {
                                icon: Building2,
                                title: 'Alumni Directory',
                                description: 'Find and connect with fellow alumni from your batch and beyond.',
                            },
                            {
                                icon: Heart,
                                title: 'Mentorship',
                                description: 'Guide current students with your experience and expertise.',
                            },
                            {
                                icon: Star,
                                title: 'Events & Reunions',
                                description: 'Stay updated on alumni meets, reunions, and special events.',
                            },
                        ].map((feature) => {
                            const Icon = feature.icon;
                            return (
                                <Card key={feature.title} variant="gradient" padding="lg" className="text-center">
                                    <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mx-auto mb-4">
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                                    <p className="text-sm text-gray-600">{feature.description}</p>
                                </Card>
                            );
                        })}
                    </div>

                    <div className="text-center mt-12">
                        <Link href="/">
                            <Button variant="outline">
                                <ArrowRight className="w-4 h-4 mr-2 rotate-180" />
                                Back to Home
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
