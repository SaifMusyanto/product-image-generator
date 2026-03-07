'use client'

type BusinessGoal = 'discount' | 'new-product' | 'best-seller' | 'just-show'

interface AdditionalInfoProps {
  goal: BusinessGoal
  productInfo: {
    name: string
    price: string
    discount: string
    highlight: string
    cta: string
  }
  onInfoChange: (field: keyof AdditionalInfoProps['productInfo'], value: string) => void
}

const ctaOptions = [
  { id: 'buy-now', label: 'Beli Sekarang' },
  { id: 'order-now', label: 'Pesan Sekarang' },
  { id: 'chat', label: 'Chat Kami' },
]

const INPUT_LIMITS = {
  name: 30,
  price: 15,
  discount: 10,
  highlight: 40,
}

export default function AdditionalInfo({
  goal,
  productInfo,
  onInfoChange,
}: AdditionalInfoProps) {
  const showName = goal !== 'just-show'
  const showPrice = goal === 'discount' || goal === 'best-seller'
  const showDiscount = goal === 'discount'
  const showHighlight = goal === 'new-product' || goal === 'best-seller'
  const showCta = goal !== 'just-show'

  const handleInputChange = (field: keyof typeof productInfo, value: string) => {
    const limit = INPUT_LIMITS[field as keyof typeof INPUT_LIMITS]
    if (limit && value.length > limit) {
      return
    }
    onInfoChange(field, value)
  }

  const getCharacterCount = (field: keyof typeof productInfo) => {
    const limit = INPUT_LIMITS[field as keyof typeof INPUT_LIMITS]
    if (!limit) return null
    return `${productInfo[field].length}/${limit}`
  }

  const isAtLimit = (field: keyof typeof productInfo) => {
    const limit = INPUT_LIMITS[field as keyof typeof INPUT_LIMITS]
    return limit && productInfo[field].length >= limit
  }

  return (
    <div className="space-y-6">
      {/* Product Name */}
      {showName && (
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">
            Nama Produk
          </label>
          <input
            type="text"
            value={productInfo.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            placeholder="Contoh: Nastar Premium"
            maxLength={INPUT_LIMITS.name}
            className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground placeholder-muted-foreground"
          />
          <div className="flex justify-between items-center mt-2">
            <p className={`text-xs font-medium ${isAtLimit('name') ? 'text-destructive' : 'text-muted-foreground'}`}>
              {getCharacterCount('name')}
            </p>
            {isAtLimit('name') && (
              <p className="text-xs text-destructive">Maksimal karakter tercapai</p>
            )}
          </div>
        </div>
      )}

      {/* Price */}
      {showPrice && (
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">
            Harga
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground">
              Rp
            </span>
            <input
              type="text"
              value={productInfo.price}
              onChange={(e) => {
                const val = e.target.value.replace(/[^0-9.,]/g, '')
                handleInputChange('price', val)
              }}
              placeholder="Contoh: 99.000"
              maxLength={INPUT_LIMITS.price}
              className="w-full pl-12 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground placeholder-muted-foreground"
            />
          </div>
          <div className="flex justify-between items-center mt-2">
            <p className={`text-xs font-medium ${isAtLimit('price') ? 'text-destructive' : 'text-muted-foreground'}`}>
              {getCharacterCount('price')}
            </p>
            {isAtLimit('price') && (
              <p className="text-xs text-destructive">Maksimal karakter tercapai</p>
            )}
          </div>
        </div>
      )}

      {/* Discount */}
      {showDiscount && (
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">
            Diskon
          </label>
          <div className="relative">
            <input
              type="text"
              value={productInfo.discount}
              onChange={(e) => {
                const val = e.target.value.replace(/[^0-9%]/g, '')
                handleInputChange('discount', val)
              }}
              placeholder="Contoh: 30%"
              maxLength={INPUT_LIMITS.discount}
              className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground placeholder-muted-foreground"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground">
              %
            </span>
          </div>
          <div className="flex justify-between items-center mt-2">
            <p className={`text-xs font-medium ${isAtLimit('discount') ? 'text-destructive' : 'text-muted-foreground'}`}>
              {getCharacterCount('discount')}
            </p>
            {isAtLimit('discount') && (
              <p className="text-xs text-destructive">Maksimal karakter tercapai</p>
            )}
          </div>
        </div>
      )}

      {/* Highlight */}
      {showHighlight && (
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">
            Highlight Singkat
          </label>
          <input
            type="text"
            value={productInfo.highlight}
            onChange={(e) => handleInputChange('highlight', e.target.value)}
            placeholder="Contoh: Fresh • Homemade • Best Seller"
            maxLength={INPUT_LIMITS.highlight}
            className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground placeholder-muted-foreground"
          />
          <div className="flex justify-between items-center mt-2">
            <p className={`text-xs font-medium ${isAtLimit('highlight') ? 'text-destructive' : 'text-muted-foreground'}`}>
              {getCharacterCount('highlight')}
            </p>
            {isAtLimit('highlight') && (
              <p className="text-xs text-destructive">Maksimal karakter tercapai</p>
            )}
          </div>
        </div>
      )}

      {/* Call to Action */}
      {showCta && (
        <div>
          <label className="block text-sm font-semibold text-foreground mb-3">
            Tombol Call To Action
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {ctaOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => onInfoChange('cta', option.id)}
                className={`px-4 py-4 rounded-lg border-2 text-sm font-medium transition-all ${
                  productInfo.cta === option.id
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border text-foreground hover:border-primary/50'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
