import { useUIStore } from '@/stores/uiStore'
import Sidebar from './Sidebar'
import TablesPage from '@/pages/TablesPage'
import CafePage from '@/pages/CafePage'
import RewardsPage from '@/pages/RewardsPage'
import KhataPage from '@/pages/KhataPage'
import MembershipPage from '@/pages/MembershipPage'
import InventoryPage from '@/pages/InventoryPage'
import TransactionsPage from '@/pages/TransactionsPage'
import SettingsPage from '@/pages/SettingsPage'

export default function AppLayout() {
  const activePage = useUIStore((s) => s.activePage)

  const renderPage = () => {
    switch (activePage) {
      case 'tables': return <TablesPage />
      case 'cafe': return <CafePage />
      case 'rewards': return <RewardsPage />
      case 'khata': return <KhataPage />
      case 'membership': return <MembershipPage />
      case 'inventory': return <InventoryPage />
      case 'transactions': return <TransactionsPage />
      case 'settings': return <SettingsPage />
      default: return <TablesPage />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="md:ml-64 min-h-screen">
        <div className="p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto">
          {renderPage()}
        </div>
      </main>
    </div>
  )
}
