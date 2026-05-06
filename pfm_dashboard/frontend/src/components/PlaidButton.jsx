import React, { useEffect, useState } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { plaidService } from '../services/api';
import toast from 'react-hot-toast';
import { BanknotesIcon } from '@heroicons/react/24/outline';

const PlaidButton = ({ onSuccess }) => {
    const [linkToken, setLinkToken] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isCreatingToken, setIsCreatingToken] = useState(true);

    useEffect(() => {
        const createLinkToken = async () => {
            try {
                const response = await plaidService.createLinkToken();
                setLinkToken(response.data.link_token);
            } catch (error) {
                console.error('Error creating link token:', error);
                toast.error('Failed to initialize bank connection');
            } finally {
                setIsCreatingToken(false);
            }
        };
        createLinkToken();
    }, []);

    const { open, ready } = usePlaidLink({
        token: linkToken,
        onSuccess: async (publicToken, metadata) => {
            setLoading(true);
            try {
                const response = await plaidService.exchangePublicToken(publicToken);
                toast.success(`Successfully linked ${response.data.accounts.length} account(s)!`);
                if (onSuccess) onSuccess(response.data.accounts);
            } catch (error) {
                console.error('Error exchanging public token:', error);
                toast.error('Failed to link bank account');
            } finally {
                setLoading(false);
            }
        },
        onExit: () => {
            console.log('Plaid Link exited');
        },
    });

    return (
        <button
            onClick={() => open()}
            disabled={!ready || loading || isCreatingToken}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
            <BanknotesIcon className="h-5 w-5 mr-2" />
            {loading ? 'Connecting...' : isCreatingToken ? 'Initializing...' : 'Connect Bank Account'}
        </button>
    );
};

export default PlaidButton;