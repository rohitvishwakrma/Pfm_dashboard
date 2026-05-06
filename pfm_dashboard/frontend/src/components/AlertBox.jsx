import React from 'react';
import { XMarkIcon, InformationCircleIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const AlertBox = ({ type, message, onClose }) => {
    const types = {
        success: {
            icon: CheckCircleIcon,
            bgColor: 'bg-green-50 dark:bg-green-900/20',
            borderColor: 'border-green-400',
            textColor: 'text-green-800 dark:text-green-200',
            iconColor: 'text-green-400',
        },
        error: {
            icon: ExclamationTriangleIcon,
            bgColor: 'bg-red-50 dark:bg-red-900/20',
            borderColor: 'border-red-400',
            textColor: 'text-red-800 dark:text-red-200',
            iconColor: 'text-red-400',
        },
        warning: {
            icon: ExclamationTriangleIcon,
            bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
            borderColor: 'border-yellow-400',
            textColor: 'text-yellow-800 dark:text-yellow-200',
            iconColor: 'text-yellow-400',
        },
        info: {
            icon: InformationCircleIcon,
            bgColor: 'bg-blue-50 dark:bg-blue-900/20',
            borderColor: 'border-blue-400',
            textColor: 'text-blue-800 dark:text-blue-200',
            iconColor: 'text-blue-400',
        },
    };

    const config = types[type] || types.info;
    const Icon = config.icon;

    return (
        <div className={`rounded-lg ${config.bgColor} p-4 border-l-4 ${config.borderColor} mb-4 animate-fadeIn`}>
            <div className="flex">
                <div className="flex-shrink-0">
                    <Icon className={`h-5 w-5 ${config.iconColor}`} />
                </div>
                <div className="ml-3 flex-1">
                    <p className={`text-sm ${config.textColor}`}>{message}</p>
                </div>
                {onClose && (
                    <div className="ml-auto pl-3">
                        <div className="-mx-1.5 -my-1.5">
                            <button
                                onClick={onClose}
                                className={`inline-flex rounded-md p-1.5 ${config.textColor} hover:bg-opacity-20 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors`}
                            >
                                <XMarkIcon className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AlertBox;