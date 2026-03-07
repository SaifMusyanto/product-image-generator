export interface UserProfile {
  id: string
  email: string
  credits: number
  created_at: string
  updated_at: string
}

export interface GeneratedImage {
  id: string
  user_id: string
  template_id: string
  image_url: string
  product_info: Record<string, any>
  created_at: string
}

export interface PaymentHistory {
  id: string
  user_id: string
  package: string
  credits_purchased: number
  amount: number
  status: 'pending' | 'completed' | 'failed'
  created_at: string
}
