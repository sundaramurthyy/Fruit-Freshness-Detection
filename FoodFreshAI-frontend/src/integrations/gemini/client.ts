import { toast } from "sonner";

/**
 * Get expiry prediction for an uploaded food image.
 *
 * This will try to POST the image and fruit name to a configured server-side
 * Gemini endpoint (set VITE_GEMINI_ENDPOINT in your env). If no endpoint is
 * configured the function falls back to a local mocked response so the UI
 * continues to work during development.
 */
export const getExpiryPrediction = async (fruitName: string, imageFile: File): Promise<any> => {
  try {
    const endpoint = import.meta.env.VITE_GEMINI_ENDPOINT as string | undefined;

    // If an endpoint is configured, send a multipart request with image + metadata
    if (endpoint) {
      const formData = new FormData();
      formData.append('file', imageFile);
      formData.append('fruitName', fruitName || 'unknown');

      const res = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => 'Unknown error');
        throw new Error(`Expiry API error: ${errText}`);
      }

      const json = await res.json();
      return json;
    }

    // Fallback: return a mocked prediction for local development
    await new Promise(resolve => setTimeout(resolve, 800));
    const mockResponse = {
      expiryDays: Math.floor(Math.random() * 5) + 2, // Random expiry between 2 and 6 days
      confidence: "High",
      reasoning: `Based on the visual appearance of ${fruitName || 'the item'}, it appears in good condition and should last a few days.`,
      recommendations: [
        "Store in a cool, dry place.",
        "Refrigerate to extend shelf life."
      ]
    };

    return mockResponse;

  } catch (error: any) {
    console.error("Error getting expiry prediction:", error);
    toast.error("Failed to get expiry prediction.");
    return null;
  }
};