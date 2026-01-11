/**
 * Camera Utility
 * Reusable camera capture functionality for member photos
 */

export interface CameraConfig {
  width?: number;
  height?: number;
  facingMode?: 'user' | 'environment';
}

export interface CapturedPhoto {
  file: File;
  dataUrl: string;
  blob: Blob;
}

/**
 * Start camera stream
 */
export async function startCamera(
  videoElement: HTMLVideoElement,
  config: CameraConfig = {}
): Promise<MediaStream> {
  const {
    width = 1280,
    height = 720,
    facingMode = 'user'
  } = config;

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: width },
        height: { ideal: height },
        facingMode
      }
    });

    videoElement.srcObject = stream;
    return stream;
  } catch (error) {
    console.error('Camera access error:', error);
    throw new Error('Failed to access camera. Please grant camera permissions.');
  }
}

/**
 * Stop camera stream
 */
export function stopCamera(stream: MediaStream | null): void {
  if (!stream) return;

  stream.getTracks().forEach(track => {
    track.stop();
  });
}

/**
 * Capture photo from video stream
 */
export function capturePhoto(
  videoElement: HTMLVideoElement,
  canvasElement: HTMLCanvasElement,
  fileName: string = 'photo.jpg'
): Promise<CapturedPhoto> {
  return new Promise((resolve, reject) => {
    try {
      if (!videoElement || !canvasElement) {
        throw new Error('Video or canvas element not found');
      }

      // Set canvas dimensions to match video
      canvasElement.width = videoElement.videoWidth;
      canvasElement.height = videoElement.videoHeight;

      // Draw video frame to canvas
      const ctx = canvasElement.getContext('2d');
      if (!ctx) {
        throw new Error('Failed to get canvas context');
      }

      ctx.drawImage(videoElement, 0, 0);

      // Convert to blob
      canvasElement.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Failed to create blob from canvas'));
          return;
        }

        // Create file from blob
        const file = new File([blob], fileName, { type: 'image/jpeg' });
        const dataUrl = canvasElement.toDataURL('image/jpeg', 0.9);

        resolve({
          file,
          dataUrl,
          blob
        });
      }, 'image/jpeg', 0.9);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Upload photo to Supabase Storage
 */
export async function uploadPhotoToSupabase(
  file: File,
  userId: string,
  bucket: string = 'member-photos'
): Promise<{ url: string; path: string }> {
  const { supabase } = await import('@/lib/supabase');

  // Create unique filename
  const fileExt = file.name.split('.').pop() || 'jpg';
  const fileName = `user_${userId}_${Date.now()}.${fileExt}`;
  const filePath = `members/${fileName}`;

  // Upload file
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error('Upload error:', error);
    throw new Error(`Failed to upload photo: ${error.message}`);
  }

  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(filePath);

  return {
    url: publicUrl,
    path: filePath
  };
}

/**
 * Validate image file
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Only JPEG, PNG, and WebP are allowed.'
    };
  }

  if (file.size > MAX_SIZE) {
    return {
      valid: false,
      error: 'File too large. Maximum size is 5MB.'
    };
  }

  return { valid: true };
}

/**
 * Compress image file
 */
export async function compressImage(
  file: File,
  maxWidth: number = 800,
  maxHeight: number = 800,
  quality: number = 0.8
): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        // Calculate new dimensions
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to compress image'));
              return;
            }

            const compressedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            });

            resolve(compressedFile);
          },
          'image/jpeg',
          quality
        );
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}
