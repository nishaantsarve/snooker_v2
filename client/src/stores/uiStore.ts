import { create } from 'zustand'

type Page = 'tables' | 'cafe' | 'rewards' | 'khata' | 'membership' | 'inventory' | 'transactions' | 'settings'

interface UIStore {
  activePage: Page
  setActivePage: (page: Page) => void
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  selectedTableId: number | null
  setSelectedTableId: (id: number | null) => void
  selectedCustomerId: number | null
  setSelectedCustomerId: (id: number | null) => void
}

export const useUIStore = create<UIStore>((set) => ({
  activePage: 'tables',
  setActivePage: (page) => set({ activePage: page }),
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  selectedTableId: null,
  setSelectedTableId: (id) => set({ selectedTableId: id }),
  selectedCustomerId: null,
  setSelectedCustomerId: (id) => set({ selectedCustomerId: id }),
}))
