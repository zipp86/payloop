import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';

import authMe from './api/auth/me.js';
import walletFilter from './api/entities/Wallet/filter.js';
import walletCreate from './api/entities/Wallet/create.js';
import walletUpdate from './api/entities/Wallet/update.js';
import merchantFilter from './api/entities/Merchant/filter.js';
import merchantCreate from './api/entities/Merchant/create.js';
import transactionFilter from './api/entities/Transaction/filter.js';
import transactionCreate from './api/entities/Transaction/create.js';

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Routes
app.use('/api/auth/me', authMe);
app.use('/api/entities/wallet/filter', walletFilter);
app.use('/api/entities/wallet/create', walletCreate);
app.use('/api/entities/wallet/update', walletUpdate);
app.use('/api/entities/merchant/filter', merchantFilter);
app.use('/api/entities/merchant/create', merchantCreate);
app.use('/api/entities/transaction/filter', transactionFilter);
app.use('/api/entities/transaction/create', transactionCreate);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ PayLoop backend running on port ${PORT}`));
