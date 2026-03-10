import { CheckCircle2, AlertTriangle, Calendar, Lightbulb, QrCode, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import QRCodeLib from "qrcode";

interface ResultsDisplayProps {
  freshnessResult: any;
  expiryResult: any;
  imagePreview: string;
}

export const ResultsDisplay = ({ freshnessResult, expiryResult, imagePreview }: ResultsDisplayProps) => {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [isGeneratingQR, setIsGeneratingQR] = useState(false);
  const [expiryDays, setExpiryDays] = useState<number | null>(null);

  const isFresh = freshnessResult?.results?.[0]?.ensemble_label === 'fresh' || 
                  freshnessResult?.results?.[0]?.pt_label_binary === 'fresh';
  
  const freshProb = ((freshnessResult?.results?.[0]?.ensemble_prob_fresh || 
                      freshnessResult?.results?.[0]?.pt_prob_fresh || 0) * 100).toFixed(1);
  
  const rottenProb = ((freshnessResult?.results?.[0]?.ensemble_prob_rotten || 
                       freshnessResult?.results?.[0]?.pt_prob_rotten || 0) * 100).toFixed(1);

  const formatFruitName = (name: string) => {
    return name.replace(/^(fresh|rotten)/, '');
  };

  const fruitName = formatFruitName(freshnessResult?.results?.[0]?.pt_pred || 'Unknown Fruit');

  const fruitShelfLife: { [key: string]: { min: number; max: number } } = {
    apples: { min: 5, max: 7 },
    bananas: { min: 2, max: 6 },
    tomatoes: { min: 2, max: 5 },
  };

  const getExpiryDays = (name: string) => {
    const fruit = name.toLowerCase();
    if (fruit in fruitShelfLife) {
      const { min, max } = fruitShelfLife[fruit];
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    return Math.floor(Math.random() * 7) + 3; // Default range
  };

  useEffect(() => {
    // Prefer expiry provided by the backend or local expiryResult override
    if (expiryResult && (expiryResult.expiryDays || expiryResult.expiryRange)) {
      if (expiryResult.expiryDays) {
        setExpiryDays(expiryResult.expiryDays);
      } else if (expiryResult.expiryRange) {
        // If range provided, pick median
        const { min, max } = expiryResult.expiryRange;
        setExpiryDays(Math.round((min + max) / 2));
      }
      return;
    }

    if (isFresh) {
      setExpiryDays(getExpiryDays(fruitName));
    } else {
      setExpiryDays(null);
    }
  }, [freshnessResult, isFresh, fruitName]);

  const generateQRCode = async () => {
    setIsGeneratingQR(true);
    try {
      const qrData = {
        fruit: fruitName,
        status: isFresh ? 'fresh' : 'rotten',
        freshProbability: `${freshProb}%`,
        rottenProbability: `${rottenProb}%`,
        expiryDays: expiryDays || 'N/A',
        storage: 'Room temperature (no refrigeration)',
        timestamp: new Date().toISOString()
      };

      const qrText = `FoodFreshAI Analysis
Fruit: ${qrData.fruit}
Status: ${qrData.status.toUpperCase()}
Fresh: ${qrData.freshProbability}
Rotten: ${qrData.rottenProbability}
Expires in: ${qrData.expiryDays} days
Storage: ${qrData.storage}
Analyzed: ${new Date(qrData.timestamp).toLocaleString()}`;

      const qrDataUrl = await QRCodeLib.toDataURL(qrText, {
        width: 300,
        margin: 2,
        color: {
          dark: isFresh ? '#059669' : '#dc2626',
          light: '#ffffff',
        },
      });
      
      setQrCode(qrDataUrl);
      toast.success('QR Code generated successfully!');
    } catch (error) {
      console.error('QR generation error:', error);
      toast.error('Failed to generate QR code');
    } finally {
      setIsGeneratingQR(false);
    }
  };

  const downloadQR = () => {
    if (!qrCode) return;
    
    const link = document.createElement('a');
    link.download = `foodfresh-qr-${Date.now()}.png`;
    link.href = qrCode;
    link.click();
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Main Status Card */}
      <Card 
        className={`border-2 ${isFresh ? 'border-primary' : 'border-destructive'}`}
        style={{ boxShadow: 'var(--shadow-elegant)' }}
      >
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl flex items-center gap-2">
              {isFresh ? (
                <>
                  <CheckCircle2 className="h-8 w-8 text-primary" />
                  Fresh Food Detected
                </>
              ) : (
                <>
                  <AlertTriangle className="h-8 w-8 text-destructive" />
                  Spoiled Food Detected
                </>
              )}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-lg px-4 py-2 font-semibold">
                {fruitName}
              </Badge>
              <Badge 
                variant={isFresh ? "default" : "destructive"}
                className="text-lg px-4 py-2"
              >
                {isFresh ? 'FRESH' : 'ROTTEN'}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Fresh Probability</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-500"
                    style={{ width: `${freshProb}%` }}
                  />
                </div>
                <span className="font-bold text-primary">{freshProb}%</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Rotten Probability</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-destructive transition-all duration-500"
                    style={{ width: `${rottenProb}%` }}
                  />
                </div>
                <span className="font-bold text-destructive">{rottenProb}%</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Expiry Prediction Card (room temperature, no refrigeration) */}
      {isFresh && expiryDays && (
        <Card style={{ boxShadow: 'var(--shadow-card)' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-6 w-6 text-accent" />
              Expiry Prediction (room temperature)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-6 rounded-2xl bg-gradient-to-r from-accent/10 to-primary/10 border border-accent/20">
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">Estimated Days Until Expiry (no refrigeration)</p>
                <p className="text-5xl font-bold text-accent">{expiryDays}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Reasoning card removed per request (keep UI focused on expiry date without refrigeration) */}

      {/* QR Code Section */}
      <Card style={{ boxShadow: 'var(--shadow-card)' }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-6 w-6" />
            Share Results via QR Code
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!qrCode ? (
            <Button 
              onClick={generateQRCode} 
              disabled={isGeneratingQR}
              className="w-full"
              size="lg"
            >
              {isGeneratingQR ? 'Generating...' : 'Generate QR Code'}
            </Button>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-center">
                <div className="p-4 bg-white rounded-2xl">
                  <img src={qrCode} alt="QR Code" className="w-64 h-64" />
                </div>
              </div>
              <Button 
                onClick={downloadQR}
                variant="outline"
                className="w-full"
                size="lg"
              >
                <Download className="mr-2 h-4 w-4" />
                Download QR Code
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
