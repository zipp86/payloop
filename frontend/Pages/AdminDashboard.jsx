import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, Users, Store, Activity } from 'lucide-react';
import TransactionList from '../components/wallet/TransactionList';
import { Badge } from '@/components/ui/badge';

export default function AdminDashboard() {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: allWallets } = useQuery({
    queryKey: ['allWallets'],
    queryFn: () => base44.entities.Wallet.list('-created_date', 100),
    enabled: user?.role === 'admin',
  });

  const { data: allMerchants } = useQuery({
    queryKey: ['allMerchants'],
    queryFn: () => base44.entities.Merchant.list('-created_date', 100),
    enabled: user?.role === 'admin',
  });

  const { data: allTransactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ['allTransactions'],
    queryFn: () => base44.entities.Transaction.list('-created_date', 100),
    enabled: user?.role === 'admin',
  });

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Activity className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600">You need admin privileges to access this page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const calculateSystemStats = () => {
    const totalBalance = allWallets?.reduce((sum, w) => sum + (w.balance || 0), 0) || 0;
    const totalVolume = allTransactions?.filter(t => t.status === 'success').reduce((sum, t) => sum + t.amount, 0) || 0;
    const userWallets = allWallets?.filter(w => w.wallet_type === 'user').length || 0;
    const merchantWallets = allWallets?.filter(w => w.wallet_type === 'merchant').length || 0;

    return { totalBalance, totalVolume, userWallets, merchantWallets };
  };

  const stats = calculateSystemStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Badge className="bg-purple-600 text-white">Admin</Badge>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">System Control Panel</h1>
          </div>
          <p className="text-gray-600">Monitor and manage the entire payment ecosystem</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-xl border-none">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-indigo-100">
                <Wallet className="w-4 h-4" />
                Total System Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">${stats.totalBalance.toFixed(2)}</p>
              <p className="text-sm text-indigo-100 mt-1">All wallets combined</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white shadow-xl border-none">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-green-100">
                <Activity className="w-4 h-4" />
                Transaction Volume
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">${stats.totalVolume.toFixed(2)}</p>
              <p className="text-sm text-green-100 mt-1">Total processed</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-xl border-none">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-blue-100">
                <Users className="w-4 h-4" />
                User Wallets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.userWallets}</p>
              <p className="text-sm text-blue-100 mt-1">Active users</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-xl border-none">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-orange-100">
                <Store className="w-4 h-4" />
                Merchants
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.merchantWallets}</p>
              <p className="text-sm text-orange-100 mt-1">Active merchants</p>
            </CardContent>
          </Card>
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">System Transaction Ledger</h2>
          <p className="text-gray-600 mb-6">Real-time view of all payment activities across the network</p>
        </div>

        <TransactionList 
          transactions={allTransactions || []} 
          isLoading={transactionsLoading}
          viewType="admin"
        />
      </div>
    </div>
  );
}