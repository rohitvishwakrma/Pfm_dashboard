import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
    HomeIcon, 
    BanknotesIcon, 
    ChartBarIcon, 
    Cog6ToothIcon,
    CreditCardIcon,
    ArrowTrendingUpIcon,
    ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

const Sidebar = () => {
    const navigation = [
        { name: 'Dashboard', to: '/dashboard', icon: HomeIcon },
        { name: 'Transactions', to: '/transactions', icon: BanknotesIcon },
        { name: 'Analytics', to: '/analytics', icon: ChartBarIcon },
        { name: 'Settings', to: '/settings', icon: Cog6ToothIcon },
    ];

    return (
        <aside className="w-64 bg-white dark:bg-gray-800 shadow-lg h-screen sticky top-0 transition-colors">
            <div className="flex flex-col h-full">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center space-x-2">
                        <CreditCardIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                        <div>
                            <span className="text-xl font-bold text-gray-900 dark:text-white">PFM</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400">v1.0.0</p>
                        </div>
                    </div>
                </div>
                
                <nav className="flex-1 p-4 space-y-1">
                    {navigation.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.to}
                            className={({ isActive }) =>
                                `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                                    isActive
                                        ? 'bg-blue-50 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 shadow-sm'
                                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                }`
                            }
                        >
                            <item.icon className="h-5 w-5" />
                            <span className="font-medium">{item.name}</span>
                        </NavLink>
                    ))}
                </nav>
                
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg p-4 text-white">
                        <ArrowTrendingUpIcon className="h-6 w-6 mb-2" />
                        <p className="text-sm font-medium">Financial Tips</p>
                        <p className="text-xs opacity-90 mt-1">Save 20% of your income for better financial health</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;