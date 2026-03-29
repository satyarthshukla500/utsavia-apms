import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export default function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="font-nunito text-sm font-semibold text-gray-700">{label}</label>}
      <input
        className={`font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition-all ${error ? 'border-red-400 focus:ring-red-300' : ''} ${className}`}
        {...props}
      />
      {error && <span className="font-nunito text-xs text-red-500">{error}</span>}
    </div>
  )
}
