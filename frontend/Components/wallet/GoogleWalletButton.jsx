import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Smartphone, ExternalLink } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

export default function GoogleWalletButton({ qrToken, userName, balance }) {
  const [showDialog, setShowDialog] = useState(false);

  const downloadWalletCard = () => {
    // Create a canvas to generate the wallet card image
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 450;
    const ctx = canvas.getContext('2d');

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 800, 450);
    gradient.addColorStop(0, '#2563EB');
    gradient.addColorStop(1, '#059669');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 450);

    // White card overlay
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(0, 0, 800, 450);

    // Logo area
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 32px Inter, sans-serif';
    ctx.fillText('PayLoop Wallet', 40, 60);

    // Wallet holder name
    ctx.font = '24px Inter, sans-serif';
    ctx.fillStyle = '#E0F2FE';
    ctx.fillText('Account Holder', 40, 120);
    ctx.font = 'bold 36px Inter, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(userName, 40, 165);

    // Balance
    ctx.font = '20px Inter, sans-serif';
    ctx.fillStyle = '#E0F2FE';
    ctx.fillText('Available Balance', 40, 230);
    ctx.font = 'bold 48px Inter, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`$${balance.toFixed(2)}`, 40, 285);

    // QR Code placeholder (simplified for download)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(520, 100, 240, 240);
    ctx.fillStyle = '#1F2937';
    ctx.font = '14px monospace';
    ctx.fillText('QR CODE', 580, 215);
    ctx.fillText(qrToken.substring(0, 20), 540, 235);
    ctx.fillText(qrToken.substring(20, 40), 540, 255);

    // Instructions
    ctx.font = '16px Inter, sans-serif';
    ctx.fillStyle = '#E0F2FE';
    ctx.fillText('Show this card at merchant POS', 40, 380);
    ctx.fillText('Scan QR code for payment', 40, 410);

    // Convert to image and download
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `payloop-wallet-${Date.now()}.png`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    });
  };

  const generateGoogleWalletLink = () => {
    // This is a simplified version - full implementation requires backend JWT signing
    const passObject = {
      iss: 'payloop-wallet',
      typ: 'giftcard',
      origins: [],
      payload: {
        giftCardObjects: [{
          id: `wallet-${qrToken}`,
          classId: 'payloop-digital-wallet',
          state: 'ACTIVE',
          cardNumber: qrToken,
          pin: '',
          balance: {
            micros: balance * 1000000,
            currencyCode: 'USD'
          },
          balanceUpdateTime: {
            date: new Date().toISOString()
          },
          accountName: userName
        }]
      }
    };

    return `https://pay.google.com/gp/v/save/${btoa(JSON.stringify(passObject))}`;
  };

  return (
    <>
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogTrigger asChild>
          <Button 
            className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:opacity-90 text-white shadow-lg"
            size="lg"
          >
            <Smartphone className="w-5 h-5 mr-2" />
            Add to Google Wallet
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-emerald-600 rounded-lg flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-white" />
              </div>
              Add to Mobile Wallet
            </DialogTitle>
            <DialogDescription>
              Save your PayLoop wallet for quick access on your mobile device
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <Alert className="border-amber-200 bg-amber-50">
              <AlertDescription className="text-amber-900 text-sm">
                <div className="flex items-start gap-2">
                  <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-300">
                    Note
                  </Badge>
                  <p>
                    Full Google Wallet integration requires backend functions to be enabled for JWT signing. 
                    Available options below:
                  </p>
                </div>
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <Button
                onClick={downloadWalletCard}
                variant="outline"
                className="w-full h-16 justify-start gap-3 hover:bg-blue-50 hover:border-blue-300"
              >
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Download className="w-5 h-5 text-blue-600" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Download Wallet Card</p>
                  <p className="text-xs text-gray-500">Save as image to your phone</p>
                </div>
              </Button>

              <Button
                onClick={() => {
                  window.open(generateGoogleWalletLink(), '_blank');
                }}
                variant="outline"
                className="w-full h-16 justify-start gap-3 hover:bg-green-50 hover:border-green-300"
              >
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <ExternalLink className="w-5 h-5 text-green-600" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Google Wallet (Preview)</p>
                  <p className="text-xs text-gray-500">Requires backend functions for full support</p>
                </div>
              </Button>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-2 text-sm">Alternative: Add to Home Screen</h4>
              <ol className="text-xs text-gray-600 space-y-1 list-decimal list-inside">
                <li>Open this app in your mobile browser</li>
                <li>Tap the share button (iOS) or menu (Android)</li>
                <li>Select "Add to Home Screen"</li>
                <li>Access your wallet instantly from home screen</li>
              </ol>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-2 text-sm flex items-center gap-2">
                <Badge className="bg-blue-600">Pro Tip</Badge>
                Enable Backend Functions
              </h4>
              <p className="text-xs text-blue-800">
                Go to Dashboard → Settings → Enable Backend Functions to unlock full Google Wallet API integration 
                with JWT signing, Apple Wallet support, and push notifications for transactions.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}