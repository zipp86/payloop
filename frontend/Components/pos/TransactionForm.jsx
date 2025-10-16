import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShoppingCart, Plus, Minus, ScanLine, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function TransactionForm({ onSubmit, isProcessing, error }) {
  const [transactionType, setTransactionType] = useState('payment');
  const [qrToken, setQrToken] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      type: transactionType,
      qr_token: qrToken,
      amount: parseFloat(amount),
      description
    });
  };

  const getIcon = () => {
    switch (transactionType) {
      case 'payment': return <ShoppingCart className="w-5 h-5" />;
      case 'deposit': return <Plus className="w-5 h-5" />;
      case 'withdrawal': return <Minus className="w-5 h-5" />;
      default: return <ShoppingCart className="w-5 h-5" />;
    }
  };

  const getColor = () => {
    switch (transactionType) {
      case 'payment': return 'from-blue-600 to-indigo-600';
      case 'deposit': return 'from-green-600 to-emerald-600';
      case 'withdrawal': return 'from-orange-600 to-red-600';
      default: return 'from-blue-600 to-indigo-600';
    }
  };

  return (
    <Card className="shadow-xl border-none">
      <CardHeader className={`bg-gradient-to-r ${getColor()} text-white`}>
        <CardTitle className="flex items-center gap-3 text-2xl">
          {getIcon()}
          Process Transaction
        </CardTitle>
      </CardHeader>
      <CardContent className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-3 block">
              Transaction Type
            </Label>
            <Tabs value={transactionType} onValueChange={setTransactionType} className="w-full">
              <TabsList className="grid w-full grid-cols-3 bg-gray-100 p-1">
                <TabsTrigger value="payment" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Payment
                </TabsTrigger>
                <TabsTrigger value="deposit" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Deposit
                </TabsTrigger>
                <TabsTrigger value="withdrawal" className="data-[state=active]:bg-orange-600 data-[state=active]:text-white">
                  <Minus className="w-4 h-4 mr-2" />
                  Withdrawal
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div>
            <Label htmlFor="qrToken" className="text-sm font-semibold text-gray-700">
              Customer QR Code
            </Label>
            <div className="relative mt-2">
              <Input
                id="qrToken"
                value={qrToken}
                onChange={(e) => setQrToken(e.target.value)}
                placeholder="Scan or enter customer QR token"
                required
                className="pl-12 h-14 text-lg border-2 focus:border-emerald-500"
              />
              <ScanLine className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              In a real POS, this would auto-fill from QR scanner
            </p>
          </div>

          <div>
            <Label htmlFor="amount" className="text-sm font-semibold text-gray-700">
              Amount ($)
            </Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
              className="mt-2 h-14 text-2xl font-bold border-2 focus:border-emerald-500"
            />
          </div>

          <div>
            <Label htmlFor="description" className="text-sm font-semibold text-gray-700">
              Description (Optional)
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Transaction notes..."
              className="mt-2 border-2 focus:border-emerald-500"
              rows={3}
            />
          </div>

          {error && (
            <Alert variant="destructive" className="border-red-200 bg-red-50">
              <AlertDescription className="text-red-800">{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            disabled={isProcessing}
            className={`w-full h-14 text-lg font-semibold bg-gradient-to-r ${getColor()} hover:opacity-90 transition-opacity shadow-lg`}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                {getIcon()}
                <span className="ml-2">
                  Process {transactionType.charAt(0).toUpperCase() + transactionType.slice(1)}
                </span>
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}