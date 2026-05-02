import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { cn, formatCurrency, formatDuration, calculateSessionCost, calculateCoinsEarned } from '@/lib/utils'
import {
  Plus, Play, Pause, Square, RotateCcw, Clock, User, Coins,
  Coffee, Edit2, Trash2, Search, LayoutGrid, Users
} from 'lucide-react'

// ============ MOCK DATA (replaced by API later) ============
interface Table {
  id: number; name: string; tableType: string; status: 'available' | 'active' | 'paused' | 'maintenance'; hourlyRate: number;
  session?: Session | null
}
interface Session {
  id: number; customerId: number | null; customerName: string; gameType: string;
  status: 'active' | 'paused' | 'completed'; startTime: number; pauseStart: number | null;
  totalPauseDuration: number; cafeItems: { name: string; price: number; qty: number }[];
  coinsPerHour: number
}

const GAME_TYPES = ['Snooker', 'Pool 9-Ball', 'Carom', 'Chess']
const defaultTables: Table[] = [
  { id: 1, name: 'Table 1', tableType: 'Snooker', status: 'available', hourlyRate: 200, session: null },
  { id: 2, name: 'Table 2', tableType: 'Pool', status: 'available', hourlyRate: 150, session: null },
  { id: 3, name: 'Table 3', tableType: 'Snooker', status: 'available', hourlyRate: 200, session: null },
  { id: 4, name: 'Table 4', tableType: 'Carom', status: 'available', hourlyRate: 100, session: null },
  { id: 5, name: 'Table 5', tableType: 'Pool', status: 'available', hourlyRate: 150, session: null },
  { id: 6, name: 'Table 6', tableType: 'Snooker', status: 'available', hourlyRate: 200, session: null },
]

function LiveTimer({ startTime, totalPauseDuration, isPaused, pauseStart }: {
  startTime: number; totalPauseDuration: number; isPaused: boolean; pauseStart: number | null
}) {
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    const tick = () => {
      const now = Date.now()
      let pause = totalPauseDuration
      if (isPaused && pauseStart) pause += now - pauseStart
      setElapsed(Math.floor((now - startTime - pause) / 1000))
    }
    tick()
    const i = setInterval(tick, 1000)
    return () => clearInterval(i)
  }, [startTime, totalPauseDuration, isPaused, pauseStart])
  return <span className="font-mono text-lg font-bold">{formatDuration(elapsed)}</span>
}

function LiveCost({ startTime, totalPauseDuration, isPaused, pauseStart, rate }: {
  startTime: number; totalPauseDuration: number; isPaused: boolean; pauseStart: number | null; rate: number
}) {
  const [cost, setCost] = useState(0)
  useEffect(() => {
    const tick = () => {
      const now = Date.now()
      let pause = totalPauseDuration
      if (isPaused && pauseStart) pause += now - pauseStart
      const secs = Math.floor((now - startTime - pause) / 1000)
      setCost(calculateSessionCost(secs, rate))
    }
    tick()
    const i = setInterval(tick, 1000)
    return () => clearInterval(i)
  }, [startTime, totalPauseDuration, isPaused, pauseStart, rate])
  return <span>{formatCurrency(Math.round(cost))}</span>
}

export default function TablesPage() {
  const [tables, setTables] = useState<Table[]>(defaultTables)
  const [showStart, setShowStart] = useState<Table | null>(null)
  const [showEnd, setShowEnd] = useState<Table | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [showCafe, setShowCafe] = useState<Table | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [gameType, setGameType] = useState(GAME_TYPES[0])
  const [searchTerm, setSearchTerm] = useState('')
  const [newTableName, setNewTableName] = useState('')
  const [newTableRate, setNewTableRate] = useState(200)
  const [endFinalCost, setEndFinalCost] = useState('')
  const [cafeItemName, setCafeItemName] = useState('')
  const [cafeItemPrice, setCafeItemPrice] = useState('')

  const startSession = useCallback((table: Table) => {
    setTables(prev => prev.map(t => t.id === table.id ? {
      ...t, status: 'active' as const,
      session: {
        id: Date.now(), customerId: null, customerName: customerName || 'Walk-in',
        gameType, status: 'active' as const, startTime: Date.now(), pauseStart: null,
        totalPauseDuration: 0, cafeItems: [], coinsPerHour: 100
      }
    } : t))
    setShowStart(null); setCustomerName(''); setGameType(GAME_TYPES[0])
  }, [customerName, gameType])

  const pauseSession = (tableId: number) => {
    setTables(prev => prev.map(t => {
      if (t.id !== tableId || !t.session) return t
      return { ...t, status: 'paused' as const, session: { ...t.session, status: 'paused' as const, pauseStart: Date.now() } }
    }))
  }

  const resumeSession = (tableId: number) => {
    setTables(prev => prev.map(t => {
      if (t.id !== tableId || !t.session || !t.session.pauseStart) return t
      const additionalPause = Date.now() - t.session.pauseStart
      return { ...t, status: 'active' as const, session: {
        ...t.session, status: 'active' as const, pauseStart: null,
        totalPauseDuration: t.session.totalPauseDuration + additionalPause
      }}
    }))
  }

  const endSession = (table: Table) => {
    if (!table.session) return
    const now = Date.now()
    let pause = table.session.totalPauseDuration
    if (table.session.pauseStart) pause += now - table.session.pauseStart
    const secs = Math.floor((now - table.session.startTime - pause) / 1000)
    const calc = calculateSessionCost(secs, table.hourlyRate)
    const coins = calculateCoinsEarned(secs, table.session.coinsPerHour)
    const final = endFinalCost ? parseFloat(endFinalCost) : Math.round(calc)
    const discount = Math.max(0, Math.round(calc) - final)

    // In real app, this would POST to API
    setTables(prev => prev.map(t => t.id === table.id ? { ...t, status: 'available' as const, session: null } : t))
    setShowEnd(null); setEndFinalCost('')
    alert(`Session ended!\nDuration: ${formatDuration(secs)}\nCost: ${formatCurrency(final)}\nDiscount: ${formatCurrency(discount)}\nCoins earned: ${coins}`)
  }

  const addCafeItem = (table: Table) => {
    if (!cafeItemName || !cafeItemPrice || !table.session) return
    setTables(prev => prev.map(t => {
      if (t.id !== table.id || !t.session) return t
      return { ...t, session: { ...t.session, cafeItems: [...t.session.cafeItems, { name: cafeItemName, price: parseFloat(cafeItemPrice), qty: 1 }] } }
    }))
    setCafeItemName(''); setCafeItemPrice('')
  }

  const addTable = () => {
    if (!newTableName) return
    setTables(prev => [...prev, { id: Date.now(), name: newTableName, tableType: 'Snooker', status: 'available', hourlyRate: newTableRate, session: null }])
    setShowAdd(false); setNewTableName(''); setNewTableRate(200)
  }

  const removeTable = (id: number) => {
    setTables(prev => prev.filter(t => t.id !== id))
  }

  const filtered = tables.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()))
  const activeTables = tables.filter(t => t.status === 'active' || t.status === 'paused')

  return (
    <div className="space-y-6 pt-12 md:pt-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Table Management</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage snooker tables and active sessions</p>
        </div>
        <div className="flex gap-3 items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search tables..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9 w-48" />
          </div>
          <Button onClick={() => setShowAdd(true)}><Plus className="w-4 h-4" /> Add Table</Button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Tables', value: tables.length, icon: LayoutGrid, color: 'text-sky' },
          { label: 'Active', value: activeTables.length, icon: Play, color: 'text-emerald' },
          { label: 'Available', value: tables.filter(t => t.status === 'available').length, icon: Clock, color: 'text-violet' },
          { label: 'Walk-ins Today', value: activeTables.filter(t => t.session?.customerName === 'Walk-in').length, icon: Users, color: 'text-gold' },
        ].map(s => (
          <Card key={s.label} className="glass-card">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={cn('p-2 rounded-lg bg-accent', s.color)}><s.icon className="w-4 h-4" /></div>
              <div><p className="text-xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(table => (
          <Card key={table.id} className={cn(
            'glass-card transition-all duration-300 hover:border-emerald/30',
            table.status === 'active' && 'border-emerald/40 glow-emerald',
            table.status === 'paused' && 'border-gold/40 glow-gold',
          )}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{table.name}</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant={table.status === 'active' ? 'success' : table.status === 'paused' ? 'warning' : 'outline'}>
                    {table.status}
                  </Badge>
                  {table.status === 'available' && (
                    <button onClick={() => removeTable(table.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground">{table.tableType} · {formatCurrency(table.hourlyRate)}/hr</p>
            </CardHeader>

            <CardContent className="space-y-3">
              {table.session ? (
                <>
                  {/* Active session info */}
                  <div className="bg-accent/50 rounded-lg p-3 space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="w-3.5 h-3.5 text-emerald" />
                      <span className="font-medium">{table.session.customerName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-3.5 h-3.5 text-sky" />
                      <LiveTimer startTime={table.session.startTime} totalPauseDuration={table.session.totalPauseDuration}
                        isPaused={table.session.status === 'paused'} pauseStart={table.session.pauseStart} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Running cost:</span>
                      <span className="text-emerald font-bold">
                        <LiveCost startTime={table.session.startTime} totalPauseDuration={table.session.totalPauseDuration}
                          isPaused={table.session.status === 'paused'} pauseStart={table.session.pauseStart} rate={table.hourlyRate} />
                      </span>
                    </div>
                    {table.session.cafeItems.length > 0 && (
                      <div className="text-xs text-muted-foreground border-t border-border pt-2 mt-2">
                        <span className="text-amber-400">{table.session.cafeItems.length} cafe items</span> ·{' '}
                        {formatCurrency(table.session.cafeItems.reduce((s, i) => s + i.price * i.qty, 0))}
                      </div>
                    )}
                  </div>

                  {/* Session controls */}
                  <div className="flex gap-2">
                    {table.session.status === 'active' ? (
                      <Button size="sm" variant="secondary" className="flex-1" onClick={() => pauseSession(table.id)}>
                        <Pause className="w-3.5 h-3.5" /> Pause
                      </Button>
                    ) : (
                      <Button size="sm" variant="secondary" className="flex-1" onClick={() => resumeSession(table.id)}>
                        <RotateCcw className="w-3.5 h-3.5" /> Resume
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => setShowCafe(table)}>
                      <Coffee className="w-3.5 h-3.5" /> Cafe
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => { setShowEnd(table); setEndFinalCost('') }}>
                      <Square className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </>
              ) : (
                <Button className="w-full" onClick={() => setShowStart(table)}>
                  <Play className="w-4 h-4" /> Start Session
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Start Session Dialog */}
      <Dialog open={!!showStart} onOpenChange={() => setShowStart(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Start Session — {showStart?.name}</DialogTitle>
            <DialogDescription>Assign a customer or mark as walk-in</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Customer Name</label>
              <Input placeholder="Leave empty for walk-in" value={customerName} onChange={e => setCustomerName(e.target.value)} />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Game Type</label>
              <div className="grid grid-cols-2 gap-2">
                {GAME_TYPES.map(g => (
                  <button key={g} onClick={() => setGameType(g)}
                    className={cn('p-2 rounded-lg text-sm font-medium border transition-all',
                      gameType === g ? 'border-emerald bg-emerald/10 text-emerald' : 'border-border hover:border-muted-foreground')}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStart(null)}>Cancel</Button>
            <Button onClick={() => showStart && startSession(showStart)}><Play className="w-4 h-4" /> Start</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* End Session Dialog */}
      <Dialog open={!!showEnd} onOpenChange={() => setShowEnd(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>End Session — {showEnd?.name}</DialogTitle>
            <DialogDescription>Review and finalize the session billing</DialogDescription></DialogHeader>
          {showEnd?.session && (
            <div className="space-y-4">
              <div className="bg-accent rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Customer</span><span className="font-medium">{showEnd.session.customerName}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Game</span><span>{showEnd.session.gameType}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Duration</span>
                  <LiveTimer startTime={showEnd.session.startTime} totalPauseDuration={showEnd.session.totalPauseDuration}
                    isPaused={showEnd.session.status === 'paused'} pauseStart={showEnd.session.pauseStart} />
                </div>
                <div className="flex justify-between"><span className="text-muted-foreground">Calculated Cost</span>
                  <span className="text-emerald font-bold">
                    <LiveCost startTime={showEnd.session.startTime} totalPauseDuration={showEnd.session.totalPauseDuration}
                      isPaused={showEnd.session.status === 'paused'} pauseStart={showEnd.session.pauseStart} rate={showEnd.hourlyRate} />
                  </span>
                </div>
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Final Charged Amount (₹)</label>
                <Input type="number" placeholder="Leave empty to use calculated cost" value={endFinalCost} onChange={e => setEndFinalCost(e.target.value)} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEnd(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => showEnd && endSession(showEnd)}>
              <Square className="w-4 h-4" /> End & Bill
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Table Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add New Table</DialogTitle><DialogDescription>Add a new snooker table to the floor</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div><label className="text-sm text-muted-foreground mb-1 block">Table Name</label>
              <Input placeholder="e.g. Table 7" value={newTableName} onChange={e => setNewTableName(e.target.value)} /></div>
            <div><label className="text-sm text-muted-foreground mb-1 block">Hourly Rate (₹)</label>
              <Input type="number" value={newTableRate} onChange={e => setNewTableRate(Number(e.target.value))} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={addTable}><Plus className="w-4 h-4" /> Add Table</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cafe Items Dialog */}
      <Dialog open={!!showCafe} onOpenChange={() => setShowCafe(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Cafe Item — {showCafe?.name}</DialogTitle>
            <DialogDescription>Add drinks, snacks to this table's tab</DialogDescription></DialogHeader>
          <div className="space-y-3">
            {showCafe?.session?.cafeItems.map((item, i) => (
              <div key={i} className="flex justify-between items-center text-sm bg-accent rounded-lg p-2 px-3">
                <span>{item.name}</span><span className="text-emerald font-medium">{formatCurrency(item.price)}</span>
              </div>
            ))}
            <div className="flex gap-2">
              <Input placeholder="Item name" value={cafeItemName} onChange={e => setCafeItemName(e.target.value)} />
              <Input type="number" placeholder="₹ Price" className="w-24" value={cafeItemPrice} onChange={e => setCafeItemPrice(e.target.value)} />
              <Button size="icon" onClick={() => showCafe && addCafeItem(showCafe)}><Plus className="w-4 h-4" /></Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
