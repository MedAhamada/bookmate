/**
 * ==========================================
 * PROFILE API FUNCTIONS
 * ==========================================
 */
import { apiClient } from '@/lib/apiClient';
import { Profile } from '@/types/database';
import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system';

/**
 * Fetch user profile including display_name, avatar_url, and karma_score
 */
export const fetchProfile = async (_userId?: string): Promise<Profile | null> => {
  try {
    const { data, error } = await apiClient.get<Profile>('/profile');
    if (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
    return data;
  } catch (e) {
    console.error('Error fetching profile:', e);
    return null;
  }
};

/**
 * Update first_name, last_name, and/or avatar_url in profile
 */
export const updateProfile = async (
  _userId: string,
  updates: {
    first_name?: string | null;
    last_name?: string | null;
    avatar_url?: string | null;
  },
): Promise<Profile | null> => {
  try {
    const { data, error } = await apiClient.patch<Profile>(
      '/profile',
      updates as Record<string, unknown>,
    );
    if (error) {
      console.error('Error updating profile:', error);
      return null;
    }
    return data;
  } catch (e) {
    console.error('Error updating profile:', e);
    return null;
  }
};

/**
 * Pick an image and upload it to Supabase Storage
 * Returns the public URL of the uploaded image
 */
export const pickAndUploadAvatar = async (
  _userId?: string,
): Promise<string | null> => {
  try {
    // Request permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      console.error('Media library permissions denied');
      return null;
    }

    // Pick image
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    if (result.canceled) {
      return null;
    }

    const imageUri = result.assets[0].uri;
    const imageFile = new File(imageUri);
    const ext = imageFile.uri.split('.').pop() || 'jpg';

    const formData = new FormData();
    formData.append('file', {
      uri: imageUri,
      name: `avatar-${Date.now()}.${ext}`,
      type: imageFile.type || 'image/jpeg',
    } as any);

    const { data, error } = await apiClient.post<{ url: string }>(
      '/files/upload/avatar',
      formData,
    );

    if (error || !data) {
      console.error('Error uploading avatar:', error);
      return null;
    }

    return data.url;
  } catch (e) {
    console.error('Error picking and uploading avatar:', e);
    return null;
  }
};

interface UserStats {
  booksCount: number;
  activeLoansCount: number;
  borrowersCount: number;
}

/**
 * Fetch user statistics: books count, active loans, borrowers count
 */
export const fetchUserStats = async (_userId?: string): Promise<UserStats> => {
  try {
    const { data, error } = await apiClient.get<UserStats>('/profile/stats');
    if (error || !data) {
      return { booksCount: 0, activeLoansCount: 0, borrowersCount: 0 };
    }
    return data;
  } catch (e) {
    console.error('Error fetching user stats:', e);
    return { booksCount: 0, activeLoansCount: 0, borrowersCount: 0 };
  }
};

/**
 * Delete a file from storage via the REST API
 */
export const deleteOldAvatar = async (avatarUrl: string): Promise<boolean> => {
  try {
    // Extract file path from URL (avatars/userId/filename)
    const urlParts = avatarUrl.split('/avatars/');
    if (urlParts.length !== 2) {
      return true;
    }
    const filePath = `avatars/${urlParts[1]}`;
    const { error } = await apiClient.delete('/files', { file_path: filePath });
    if (error) {
      console.error('Error deleting old avatar:', error);
      return false;
    }
    return true;
  } catch (e) {
    console.error('Error deleting old avatar:', e);
    return false;
  }
};
