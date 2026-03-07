'use client'

import { Button } from '@/components/ui/button'
import type { Template } from '@/app/page'

interface TemplatePreviewProps {
  template: Template
  onConfirm: () => void
  onChooseAnother: () => void
}

export default function TemplatePreview({
  template,
  onConfirm,
  onChooseAnother,
}: TemplatePreviewProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background px-4 py-12">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            {template.name}
          </h1>
        </div>

        {/* Large Preview Image */}
        <div className="mb-8">
          <div className="w-full bg-gradient-to-br from-secondary to-muted rounded-lg aspect-square flex items-center justify-center text-muted-foreground mb-6">
            <span className="text-lg font-medium">Style Preview</span>
          </div>

          {/* Description */}
          <div className="bg-white border border-border rounded-lg p-8 mb-8">
            <p className="text-lg text-foreground leading-relaxed text-balance">
              {template.description}
            </p>
            <p className="text-muted-foreground mt-4 text-balance">
              This style is perfect for creating professional promotional images. Your product
              photo will be combined with this style to create stunning visuals for your
              marketing.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={onChooseAnother}
            variant="outline"
            size="lg"
            className="px-8 py-6 text-lg rounded-lg bg-transparent"
          >
            Choose Another Style
          </Button>
          <Button
            onClick={onConfirm}
            size="lg"
            className="px-8 py-6 text-lg rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Use This Style
          </Button>
        </div>
      </div>
    </div>
  )
}
