import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, Store } from 'lucide-react';
import TransactionForm from '../components/pos/TransactionForm';
import { motion, AnimatePresence } from 'framer-motion';

export default function POSTerminal() {
  const queryClient = useQueryClient();
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [merchantWallet, setMerchantWallet] = useState(null);

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: merchants } = useQuery({
    queryKey: ['userMerchant', user?.email],
    queryFn: () => base44.entities.Merchant.filter({ owner_email: user.email }),
    enabled: !!user,
  });

  const { data: wallets } = useQuery({
    queryKey: ['merchantWallets', merchants?.[0]?.id],
    queryFn: async () => {
      if (!merchants || merchants.length === 0) return [];
      return base44.entities.Wallet.filter({ user_id: merchants[0].wallet_id });
    },
    enabled: !!merchants && merchants.length > 0,
  });

  const createMerchantMutation = useMutation({
    mutationFn: async () => {
      const terminalId = `TERM-${Date.now()}`;
      const walletQrToken = `MERCHANT-${user.email}-${Date.now()}`;
      
      const wallet = await base44.entities.Wallet.create({
        user_id: user.email,
        balance: 1000,
        qr_token: walletQrToken,
        status: 'active',
        wallet_type: 'merchant'
      });

      return base44.entities.Merchant.create({
        business_name: `${user.full_name}'s Store`,
        wallet_id: wallet.id,
        terminal_id: terminalId,
        auto_onboarded: true,
        owner_email: user.email,
        status: 'active'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userMerchant'] });
    },
  });

  useEffect(() => {
    if (user && merchants && merchants.length === 0) {
      createMerchantMutation.mutate();
    }
  }, [merchants, user]);

  useEffect(() => {
    if (wallets && wallets.length > 0) {
      setMerchantWallet(wallets[0]);
    }
  }, [wallets]);

  const processTransactionMutation = useMutation({
    mutationFn: async (data) => {
      setError(null);
      setSuccess(null);

      const customerWallets = await base44.entities.Wallet.filter({ qr_token: data.qr_token });
      
      if (!customerWallets || customerWallets.length === 0) {
        throw new Error('Invalid QR code. Customer wallet not found.');
      }

      const customerWallet = customerWallets[0];

      if (data.type === 'payment' && customerWallet.balance < data.amount) {
        throw new Error('Insufficient balance in customer wallet.');
      }

      if (data.type === 'withdrawal' && customerWallet.balance < data.amount) {
        throw new Error('Insufficient balance for withdrawal.');
      }

      let newCustomerBalance, newMerchantBalance;

      if (data.type === 'payment') {
        newCustomerBalance = customerWallet.balance - data.amount;
        newMerchantBalance = merchantWallet.balance + data.amount;
      } else if (data.type === 'deposit') {
        newCustomerBalance = customerWallet.balance + data.amount;
        newMerchantBalance = merchantWallet.balance - data.amount;
      } else if (data.type === 'withdrawal') {
        newCustomerBalance = customerWallet.balance - data.amount;
        newMerchantBalance = merchantWallet.balance + data.amount;
      }

      await Promise.all([
        base44.entities.Wallet.update(customerWallet.id, { balance: newCustomerBalance }),
        base44.entities.Wallet.update(merchantWallet.id, { balance: newMerchantBalance })
      ]);

      const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      return base44.entities.Transaction.create({
        transaction_id: transactionId,
        type: data.type,
        payer_wallet_id: data.type === 'deposit' ? merchantWallet.id : customerWallet.id,
        payee_wallet_id: data.type === 'deposit' ? customerWallet.id : merchantWallet.id,
        amount: data.amount,
        status: 'success',
        merchant_name: merchants[0].business_name,
        user_name: customerWallet.user_id,
        description: data.description || `${data.type} transaction`
      });
    },
    onSuccess: (transaction) => {
      setSuccess(`Transaction successful! ID: ${transaction.transaction_id}`);
      queryClient.invalidateQueries({ queryKey: ['merchantWallets'] });
      queryClient.invalidateQueries({ queryKey: ['merchantTransactions'] });
      
      setTimeout(() => setSuccess(null), 5000);
    },
    onError: (error) => {
      setError(error.message || 'Transaction failed. Please try again.');
    },
  });

  if (!merchantWallet) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing POS Terminal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Store className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">POS Terminal</h1>
              <p className="text-gray-600">{merchants?.[0]?.business_name || 'Merchant Terminal'}</p>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6"
            >
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <AlertDescription className="text-green-800 font-medium ml-2">
                  {success}
                </AlertDescription>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white shadow-lg border-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-gray-600">Terminal Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-gray-900">
                ${merchantWallet.balance.toFixed(2)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg border-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-gray-600">Terminal ID</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-mono text-gray-900">
                {merchants?.[0]?.terminal_id}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg border-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-gray-600">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <p className="text-sm font-semibold text-green-700">Online</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <TransactionForm
          onSubmit={(data) => processTransactionMutation.mutate(data)}
          isProcessing={processTransactionMutation.isPending}
          error={error}
        />
      </div>
    </div>
  );
}