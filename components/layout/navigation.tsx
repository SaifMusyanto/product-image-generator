'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useSupabase } from '@/components/providers/supabase-provider'

interface NavigationProps {
  currentPage: string
  onNavigate: (page: string) => void
  userTokens: number
}

export default function Navigation({
  currentPage,
  onNavigate,
  userTokens,
}: NavigationProps) {
  const router = useRouter()
  const supabase = useSupabase()
  const isActive = (page: string) => currentPage === page

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-8">
          {/* Logo / Home */}
          <button
            onClick={() => onNavigate('home')}
            className="text-xl font-bold text-primary hover:text-primary/80 transition-colors"
          >
            Buat Gambar
          </button>

          {/* Navigation Links */}
          <div className="flex items-center gap-2">
            <Button
              onClick={() => onNavigate('home')}
              variant={isActive('home') ? 'default' : 'ghost'}
              className={`text-base font-medium ${
                isActive('home')
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground hover:bg-secondary'
              }`}
            >
              Beranda
            </Button>
            <Button
              onClick={() => onNavigate('account')}
              variant={isActive('account') ? 'default' : 'ghost'}
              className={`text-base font-medium ${
                isActive('account')
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground hover:bg-secondary'
              }`}
            >
              Akun Saya
            </Button>
          </div>

          {/* Tokens and Logout */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-secondary px-4 py-2 rounded-lg">
              <span className="text-sm font-semibold text-foreground">
                Token: {userTokens}
              </span>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="text-base font-medium bg-transparent"
            >
              Keluar
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
