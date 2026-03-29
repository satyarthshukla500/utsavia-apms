import VisitorNavbar from './VisitorNavbar'

interface VisitorLayoutProps {
  children: React.ReactNode
  fullWidth?: boolean
}

export default function VisitorLayout({ children, fullWidth = false }: VisitorLayoutProps) {
  return (
    <div className="min-h-screen bg-white font-nunito">
      <VisitorNavbar />
      <main className={fullWidth ? 'w-full' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'}>
        {children}
      </main>
    </div>
  )
}
