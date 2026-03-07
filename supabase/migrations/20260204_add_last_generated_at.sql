-- Add last_generated_at column to user_profiles table if it doesn't exist
ALTER TABLE public.user_profiles 
ADD COLUMN IF NOT EXISTS last_generated_at TIMESTAMP WITH TIME ZONE;
