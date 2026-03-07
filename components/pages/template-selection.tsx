'use client'

import { Button } from '@/components/ui/button'
import type { Template } from '@/app/page'

interface TemplateSelectionProps {
  onSelectTemplate: (template: Template) => void
  templates: Template[]
}

export default function TemplateSelection({
  onSelectTemplate,
  templates
}: TemplateSelectionProps) {
  return (
    <div className="min-h-screen bg-background px-4 py-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3 text-balance">
            Pilih Template
          </h1>
          <p className="text-base text-muted-foreground text-balance">
            Pilih template yang cocok untuk gambar produk kamu
          </p>
        </div>

        {/* Template Grid - Simple and Clean */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => onSelectTemplate(template)}
              className="group cursor-pointer text-left transition-all"
            >
              <div className="mb-3 bg-white border border-border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow h-64">
                <img
                  src={template.preview_image_path || '/placeholder.svg'}
                  alt={template.name}
                  className="w-full h-full object-cover group-hover:brightness-95 transition-brightness"
                />
              </div>
              <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
                {template.name}
              </h3>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
