/**
 * ==========================================
 * PROFILE API FUNCTIONS
 * ==========================================
 */
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types/database';
import * as ImagePicker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';
import { decode } from 'base64-arraybuffer';

/**
 * Fetch user profile including display_name, avatar_url, and karma_score
 */
export const fetchProfile = async (userId: string): Promise<Profile | null> => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      console.error('Error fetching profile:', error);
      return null;
    }

    return data as Profile;
  } catch (e) {
    console.error('Error fetching profile:', e);
    return null;
  }
};

/**
 * Update first_name, last_name, and/or avatar_url in profile
 */
export const updateProfile = async (
  userId: string,
  updates: {
    first_name?: string | null;
    last_name?: string | null;
    avatar_url?: string | null;
  }
): Promise<Profile | null> => {
  try {
    // First, update the profile
    const { error: updateError } = await supabase
      .from('profiles')
      .update(updates)
      .eq('user_id', userId);

    if (updateError) {
      console.error('Error updating profile:', updateError);
      return null;
    }

    // Then fetch the updated profile
    const { data, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (fetchError) {
      console.error('Error fetching updated profile:', fetchError);
      return null;
    }

    return data as Profile;
  } catch (e) {
    console.error('Error updating profile:', e);
    return null;
  }
};

/**
 * Pick an image and upload it to Supabase Storage
 * Returns the public URL of the uploaded image
 */
export const pickAndUploadAvatar = async (userId: string): Promise<string | null> => {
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
    const fileName = `avatar-${userId}-${Date.now()}.${imageFile.uri.split('.').pop()}`;
    const filePath = `avatars/${userId}/${fileName}`;

    const b64 = await imageFile.base64();

    // Upload blob directly to Supabase Storage
    const { data, error } = await supabase.storage
      .from('files')
      .upload(filePath, decode(b64), {
        cacheControl: '3600',
        upsert: false,
        contentType: imageFile.type || 'image/jpeg',
      });

    if (error) {
      console.error('Error uploading avatar:', error);
      return null;
    }

    // Get public URL
    const { data: urlData } = await supabase.storage
      .from('files')
      .createSignedUrl(filePath, 60 * 60); // URL valid for 1 hour
console.log('urlData', urlData);
    return urlData ? urlData.signedUrl : null;
  } catch (e) {
    console.error('Error picking and uploading avatar:', e);
    return null;
  }
};

/**
 * Fetch user statistics: books count, active loans, borrowers count
 */
export const fetchUserStats = async (userId: string) => {
  try {
    // Get total books count
    const { count: booksCount } = await supabase
      .from('books')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    // Get active loans count
    const { count: activeLoansCount } = await supabase
      .from('loans')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('status', 'active');

    // Get borrowers count
    const { count: borrowersCount } = await supabase
      .from('borrowers')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    return {
      booksCount: booksCount ?? 0,
      activeLoansCount: activeLoansCount ?? 0,
      borrowersCount: borrowersCount ?? 0,
    };
  } catch (e) {
    console.error('Error fetching user stats:', e);
    return {
      booksCount: 0,
      activeLoansCount: 0,
      borrowersCount: 0,
    };
  }
};

/**
 * Delete old avatar from storage
 */
export const deleteOldAvatar = async (avatarUrl: string): Promise<boolean> => {
  try {
    // Extract file path from URL
    // Format: https://...storage.co/...avatars/userId/filename
    const urlParts = avatarUrl.split('/avatars/');
    if (urlParts.length !== 2) {
      return true; // URL format not recognized, skip deletion
    }

    const filePath = `avatars/${urlParts[1]}`;

    const { error } = await supabase.storage
      .from('files')
      .remove([filePath]);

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

