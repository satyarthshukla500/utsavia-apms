interface BadgeProps {
  children: React.ReactNode
  variant?: 'confirmed' | 'cancelled' | 'checked-in' | 'active' | 'maintenance' | 'closed' | 'pending' | 'paid' | 'refunded' | 'visitor' | 'staff' | 'admin' | 'ride-operator' | 'security-staff' | 'default'
  className?: string
}

export default function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  const variants: Record<string, string> = {
    confirmed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
    'checked-in': 'bg-blue-100 text-blue-700',
    active: 'bg-green-100 text-green-700',
    maintenance: 'bg-yellow-100 text-yellow-700',
    closed: 'bg-gray-100 text-gray-600',
    pending: 'bg-yellow-100 text-yellow-700',
    paid: 'bg-green-100 text-green-700',
    refunded: 'bg-purple-100 text-purple-700',
    visitor: 'bg-purple-100 text-purple-700',
    staff: 'bg-teal-100 text-teal-700',
    admin: 'bg-cyan-100 text-cyan-700',
    'ride-operator': 'bg-teal-100 text-teal-700',
    'security-staff': 'bg-teal-100 text-teal-700',
    default: 'bg-gray-100 text-gray-600',
  }

  return (
    <span className={`font-nunito inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${variants[variant] || variants.default} ${className}`}>
      {children}
    </span>
  )
}
