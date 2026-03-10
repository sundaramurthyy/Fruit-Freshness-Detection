import { useRef, useState } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface ImageUploadProps {
  onImageSelect: (file: File, preview: string) => void;
  isAnalyzing: boolean;
  imagePreview: string | null;
  onClear: () => void;
}

export const ImageUpload = ({ onImageSelect, isAnalyzing, imagePreview, onClear }: ImageUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      toast.error('File size must be less than 20MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      onImageSelect(file, reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {!imagePreview ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`
            relative cursor-pointer rounded-3xl p-12 text-center transition-all duration-300
            border-2 border-dashed
            ${isDragging 
              ? 'border-primary bg-primary/5 scale-105' 
              : 'border-border hover:border-primary hover:bg-muted/50'
            }
          `}
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={isAnalyzing}
          />
          
          <div className="flex flex-col items-center space-y-4">
            <div 
              className="p-6 rounded-full transition-transform hover:scale-110"
              style={{ background: 'var(--gradient-fresh)' }}
            >
              <Upload className="h-12 w-12 text-primary-foreground" />
            </div>
            
            <div>
              <p className="text-xl font-semibold mb-2">Drop your food image here</p>
              <p className="text-muted-foreground">or click to browse</p>
            </div>
            
            <p className="text-sm text-muted-foreground">
              Supports: JPG, PNG, WEBP (Max 20MB)
            </p>
          </div>
        </div>
      ) : (
        <div className="relative rounded-3xl overflow-hidden" style={{ boxShadow: 'var(--shadow-elegant)' }}>
          <img
            src={imagePreview}
            alt="Preview"
            className="w-full h-auto max-h-96 object-contain bg-muted"
          />
          
          {!isAnalyzing && (
            <Button
              size="icon"
              variant="destructive"
              className="absolute top-4 right-4"
              onClick={onClear}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
          
          {isAnalyzing && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
              <div className="text-center space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                <p className="text-lg font-medium">Analyzing freshness...</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
