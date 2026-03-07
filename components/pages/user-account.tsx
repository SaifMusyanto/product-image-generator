'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { useSupabase } from '@/components/providers/supabase-provider'
import { createClient } from '@supabase/supabase-js' // Declared the variable here

interface UserAccountProps {
  userTokens: number
  onBuyTokens: (amount: number) => void
}

interface PaymentRecord {
  id: string
  package: string
  credits_purchased: number
  amount: number
  status: 'pending' | 'completed' | 'failed'
  created_at: string
}

interface ImageRecord {
  id: string
  image_urls: string[]
  template_name: string
  created_at: string
}

export default function UserAccount({
  userTokens,
  onBuyTokens,
}: UserAccountProps) {
  const supabase = useSupabase()
  const [showBuyModal, setShowBuyModal] = useState(false)
  const [paymentHistoryState, setPaymentHistory] = useState<PaymentRecord[]>([])
  const [imageHistoryState, setImageHistory] = useState<ImageRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [userCredits, setUserCredits] = useState<number>(userTokens);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchImages = async (pageNum: number, isLoadMore = false) => {
    try {
      if (isLoadMore) setLoadingMore(true);

      const response = await fetch(`/api/images?page=${pageNum}&limit=9`);
      if (response.ok) {
        const data = await response.json();
        if (isLoadMore) {
          setImageHistory(prev => [...prev, ...data.images]);
        } else {
          setImageHistory(data.images);
        }
        setHasMore(data.pagination.page < data.pagination.totalPages);
      }
    } catch (error) {
      console.error('Error fetching images:', error);
    } finally {
      if (isLoadMore) setLoadingMore(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/credits')
        if (response.ok) {
          const data = await response.json()
          setPaymentHistory(data.payment_history)
        }

        await fetchImages(1);
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoadingMore(false); // Ensure loading state is accurate
        // We don't set global loading=false here because we might want to keep it true until both are done if we want
        // But original code set it finally. Let's keep original behavior for global loading if possible, or just manage it.
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchImages(nextPage, true);
  };


  const creditPackages = [
    { credits: 5, price: 'Rp 50.000' },
    { credits: 10, price: 'Rp 90.000' },
    { credits: 20, price: 'Rp 160.000' },
  ]

  const handleBuyTokensLocal = async (tokens: number) => {
    try {
      const response = await fetch('/api/credits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: tokens,
          package_name: `${tokens} Token`,
        }),
      })

      if (response.ok) {
        onBuyTokens(tokens)
        setShowBuyModal(false)
        // Refresh payment history
        const historyResponse = await fetch('/api/credits')
        if (historyResponse.ok) {
          const historyData = await historyResponse.json()
          setPaymentHistory(historyData.payment_history)
        }
      }
    } catch (error) {
      console.error('Error buying tokens:', error)
    }
  }

  const handleBuyCreditsLocal = async (credits: number) => {
    try {
      const response = await fetch('/api/credits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: credits,
          package_name: `${credits} Credit`,
        }),
      })

      if (response.ok) {
        onBuyTokens(credits)
        setShowBuyModal(false)
        // Refresh payment history
        const historyResponse = await fetch('/api/credits')
        if (historyResponse.ok) {
          const historyData = await historyResponse.json()
          setPaymentHistory(historyData.payment_history)
        }
      }
    } catch (error) {
      console.error('Error buying credits:', error)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, string> = {
      completed: 'Berhasil',
      pending: 'Pending',
      failed: 'Gagal',
    }
    return statusMap[status] || status
  }

  return (
    <div className="min-h-screen bg-background px-4 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Akun Saya
          </h1>
          <p className="text-lg text-muted-foreground">
            Kelola kredit dan lihat riwayat gambar kamu
          </p>
        </div>

        {/* Token Summary */}
        <section className="bg-white border border-border rounded-lg p-8 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground mb-1">Token Tersedia</p>
              <p className="text-4xl font-bold text-foreground">
                {userTokens}
              </p>
            </div>
            <Button
              onClick={() => setShowBuyModal(true)}
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6"
            >
              Beli Token
            </Button>
          </div>
        </section>

        {/* Payment History */}
        <section className="bg-white border border-border rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Riwayat Pembayaran
          </h2>

          {paymentHistoryState && paymentHistoryState.length > 0 ? (
            <div className="space-y-4">
              {paymentHistoryState.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-secondary/50 transition-colors"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      {payment.package}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(payment.created_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-foreground">
                      Rp {payment.amount.toLocaleString('id-ID')}
                    </p>
                    <p
                      className={`text-sm font-medium ${payment.status === 'completed'
                        ? 'text-green-600'
                        : payment.status === 'pending'
                          ? 'text-yellow-600'
                          : 'text-red-600'
                        }`}
                    >
                      {getStatusLabel(payment.status)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              Tetap kosong — belum ada riwayat pembayaran
            </p>
          )}
        </section>

        {/* Image History */}
        <section className="bg-white border border-border rounded-lg p-8">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Riwayat Gambar
          </h2>

          {imageHistoryState && imageHistoryState.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {imageHistoryState.map((image) => (
                <div
                  key={image.id}
                  className="border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* Image */}
                  <div className="w-full aspect-square bg-gradient-to-br from-secondary to-muted flex items-center justify-center text-muted-foreground overflow-hidden">
                    <img
                      src={image.image_urls?.[0] || '/generated/image-1.jpg'}
                      alt="Generated Image"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div className="p-4 space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Template
                      </p>
                      <p className="font-semibold text-foreground">
                        {image.template_name || 'Template'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Dibuat pada
                      </p>
                      <p className="font-semibold text-foreground">
                        {formatDate(image.created_at)}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        onClick={async () => {
                          try {
                            const imageUrl = image.image_urls?.[0];
                            if (!imageUrl) return;

                            const response = await fetch(imageUrl);
                            const blob = await response.blob();
                            const url = window.URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = `image-${image.id}.png`; // Force PNG extension or detect from blob
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            window.URL.revokeObjectURL(url);
                          } catch (err) {
                            console.error('Download failed:', err);
                            // Fallback
                            window.open(image.image_urls?.[0], '_blank');
                          }
                        }}
                        variant="outline"
                        size="sm"
                        className="flex-1 text-xs bg-transparent"
                      >
                        Download
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 text-xs bg-transparent"
                      >
                        Buat Ulang
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground font-medium">
                Tetap kosong — belum ada gambar yang dibuat
              </p>
            </div>
          )}

          {hasMore && imageHistoryState.length > 0 && (
            <div className="mt-8 text-center">
              <Button
                onClick={handleLoadMore}
                variant="outline"
                disabled={loadingMore}
              >
                {loadingMore ? 'Memuat...' : 'Muat Lebih Banyak'}
              </Button>
            </div>
          )}
        </section>
      </div>

      {/* Buy Credit Modal */}
      {showBuyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg p-8 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold text-foreground mb-6">
              Beli Kredit
            </h3>

            <div className="space-y-4 mb-8">
              {creditPackages.map((pkg) => (
                <button
                  key={pkg.credits}
                  onClick={() => handleBuyTokensLocal(pkg.credits)}
                  className="w-full p-4 border-2 border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-all text-left"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-foreground">
                        {pkg.credits} Kredit
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {pkg.price}
                      </p>
                    </div>
                    <svg
                      className="w-5 h-5 text-muted-foreground"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </button>
              ))}
            </div>

            <Button
              onClick={() => setShowBuyModal(false)}
              variant="outline"
              className="w-full"
            >
              Batal
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
