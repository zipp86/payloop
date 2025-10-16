import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownLeft, Plus, Minus, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';

export default function TransactionList({ transactions, isLoading, viewType = 'user' }) {
  const getTransactionIcon = (type, walletId, payerWalletId) => {
    if (type === 'deposit') return <Plus className="w-5 h-5" />;
    if (type === 'withdrawal') return <Minus className="w-5 h-5" />;
    
    const isReceiving = walletId === payerWalletId ? false : true;
    return isReceiving ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />;
  };

  const getTransactionColor = (type, walletId, payerWalletId) => {
    if (type === 'deposit') return 'text-green-600 bg-green-50';
    if (type === 'withdrawal') return 'text-orange-600 bg-orange-50';
    
    const isReceiving = walletId === payerWalletId ? false : true;
    return isReceiving ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50';
  };

  const getStatusBadge = (status) => {
    const colors = {
      success: 'bg-green-100 text-green-800 border-green-200',
      failed: 'bg-red-100 text-red-800 border-red-200',
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    };
    return colors[status] || colors.pending;
  };

  if (isLoading) {
    return (
      <Card className="shadow-lg border-none">
        <CardHeader className="border-b border-gray-100">
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="w-12 h-12 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-32 mb-2" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-6 w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownLeft, Plus, Minus, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';

export default function TransactionList({ transactions, isLoading, viewType = 'user' }) {
  const getTransactionIcon = (type, walletId, payerWalletId) => {
    if (type === 'deposit') return <Plus className="w-5 h-5" />;
    if (type === 'withdrawal') return <Minus className="w-5 h-5" />;
    
    const isReceiving = walletId === payerWalletId ? false : true;
    return isReceiving ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />;
  };

  const getTransactionColor = (type, walletId, payerWalletId) => {
    if (type === 'deposit') return 'text-green-600 bg-green-50';
    if (type === 'withdrawal') return 'text-orange-600 bg-orange-50';
    
    const isReceiving = walletId === payerWalletId ? false : true;
    return isReceiving ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50';
  };

  const getStatusBadge = (status) => {
    const colors = {
      success: 'bg-green-100 text-green-800 border-green-200',
      failed: 'bg-red-100 text-red-800 border-red-200',
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    };
    return colors[status] || colors.pending;
  };

  if (isLoading) {
    return (
      <Card className="shadow-lg border-none">
        <CardHeader className="border-b border-gray-100">
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="w-12 h-12 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-32 mb-2" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-6 w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-none">
      <CardHeader className="border-b border-gray-100">
        <CardTitle className="text-xl">Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <AnimatePresence>
          {transactions.length === 0 ? (
            <div className="p-12 text-center">
              <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No transactions yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {transactions.map((txn, index) => (
                <motion.div
                  key={txn.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-6 hover:bg-gray-50 transition-colors duration-200"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getTransactionColor(txn.type, txn.payee_wallet_id, txn.payer_wallet_id)}`}>
                      {getTransactionIcon(txn.type, txn.payee_wallet_id, txn.payer_wallet_id)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-gray-900 truncate">
                          {viewType === 'merchant' ? txn.user_name : txn.merchant_name || 'Unknown'}
                        </p>
                        <Badge variant="outline" className={`${getStatusBadge(txn.status)} text-xs border`}>
                          {txn.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500">
                        {txn.type.charAt(0).toUpperCase() + txn.type.slice(1)} • {format(new Date(txn.created_date), 'MMM d, h:mm a')}
                      </p>
                      {txn.description && (
                        <p className="text-xs text-gray-400 mt-1">{txn.description}</p>
                      )}
                    </div>
                    
                    <div className="text-right">
                      <p className={`text-lg font-bold ${
                        txn.payee_wallet_id === txn.payer_wallet_id ? 'text-gray-900' : 
                        txn.type === 'deposit' || (viewType === 'merchant' && txn.type === 'payment') ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {(txn.type === 'deposit' || (viewType === 'merchant' && txn.type === 'payment')) ? '+' : '-'}
                        ${txn.amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-400">
                        ID: {txn.transaction_id.slice(0, 8)}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
  return (
    <Card className="shadow-lg border-none">
      <CardHeader className="border-b border-gray-100">
        <CardTitle className="text-xl">Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <AnimatePresence>
          {transactions.length === 0 ? (
            <div className="p-12 text-center">
              <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No transactions yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {transactions.map((txn, index) => (
                <motion.div
                  key={txn.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-6 hover:bg-gray-50 transition-colors duration-200"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getTransactionColor(txn.type, txn.payee_wallet_id, txn.payer_wallet_id)}`}>
                      {getTransactionIcon(txn.type, txn.payee_wallet_id, txn.payer_wallet_id)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-gray-900 truncate">
                          {viewType === 'merchant' ? txn.user_name : txn.merchant_name || 'Unknown'}
                        </p>
                        <Badge variant="outline" className={`${getStatusBadge(txn.status)} text-xs border`}>
                          {txn.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500">
                        {txn.type.charAt(0).toUpperCase() + txn.type.slice(1)} • {format(new Date(txn.created_date), 'MMM d, h:mm a')}
                      </p>
                      {txn.description && (
                        <p className="text-xs text-gray-400 mt-1">{txn.description}</p>
                      )}
                    </div>
                    
                    <div className="text-right">
                      <p className={`text-lg font-bold ${
                        txn.payee_wallet_id === txn.payer_wallet_id ? 'text-gray-900' : 
                        txn.type === 'deposit' || (viewType === 'merchant' && txn.type === 'payment') ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {(txn.type === 'deposit' || (viewType === 'merchant' && txn.type === 'payment')) ? '+' : '-'}
                        ${txn.amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-400">
                        ID: {txn.transaction_id.slice(0, 8)}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}