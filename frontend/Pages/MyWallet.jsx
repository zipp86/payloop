import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { RefreshCw, Share2 } from 'lucide-react';
import QRCodeDisplay from '../components/wallet/QRCodeDisplay';
import BalanceCard from '../components/wallet/BalanceCard';
import TransactionList from '../components/wallet/TransactionList';
import GoogleWalletButton from '../components/wallet/GoogleWalletButton';
import SaveQRCode from '../components/wallet/SaveQRCode';

export default function MyWallet() {
  const queryClient = useQueryClient();
  const [wallet, setWallet] = useState(null);
  const [recentChange, setRecentChange] = useState(null);

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: wallets, isLoading: walletsLoading } = useQuery({
    queryKey: ['userWallets', user?.email],
    queryFn: () => base44.entities.Wallet.filter({ user_id: user.email }),
    enabled: !!user,
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ['userTransactions', wallet?.id],
    queryFn: () => {
      return base44.entities.Transaction.filter({
        $or: [
          { payer_wallet_id: wallet.id },
          { payee_wallet_id: wallet.id }
        ]
      }, '-created_date', 20);
    },
    enabled: !!wallet,
  });

  const createWalletMutation = useMutation({
    mutationFn: async () => {
      const qrToken = `WALLET-${user.email}-${Date.now()}`;
      return base44.entities.Wallet.create({
        user_id: user.email,
        balance: 0,
        qr_token: qrToken,
        status: 'active',
        wallet_type: 'user'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userWallets'] });
    },
  });

  useEffect(() => {
    if (wallets && wallets.length > 0) {
      setWallet(wallets[0]);
    } else if (user && wallets && wallets.length === 0 && !walletsLoading) {
      createWalletMutation.mutate();
    }
  }, [wallets, user, walletsLoading]);

  useEffect(() => {
    if (transactions && transactions.length > 0) {
      const latest = transactions[0];
      if (latest.payee_wallet_id === wallet?.id) {
        setRecentChange(latest.amount);
      } else {
        setRecentChange(-latest.amount);
      }
    }
  }, [transactions, wallet]);

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['userWallets'] });
    queryClient.invalidateQueries({ queryKey: ['userTransactions'] });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'PayLoop Wallet',
          text: `My PayLoop wallet QR: ${wallet.qr_token}`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share cancelled or failed');
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(wallet.qr_token);
      alert('QR token copied to clipboard!');
    }
  };

  if (!wallet) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Setting up your wallet...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">My Wallet</h1>
            <p className="text-gray-600">Manage your digital wallet and transactions</p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={handleShare}
              variant="outline"
              className="gap-2 shadow-sm hover:shadow-md transition-shadow"
            >
              <Share2 className="w-4 h-4" />
              Share
            </Button>
            <Button
              onClick={handleRefresh}
              variant="outline"
              className="gap-2 shadow-sm hover:shadow-md transition-shadow"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2 space-y-6">
            <BalanceCard balance={wallet.balance || 0} recentChange={recentChange} />
            
            <div className="space-y-4">
              <GoogleWalletButton 
                qrToken={wallet.qr_token} 
                userName={user?.full_name || 'User'}
                balance={wallet.balance || 0}
              />
              
              <SaveQRCode 
                qrToken={wallet.qr_token}
                userName={user?.full_name || 'User'}
              />
            </div>
          </div>
          
          <div>
            <QRCodeDisplay qrToken={wallet.qr_token} userName={user?.full_name || 'User'} />
          </div>
        </div>

        <TransactionList 
          transactions={transactions || []} 
          isLoading={transactionsLoading}
          viewType="user"
        />
      </div>
    </div>
  );
}