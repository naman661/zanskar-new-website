import Link from 'next/link';
import { Wrench, ArrowRight, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function MaintenancePage() {
    return (
        <div className="animate-fade-in">
            {/* Hero */}
            <section className="bg-gradient-to-br from-slate-600 to-slate-800 py-16 lg:py-24">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
                    <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-6">
                        <Wrench className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                        Maintenance Requests
                    </h1>
                    <p className="text-lg text-white/80 max-w-2xl mx-auto">
                        Report issues, track repair status, and help keep our hostel in top shape.
                    </p>
                </div>
            </section>

            {/* Coming Soon Content */}
            <section className="py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <span className="inline-flex items-center px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-sm font-medium mb-4">
                            Under Development
                        </span>
                        <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">
                            Maintenance Portal Coming Soon
                        </h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            We're working on a streamlined system for reporting and tracking
                            maintenance issues. Stay tuned for updates!
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                        {[
                            {
                                icon: AlertTriangle,
                                title: 'Report Issues',
                                description: 'Easily submit maintenance requests for any hostel facility.',
                            },
                            {
                                icon: Clock,
                                title: 'Track Status',
                                description: 'Monitor the progress of your requests in real-time.',
                            },
                            {
                                icon: CheckCircle,
                                title: 'Resolution History',
                                description: 'View past requests and their resolution details.',
                            },
                        ].map((feature) => {
                            const Icon = feature.icon;
                            return (
                                <Card key={feature.title} variant="gradient" padding="lg" className="text-center">
                                    <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto mb-4">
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
