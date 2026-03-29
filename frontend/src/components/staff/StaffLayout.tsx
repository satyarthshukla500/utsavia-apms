import StaffNavbar from './StaffNavbar'
import StaffSidebar from './StaffSidebar'

interface StaffLayoutProps {
  children: React.ReactNode
}

export default function StaffLayout({ children }: StaffLayoutProps) {
  return (
    <div className="min-h-screen bg-white font-nunito">
      <StaffNavbar />
      <div className="flex">
        <StaffSidebar />
        <main className="flex-1 p-8 max-w-5xl">
          {children}
        </main>
      </div>
    </div>
  )
}
