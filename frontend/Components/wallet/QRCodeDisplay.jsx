import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { QrCode } from 'lucide-react';

export default function QRCodeDisplay({ qrToken, userName }) {
  return (
    <Card className="bg-gradient-to-br from-blue-600 to-emerald-600 text-white shadow-2xl border-none overflow-hidden">
      <CardContent className="p-8">
        <div className="flex flex-col items-center">
          <div className="mb-6 text-center">
            <h3 className="text-2xl font-bold mb-2">Your Payment QR</h3>
            <p className="text-blue-100 text-sm">Show this to merchant at checkout</p>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-xl">
            <div className="w-48 h-48 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl">
              <div className="text-center">
                <QrCode className="w-32 h-32 text-gray-800 mx-auto mb-3" />
                <div className="text-xs font-mono text-gray-600 break-all px-2">
                  {qrToken}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-blue-100 mb-1">Account Holder</p>
            <p className="text-lg font-semibold">{userName}</p>
          </div>

          <div className="mt-6 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-3 w-full">
            <p className="text-xs text-blue-100 text-center">
              This QR code is unique to your wallet. Never share screenshots or photos of it publicly.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}