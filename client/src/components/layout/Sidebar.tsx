import { useUIStore } from '@/stores/uiStore'
import {
  LayoutGrid,
  Coffee,
  Gift,
  BookOpen,
  CreditCard,
  Package,
  Receipt,
  Settings,
  Menu,
  X,
  Coins,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { id: 'tables' as const, label: 'Tables', icon: LayoutGrid, description: 'Manage tables & sessions' },
  { id: 'cafe' as const, label: 'Cafe', icon: Coffee, description: 'Cafe items & orders' },
  { id: 'rewards' as const, label: 'Rewards', icon: Gift, description: 'Pool coins & rewards' },
  { id: 'khata' as const, label: 'Khata Book', icon: BookOpen, description: 'Pay later ledger' },
  { id: 'membership' as const, label: 'Membership', icon: CreditCard, description: 'Monthly plans' },
  { id: 'inventory' as const, label: 'Inventory', icon: Package, description: 'Stock management' },
  { id: 'transactions' as const, label: 'Transactions', icon: Receipt, description: 'Payment history' },
  { id: 'settings' as const, label: 'Settings', icon: Settings, description: 'Admin controls' },
]

export default function Sidebar() {
  const { activePage, setActivePage, sidebarOpen, setSidebarOpen } = useUIStore()

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile toggle button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed top-4 left-4 z-50 md:hidden bg-card border border-border rounded-lg p-2 hover:bg-accent transition-colors"
      >
        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-full w-64 bg-sidebar border-r border-border z-50 flex flex-col transition-transform duration-300',
          'md:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Coins className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">CueMaster</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-400 font-semibold">Pro Edition</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActivePage(item.id)
                  setSidebarOpen(false)
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                    : 'text-sidebar-foreground hover:bg-accent hover:text-white border border-transparent'
                )}
              >
                <Icon className={cn('w-4.5 h-4.5', isActive ? 'text-emerald-400' : 'text-muted-foreground')} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border">
          <div className="glass-card p-3 rounded-lg">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Snooker Club</p>
            <p className="text-xs text-white font-medium">Admin Dashboard</p>
          </div>
        </div>
      </aside>
    </>
  )
}
