import { pgTable, serial, varchar, text, integer, numeric, boolean, timestamp, pgEnum } from 'drizzle-orm/pg-core'

// ============ ENUMS ============
export const tableStatusEnum = pgEnum('table_status', ['available', 'active', 'paused', 'maintenance'])
export const sessionStatusEnum = pgEnum('session_status', ['active', 'paused', 'completed'])
export const paymentStatusEnum = pgEnum('payment_status', ['pending', 'paid', 'partial'])
export const paymentModeEnum = pgEnum('payment_mode', ['cash', 'cashless'])
export const transactionTypeEnum = pgEnum('transaction_type', ['session', 'cafe', 'khata', 'membership', 'reward'])
export const membershipStatusEnum = pgEnum('membership_status', ['active', 'expired', 'pending'])
export const itemCategoryEnum = pgEnum('item_category', ['drinks', 'snacks', 'cigarettes', 'other'])

// ============ TABLES ============
export const customers = pgTable('customers', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  email: varchar('email', { length: 255 }),
  poolCoins: integer('pool_coins').default(0).notNull(),
  totalCoinsEarned: integer('total_coins_earned').default(0).notNull(),
  isVip: boolean('is_vip').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const snookerTables = pgTable('snooker_tables', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  tableType: varchar('table_type', { length: 50 }).default('Snooker').notNull(),
  status: tableStatusEnum('status').default('available').notNull(),
  hourlyRate: numeric('hourly_rate', { precision: 10, scale: 2 }).default('200').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const sessions = pgTable('sessions', {
  id: serial('id').primaryKey(),
  tableId: integer('table_id').references(() => snookerTables.id),
  customerId: integer('customer_id').references(() => customers.id),
  customerName: varchar('customer_name', { length: 255 }).default('Walk-in').notNull(),
  gameType: varchar('game_type', { length: 100 }).notNull(),
  status: sessionStatusEnum('status').default('active').notNull(),
  startTime: timestamp('start_time').defaultNow().notNull(),
  endTime: timestamp('end_time'),
  pauseDuration: integer('pause_duration').default(0).notNull(), // seconds
  totalDuration: integer('total_duration').default(0), // seconds
  calculatedCost: numeric('calculated_cost', { precision: 10, scale: 2 }),
  finalCost: numeric('final_cost', { precision: 10, scale: 2 }),
  discount: numeric('discount', { precision: 10, scale: 2 }).default('0'),
  coinsEarned: integer('coins_earned').default(0),
  paymentStatus: paymentStatusEnum('payment_status').default('pending').notNull(),
  paymentMode: paymentModeEnum('payment_mode'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const cafeItems = pgTable('cafe_items', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  category: varchar('category', { length: 50 }).default('other').notNull(),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  costInCoins: integer('cost_in_coins').default(0).notNull(),
  stock: integer('stock').default(0).notNull(),
  minStock: integer('min_stock').default(5).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  sessionId: integer('session_id').references(() => sessions.id),
  customerId: integer('customer_id').references(() => customers.id),
  itemId: integer('item_id').references(() => cafeItems.id),
  itemName: varchar('item_name', { length: 255 }).notNull(),
  quantity: integer('quantity').default(1).notNull(),
  unitPrice: numeric('unit_price', { precision: 10, scale: 2 }).notNull(),
  totalPrice: numeric('total_price', { precision: 10, scale: 2 }).notNull(),
  paymentType: varchar('payment_type', { length: 20 }).default('cash').notNull(), // cash, coins, tab
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const poolCoinRules = pgTable('pool_coin_rules', {
  id: serial('id').primaryKey(),
  gameType: varchar('game_type', { length: 100 }).notNull().unique(),
  coinsPerHour: integer('coins_per_hour').notNull(),
  coinValueInRs: numeric('coin_value_in_rs', { precision: 10, scale: 2 }).default('0.5').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const memberships = pgTable('memberships', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  durationDays: integer('duration_days').notNull(),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  discountPercent: integer('discount_percent').default(0).notNull(),
  freeHours: integer('free_hours').default(0).notNull(),
  benefits: text('benefits'),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const customerMemberships = pgTable('customer_memberships', {
  id: serial('id').primaryKey(),
  customerId: integer('customer_id').references(() => customers.id).notNull(),
  membershipId: integer('membership_id').references(() => memberships.id).notNull(),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date').notNull(),
  status: membershipStatusEnum('status').default('active').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const khataEntries = pgTable('khata_entries', {
  id: serial('id').primaryKey(),
  customerId: integer('customer_id').references(() => customers.id),
  customerName: varchar('customer_name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  sessionId: integer('session_id').references(() => sessions.id),
  sessionDetails: text('session_details'),
  amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
  paymentStatus: paymentStatusEnum('payment_status').default('pending').notNull(),
  paymentMode: paymentModeEnum('payment_mode'),
  paidBy: varchar('paid_by', { length: 255 }),
  notes: text('notes'),
  paidAt: timestamp('paid_at'),
  isDeleted: boolean('is_deleted').default(false).notNull(),
  deletedAt: timestamp('deleted_at'),
  deletedReason: text('deleted_reason'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const transactions = pgTable('transactions', {
  id: serial('id').primaryKey(),
  customerId: integer('customer_id').references(() => customers.id),
  customerName: varchar('customer_name', { length: 255 }).notNull(),
  sessionId: integer('session_id').references(() => sessions.id),
  orderId: integer('order_id').references(() => orders.id),
  type: transactionTypeEnum('type').notNull(),
  amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
  paymentMode: varchar('payment_mode', { length: 20 }).notNull(),
  description: text('description'),
  tableName: varchar('table_name', { length: 100 }),
  isDeleted: boolean('is_deleted').default(false).notNull(),
  deletedAt: timestamp('deleted_at'),
  deletedReason: text('deleted_reason'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const rewards = pgTable('rewards', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  coinsRequired: integer('coins_required').notNull(),
  stock: integer('stock').default(0).notNull(),
  category: varchar('category', { length: 50 }),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const rewardRedemptions = pgTable('reward_redemptions', {
  id: serial('id').primaryKey(),
  customerId: integer('customer_id').references(() => customers.id).notNull(),
  rewardId: integer('reward_id').references(() => rewards.id).notNull(),
  coinsSpent: integer('coins_spent').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
