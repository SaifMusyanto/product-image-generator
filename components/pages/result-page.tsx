'use client'

import React from "react"

import { Button } from '@/components/ui/button'

interface ResultPageProps {
  images: string[]
  onGenerateAgain: () => void
  onChangeTemplate: () => void
}

export default function ResultPage({
  images,
  onGenerateAgain,
  onChangeTemplate,
}: ResultPageProps) {
  const [showConfirmation, setShowConfirmation] = React.useState(false)
  const [actionType, setActionType] = React.useState<'regenerate' | null>(null)

  const handleDownload = (index: number) => {
    // In a real app, this would download the generated image
    console.log(`Downloading image ${index + 1}`)
    const link = document.createElement('a')
    link.href = images[index]
    link.download = `product-image-${index + 1}.jpg`
    link.click()
  }

  const handleRegenerateClick = () => {
    setActionType('regenerate')
    setShowConfirmation(true)
  }

  const handleConfirmRegenerate = () => {
    setShowConfirmation(false)
    setActionType(null)
    onGenerateAgain()
  }

  const onChangeStyle = () => {
    // Placeholder for onChangeStyle function
    console.log('Changing template style')
    onChangeTemplate()
  }

  return (
    <div className="min-h-screen bg-background px-4 py-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            Hasil Gambar
          </h1>
          <p className="text-lg text-muted-foreground text-balance">
            Belum cocok? Kamu bisa buat ulang atau coba template lain.
          </p>
        </div>

        {/* Images Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {images.map((image, index) => (
            <div
              key={index}
              className="bg-white border border-border rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-shadow"
            >
              {/* Image Container */}
              <div className="w-full bg-muted rounded-t-lg overflow-hidden relative aspect-square group">
                {image ? (
                  <img
                    src={image}
                    alt={`Generated image ${index + 1}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-secondary to-muted flex items-center justify-center text-muted-foreground">
                    <span className="text-lg font-medium">Loading...</span>
                  </div>
                )}
              </div>

              {/* Download Button */}
              <div className="p-6">
                <Button
                  onClick={() => handleDownload(index)}
                  className="w-full px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-semibold transition-colors"
                >
                  Download Gambar
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-2xl mx-auto">
          <Button
            onClick={handleRegenerateClick}
            variant="outline"
            size="lg"
            className="px-8 py-6 text-lg rounded-lg bg-transparent"
          >
            Buat Ulang Gambar
          </Button>
          <Button
            onClick={onChangeTemplate}
            variant="outline"
            size="lg"
            className="px-8 py-6 text-lg rounded-lg bg-transparent"
          >
            Ganti Template
          </Button>
        </div>

        {/* Info Box */}
        <div className="mt-12 bg-secondary border border-border rounded-lg p-8 text-center">
          <p className="text-foreground font-semibold mb-2">
            Gambar kamu siap diunduh
          </p>
          <p className="text-muted-foreground">
            Gambar tersimpan di akun kamu dan bisa diunduh kapan saja.
          </p>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg p-8 max-w-sm w-full">
            <h3 className="text-2xl font-bold text-foreground mb-4">
              Lanjutkan?
            </h3>
            <p className="text-foreground mb-6">
              Buat ulang gambar akan menggunakan 1 kredit. Lanjutkan?
            </p>
            <div className="flex gap-4">
              <Button
                onClick={() => setShowConfirmation(false)}
                variant="outline"
                className="flex-1"
              >
                Batal
              </Button>
              <Button
                onClick={handleConfirmRegenerate}
                className="flex-1 bg-primary hover:bg-primary/90"
              >
                Lanjutkan
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
