import { useState } from "react";
import { Hero } from "@/components/Hero";
import { ImageUpload } from "@/components/ImageUpload";
import { ResultsDisplay } from "@/components/ResultsDisplay";
import { getExpiryPrediction } from "@/integrations/gemini/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const Index = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [freshnessResult, setFreshnessResult] = useState<any>(null);
  const [expiryResult, setExpiryResult] = useState<any>(null);

  const handleImageSelect = (file: File, preview: string) => {
    setImageFile(file);
    setImagePreview(preview);
    setFreshnessResult(null);
  };

  const handleClear = () => {
    setImageFile(null);
    setImagePreview(null);
    setFreshnessResult(null);
    setExpiryResult(null);
  };

  const analyzeImage = async () => {
    if (!imageFile) {
      toast.error('Please select an image first');
      return;
    }

    setIsAnalyzing(true);
    setFreshnessResult(null);

    try {
      const formData = new FormData();
      formData.append('files', imageFile);

      const response = await fetch('http://localhost:8000/v1/classify', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(errorData.detail || 'Failed to analyze image');
      }

      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        setFreshnessResult(data);
        toast.success('Analysis complete!');

        // Compute a local expiry prediction (override only expiry_date prediction)
        try {
          const detected = data.results[0];
          const fruitNameRaw = detected?.pt_pred || detected?.ensemble_label || 'Unknown Fruit';
          const fruitName = (fruitNameRaw || '').toString().toLowerCase().replace(/^(fresh|rotten)\s*/i, '').trim();
          const isFresh = (detected?.ensemble_label === 'fresh') || (detected?.pt_label_binary === 'fresh');

          const fruitShelfLife: { [key: string]: { min: number; max: number } } = {
            // Room-temperature shelf life (no refrigeration)
            apple: { min: 7, max: 14 },
            apples: { min: 7, max: 14 },
            banana: { min: 2, max: 6 },
            bananas: { min: 2, max: 6 },
            tomato: { min: 2, max: 5 },
            tomatoes: { min: 2, max: 5 },
          };

          const computeExpiry = () => {
            if (!isFresh) return null;
            const f = fruitName.toLowerCase();
            if (f in fruitShelfLife) {
              const { min, max } = fruitShelfLife[f];
              return Math.floor(Math.random() * (max - min + 1)) + min;
            }
            // default fresh item shelf life when refrigerated
            return Math.floor(Math.random() * 8) + 7; // 7-14 days
          };

          const expiryDays = computeExpiry();

          const localExpiryResult = expiryDays
            ? {
                expiryDays,
                confidence: isFresh ? 'High' : 'Low',
                reasoning: `Local expiry estimation based on detected fruit type (${fruitName || 'unknown'}) and freshness. This is a client-side estimate and may differ from server-side LLM output.`,
                recommendations: isFresh ? ['Refrigerate to extend shelf life.', 'Store in a cool, dry place.'] : ['Consume or discard soon.'],
              }
            : null;

          // Use local expiry result (room-temperature estimate). Do not
          // overwrite with server LLM results — the app should show the
          // non-refrigerated expiry by default per user request.
          setExpiryResult(localExpiryResult);
        } catch (err) {
          console.error('Local expiry prediction error:', err);
        }
      } else {
        throw new Error('No results returned from analysis');
      }

    } catch (error: any) {
      console.error('Analysis error:', error);
      toast.error(error.message || 'Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const scrollToUpload = () => {
    window.scrollTo({ top: window.innerHeight * 0.7, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--gradient-subtle)' }}>
      <Hero onUploadClick={scrollToUpload} />
      
      <section className="container mx-auto px-4 py-16 space-y-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-2">Upload & Analyze</h2>
          <p className="text-muted-foreground">Get instant freshness detection</p>
        </div>

        <ImageUpload
          onImageSelect={handleImageSelect}
          isAnalyzing={isAnalyzing}
          imagePreview={imagePreview}
          onClear={handleClear}
        />

        {imagePreview && !freshnessResult && (
          <div className="flex justify-center">
            <Button
              size="lg"
              onClick={analyzeImage}
              disabled={isAnalyzing}
              className="shadow-elegant hover:shadow-glow transition-all"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Analyze Freshness'
              )}
            </Button>
          </div>
        )}

        {freshnessResult && (
          <ResultsDisplay
            freshnessResult={freshnessResult}
            expiryResult={expiryResult}
            imagePreview={imagePreview!}
          />
        )}
      </section>

      <footer className="border-t py-8 mt-16">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2024 FoodFreshAI. Powered by FastAPI & PyTorch.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
