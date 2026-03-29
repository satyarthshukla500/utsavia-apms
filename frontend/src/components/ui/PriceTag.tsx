interface PriceTagProps {
  amount: number
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export default function PriceTag({ amount, className = '', size = 'md' }: PriceTagProps) {
  const sizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl font-bold',
  }

  return (
    <span className={`font-nunito font-semibold text-amber-400 ${sizes[size]} ${className}`}>
      ₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </span>
  )
}
