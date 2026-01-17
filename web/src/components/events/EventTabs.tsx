'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface Tab {
    id: string;
    label: string;
    count?: number;
}

interface EventTabsProps {
    tabs: Tab[];
    activeTab: string;
    onTabChange: (tabId: string) => void;
}

export default function EventTabs({ tabs, activeTab, onTabChange }: EventTabsProps) {
    return (
        <div className="border-b border-gray-200">
            <nav className="flex space-x-8" aria-label="Tabs">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => onTabChange(tab.id)}
                        className={cn(
                            'py-4 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap',
                            activeTab === tab.id
                                ? 'border-primary-500 text-primary-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        )}
                    >
                        {tab.label}
                        {tab.count !== undefined && (
                            <span
                                className={cn(
                                    'ml-2 py-0.5 px-2 rounded-full text-xs',
                                    activeTab === tab.id
                                        ? 'bg-primary-100 text-primary-600'
                                        : 'bg-gray-100 text-gray-600'
                                )}
                            >
                                {tab.count}
                            </span>
                        )}
                    </button>
                ))}
            </nav>
        </div>
    );
}
