/**
 * ==========================================
 * FAKE UPLOAD API
 * ==========================================
 * Simulates image upload operations without actual server communication
 */

export interface SimulatedUploadResult {
  success: boolean;
  imageUrl: string;
  message: string;
}

/**
 * Simulates image upload with a delay
 * @param imageUri - The local URI or external URL of the image
 * @param source - Source of the image ('url', 'camera', 'gallery')
 * @returns Promise resolving to a simulated upload result
 */
export const simulateImageUpload = async (
  imageUri: string,
  source: 'url' | 'camera' | 'gallery'
): Promise<SimulatedUploadResult> => {
  // Simulate network delay (500-1000ms)
  const delay = Math.random() * 500 + 500;
  await new Promise(resolve => setTimeout(resolve, delay));

  // For external URLs, validate and return as-is
  if (source === 'url') {
    try {
      new URL(imageUri);
      return {
        success: true,
        imageUrl: imageUri,
        message: 'URL de couverture validée',
      };
    } catch {
      return {
        success: false,
        imageUrl: '',
        message: 'URL invalide',
      };
    }
  }

  // For camera and gallery uploads, return a fake URL
  // In a real scenario, this would upload to Supabase Storage
  const fakeUrl = `file://${imageUri.split('/').pop()}_${Date.now()}`;

  return {
    success: true,
    imageUrl: imageUri, // Keep local URI in simulation
    message: source === 'camera' ? 'Photo capturée' : 'Image importée',
  };
};

