import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { formatCurrency, formatDateTime, cn } from '@/lib/utils'
import { Receipt, Search, Filter, Download, Trash2, Eye } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'

interface Transaction {
  id: number; customerName: string; type: 'session' | 'cafe' | 'khata' | 'membership' | 'reward';
  amount: number; paymentMode: 'cash' | 'cashless' | 'coins'; description: string;
  tableName: string; date: string; isDeleted: boolean; deletedReason: string
}

const defaultTransactions: Transaction[] = [
  { id: 1, customerName: 'Rahul Sharma', type: 'session', amount: 400, paymentMode: 'cash', description: 'Snooker 2hrs - Table 1', tableName: 'Table 1', date: '2026-05-02T14:30:00', isDeleted: false, deletedReason: '' },
  { id: 2, customerName: 'Amit Patel', type: 'cafe', amount: 110, paymentMode: 'cashless', description: 'Cold Coffee + Samosa', tableName: '', date: '2026-05-02T13:15:00', isDeleted: false, deletedReason: '' },
  { id: 3, customerName: 'Vikram Singh', type: 'membership', amount: 1999, paymentMode: 'cashless', description: 'Gold Membership', tableName: '', date: '2026-05-02T11:00:00', isDeleted: false, deletedReason: '' },
  { id: 4, customerName: 'Rahul Sharma', type: 'reward', amount: 500, paymentMode: 'coins', description: 'Redeemed: Free Game (1hr)', tableName: '', date: '2026-05-02T10:00:00', isDeleted: false, deletedReason: '' },
  { id: 5, customerName: 'Walk-in', type: 'session', amount: 150, paymentMode: 'cash', description: 'Pool 1hr - Table 2', tableName: 'Table 2', date: '2026-05-01T18:00:00', isDeleted: false, deletedReason: '' },
  { id: 6, customerName: 'Priya Gupta', type: 'cafe', amount: 200, paymentMode: 'cash', description: 'Classic Milds', tableName: '', date: '2026-05-01T16:30:00', isDeleted: false, deletedReason: '' },
  { id: 7, customerName: 'Amit Patel', type: 'khata', amount: 350, paymentMode: 'cash', description: 'Paid pending dues', tableName: '', date: '2026-05-01T15:00:00', isDeleted: false, deletedReason: '' },
]

const typeColors: Record<string, string> = {
  session: 'text-emerald bg-emerald/10 border-emerald/30',
  cafe: 'text-gold bg-gold/10 border-gold/30',
  membership: 'text-violet bg-violet/10 border-violet/30',
  reward: 'text-sky bg-sky/10 border-sky/30',
  khata: 'text-rose bg-rose/10 border-rose/30',
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>(defaultTransactions)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [modeFilter, setModeFilter] = useState('all')
  const [showDetail, setShowDetail] = useState<Transaction | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null)
  const [deleteReason, setDeleteReason] = useState('')
  const [showDeleted, setShowDeleted] = useState(false)

  const active = transactions.filter(t => !t.isDeleted)
  const filtered = active.filter(t =>
    (typeFilter === 'all' || t.type === typeFilter) &&
    (modeFilter === 'all' || t.paymentMode === modeFilter) &&
    (t.customerName.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase()))
  )

  const totalRevenue = active.filter(t => t.paymentMode !== 'coins').reduce((s, t) => s + t.amount, 0)

  return (
    <div className="space-y-6 pt-12 md:pt-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h1 className="text-2xl md:text-3xl font-bold">Transaction History</h1>
          <p className="text-muted-foreground text-sm mt-1">Search, filter, and audit all payment records</p></div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setShowDeleted(true)}><Trash2 className="w-4 h-4" /> Deleted</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="glass-card glow-emerald"><CardContent className="p-4"><p className="text-xs text-muted-foreground">Total Revenue</p>
          <p className="text-xl font-bold text-emerald">{formatCurrency(totalRevenue)}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-4"><p className="text-xs text-muted-foreground">Total Transactions</p>
          <p className="text-xl font-bold">{active.length}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-4"><p className="text-xs text-muted-foreground">Cash Payments</p>
          <p className="text-xl font-bold">{active.filter(t => t.paymentMode === 'cash').length}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-4"><p className="text-xs text-muted-foreground">Coin Redemptions</p>
          <p className="text-xl font-bold text-gold">{active.filter(t => t.paymentMode === 'coins').length}</p></CardContent></Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search transactions..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'session', 'cafe', 'khata', 'membership', 'reward'].map(t => (
            <button key={t} onClick={() => setTypeFilter(t)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium border capitalize transition-all',
              typeFilter === t ? 'border-emerald bg-emerald/10 text-emerald' : 'border-border text-muted-foreground hover:text-white')}>{t}</button>
          ))}
        </div>
        <div className="flex gap-2">
          {['all', 'cash', 'cashless', 'coins'].map(m => (
            <button key={m} onClick={() => setModeFilter(m)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium border capitalize transition-all',
              modeFilter === m ? 'border-sky bg-sky/10 text-sky' : 'border-border text-muted-foreground hover:text-white')}>{m}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border text-left">
              <th className="p-4 text-muted-foreground font-medium">Date</th>
              <th className="p-4 text-muted-foreground font-medium">Customer</th>
              <th className="p-4 text-muted-foreground font-medium">Type</th>
              <th className="p-4 text-muted-foreground font-medium">Description</th>
              <th className="p-4 text-muted-foreground font-medium">Mode</th>
              <th className="p-4 text-muted-foreground font-medium text-right">Amount</th>
              <th className="p-4 text-muted-foreground font-medium">Actions</th>
            </tr></thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id} className="border-b border-border/50 table-row-hover transition-colors">
                  <td className="p-4 text-muted-foreground text-xs whitespace-nowrap">{formatDateTime(t.date)}</td>
                  <td className="p-4 font-medium">{t.customerName}</td>
                  <td className="p-4"><span className={cn('px-2 py-0.5 rounded-full text-[10px] font-medium border', typeColors[t.type])}>{t.type}</span></td>
                  <td className="p-4 text-muted-foreground max-w-48 truncate">{t.description}</td>
                  <td className="p-4 capitalize">{t.paymentMode}</td>
                  <td className="p-4 text-right font-bold">{t.paymentMode === 'coins' ? `${t.amount} coins` : formatCurrency(t.amount)}</td>
                  <td className="p-4">
                    <div className="flex gap-1">
                      <button onClick={() => setShowDetail(t)} className="p-1 hover:text-sky"><Eye className="w-4 h-4" /></button>
                      <button onClick={() => { setDeleteTarget(t); setDeleteReason('') }} className="p-1 hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!showDetail} onOpenChange={() => setShowDetail(null)}>
        <DialogContent><DialogHeader><DialogTitle>Transaction Details</DialogTitle><DialogDescription>Full details of this transaction</DialogDescription></DialogHeader>
          {showDetail && <div className="space-y-3 text-sm">
            {Object.entries({ Customer: showDetail.customerName, Type: showDetail.type, Description: showDetail.description,
              Amount: showDetail.paymentMode === 'coins' ? `${showDetail.amount} coins` : formatCurrency(showDetail.amount),
              'Payment Mode': showDetail.paymentMode, Table: showDetail.tableName || 'N/A', Date: formatDateTime(showDetail.date)
            }).map(([k, v]) => (
              <div key={k} className="flex justify-between bg-accent rounded-lg p-2 px-3">
                <span className="text-muted-foreground">{k}</span><span className="font-medium">{v}</span>
              </div>
            ))}
          </div>}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent><DialogHeader><DialogTitle>Delete Transaction</DialogTitle><DialogDescription>This will be soft-deleted for audit tracking</DialogDescription></DialogHeader>
          <Input placeholder="Reason for deletion" value={deleteReason} onChange={e => setDeleteReason(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => { if (deleteTarget) { setTransactions(p => p.map(t => t.id === deleteTarget.id ? {...t, isDeleted: true, deletedReason: deleteReason} : t)); setDeleteTarget(null) } }}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Deleted entries */}
      <Dialog open={showDeleted} onOpenChange={setShowDeleted}>
        <DialogContent className="max-w-lg"><DialogHeader><DialogTitle>Deleted Transactions</DialogTitle><DialogDescription>Track accidentally deleted records</DialogDescription></DialogHeader>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {transactions.filter(t => t.isDeleted).length === 0 ? <p className="text-sm text-muted-foreground text-center py-4">No deleted transactions</p> : null}
            {transactions.filter(t => t.isDeleted).map(t => (
              <div key={t.id} className="bg-accent rounded-lg p-3 text-sm">
                <div className="flex justify-between"><span className="font-medium">{t.customerName}</span><span className="text-rose">{formatCurrency(t.amount)}</span></div>
                <p className="text-xs text-muted-foreground">{t.description}</p>
                <p className="text-xs text-rose mt-1">Reason: {t.deletedReason || 'N/A'}</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
