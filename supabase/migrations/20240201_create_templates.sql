-- Create templates table
create table if not exists public.templates (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  name text not null,
  description text not null,
  preview_image_path text not null
);

-- Enable Row Level Security (RLS)
alter table public.templates enable row level security;

-- Create policy to allow public read access
create policy "Allow public read access"
  on public.templates for select
  using (true);

-- Insert example templates
insert into public.templates (id, name, description, preview_image_path)
values
  (
    '11111111-1111-1111-1111-111111111111',
    'Kue Kering Renyah',
    'Kehangatan kreasi rumahan dalam kemasan minimalis',
    '/templates/template-1.png'
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    'Promo Kuliner Hangat',
    'Penawaran spesial menu panggangan premium dengan nuansa emas yang elegan',
    '/templates/template-2.png'
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    'Sensasi Membara',
    'Hidangan penuh bumbu dengan potongan harga menarik untuk pecinta rasa tajam',
    '/templates/template-3.png'
  ),
  (
    '44444444-4444-4444-4444-444444444444',
    'Kilau Lezat Eksklusif',
    'Sajian manis berpendar emas dengan penawaran harga yang sangat spesial',
    '/templates/template-4.png'
  );
