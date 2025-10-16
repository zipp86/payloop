import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, TrendingUp, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BalanceCard({ balance, recentChange }) {
  return (
    <Card className="bg-white shadow-lg border-none overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-emerald-50 border-b border-gray-100 pb-4">
        <CardTitle className="flex items-center gap-2 text-gray-900">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-emerald-600 rounded-xl flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg">Wallet Balance</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-8 pb-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="text-center"
        >
          <div className="mb-4">
            <p className="text-sm text-gray-500 mb-2">Available Balance</p>
            <p className="text-5xl font-bold text-gray-900">
              ${balance.toFixed(2)}
            </p>
          </div>
          
          {recentChange !== null && recentChange !== 0 && (
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${
              recentChange > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}>
              {recentChange > 0 ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span className="text-sm font-semibold">
                {recentChange > 0 ? '+' : ''}${Math.abs(recentChange).toFixed(2)} recent
              </span>
            </div>
          )}
        </motion.div>
      </CardContent>
    </Card>
  );
}