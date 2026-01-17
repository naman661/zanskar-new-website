import Link from 'next/link';
import { Github, Twitter, Mail } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-gray-900 text-gray-300">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand */}
                    <div className="col-span-1 md:col-span-2">
                        <div className="flex items-center space-x-2 mb-4">
                            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                                <span className="text-white font-bold text-lg">Z</span>
                            </div>
                            <span className="text-xl font-bold text-white">Zanskar Hostel</span>
                        </div>
                        <p className="text-gray-400 max-w-md">
                            Your home away from home. Building memories, friendships, and futures together.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Quick Links</h3>
                        <ul className="space-y-2">
                            <li><Link href="/cultural" className="hover:text-white transition-colors">Cultural</Link></li>
                            <li><Link href="/sports" className="hover:text-white transition-colors">Sports</Link></li>
                            <li><Link href="/technical" className="hover:text-white transition-colors">Technical</Link></li>
                            <li><Link href="/alumni" className="hover:text-white transition-colors">Alumni</Link></li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Contact</h3>
                        <ul className="space-y-2">
                            <li className="flex items-center space-x-2">
                                <Mail className="w-4 h-4" />
                                <a href="mailto:hostel@zanskar.edu" className="hover:text-white transition-colors">
                                    hostel@zanskar.edu
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center">
                    <p className="text-sm text-gray-400">
                        © {new Date().getFullYear()} Zanskar Hostel. All rights reserved.
                    </p>
                    <div className="flex space-x-4 mt-4 md:mt-0">
                        <a href="#" className="text-gray-400 hover:text-white transition-colors">
                            <Twitter className="w-5 h-5" />
                        </a>
                        <a href="#" className="text-gray-400 hover:text-white transition-colors">
                            <Github className="w-5 h-5" />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
