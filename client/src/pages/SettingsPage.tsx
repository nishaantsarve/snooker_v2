import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Settings, Save, Coins, IndianRupee, Clock, Percent } from 'lucide-react'

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    clubName: 'CueMaster Pro',
    coinValue: 0.5,
    taxPercent: 18,
    defaultHourlyRate: 200,
    sessionRoundingMinutes: 5,
    lowStockThreshold: 5,
  })

  const [coinRules, setCoinRules] = useState([
    { gameType: 'Snooker', coinsPerHour: 100, hourlyRate: 200 },
    { gameType: 'Pool 9-Ball', coinsPerHour: 80, hourlyRate: 150 },
    { gameType: 'Carom', coinsPerHour: 60, hourlyRate: 100 },
    { gameType: 'Chess', coinsPerHour: 30, hourlyRate: 50 },
  ])

  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6 pt-12 md:pt-0 max-w-3xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Admin Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Configure pricing, coin rules, and club settings</p>
      </div>

      {/* General Settings */}
      <Card className="glass-card">
        <CardHeader><CardTitle className="flex items-center gap-2"><Settings className="w-5 h-5 text-emerald" /> General</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-sm text-muted-foreground mb-1 block">Club Name</label>
              <Input value={settings.clubName} onChange={e => setSettings({...settings, clubName: e.target.value})} /></div>
            <div><label className="text-sm text-muted-foreground mb-1 block">Default Hourly Rate (₹)</label>
              <Input type="number" value={settings.defaultHourlyRate} onChange={e => setSettings({...settings, defaultHourlyRate: Number(e.target.value)})} /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-sm text-muted-foreground mb-1 block">Tax Percent (%)</label>
              <Input type="number" value={settings.taxPercent} onChange={e => setSettings({...settings, taxPercent: Number(e.target.value)})} /></div>
            <div><label className="text-sm text-muted-foreground mb-1 block">Low Stock Alert Threshold</label>
              <Input type="number" value={settings.lowStockThreshold} onChange={e => setSettings({...settings, lowStockThreshold: Number(e.target.value)})} /></div>
          </div>
        </CardContent>
      </Card>

      {/* Pool Coin Settings */}
      <Card className="glass-card">
        <CardHeader><CardTitle className="flex items-center gap-2"><Coins className="w-5 h-5 text-gold" /> Pool Coin Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div><label className="text-sm text-muted-foreground mb-1 block">Coin Value (₹ per coin)</label>
            <Input type="number" step="0.1" value={settings.coinValue} onChange={e => setSettings({...settings, coinValue: Number(e.target.value)})} /></div>
          
          <div className="space-y-3">
            <p className="text-sm font-medium">Coins Per Game Type</p>
            {coinRules.map((rule, i) => (
              <div key={rule.gameType} className="flex items-center gap-3 bg-accent rounded-lg p-3">
                <span className="flex-1 text-sm font-medium">{rule.gameType}</span>
                <div className="flex items-center gap-2">
                  <label className="text-xs text-muted-foreground">Rate</label>
                  <Input type="number" className="w-20 h-8 text-xs" value={rule.hourlyRate}
                    onChange={e => setCoinRules(prev => prev.map((r, j) => j === i ? { ...r, hourlyRate: Number(e.target.value) } : r))} />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs text-muted-foreground">Coins/hr</label>
                  <Input type="number" className="w-20 h-8 text-xs" value={rule.coinsPerHour}
                    onChange={e => setCoinRules(prev => prev.map((r, j) => j === i ? { ...r, coinsPerHour: Number(e.target.value) } : r))} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Button className="w-full" size="lg" onClick={handleSave}>
        <Save className="w-4 h-4" /> {saved ? '✓ Saved!' : 'Save Settings'}
      </Button>
    </div>
  )
}
