'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import Navigation from '@/components/layout/navigation'
import TemplateSelection from '@/components/pages/template-selection'
import TemplatePreview from '@/components/pages/template-preview'
import GenerateImage from '@/components/pages/generate-image'
import ResultPage from '@/components/pages/result-page'
import UserAccount from '@/components/pages/user-account'
import { useAuth } from '@/hooks/use-auth'
import { createClient } from '@/lib/supabase/client'

type Page = 'home' | 'detail' | 'result' | 'account'

interface AppState {
  currentPage: Page
  selectedTemplate: Template | null
  generatedImages: string[]
}

export interface Template {
  id: string
  name: string
  description: string
  preview_image_path: string
  // style_instruction removed as per new design
}

export default function Home() {
  const { user, credits, loading, logout } = useAuth()
  const [state, setState] = useState<AppState>({
    currentPage: 'home',
    selectedTemplate: null,
    generatedImages: [],
  })
  const [userTokens, setUserTokens] = useState(credits)
  const [userCredits, setUserCredits] = useState(credits);
  const [templates, setTemplates] = useState<Template[]>([])

  const supabase = createClient()

  useEffect(() => {
    setUserTokens(credits)
    setUserCredits(credits)
  }, [credits])

  useEffect(() => {
    async function fetchTemplates() {
      const { data, error } = await supabase
        .from('templates')
        .select('*')

      if (data) {
        setTemplates(data)
      }
    }

    fetchTemplates()
  }, [])

  // Still loading auth state
  if (loading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="mb-4 w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin mx-auto"></div>
          <p className="text-lg text-muted-foreground">Memuat...</p>
        </div>
      </main>
    )
  }

  // This should not happen due to middleware, but as a safety check
  if (!user) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground mb-4">Silakan login terlebih dahulu</p>
          <a href="/login" className="text-primary hover:underline font-semibold">Kembali ke halaman login</a>
        </div>
      </main>
    )
  }

  const handleNavigate = (page: Page) => {
    setState({
      ...state,
      currentPage: page,
    })
  }

  const handleSelectTemplate = (template: Template) => {
    setState({
      ...state,
      selectedTemplate: template,
      currentPage: 'detail',
    })
  }

  const handleGenerateComplete = (images: string[], tokensUsed: number) => {
    setState({
      ...state,
      generatedImages: images,
      currentPage: 'result',
    })
    // Tokens will be updated from Supabase
    setUserTokens(userTokens - tokensUsed)
  }

  const handleGenerateAgain = () => {
    setState({
      ...state,
      currentPage: 'detail',
    })
  }

  const handleChangeTemplate = () => {
    setState({
      ...state,
      selectedTemplate: null,
      currentPage: 'home',
      generatedImages: [],
    })
  }

  const handleBuyTokens = (amount: number) => {
    setUserTokens(userTokens + amount)
  }

  const handlePreviewConfirm = () => {
    // Implement handlePreviewConfirm logic here
  }

  const handleChooseAnotherStyle = () => {
    // Implement handleChooseAnotherStyle logic here
  }

  const handleChangeStyle = () => {
    // Implement handleChangeStyle logic here
  }

  const handleBuyCredits = (amount: number) => {
    handleBuyTokens(amount)
  }

  return (
    <main className="min-h-screen bg-background">
      <Navigation
        currentPage={state.currentPage}
        onNavigate={handleNavigate}
        userTokens={userTokens}
      />

      {state.currentPage === 'home' && (
        <TemplateSelection
          onSelectTemplate={handleSelectTemplate}
          templates={templates}
        />
      )}
      {state.currentPage === 'detail' && state.selectedTemplate && (
        <GenerateImage
          template={state.selectedTemplate}
          onGenerateComplete={handleGenerateComplete}
          onBackHome={() => handleChangeTemplate()}
          userTokens={userTokens}
        />
      )}
      {state.currentPage === 'result' && (
        <ResultPage
          images={state.generatedImages}
          onGenerateAgain={handleGenerateAgain}
          onChangeTemplate={handleChangeTemplate}
        />
      )}
      {state.currentPage === 'account' && (
        <UserAccount
          userTokens={userTokens}
          onBuyTokens={handleBuyTokens}
        />
      )}
    </main>
  )
}
