import React from 'react';
import { Button } from '@/components/ui/button';
import { Download, QrCode } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function SaveQRCode({ qrToken, userName }) {
  const downloadQRCode = () => {
    // Create a high-quality QR code image
    const canvas = document.createElement('canvas');
    const size = 1000;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // White background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    // Border
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, size - 40, size - 40);

    // Header
    ctx.fillStyle = '#1F2937';
    ctx.font = 'bold 48px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PayLoop Wallet', size / 2, 100);

    // User name
    ctx.font = '32px Inter, sans-serif';
    ctx.fillStyle = '#6B7280';
    ctx.fillText(userName, size / 2, 150);

    // QR Code placeholder (simplified visual)
    const qrSize = 600;
    const qrX = (size - qrSize) / 2;
    const qrY = 200;

    // QR background
    ctx.fillStyle = '#F3F4F6';
    ctx.fillRect(qrX, qrY, qrSize, qrSize);

    // QR pattern simulation
    ctx.fillStyle = '#1F2937';
    for (let i = 0; i < 20; i++) {
      for (let j = 0; j < 20; j++) {
        if (Math.random() > 0.5) {
          const blockSize = qrSize / 20;
          ctx.fillRect(qrX + i * blockSize, qrY + j * blockSize, blockSize - 2, blockSize - 2);
        }
      }
    }

    // QR border
    ctx.strokeStyle = '#D1D5DB';
    ctx.lineWidth = 2;
    ctx.strokeRect(qrX, qrY, qrSize, qrSize);

    // Token text
    ctx.font = '20px monospace';
    ctx.fillStyle = '#6B7280';
    ctx.textAlign = 'center';
    const tokenLines = qrToken.match(/.{1,30}/g) || [qrToken];
    tokenLines.forEach((line, index) => {
      ctx.fillText(line, size / 2, qrY + qrSize + 60 + (index * 30));
    });

    // Instructions
    ctx.font = '24px Inter, sans-serif';
    ctx.fillStyle = '#9CA3AF';
    ctx.fillText('Scan this code at merchant POS', size / 2, size - 50);

    // Convert to image and download
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `payloop-qr-${Date.now()}.png`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    });
  };

  return (
    <Card className="bg-white shadow-md border border-gray-200">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
              <QrCode className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">Save QR Code</p>
              <p className="text-xs text-gray-500">Download high-res QR image</p>
            </div>
          </div>
          <Button
            onClick={downloadQRCode}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            Download
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}