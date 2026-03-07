'use client'

type BusinessGoal = 'discount' | 'new-product' | 'best-seller' | 'just-show'

interface GoalSelectorProps {
  selectedGoal: BusinessGoal | null
  onSelectGoal: (goal: BusinessGoal) => void
}

const goals = [
  {
    id: 'discount',
    label: 'Promosi Diskon',
    description: 'Tampilkan penawaran khusus atau sale',
  },
  {
    id: 'new-product',
    label: 'Produk Baru',
    description: 'Pamer produk baru yang baru diluncurkan',
  },
  {
    id: 'best-seller',
    label: 'Best Seller',
    description: 'Tampilkan produk paling populer',
  },
  {
    id: 'just-show',
    label: 'Tampilkan Produk Saja',
    description: 'Tampilkan produk tanpa pesan tambahan',
  },
]

export default function GoalSelector({
  selectedGoal,
  onSelectGoal,
}: GoalSelectorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {goals.map((goal) => (
        <button
          key={goal.id}
          onClick={() => onSelectGoal(goal.id as BusinessGoal)}
          className={`p-5 rounded-lg border-2 text-left transition-all ${
            selectedGoal === goal.id
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-0.5 flex-shrink-0 transition-colors ${
                selectedGoal === goal.id
                  ? 'border-primary bg-primary'
                  : 'border-border'
              }`}
            >
              {selectedGoal === goal.id && (
                <svg
                  className="w-4 h-4 text-primary-foreground"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
            <div>
              <p className="font-semibold text-foreground">{goal.label}</p>
              <p className="text-muted-foreground text-sm">{goal.description}</p>
            </div>
          </div>
        </button>
      ))}
    </div>
  )
}
