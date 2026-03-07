import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { template_id, image_url, product_info } = body

    if (!template_id || !image_url) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Get current user tokens
    const { data: profiles, error: profileError } = await supabase
      .from('user_profiles')
      .select('credits')
      .eq('id', user.id)

    if (profileError || !profiles || profiles.length === 0 || profiles[0].credits < 1) {
      return NextResponse.json({ error: 'Insufficient tokens' }, { status: 402 })
    }

    const currentTokens = profiles[0].credits
    const tokensUsed = body.image_count === 4 ? 2 : 1

    if (currentTokens < tokensUsed) {
      return NextResponse.json({ error: 'Insufficient tokens' }, { status: 402 })
    }

    // Save image
    const { data: images, error: imageError } = await supabase
      .from('generated_images')
      .insert([
        {
          user_id: user.id,
          template_id,
          image_url,
          user_note: body.user_note || '',
          image_count: body.image_count || 2,
        },
      ])
      .select()

    if (imageError) {
      return NextResponse.json({ error: imageError.message }, { status: 500 })
    }

    // Deduct tokens
    const { error: updateError } = await supabase
      .from('user_profiles')
      .update({ credits: currentTokens - tokensUsed })
      .eq('id', user.id)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json({ images: images, credits_remaining: currentTokens - tokensUsed })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const start = (page - 1) * limit;
    const end = start + limit - 1;

    const { data: images, error, count } = await supabase
      .from('generated_images')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .range(start, end)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      images,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: count ? Math.ceil(count / limit) : 0
      }
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
