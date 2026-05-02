import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { cn, formatCurrency } from '@/lib/utils'
import { Plus, Search, Coffee, Trash2, Edit2, Filter, ShoppingCart } from 'lucide-react'

interface CafeItem { id: number; name: string; category: string; price: number; costInCoins: number; stock: number }
interface Order { id: number; customerName: string; items: { name: string; qty: number; price: number }[]; total: number; date: string }

const CATEGORIES = ['All', 'Drinks', 'Snacks', 'Cigarettes', 'Other']
const defaultItems: CafeItem[] = [
  { id: 1, name: 'Masala Chai', category: 'Drinks', price: 30, costInCoins: 50, stock: 100 },
  { id: 2, name: 'Cold Coffee', category: 'Drinks', price: 80, costInCoins: 120, stock: 50 },
  { id: 3, name: 'Red Bull', category: 'Drinks', price: 150, costInCoins: 200, stock: 24 },
  { id: 4, name: 'Samosa', category: 'Snacks', price: 20, costInCoins: 30, stock: 40 },
  { id: 5, name: 'Sandwich', category: 'Snacks', price: 60, costInCoins: 90, stock: 30 },
  { id: 6, name: 'Maggi', category: 'Snacks', price: 40, costInCoins: 60, stock: 25 },
  { id: 7, name: 'Classic Milds', category: 'Cigarettes', price: 200, costInCoins: 300, stock: 50 },
  { id: 8, name: 'Gold Flake', category: 'Cigarettes', price: 180, costInCoins: 270, stock: 40 },
]

export default function CafePage() {
  const [items, setItems] = useState<CafeItem[]>(defaultItems)
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editItem, setEditItem] = useState<CafeItem | null>(null)
  const [newItem, setNewItem] = useState({ name: '', category: 'Drinks', price: 0, costInCoins: 0, stock: 10 })
  const [orders, setOrders] = useState<Order[]>([])
  const [showOrder, setShowOrder] = useState(false)
  const [orderCustomer, setOrderCustomer] = useState('')
  const [cart, setCart] = useState<{ item: CafeItem; qty: number }[]>([])

  const filtered = items.filter(i =>
    (filter === 'All' || i.category === filter) &&
    i.name.toLowerCase().includes(search.toLowerCase())
  )

  const addItem = () => {
    setItems(prev => [...prev, { ...newItem, id: Date.now() }])
    setShowAdd(false); setNewItem({ name: '', category: 'Drinks', price: 0, costInCoins: 0, stock: 10 })
  }

  const saveEdit = () => {
    if (!editItem) return
    setItems(prev => prev.map(i => i.id === editItem.id ? editItem : i))
    setEditItem(null)
  }

  const addToCart = (item: CafeItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.item.id === item.id)
      if (existing) return prev.map(c => c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c)
      return [...prev, { item, qty: 1 }]
    })
  }

  const placeOrder = () => {
    if (!cart.length) return
    const order: Order = {
      id: Date.now(), customerName: orderCustomer || 'Walk-in',
      items: cart.map(c => ({ name: c.item.name, qty: c.qty, price: c.item.price })),
      total: cart.reduce((s, c) => s + c.item.price * c.qty, 0),
      date: new Date().toISOString()
    }
    setOrders(prev => [order, ...prev])
    // Deduct stock
    setItems(prev => prev.map(i => {
      const cartItem = cart.find(c => c.item.id === i.id)
      return cartItem ? { ...i, stock: Math.max(0, i.stock - cartItem.qty) } : i
    }))
    setCart([]); setOrderCustomer(''); setShowOrder(false)
  }

  return (
    <div className="space-y-6 pt-12 md:pt-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h1 className="text-2xl md:text-3xl font-bold">Cafe Management</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage menu items, orders, and billing</p></div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setShowOrder(true)}>
            <ShoppingCart className="w-4 h-4" /> New Order {cart.length > 0 && <Badge variant="success" className="ml-1">{cart.length}</Badge>}
          </Button>
          <Button onClick={() => setShowAdd(true)}><Plus className="w-4 h-4" /> Add Item</Button>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search items..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <div className="flex gap-2 items-center">
          <Filter className="w-4 h-4 text-muted-foreground" />
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setFilter(c)}
              className={cn('px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                filter === c ? 'border-emerald bg-emerald/10 text-emerald' : 'border-border text-muted-foreground hover:text-white')}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Items grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map(item => (
          <Card key={item.id} className="glass-card hover:border-emerald/30 transition-all group">
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-sm">{item.name}</h3>
                  <Badge variant="outline" className="mt-1 text-[10px]">{item.category}</Badge>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setEditItem({...item})} className="p-1 hover:text-sky"><Edit2 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setItems(p => p.filter(i => i.id !== item.id))} className="p-1 hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-bold text-emerald">{formatCurrency(item.price)}</p>
                  <p className="text-[10px] text-muted-foreground">{item.costInCoins} coins · Stock: {item.stock}</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => addToCart(item)}>
                  <Plus className="w-3.5 h-3.5" /> Add
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Item Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Cafe Item</DialogTitle><DialogDescription>Add a new item to the cafe menu</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Item name" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} />
            <div className="grid grid-cols-2 gap-3">
              <select value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}
                className="bg-background border border-input rounded-lg px-3 py-2 text-sm">
                {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <Input type="number" placeholder="Stock" value={newItem.stock || ''} onChange={e => setNewItem({...newItem, stock: Number(e.target.value)})} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" placeholder="Price (₹)" value={newItem.price || ''} onChange={e => setNewItem({...newItem, price: Number(e.target.value)})} />
              <Input type="number" placeholder="Cost (coins)" value={newItem.costInCoins || ''} onChange={e => setNewItem({...newItem, costInCoins: Number(e.target.value)})} />
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button><Button onClick={addItem}><Plus className="w-4 h-4" /> Add</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Item Dialog */}
      <Dialog open={!!editItem} onOpenChange={() => setEditItem(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Item</DialogTitle><DialogDescription>Update item details</DialogDescription></DialogHeader>
          {editItem && (
            <div className="space-y-3">
              <Input value={editItem.name} onChange={e => setEditItem({...editItem, name: e.target.value})} />
              <div className="grid grid-cols-2 gap-3">
                <Input type="number" placeholder="Price" value={editItem.price} onChange={e => setEditItem({...editItem, price: Number(e.target.value)})} />
                <Input type="number" placeholder="Stock" value={editItem.stock} onChange={e => setEditItem({...editItem, stock: Number(e.target.value)})} />
              </div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setEditItem(null)}>Cancel</Button><Button onClick={saveEdit}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Order Dialog */}
      <Dialog open={showOrder} onOpenChange={setShowOrder}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>New Order</DialogTitle><DialogDescription>Create a cafe order for a customer</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Customer name (optional)" value={orderCustomer} onChange={e => setOrderCustomer(e.target.value)} />
            {cart.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No items added yet. Click "Add" on items.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {cart.map(c => (
                  <div key={c.item.id} className="flex justify-between items-center bg-accent rounded-lg p-2 px-3 text-sm">
                    <span>{c.item.name} × {c.qty}</span>
                    <span className="text-emerald font-medium">{formatCurrency(c.item.price * c.qty)}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-2 border-t border-border font-bold">
                  <span>Total</span><span className="text-emerald">{formatCurrency(cart.reduce((s, c) => s + c.item.price * c.qty, 0))}</span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setCart([]); setShowOrder(false) }}>Cancel</Button>
            <Button onClick={placeOrder} disabled={cart.length === 0}><ShoppingCart className="w-4 h-4" /> Place Order</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
