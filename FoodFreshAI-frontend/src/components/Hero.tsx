import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeroProps {
  onUploadClick: () => void;
}

export const Hero = ({ onUploadClick }: HeroProps) => {
  return (
    <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
      {/* Gradient background */}
      <div 
        className="absolute inset-0 z-0"
        style={{ background: 'var(--gradient-hero)' }}
      />
      
      {/* Glow effect */}
      <div 
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-30"
        style={{ background: 'hsl(var(--primary-glow))' }}
      />

      <div className="container relative z-10 mx-auto px-4 text-center">
        <h1 className="text-5xl md:text-7xl font-bold text-primary-foreground mb-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          FoodFresh<span className="text-accent">AI</span>
        </h1>
        
        <p className="text-xl md:text-2xl text-primary-foreground/90 mb-8 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-5 duration-1000 delay-150">
          Detect food freshness instantly with AI-powered analysis and get precise expiry predictions
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
          <Button
            size="lg"
            onClick={onUploadClick}
            className="bg-background text-primary hover:bg-background/90 shadow-elegant transition-all hover:scale-105 hover:shadow-glow"
          >
            <Upload className="mr-2 h-5 w-5" />
            Upload Food Image
          </Button>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-7 duration-1000 delay-500">
          <div className="bg-background/10 backdrop-blur-sm rounded-2xl p-6 border border-background/20">
            <div className="text-4xl mb-2">🎯</div>
            <h3 className="font-semibold text-primary-foreground mb-2">AI Detection</h3>
            <p className="text-primary-foreground/80 text-sm">Advanced ML models for accurate freshness analysis</p>
          </div>
          
          <div className="bg-background/10 backdrop-blur-sm rounded-2xl p-6 border border-background/20">
            <div className="text-4xl mb-2">📅</div>
            <h3 className="font-semibold text-primary-foreground mb-2">Expiry Prediction</h3>
            <p className="text-primary-foreground/80 text-sm">Gemini AI predicts exact days until expiry</p>
          </div>
          
          <div className="bg-background/10 backdrop-blur-sm rounded-2xl p-6 border border-background/20">
            <div className="text-4xl mb-2">📱</div>
            <h3 className="font-semibold text-primary-foreground mb-2">QR Sharing</h3>
            <p className="text-primary-foreground/80 text-sm">Generate QR codes with full analysis results</p>
          </div>
        </div>
      </div>
    </section>
  );
};
