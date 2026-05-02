import 'dotenv/config'
import express from 'express'
import cors from 'cors'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

// ============ HEALTH CHECK ============
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ============ TABLES ============
app.get('/api/tables', (_req, res) => {
  res.json([
    { id: 1, name: 'Table 1', tableType: 'Snooker', status: 'available', hourlyRate: 200 },
    { id: 2, name: 'Table 2', tableType: 'Pool', status: 'available', hourlyRate: 150 },
    { id: 3, name: 'Table 3', tableType: 'Snooker', status: 'available', hourlyRate: 200 },
    { id: 4, name: 'Table 4', tableType: 'Carom', status: 'available', hourlyRate: 100 },
    { id: 5, name: 'Table 5', tableType: 'Pool', status: 'available', hourlyRate: 150 },
    { id: 6, name: 'Table 6', tableType: 'Snooker', status: 'available', hourlyRate: 200 },
  ])
})

// ============ CUSTOMERS ============
app.get('/api/customers', (_req, res) => {
  res.json([
    { id: 1, name: 'Rahul Sharma', phone: '9876543210', poolCoins: 450, totalCoinsEarned: 1200, isVip: true },
    { id: 2, name: 'Amit Patel', phone: '9876543211', poolCoins: 200, totalCoinsEarned: 600, isVip: false },
    { id: 3, name: 'Vikram Singh', phone: '9876543212', poolCoins: 800, totalCoinsEarned: 2000, isVip: true },
  ])
})

// ============ CAFE ITEMS ============
app.get('/api/cafe/items', (_req, res) => {
  res.json([
    { id: 1, name: 'Masala Chai', category: 'drinks', price: 30, costInCoins: 50, stock: 100 },
    { id: 2, name: 'Cold Coffee', category: 'drinks', price: 80, costInCoins: 120, stock: 50 },
    { id: 3, name: 'Samosa', category: 'snacks', price: 20, costInCoins: 30, stock: 40 },
  ])
})

// ============ REWARDS ============
app.get('/api/rewards', (_req, res) => {
  res.json([
    { id: 1, name: 'Free Chai', coinsRequired: 50, stock: 100, category: 'Drinks' },
    { id: 2, name: 'Free Game (1hr)', coinsRequired: 500, stock: 10, category: 'Games' },
  ])
})

// ============ POOL COIN RULES ============
app.get('/api/pool-coins/rules', (_req, res) => {
  res.json([
    { gameType: 'Snooker', coinsPerHour: 100 },
    { gameType: 'Pool 9-Ball', coinsPerHour: 80 },
    { gameType: 'Carom', coinsPerHour: 60 },
    { gameType: 'Chess', coinsPerHour: 30 },
  ])
})

// ============ TRANSACTIONS ============
app.get('/api/transactions', (_req, res) => {
  res.json([])
})

// ============ KHATA ============
app.get('/api/khata', (_req, res) => {
  res.json([])
})

// ============ MEMBERSHIPS ============
app.get('/api/memberships/plans', (_req, res) => {
  res.json([
    { id: 1, name: 'Silver', durationDays: 30, price: 999, discountPercent: 10, freeHours: 5, benefits: '10% discount', isActive: true },
    { id: 2, name: 'Gold', durationDays: 30, price: 1999, discountPercent: 20, freeHours: 15, benefits: '20% discount', isActive: true },
  ])
})

// ============ SETTINGS ============
app.get('/api/settings', (_req, res) => {
  res.json({ clubName: 'CueMaster Pro', coinValue: 0.5, taxPercent: 18, defaultHourlyRate: 200 })
})

// ============ INVENTORY ============
app.get('/api/inventory', (_req, res) => {
  res.json([])
})

app.listen(PORT, () => {
  console.log(`🎱 Server running on http://localhost:${PORT}`)
})
