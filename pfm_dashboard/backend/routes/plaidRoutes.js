import express from 'express';
import {
    createLinkToken,
    exchangePublicToken,
    getAccounts,
    manualSync,
    removeAccount,
} from '../controllers/plaidController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/create-link-token', createLinkToken);
router.post('/exchange-public-token', exchangePublicToken);
router.get('/accounts', getAccounts);
router.post('/sync', manualSync);
router.delete('/accounts/:accountId', removeAccount);

export default router;