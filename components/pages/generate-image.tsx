'use client'

import React from "react"
import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import type { Template } from '@/app/page'

interface GenerateImageProps {
  template: Template
  onGenerateComplete: (images: string[], tokensUsed: number) => void
  onBackHome: () => void
  userTokens: number
}

export default function GenerateImage({
  template,
  onGenerateComplete,
  onBackHome,
  userTokens,
}: GenerateImageProps) {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null)
  const [imageAmount, setImageAmount] = useState<2 | 4>(2)
  const [userNote, setUserNote] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [selectedGoal, setSelectedGoal] = useState('')
  const [productInfo, setProductInfo] = useState({})
  const [isReadyToGenerate, setIsReadyToGenerate] = useState(false)
  const [userCredits, setUserCredits] = useState(userTokens)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const tokensRequired = imageAmount === 2 ? 1 : 2
  const canGenerate = uploadedImage && userTokens >= tokensRequired

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setUploadedImage(file)
    }
  }

  const handleUserNoteChange = (value: string) => {
    if (value.length <= 150) {
      setUserNote(value)
    }
  }

  const handleGenerateClick = async () => {
    if (!canGenerate) return

    setShowConfirmation(false)
    setIsGenerating(true)

    try {
      // Convert file to base64
      const file = uploadedImage
      const reader = new FileReader()

      const base64Image = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })

      // Call API
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_id: template.id,
          image_url: base64Image, // Sending data URI
          user_note: userNote,
          image_count: imageAmount,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Gagal generate gambar')
      }

      // Supabase/Gemini might return paths or base64. 
      // Our backend "Mock" currently returns template paths, but if real generation works it might return base64.
      // We'll pass whatever we got.
      setIsGenerating(false)
      onGenerateComplete(data.images, tokensRequired)
    } catch (error: any) {
      setIsGenerating(false)
      console.error('Error generating image:', error)
      alert(error.message || "Terjadi kesalahan saat membuat gambar")
    }
  }

  const handleGoalSelect = (goal: string) => {
    setSelectedGoal(goal)
    setIsReadyToGenerate(true)
  }

  const handleInfoChange = (info: any) => {
    setProductInfo(info)
  }

  return (
    <div className="min-h-screen bg-background px-4 py-12">
      <div className="max-w-3xl mx-auto">
        {/* Header with Back Button */}
        <div className="mb-8 flex items-center justify-between">
          <Button
            onClick={onBackHome}
            variant="ghost"
            className="text-base font-medium bg-transparent mb-0"
          >
            ← Kembali
          </Button>
        </div>

        {/* Section A: Template Information */}
        <section className="bg-white border border-border rounded-lg p-8 mb-8">
          <div className="flex gap-6 items-start">
            <div className="w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden border border-border">
              <img src={template.preview_image_path} alt={template.name} className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                {template.name}
              </h1>
              <p className="text-lg text-muted-foreground">
                {template.description}
              </p>
            </div>
          </div>
        </section>

        {/* Section B: Upload Product Photo */}
        <section className="bg-white border border-border rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Upload Foto Produk
          </h2>
          <p className="text-muted-foreground mb-6">
            Gunakan foto produk yang jelas agar hasil gambar lebih bagus
          </p>

          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-8 border-2 border-dashed border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-all text-center cursor-pointer"
            >
              {uploadedImage ? (
                <div>
                  <p className="font-semibold text-foreground">
                    ✓ {uploadedImage.name}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Klik untuk ganti foto
                  </p>
                </div>
              ) : (
                <div>
                  <p className="font-semibold text-foreground mb-2">
                    Klik atau drag foto ke sini
                  </p>
                  <p className="text-sm text-muted-foreground">
                    PNG, JPG, atau GIF (max 5MB)
                  </p>
                </div>
              )}

            </button>
          </div>
        </section>

        {/* Section C: User Note */}
        <section className="bg-white border border-border rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Catatan Tambahan (Opsional)
          </h2>

          <textarea
            value={userNote}
            onChange={(e) => handleUserNoteChange(e.target.value)}
            placeholder="Contoh: Tambahkan efek cahaya yang lebih cerah..."
            maxLength={150}
            className="w-full h-24 px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground placeholder-muted-foreground resize-none"
          />

          {/* Character Counter */}
          <div className="flex justify-between items-center mt-2 mb-3">
            <p className={`text-sm font-medium ${userNote.length === 150 ? 'text-destructive' : 'text-muted-foreground'}`}>
              {userNote.length} / 150
            </p>
            <p className="text-sm text-yellow-600 font-medium">
              ⚠️ Catatan singkat saja. Instruksi terlalu panjang dapat membuat hasil tidak sesuai.
            </p>
          </div>
        </section>

        {/* Section D: Image Amount Toggle */}
        <section className="bg-white border border-border rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Jumlah Gambar
          </h2>

          <div className="space-y-3">
            {/* 2 Images Option */}
            <button
              onClick={() => setImageAmount(2)}
              className={`w-full p-4 border-2 rounded-lg transition-all text-left font-semibold ${imageAmount === 2
                ? 'border-primary bg-primary/10 text-foreground'
                : 'border-border hover:border-primary text-foreground'
                }`}
            >
              <div className="flex items-center justify-between">
                <span>2 Gambar</span>
                <span className="text-sm bg-primary text-primary-foreground px-3 py-1 rounded-full">
                  1 Token
                </span>
              </div>
            </button>

            {/* 4 Images Option */}
            <button
              onClick={() => setImageAmount(4)}
              className={`w-full p-4 border-2 rounded-lg transition-all text-left font-semibold ${imageAmount === 4
                ? 'border-primary bg-primary/10 text-foreground'
                : 'border-border hover:border-primary text-foreground'
                }`}
            >
              <div className="flex items-center justify-between">
                <span>4 Gambar</span>
                <span className="text-sm bg-primary text-primary-foreground px-3 py-1 rounded-full">
                  2 Token
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* Section E: Generate Button */}
        <div className="space-y-4">
          {uploadedImage && (
            <Button
              onClick={() => setShowConfirmation(true)}
              disabled={!canGenerate || isGenerating}
              size="lg"
              className="w-full px-8 py-7 text-lg rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? 'Sedang membuat gambar...' : 'Generate Gambar'}
            </Button>
          )}

          <p className="text-center text-sm text-muted-foreground">
            Proses ini akan menggunakan token sesuai jumlah gambar
          </p>

          {!uploadedImage && (
            <div className="text-center p-6 bg-secondary border border-border rounded-lg">
              <p className="text-muted-foreground font-medium">
                Upload foto produk terlebih dahulu untuk melanjutkan
              </p>
            </div>
          )}

          {uploadedImage && userTokens < tokensRequired && (
            <div className="text-center p-6 bg-destructive/10 border border-destructive rounded-lg">
              <p className="text-destructive font-medium">
                Token kamu tidak cukup. Perlu {tokensRequired} token tapi kamu hanya punya {userTokens}.
              </p>
            </div>
          )}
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
              Generate gambar akan menggunakan {tokensRequired} token dari akun kamu. Lanjutkan?
            </p>
            <div className="flex gap-4">
              <Button
                onClick={() => setShowConfirmation(false)}
                variant="outline"
                className="flex-1 bg-transparent"
              >
                Batal
              </Button>
              <Button
                onClick={handleGenerateClick}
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
