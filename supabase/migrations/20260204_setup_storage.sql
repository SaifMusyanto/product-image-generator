-- Create a new storage bucket for generated images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('generated_images', 'generated_images', true)
ON CONFLICT (id) DO NOTHING;

-- Policy to allow authenticated users to view images (or public)
CREATE POLICY "Public Access" 
ON storage.objects FOR SELECT 
USING ( bucket_id = 'generated_images' );

-- Policy to allow authenticated users to upload images
CREATE POLICY "Authenticated Users Start Upload" 
ON storage.objects FOR INSERT 
WITH CHECK ( bucket_id = 'generated_images' AND auth.role() = 'authenticated' );

-- Policy to allow users to update their own images (optional, but good for cleanup)
CREATE POLICY "Users can update own images" 
ON storage.objects FOR UPDATE
USING ( bucket_id = 'generated_images' AND auth.uid() = owner )
WITH CHECK ( bucket_id = 'generated_images' AND auth.uid() = owner );

-- Policy to allow users to delete their own images
CREATE POLICY "Users can delete own images" 
ON storage.objects FOR DELETE
USING ( bucket_id = 'generated_images' AND auth.uid() = owner );
