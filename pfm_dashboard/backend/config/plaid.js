
import dotenv from 'dotenv';
import fs from 'fs';
console.log('Current working directory:', process.cwd());
console.log('ENV FILE EXISTS:', fs.existsSync('.env'));
dotenv.config();
import { Configuration, PlaidApi, PlaidEnvironments  } from 'plaid';

const configuration = new Configuration({
    basePath: PlaidEnvironments[process.env.PLAID_ENV || 'sandbox'],
    baseOptions: {
        headers: {
            'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
            'PLAID-SECRET': process.env.PLAID_SECRET,
        },
    },
});

const plaidClient = new PlaidApi(configuration);

console.log('PLAID_CLIENT_ID:', process.env.PLAID_CLIENT_ID);
console.log('PLAID_SECRET:', process.env.PLAID_SECRET);

export default plaidClient;