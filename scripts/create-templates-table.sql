-- Create templates table
CREATE TABLE IF NOT EXISTS templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR NOT NULL UNIQUE,
  description TEXT,
  image_path VARCHAR,
  base_prompt TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert templates with base prompts
INSERT INTO templates (name, description, image_path, base_prompt) VALUES
(
  'Promosi Diskon',
  'Template untuk promosi diskon produk',
  '/templates/discount.jpg',
  'Create a professional e-commerce product promotional image with a prominent discount badge or percentage off label. The image should feature a high-quality food product (makanan) as the main subject, centered and well-lit with studio-quality lighting. The style should be modern, clean, and eye-catching with warm, appetizing colors. Include elements that suggest freshness and quality. The background should be subtle and non-distracting, allowing the product to be the focal point. Professional food photography aesthetic.'
),
(
  'Produk Baru',
  'Template untuk showcase produk baru',
  '/templates/new-product.jpg',
  'Create a modern product launch promotional image featuring a food product with a "NEW" or "LAUNCHING" badge or ribbon. The design should be contemporary and minimalist with a clean white or light background. The product should be center-staged with professional product photography lighting that highlights its best features. Use modern typography and design elements to convey innovation and freshness. Include subtle depth and shadow to make the product stand out three-dimensionally. Professional e-commerce product photography style with premium aesthetic.'
),
(
  'Foto Produk Bersih',
  'Template untuk tampilan profesional produk',
  '/templates/clean.jpg',
  'Create a professional, clean product photography image of a food item with minimalist aesthetic. Use studio-quality lighting with soft shadows to showcase the product beautifully. The background should be simple and neutral (white, light gray, or cream) to keep focus entirely on the product. The composition should follow product photography best practices with proper spacing and balance. The lighting should be diffused and even, highlighting the texture and quality of the food product. Professional commercial photography style suitable for e-commerce and retail display.'
),
(
  'Best Seller',
  'Template untuk produk paling laris',
  '/templates/bestseller.jpg',
  'Create a bestseller-themed product image with a "BEST SELLER", "TOP RATED", or "CUSTOMER FAVORITE" badge or seal prominently displayed. The food product should be the main focus with professional product photography lighting and composition. The design should convey popularity and trust through visual hierarchy. Include elements like star ratings, bestseller medals, or success indicators subtly integrated into the design. The overall aesthetic should be warm, inviting, and premium. Professional e-commerce product photography with trust-building design elements.'
);

-- Enable RLS
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all authenticated users to read templates
CREATE POLICY "Allow authenticated users to read templates"
  ON templates
  FOR SELECT
  TO authenticated
  USING (true);
