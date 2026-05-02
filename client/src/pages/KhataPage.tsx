import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { formatCurrency, formatDateTime, cn } from '@/lib/utils'
import { BookOpen, Search, Plus, Phone, User, IndianRupee, CheckCircle, Clock, AlertTriangle, Trash2 } from 'lucide-react'

interface KhataEntry {
  id: number; customerName: string; phone: string; sessionDetails: string;
  amount: number; paymentStatus: 'pending' | 'paid' | 'partial';
  paymentMode: 'cash' | 'cashless' | ''; paidBy: string;
  date: string; paidAt: string | null; isDeleted: boolean; deletedReason: string
}

const defaultEntries: KhataEntry[] = [
  { id: 1, customerName: 'Rahul Sharma', phone: '9876543210', sessionDetails: 'Snooker 2hrs + Chai',
    amount: 450, paymentStatus: 'pending', paymentMode: '', paidBy: '', date: '2026-05-01T14:30:00', paidAt: null, isDeleted: false, deletedReason: '' },
  { id: 2, customerName: 'Amit Patel', phone: '9876543211', sessionDetails: 'Pool 1hr',
    amount: 200, paymentStatus: 'paid', paymentMode: 'cash', paidBy: 'Self', date: '2026-05-01T12:00:00', paidAt: '2026-05-01T15:00:00', isDeleted: false, deletedReason: '' },
  { id: 3, customerName: 'Vikram Singh', phone: '9876543212', sessionDetails: 'Carom 3hrs + Maggi + Cold Coffee',
    amount: 620, paymentStatus: 'partial', paymentMode: 'cashless', paidBy: 'Friend', date: '2026-04-30T18:00:00', paidAt: null, isDeleted: false, deletedReason: '' },
]

export default function KhataPage() {
  const [entries, setEntries] = useState<KhataEntry[]>(defaultEntries)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showAdd, setShowAdd] = useState(false)
  const [showPay, setShowPay] = useState<KhataEntry | null>(null)
  const [showDeleted, setShowDeleted] = useState(false)
  const [newEntry, setNewEntry] = useState({ customerName: '', phone: '', sessionDetails: '', amount: 0 })
  const [payMode, setPayMode] = useState<'cash' | 'cashless'>('cash')
  const [payBy, setPayBy] = useState('')
  const [deleteReason, setDeleteReason] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<KhataEntry | null>(null)

  const activeEntries = entries.filter(e => !e.isDeleted)
  const filtered = activeEntries.filter(e =>
    (statusFilter === 'all' || e.paymentStatus === statusFilter) &&
    (e.customerName.toLowerCase().includes(search.toLowerCase()) || e.phone.includes(search))
  )

  const totalPending = activeEntries.filter(e => e.paymentStatus === 'pending').reduce((s, e) => s + e.amount, 0)
  const totalCollected = activeEntries.filter(e => e.paymentStatus === 'paid').reduce((s, e) => s + e.amount, 0)

  const addEntry = () => {
    setEntries(prev => [...prev, { ...newEntry, id: Date.now(), paymentStatus: 'pending', paymentMode: '', paidBy: '', date: new Date().toISOString(), paidAt: null, isDeleted: false, deletedReason: '' }])
    setShowAdd(false); setNewEntry({ customerName: '', phone: '', sessionDetails: '', amount: 0 })
  }

  const markPaid = (entry: KhataEntry) => {
    setEntries(prev => prev.map(e => e.id === entry.id ? { ...e, paymentStatus: 'paid' as const, paymentMode: payMode, paidBy: payBy || 'Self', paidAt: new Date().toISOString() } : e))
    setShowPay(null); setPayBy('')
  }

  const softDelete = (entry: KhataEntry) => {
    setEntries(prev => prev.map(e => e.id === entry.id ? { ...e, isDeleted: true, deletedReason: deleteReason } : e))
    setShowDeleteConfirm(null); setDeleteReason('')
  }

  return (
    <div className="space-y-6 pt-12 md:pt-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h1 className="text-2xl md:text-3xl font-bold">Khata Book</h1>
          <p className="text-muted-foreground text-sm mt-1">Pay-later ledger and payment tracking</p></div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setShowDeleted(true)}><Trash2 className="w-4 h-4" /> Deleted</Button>
          <Button onClick={() => setShowAdd(true)}><Plus className="w-4 h-4" /> Add Entry</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass-card glow-rose"><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-rose/10"><AlertTriangle className="w-5 h-5 text-rose" /></div>
          <div><p className="text-xl font-bold text-rose">{formatCurrency(totalPending)}</p><p className="text-xs text-muted-foreground">Total Pending</p></div>
        </CardContent></Card>
        <Card className="glass-card glow-emerald"><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald/10"><CheckCircle className="w-5 h-5 text-emerald" /></div>
          <div><p className="text-xl font-bold text-emerald">{formatCurrency(totalCollected)}</p><p className="text-xs text-muted-foreground">Total Collected</p></div>
        </CardContent></Card>
        <Card className="glass-card"><CardContent className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-sky/10"><BookOpen className="w-5 h-5 text-sky" /></div>
          <div><p className="text-xl font-bold">{activeEntries.length}</p><p className="text-xs text-muted-foreground">Total Entries</p></div>
        </CardContent></Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by name or phone..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
        <div className="flex gap-2">
          {['all', 'pending', 'paid', 'partial'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium border capitalize transition-all',
              statusFilter === s ? 'border-emerald bg-emerald/10 text-emerald' : 'border-border text-muted-foreground hover:text-white')}>{s}</button>
          ))}
        </div>
      </div>

      {/* Entries list */}
      <div className="space-y-3">
        {filtered.map(e => (
          <Card key={e.id} className={cn('glass-card transition-all hover:border-border/60',
            e.paymentStatus === 'pending' && 'border-l-2 border-l-rose',
            e.paymentStatus === 'paid' && 'border-l-2 border-l-emerald')}>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-semibold">{e.customerName}</h3>
                    <Badge variant={e.paymentStatus === 'paid' ? 'success' : e.paymentStatus === 'pending' ? 'destructive' : 'warning'}>{e.paymentStatus}</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{e.phone}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDateTime(e.date)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{e.sessionDetails}</p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-xl font-bold">{formatCurrency(e.amount)}</p>
                  {e.paymentStatus !== 'paid' && (
                    <Button size="sm" onClick={() => setShowPay(e)}><CheckCircle className="w-3.5 h-3.5" /> Pay</Button>
                  )}
                  <button onClick={() => setShowDeleteConfirm(e)} className="text-muted-foreground hover:text-destructive p-1"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              {e.paymentStatus === 'paid' && e.paidAt && (
                <div className="mt-2 text-xs text-muted-foreground border-t border-border pt-2">
                  Paid via <span className="text-emerald">{e.paymentMode}</span> by {e.paidBy} on {formatDateTime(e.paidAt)}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Entry Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent><DialogHeader><DialogTitle>Add Khata Entry</DialogTitle><DialogDescription>Record a pay-later transaction</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Customer Name" value={newEntry.customerName} onChange={e => setNewEntry({...newEntry, customerName: e.target.value})} />
            <Input placeholder="Phone Number" value={newEntry.phone} onChange={e => setNewEntry({...newEntry, phone: e.target.value})} />
            <Input placeholder="Session Details" value={newEntry.sessionDetails} onChange={e => setNewEntry({...newEntry, sessionDetails: e.target.value})} />
            <Input type="number" placeholder="Amount (₹)" value={newEntry.amount || ''} onChange={e => setNewEntry({...newEntry, amount: Number(e.target.value)})} />
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button><Button onClick={addEntry}>Add Entry</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Pay Dialog */}
      <Dialog open={!!showPay} onOpenChange={() => setShowPay(null)}>
        <DialogContent><DialogHeader><DialogTitle>Record Payment</DialogTitle><DialogDescription>Mark this entry as paid</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm">Amount: <span className="font-bold text-emerald">{showPay && formatCurrency(showPay.amount)}</span></p>
            <div className="flex gap-3">
              {(['cash', 'cashless'] as const).map(m => (
                <button key={m} onClick={() => setPayMode(m)} className={cn('flex-1 p-3 rounded-lg border text-sm font-medium capitalize transition-all',
                  payMode === m ? 'border-emerald bg-emerald/10 text-emerald' : 'border-border')}>{m}</button>
              ))}
            </div>
            <Input placeholder="Paid by (name)" value={payBy} onChange={e => setPayBy(e.target.value)} />
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowPay(null)}>Cancel</Button><Button onClick={() => showPay && markPaid(showPay)}>Confirm Payment</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!showDeleteConfirm} onOpenChange={() => setShowDeleteConfirm(null)}>
        <DialogContent><DialogHeader><DialogTitle>Delete Entry</DialogTitle><DialogDescription>This will be soft-deleted and tracked</DialogDescription></DialogHeader>
          <Input placeholder="Reason for deletion" value={deleteReason} onChange={e => setDeleteReason(e.target.value)} />
          <DialogFooter><Button variant="outline" onClick={() => setShowDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => showDeleteConfirm && softDelete(showDeleteConfirm)}>Delete</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deleted entries */}
      <Dialog open={showDeleted} onOpenChange={setShowDeleted}>
        <DialogContent className="max-w-lg"><DialogHeader><DialogTitle>Deleted Entries</DialogTitle><DialogDescription>Entries removed by mistake can be tracked here</DialogDescription></DialogHeader>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {entries.filter(e => e.isDeleted).length === 0 ? <p className="text-sm text-muted-foreground text-center py-4">No deleted entries</p> : null}
            {entries.filter(e => e.isDeleted).map(e => (
              <div key={e.id} className="bg-accent rounded-lg p-3 text-sm">
                <div className="flex justify-between"><span className="font-medium">{e.customerName}</span><span className="text-rose">{formatCurrency(e.amount)}</span></div>
                <p className="text-xs text-muted-foreground mt-1">Reason: {e.deletedReason || 'No reason given'}</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
