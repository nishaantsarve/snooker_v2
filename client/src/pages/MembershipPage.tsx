import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { formatCurrency, formatDate, cn } from '@/lib/utils'
import { CreditCard, Plus, Search, Crown, Clock, CheckCircle, AlertTriangle, Edit2, Trash2, Users } from 'lucide-react'

interface Plan { id: number; name: string; durationDays: number; price: number; discountPercent: number; freeHours: number; benefits: string; isActive: boolean }
interface CustomerMembership { id: number; customerName: string; planName: string; startDate: string; endDate: string; status: 'active' | 'expired' | 'pending' }

const defaultPlans: Plan[] = [
  { id: 1, name: 'Silver', durationDays: 30, price: 999, discountPercent: 10, freeHours: 5, benefits: '10% discount, 5 free hours', isActive: true },
  { id: 2, name: 'Gold', durationDays: 30, price: 1999, discountPercent: 20, freeHours: 15, benefits: '20% discount, 15 free hours, Priority booking', isActive: true },
  { id: 3, name: 'Platinum', durationDays: 30, price: 3999, discountPercent: 30, freeHours: 30, benefits: '30% discount, 30 free hours, Free cafe items', isActive: true },
]

const defaultMemberships: CustomerMembership[] = [
  { id: 1, customerName: 'Rahul Sharma', planName: 'Gold', startDate: '2026-04-15', endDate: '2026-05-15', status: 'active' },
  { id: 2, customerName: 'Amit Patel', planName: 'Silver', startDate: '2026-03-01', endDate: '2026-03-31', status: 'expired' },
  { id: 3, customerName: 'Vikram Singh', planName: 'Platinum', startDate: '2026-05-10', endDate: '2026-06-10', status: 'pending' },
]

export default function MembershipPage() {
  const [plans, setPlans] = useState<Plan[]>(defaultPlans)
  const [memberships, setMemberships] = useState<CustomerMembership[]>(defaultMemberships)
  const [search, setSearch] = useState('')
  const [showAddPlan, setShowAddPlan] = useState(false)
  const [showAssign, setShowAssign] = useState(false)
  const [editPlan, setEditPlan] = useState<Plan | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [newPlan, setNewPlan] = useState({ name: '', durationDays: 30, price: 0, discountPercent: 0, freeHours: 0, benefits: '' })
  const [assignData, setAssignData] = useState({ customerName: '', planId: plans[0]?.id || 0 })

  const filteredMemberships = memberships.filter(m =>
    (statusFilter === 'all' || m.status === statusFilter) &&
    m.customerName.toLowerCase().includes(search.toLowerCase())
  )

  const tierColors: Record<string, string> = { Silver: 'text-slate-300', Gold: 'text-gold', Platinum: 'text-violet' }

  return (
    <div className="space-y-6 pt-12 md:pt-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h1 className="text-2xl md:text-3xl font-bold">Memberships</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage monthly plans and track member subscriptions</p></div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setShowAssign(true)}><Users className="w-4 h-4" /> Assign</Button>
          <Button onClick={() => setShowAddPlan(true)}><Plus className="w-4 h-4" /> New Plan</Button>
        </div>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map(plan => (
          <Card key={plan.id} className={cn('glass-card transition-all hover:scale-[1.02]',
            plan.name === 'Gold' && 'border-gold/30 glow-gold',
            plan.name === 'Platinum' && 'border-violet/30 glow-violet')}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Crown className={cn('w-5 h-5', tierColors[plan.name] || 'text-emerald')} />
                  <h3 className="font-bold text-lg">{plan.name}</h3>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setEditPlan({...plan})} className="p-1 hover:text-sky"><Edit2 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setPlans(p => p.filter(pl => pl.id !== plan.id))} className="p-1 hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <p className="text-3xl font-bold mb-1">{formatCurrency(plan.price)}<span className="text-sm text-muted-foreground font-normal">/{plan.durationDays}d</span></p>
              <div className="space-y-2 mt-4 text-sm text-muted-foreground">
                <p>✓ {plan.discountPercent}% discount on sessions</p>
                <p>✓ {plan.freeHours} free hours included</p>
                <p>✓ {plan.benefits}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Active Memberships */}
      <div>
        <h2 className="text-lg font-bold mb-4">Customer Memberships</h2>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search members..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
          <div className="flex gap-2">
            {['all', 'active', 'expired', 'pending'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium border capitalize transition-all',
                statusFilter === s ? 'border-emerald bg-emerald/10 text-emerald' : 'border-border text-muted-foreground hover:text-white')}>{s}</button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          {filteredMemberships.map(m => (
            <Card key={m.id} className="glass-card">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={cn('w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold',
                    m.status === 'active' ? 'bg-emerald/10 text-emerald' : m.status === 'expired' ? 'bg-rose/10 text-rose' : 'bg-gold/10 text-gold')}>
                    {m.customerName[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{m.customerName}</p>
                    <p className="text-xs text-muted-foreground">{m.planName} · {formatDate(m.startDate)} → {formatDate(m.endDate)}</p>
                  </div>
                </div>
                <Badge variant={m.status === 'active' ? 'success' : m.status === 'expired' ? 'destructive' : 'warning'}>{m.status}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Add Plan Dialog */}
      <Dialog open={showAddPlan} onOpenChange={setShowAddPlan}>
        <DialogContent><DialogHeader><DialogTitle>Create Membership Plan</DialogTitle><DialogDescription>Define a new membership tier</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Plan Name" value={newPlan.name} onChange={e => setNewPlan({...newPlan, name: e.target.value})} />
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" placeholder="Price (₹)" value={newPlan.price || ''} onChange={e => setNewPlan({...newPlan, price: Number(e.target.value)})} />
              <Input type="number" placeholder="Duration (days)" value={newPlan.durationDays} onChange={e => setNewPlan({...newPlan, durationDays: Number(e.target.value)})} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" placeholder="Discount %" value={newPlan.discountPercent || ''} onChange={e => setNewPlan({...newPlan, discountPercent: Number(e.target.value)})} />
              <Input type="number" placeholder="Free Hours" value={newPlan.freeHours || ''} onChange={e => setNewPlan({...newPlan, freeHours: Number(e.target.value)})} />
            </div>
            <Input placeholder="Benefits" value={newPlan.benefits} onChange={e => setNewPlan({...newPlan, benefits: e.target.value})} />
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowAddPlan(false)}>Cancel</Button>
            <Button onClick={() => { setPlans(p => [...p, { ...newPlan, id: Date.now(), isActive: true }]); setShowAddPlan(false) }}>Create</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Dialog */}
      <Dialog open={showAssign} onOpenChange={setShowAssign}>
        <DialogContent><DialogHeader><DialogTitle>Assign Membership</DialogTitle><DialogDescription>Assign a plan to a customer</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Customer Name" value={assignData.customerName} onChange={e => setAssignData({...assignData, customerName: e.target.value})} />
            <select value={assignData.planId} onChange={e => setAssignData({...assignData, planId: Number(e.target.value)})}
              className="w-full bg-background border border-input rounded-lg px-3 py-2 text-sm">
              {plans.map(p => <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.price)}</option>)}
            </select>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowAssign(false)}>Cancel</Button>
            <Button onClick={() => {
              const plan = plans.find(p => p.id === assignData.planId)
              if (!plan || !assignData.customerName) return
              setMemberships(p => [...p, { id: Date.now(), customerName: assignData.customerName, planName: plan.name,
                startDate: new Date().toISOString(), endDate: new Date(Date.now() + plan.durationDays * 86400000).toISOString(), status: 'active' }])
              setShowAssign(false); setAssignData({ customerName: '', planId: plans[0]?.id || 0 })
            }}>Assign</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Plan Dialog */}
      <Dialog open={!!editPlan} onOpenChange={() => setEditPlan(null)}>
        <DialogContent><DialogHeader><DialogTitle>Edit Plan</DialogTitle><DialogDescription>Update plan details</DialogDescription></DialogHeader>
          {editPlan && <div className="space-y-3">
            <Input value={editPlan.name} onChange={e => setEditPlan({...editPlan, name: e.target.value})} />
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" value={editPlan.price} onChange={e => setEditPlan({...editPlan, price: Number(e.target.value)})} />
              <Input type="number" value={editPlan.discountPercent} onChange={e => setEditPlan({...editPlan, discountPercent: Number(e.target.value)})} />
            </div>
          </div>}
          <DialogFooter><Button variant="outline" onClick={() => setEditPlan(null)}>Cancel</Button>
            <Button onClick={() => { if (editPlan) { setPlans(p => p.map(pl => pl.id === editPlan.id ? editPlan : pl)); setEditPlan(null) } }}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
