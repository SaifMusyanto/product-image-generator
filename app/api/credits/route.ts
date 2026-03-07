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
    const { amount, package_name } = body

    if (!amount || amount < 1) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 })
    }

    // Create payment record
    const { data: paymentData, error: paymentError } = await supabase
      .from('payment_history')
      .insert([
        {
          user_id: user.id,
          package: package_name || 'custom',
          credits_purchased: amount,
          amount: amount * 25000, // Rp 25,000 per token
          status: 'completed',
        },
      ])

    if (paymentError) {
      return NextResponse.json({ error: paymentError.message }, { status: 500 })
    }

    const payment = paymentData[0]

    // Get current user credits
    const { data: profiles, error: profileError } = await supabase
      .from('user_profiles')
      .select('credits')
      .eq('id', user.id)

    if (profileError || !profiles || profiles.length === 0) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 500 })
    }

    const currentCredits = profiles[0].credits
    const profile = profiles[0]

    const { error: updateError } = await supabase
      .from('user_profiles')
      .update({ credits: currentCredits + amount })
      .eq('id', user.id)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    // Mark payment as completed
    const { error: completeError } = await supabase
      .from('payment_history')
      .update({ status: 'completed' })
      .eq('id', payment.id)

    if (completeError) {
      return NextResponse.json({ error: completeError.message }, { status: 500 })
    }

    return NextResponse.json({
      payment,
      credits_total: currentCredits + amount,
    })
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

    const { data: profiles, error: profileError } = await supabase
      .from('user_profiles')
      .select('credits')
      .eq('id', user.id)

    if (profileError || !profiles || profiles.length === 0) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 500 })
    }

    const { data: payments, error: paymentsError } = await supabase
      .from('payment_history')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (paymentsError) {
      return NextResponse.json({ error: paymentsError.message }, { status: 500 })
    }

    return NextResponse.json({
      credits: profiles[0].credits,
      payment_history: payments,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
