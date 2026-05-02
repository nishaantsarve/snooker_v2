import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { cn, formatCurrency } from '@/lib/utils'
import { Coins, Gift, Search, Plus, Settings, Star, Trophy, ShoppingBag } from 'lucide-react'

interface Reward { id: number; name: string; coinsRequired: number; stock: number; category: string }
interface CoinRule { gameType: string; coinsPerHour: number }

const defaultRewards: Reward[] = [
  { id: 1, name: 'Free Chai', coinsRequired: 50, stock: 100, category: 'Drinks' },
  { id: 2, name: 'Free Cold Coffee', coinsRequired: 120, stock: 30, category: 'Drinks' },
  { id: 3, name: 'Free Game (1hr)', coinsRequired: 500, stock: 10, category: 'Games' },
  { id: 4, name: 'Branded T-Shirt', coinsRequired: 1000, stock: 5, category: 'Merchandise' },
  { id: 5, name: 'Free Sandwich', coinsRequired: 90, stock: 20, category: 'Snacks' },
  { id: 6, name: 'Premium Cue Rental', coinsRequired: 200, stock: 8, category: 'Games' },
]

const defaultRules: CoinRule[] = [
  { gameType: 'Snooker', coinsPerHour: 100 },
  { gameType: 'Pool 9-Ball', coinsPerHour: 80 },
  { gameType: 'Carom', coinsPerHour: 60 },
  { gameType: 'Chess', coinsPerHour: 30 },
]

export default function RewardsPage() {
  const [rewards, setRewards] = useState<Reward[]>(defaultRewards)
  const [rules, setRules] = useState<CoinRule[]>(defaultRules)
  const [coinValue, setCoinValue] = useState(0.5)
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [showRules, setShowRules] = useState(false)
  const [newReward, setNewReward] = useState({ name: '', coinsRequired: 0, stock: 10, category: 'Drinks' })

  const filtered = rewards.filter(r => r.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-6 pt-12 md:pt-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h1 className="text-2xl md:text-3xl font-bold">Pool Coins & Rewards</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage coin rules, rewards catalog, and redemptions</p></div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setShowRules(true)}><Settings className="w-4 h-4" /> Coin Rules</Button>
          <Button onClick={() => setShowAdd(true)}><Plus className="w-4 h-4" /> Add Reward</Button>
        </div>
      </div>

      {/* Coin stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass-card glow-gold"><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-gold/10"><Coins className="w-6 h-6 text-gold" /></div>
          <div><p className="text-2xl font-bold text-gold">₹{coinValue}</p><p className="text-xs text-muted-foreground">Coin Value (₹ per coin)</p></div>
        </CardContent></Card>
        <Card className="glass-card glow-emerald"><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald/10"><Trophy className="w-6 h-6 text-emerald" /></div>
          <div><p className="text-2xl font-bold">{rewards.length}</p><p className="text-xs text-muted-foreground">Active Rewards</p></div>
        </CardContent></Card>
        <Card className="glass-card glow-violet"><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-violet/10"><Star className="w-6 h-6 text-violet" /></div>
          <div><p className="text-2xl font-bold">{rules.length}</p><p className="text-xs text-muted-foreground">Game Types</p></div>
        </CardContent></Card>
      </div>

      {/* Search */}
      <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search rewards..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>

      {/* Rewards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(r => (
          <Card key={r.id} className="glass-card hover:border-gold/30 transition-all group">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-lg bg-gold/10"><Gift className="w-5 h-5 text-gold" /></div>
                <Badge variant="outline" className="text-[10px]">{r.category}</Badge>
              </div>
              <h3 className="font-semibold mb-1">{r.name}</h3>
              <div className="flex items-center gap-2 mb-3">
                <Coins className="w-3.5 h-3.5 text-gold" />
                <span className="text-gold font-bold">{r.coinsRequired} coins</span>
                <span className="text-xs text-muted-foreground">≈ {formatCurrency(r.coinsRequired * coinValue)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Stock: {r.stock}</span>
                <Button size="sm" variant="secondary" onClick={() => {
                  setRewards(prev => prev.map(item => item.id === r.id ? { ...item, stock: Math.max(0, item.stock - 1) } : item))
                }}><ShoppingBag className="w-3.5 h-3.5" /> Redeem</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Reward Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Reward</DialogTitle><DialogDescription>Create a new redeemable reward</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Reward name" value={newReward.name} onChange={e => setNewReward({...newReward, name: e.target.value})} />
            <div className="grid grid-cols-3 gap-3">
              <Input type="number" placeholder="Coins" value={newReward.coinsRequired || ''} onChange={e => setNewReward({...newReward, coinsRequired: Number(e.target.value)})} />
              <Input type="number" placeholder="Stock" value={newReward.stock} onChange={e => setNewReward({...newReward, stock: Number(e.target.value)})} />
              <select value={newReward.category} onChange={e => setNewReward({...newReward, category: e.target.value})}
                className="bg-background border border-input rounded-lg px-3 py-2 text-sm">
                {['Drinks', 'Snacks', 'Games', 'Merchandise'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={() => { setRewards(p => [...p, { ...newReward, id: Date.now() }]); setShowAdd(false) }}><Plus className="w-4 h-4" /> Add</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Coin Rules Dialog */}
      <Dialog open={showRules} onOpenChange={setShowRules}>
        <DialogContent>
          <DialogHeader><DialogTitle>Pool Coin Rules</DialogTitle><DialogDescription>Configure coin earning rates per game type</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div><label className="text-sm text-muted-foreground mb-1 block">Coin Value (₹ per coin)</label>
              <Input type="number" step="0.1" value={coinValue} onChange={e => setCoinValue(Number(e.target.value))} /></div>
            <div className="space-y-2">
              {rules.map((r, i) => (
                <div key={r.gameType} className="flex items-center gap-3 bg-accent rounded-lg p-3">
                  <span className="flex-1 text-sm font-medium">{r.gameType}</span>
                  <Input type="number" className="w-24" value={r.coinsPerHour}
                    onChange={e => setRules(prev => prev.map((rule, j) => j === i ? { ...rule, coinsPerHour: Number(e.target.value) } : rule))} />
                  <span className="text-xs text-muted-foreground">coins/hr</span>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter><Button onClick={() => setShowRules(false)}>Save & Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
