import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, DollarSign, Users, Activity } from 'lucide-react';
import TransactionList from '../components/wallet/TransactionList';

export default function MerchantDashboard() {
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

  const merchantWallet = wallets?.[0];

  const { data: transactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ['merchantTransactions', merchantWallet?.id],
    queryFn: () => {
      return base44.entities.Transaction.filter({
        $or: [
          { payer_wallet_id: merchantWallet.id },
          { payee_wallet_id: merchantWallet.id }
        ]
      }, '-created_date', 50);
    },
    enabled: !!merchantWallet,
  });

  const calculateStats = () => {
    if (!transactions) return { sales: 0, deposits: 0, withdrawals: 0, customers: 0 };

    const sales = transactions
      .filter(t => t.type === 'payment' && t.payee_wallet_id === merchantWallet.id)
      .reduce((sum, t) => sum + t.amount, 0);

    const deposits = transactions
      .filter(t => t.type === 'deposit')
      .reduce((sum, t) => sum + t.amount, 0);

    const withdrawals = transactions
      .filter(t => t.type === 'withdrawal')
      .reduce((sum, t) => sum + t.amount, 0);

    const uniqueCustomers = new Set(
      transactions.map(t => t.payer_wallet_id !== merchantWallet.id ? t.payer_wallet_id : t.payee_wallet_id)
    ).size;

    return { sales, deposits, withdrawals, customers: uniqueCustomers };
  };

  const stats = calculateStats();

  if (!merchantWallet) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading merchant dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Merchant Dashboard
          </h1>
          <p className="text-gray-600">{merchants?.[0]?.business_name || 'Your Business'}</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-xl border-none">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-blue-100">
                <DollarSign className="w-4 h-4" />
                Total Sales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">${stats.sales.toFixed(2)}</p>
              <p className="text-sm text-blue-100 mt-1">All time revenue</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white shadow-xl border-none">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-green-100">
                <TrendingUp className="w-4 h-4" />
                Cash Deposits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">${stats.deposits.toFixed(2)}</p>
              <p className="text-sm text-green-100 mt-1">Customer deposits</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-xl border-none">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-orange-100">
                <Activity className="w-4 h-4" />
                Withdrawals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">${stats.withdrawals.toFixed(2)}</p>
              <p className="text-sm text-orange-100 mt-1">Cash given out</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-xl border-none">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-purple-100">
                <Users className="w-4 h-4" />
                Customers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.customers}</p>
              <p className="text-sm text-purple-100 mt-1">Unique customers</p>
            </CardContent>
          </Card>
        </div>

        <TransactionList 
          transactions={transactions || []} 
          isLoading={transactionsLoading}
          viewType="merchant"
        />
      </div>
    </div>
  );
}