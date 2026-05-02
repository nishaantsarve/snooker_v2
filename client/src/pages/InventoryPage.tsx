import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { formatCurrency, cn } from '@/lib/utils'
import { Package, Search, Plus, Filter, Edit2, AlertTriangle, TrendingDown, TrendingUp } from 'lucide-react'

interface InventoryItem {
  id: number; name: string; category: string; price: number; costInCoins: number;
  stock: number; minStock: number; type: 'cafe' | 'reward'
}

const CATEGORIES = ['All', 'Drinks', 'Snacks', 'Cigarettes', 'Games', 'Merchandise']
const defaultInventory: InventoryItem[] = [
  { id: 1, name: 'Masala Chai', category: 'Drinks', price: 30, costInCoins: 50, stock: 100, minStock: 20, type: 'cafe' },
  { id: 2, name: 'Cold Coffee', category: 'Drinks', price: 80, costInCoins: 120, stock: 50, minStock: 10, type: 'cafe' },
  { id: 3, name: 'Red Bull', category: 'Drinks', price: 150, costInCoins: 200, stock: 3, minStock: 5, type: 'cafe' },
  { id: 4, name: 'Samosa', category: 'Snacks', price: 20, costInCoins: 30, stock: 40, minStock: 10, type: 'cafe' },
  { id: 5, name: 'Maggi', category: 'Snacks', price: 40, costInCoins: 60, stock: 25, minStock: 5, type: 'cafe' },
  { id: 6, name: 'Classic Milds', category: 'Cigarettes', price: 200, costInCoins: 300, stock: 50, minStock: 10, type: 'cafe' },
  { id: 7, name: 'Branded T-Shirt', category: 'Merchandise', price: 500, costInCoins: 1000, stock: 5, minStock: 2, type: 'reward' },
  { id: 8, name: 'Free Game (1hr)', category: 'Games', price: 200, costInCoins: 500, stock: 10, minStock: 2, type: 'reward' },
]

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>(defaultInventory)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState<'all' | 'cafe' | 'reward'>('all')
  const [showAdd, setShowAdd] = useState(false)
  const [editItem, setEditItem] = useState<InventoryItem | null>(null)
  const [newItem, setNewItem] = useState({ name: '', category: 'Drinks', price: 0, costInCoins: 0, stock: 10, minStock: 5, type: 'cafe' as const })

  const filtered = items.filter(i =>
    (filter === 'All' || i.category === filter) &&
    (typeFilter === 'all' || i.type === typeFilter) &&
    i.name.toLowerCase().includes(search.toLowerCase())
  )

  const lowStock = items.filter(i => i.stock <= i.minStock)

  return (
    <div className="space-y-6 pt-12 md:pt-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h1 className="text-2xl md:text-3xl font-bold">Inventory</h1>
          <p className="text-muted-foreground text-sm mt-1">Track stock for cafe and reward items</p></div>
        <Button onClick={() => setShowAdd(true)}><Plus className="w-4 h-4" /> Add Item</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="glass-card"><CardContent className="p-4 flex items-center gap-3">
          <Package className="w-5 h-5 text-sky" /><div><p className="text-xl font-bold">{items.length}</p><p className="text-xs text-muted-foreground">Total Items</p></div>
        </CardContent></Card>
        <Card className="glass-card"><CardContent className="p-4 flex items-center gap-3">
          <TrendingUp className="w-5 h-5 text-emerald" /><div><p className="text-xl font-bold">{items.filter(i => i.stock > i.minStock).length}</p><p className="text-xs text-muted-foreground">In Stock</p></div>
        </CardContent></Card>
        <Card className={cn('glass-card', lowStock.length > 0 && 'glow-rose')}><CardContent className="p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-rose" /><div><p className="text-xl font-bold text-rose">{lowStock.length}</p><p className="text-xs text-muted-foreground">Low Stock</p></div>
        </CardContent></Card>
        <Card className="glass-card"><CardContent className="p-4 flex items-center gap-3">
          <TrendingDown className="w-5 h-5 text-gold" /><div><p className="text-xl font-bold">{items.filter(i => i.stock === 0).length}</p><p className="text-xs text-muted-foreground">Out of Stock</p></div>
        </CardContent></Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search inventory..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
        <div className="flex gap-2 flex-wrap">
          <div className="flex gap-1">
            {(['all', 'cafe', 'reward'] as const).map(t => (
              <button key={t} onClick={() => setTypeFilter(t)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium border capitalize transition-all',
                typeFilter === t ? 'border-emerald bg-emerald/10 text-emerald' : 'border-border text-muted-foreground hover:text-white')}>{t}</button>
            ))}
          </div>
          <div className="flex gap-1">
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setFilter(c)} className={cn('px-2.5 py-1.5 rounded-full text-[11px] font-medium border transition-all',
                filter === c ? 'border-sky bg-sky/10 text-sky' : 'border-border text-muted-foreground hover:text-white')}>{c}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Low stock alerts */}
      {lowStock.length > 0 && (
        <Card className="border-rose/30 bg-rose/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2"><AlertTriangle className="w-4 h-4 text-rose" /><span className="text-sm font-semibold text-rose">Low Stock Alert</span></div>
            <div className="flex gap-2 flex-wrap">
              {lowStock.map(i => (
                <Badge key={i.id} variant="destructive" className="text-xs">{i.name}: {i.stock} left</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Items table */}
      <Card className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border text-left">
              <th className="p-4 text-muted-foreground font-medium">Item</th>
              <th className="p-4 text-muted-foreground font-medium">Category</th>
              <th className="p-4 text-muted-foreground font-medium">Type</th>
              <th className="p-4 text-muted-foreground font-medium">Price</th>
              <th className="p-4 text-muted-foreground font-medium">Coins</th>
              <th className="p-4 text-muted-foreground font-medium">Stock</th>
              <th className="p-4 text-muted-foreground font-medium">Actions</th>
            </tr></thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.id} className="border-b border-border/50 table-row-hover transition-colors">
                  <td className="p-4 font-medium">{item.name}</td>
                  <td className="p-4"><Badge variant="outline" className="text-[10px]">{item.category}</Badge></td>
                  <td className="p-4"><Badge variant={item.type === 'cafe' ? 'default' : 'warning'} className="text-[10px]">{item.type}</Badge></td>
                  <td className="p-4 text-emerald">{formatCurrency(item.price)}</td>
                  <td className="p-4 text-gold">{item.costInCoins}</td>
                  <td className="p-4"><span className={cn('font-bold', item.stock <= item.minStock ? 'text-rose' : 'text-emerald')}>{item.stock}</span>
                    <span className="text-muted-foreground text-xs"> / min {item.minStock}</span></td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setItems(p => p.map(i => i.id === item.id ? {...i, stock: i.stock + 10} : i))}>+10</Button>
                      <button onClick={() => setEditItem({...item})} className="p-1 hover:text-sky"><Edit2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent><DialogHeader><DialogTitle>Add Inventory Item</DialogTitle><DialogDescription>Add a new item to track</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Item name" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} />
            <div className="grid grid-cols-2 gap-3">
              <select value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})} className="bg-background border border-input rounded-lg px-3 py-2 text-sm">
                {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c}>{c}</option>)}</select>
              <select value={newItem.type} onChange={e => setNewItem({...newItem, type: e.target.value as 'cafe' | 'reward'})} className="bg-background border border-input rounded-lg px-3 py-2 text-sm">
                <option value="cafe">Cafe</option><option value="reward">Reward</option></select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" placeholder="Price (₹)" value={newItem.price || ''} onChange={e => setNewItem({...newItem, price: Number(e.target.value)})} />
              <Input type="number" placeholder="Coins" value={newItem.costInCoins || ''} onChange={e => setNewItem({...newItem, costInCoins: Number(e.target.value)})} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" placeholder="Stock" value={newItem.stock} onChange={e => setNewItem({...newItem, stock: Number(e.target.value)})} />
              <Input type="number" placeholder="Min Stock Alert" value={newItem.minStock} onChange={e => setNewItem({...newItem, minStock: Number(e.target.value)})} />
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={() => { setItems(p => [...p, { ...newItem, id: Date.now() }]); setShowAdd(false) }}>Add</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editItem} onOpenChange={() => setEditItem(null)}>
        <DialogContent><DialogHeader><DialogTitle>Edit Item</DialogTitle><DialogDescription>Update inventory details</DialogDescription></DialogHeader>
          {editItem && <div className="space-y-3">
            <Input value={editItem.name} onChange={e => setEditItem({...editItem, name: e.target.value})} />
            <div className="grid grid-cols-3 gap-3">
              <Input type="number" placeholder="Price" value={editItem.price} onChange={e => setEditItem({...editItem, price: Number(e.target.value)})} />
              <Input type="number" placeholder="Stock" value={editItem.stock} onChange={e => setEditItem({...editItem, stock: Number(e.target.value)})} />
              <Input type="number" placeholder="Min Stock" value={editItem.minStock} onChange={e => setEditItem({...editItem, minStock: Number(e.target.value)})} />
            </div>
          </div>}
          <DialogFooter><Button variant="outline" onClick={() => setEditItem(null)}>Cancel</Button>
            <Button onClick={() => { if (editItem) { setItems(p => p.map(i => i.id === editItem.id ? editItem : i)); setEditItem(null) } }}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
