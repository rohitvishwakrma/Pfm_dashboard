import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
    CurrencyDollarIcon, 
    ArrowPathIcon, 
    SunIcon, 
    MoonIcon,
    UserCircleIcon,
    BellIcon,
    ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const Navbar = ({ onSync, syncing }) => {
    const { user, logout } = useAuth();
    const { isDarkMode, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getPageTitle = () => {
        switch(location.pathname) {
            case '/dashboard':
                return 'Dashboard';
            case '/transactions':
                return 'Transactions';
            case '/analytics':
                return 'Analytics';
            case '/settings':
                return 'Settings';
            default:
                return 'Dashboard';
        }
    };

    return (
        <nav className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-20 transition-colors">
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center space-x-4">
                        <CurrencyDollarIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                                PFM Dashboard
                            </h1>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Personal Finance Management
                            </p>
                        </div>
                        <div className="hidden md:block ml-8">
                            <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                                {getPageTitle()}
                            </h2>
                        </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                        <button
                            onClick={onSync}
                            disabled={syncing}
                            className="relative group"
                            title="Sync with bank"
                        >
                            <div className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-lg text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/50 hover:bg-blue-200 dark:hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all">
                                <ArrowPathIcon className={`h-4 w-4 mr-1 ${syncing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform'}`} />
                                {syncing ? 'Syncing...' : 'Sync'}
                            </div>
                        </button>
                        
                        <button
                            onClick={toggleTheme}
                            className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            title={isDarkMode ? 'Light mode' : 'Dark mode'}
                        >
                            {isDarkMode ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
                        </button>
                        
                        <button
                            className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors relative"
                            title="Notifications"
                        >
                            <BellIcon className="h-5 w-5" />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                        </button>
                        
                        <div className="flex items-center space-x-3 pl-3 border-l border-gray-200 dark:border-gray-700">
                            <UserCircleIcon className="h-8 w-8 text-gray-500 dark:text-gray-400" />
                            <div className="hidden md:block">
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                                    {user?.name}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {user?.email}
                                </p>
                            </div>
                        </div>
                        
                        <button
                            onClick={handleLogout}
                            className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            title="Logout"
                        >
                            <ArrowRightOnRectangleIcon className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;