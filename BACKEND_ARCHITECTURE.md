# Backend Architecture - Node.js

## 🚀 Technology Stack

### Core Framework

- **Node.js**: v18+ LTS
- **Express.js**: Web framework
- **TypeScript**: Type safety
- **Prisma/TypeORM**: ORM for database

### Database

- **PostgreSQL**: Primary database (relational data)
- **Redis**: Caching and session storage
- **MongoDB**: Optional for flexible schema (analytics data)

### Authentication & Authorization

- **Passport.js**: Authentication middleware
- **Google OAuth 2.0**: Google Sign-in
- **Apple Sign-in**: iOS authentication
- **JWT**: Token-based authentication
- **bcrypt**: Password hashing
- **express-rate-limit**: Rate limiting

### File Storage

- **AWS S3** / **Google Cloud Storage**: Receipt and document storage
- **Multer**: File upload handling
- **Sharp**: Image processing and optimization

### Email & Notifications

- **SendGrid** / **AWS SES**: Email service
- **Firebase Cloud Messaging**: Push notifications
- **Node-cron**: Scheduled tasks
- **Bull**: Job queue for background tasks

### External Integrations

- **Plaid**: Bank account integration
- **Stripe**: Payment processing
- **PayPal SDK**: PayPal integration
- **Razorpay**: Indian payment gateway
- **Currency API**: Exchange rate data
- **Google Vision API**: OCR for receipt scanning

### API & Documentation

- **Express Validator**: Request validation
- **Swagger/OpenAPI**: API documentation
- **express-async-errors**: Error handling
- **Morgan**: HTTP logging
- **Winston**: Application logging

### Testing

- **Jest**: Unit testing
- **Supertest**: API testing
- **Faker**: Mock data generation

### DevOps & Monitoring

- **PM2**: Process management
- **Docker**: Containerization
- **Sentry**: Error tracking
- **New Relic** / **DataDog**: Performance monitoring
- **Nginx**: Reverse proxy

---

## 🏗️ Project Structure

```
/backend
├── /src
│   ├── /config                 # Configuration files
│   │   ├── database.ts        # Database configuration
│   │   ├── auth.ts            # Auth configuration
│   │   ├── storage.ts         # Storage configuration
│   │   ├── email.ts           # Email configuration
│   │   └── app.ts             # App configuration
│   │
│   ├── /controllers           # Route controllers
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── expense.controller.ts
│   │   ├── group.controller.ts
│   │   ├── budget.controller.ts
│   │   ├── transaction.controller.ts
│   │   ├── account.controller.ts
│   │   ├── balance.controller.ts
│   │   ├── bill.controller.ts
│   │   ├── goal.controller.ts
│   │   ├── analytics.controller.ts
│   │   ├── sync.controller.ts
│   │   └── notification.controller.ts
│   │
│   ├── /services              # Business logic
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── expense.service.ts
│   │   ├── group.service.ts
│   │   ├── budget.service.ts
│   │   ├── transaction.service.ts
│   │   ├── account.service.ts
│   │   ├── balance.service.ts
│   │   ├── settlement.service.ts
│   │   ├── sync.service.ts
│   │   ├── email.service.ts
│   │   ├── notification.service.ts
│   │   ├── ocr.service.ts
│   │   ├── payment.service.ts
│   │   ├── analytics.service.ts
│   │   └── bank.service.ts
│   │
│   ├── /models                # Database models
│   │   ├── User.ts
│   │   ├── Expense.ts
│   │   ├── Group.ts
│   │   ├── GroupMember.ts
│   │   ├── Budget.ts
│   │   ├── Transaction.ts
│   │   ├── Account.ts
│   │   ├── Balance.ts
│   │   ├── Payment.ts
│   │   ├── Bill.ts
│   │   ├── Subscription.ts
│   │   ├── Goal.ts
│   │   ├── Category.ts
│   │   ├── Notification.ts
│   │   └── SyncLog.ts
│   │
│   ├── /routes                # API routes
│   │   ├── index.ts
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── expense.routes.ts
│   │   ├── group.routes.ts
│   │   ├── budget.routes.ts
│   │   ├── transaction.routes.ts
│   │   ├── account.routes.ts
│   │   ├── balance.routes.ts
│   │   ├── bill.routes.ts
│   │   ├── goal.routes.ts
│   │   ├── analytics.routes.ts
│   │   ├── sync.routes.ts
│   │   └── notification.routes.ts
│   │
│   ├── /middleware            # Custom middleware
│   │   ├── auth.middleware.ts
│   │   ├── validation.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── upload.middleware.ts
│   │   ├── rateLimiter.middleware.ts
│   │   └── logger.middleware.ts
│   │
│   ├── /utils                 # Utility functions
│   │   ├── jwt.util.ts
│   │   ├── encryption.util.ts
│   │   ├── currency.util.ts
│   │   ├── date.util.ts
│   │   ├── calculation.util.ts
│   │   ├── validation.util.ts
│   │   └── helper.util.ts
│   │
│   ├── /validators            # Request validators
│   │   ├── auth.validator.ts
│   │   ├── expense.validator.ts
│   │   ├── group.validator.ts
│   │   ├── budget.validator.ts
│   │   └── transaction.validator.ts
│   │
│   ├── /jobs                  # Background jobs
│   │   ├── emailJob.ts
│   │   ├── syncJob.ts
│   │   ├── reminderJob.ts
│   │   ├── reportJob.ts
│   │   └── currencyUpdateJob.ts
│   │
│   ├── /database              # Database related
│   │   ├── /migrations       # Database migrations
│   │   ├── /seeders          # Database seeders
│   │   └── connection.ts     # Database connection
│   │
│   ├── /types                 # TypeScript types
│   │   ├── express.d.ts
│   │   ├── models.d.ts
│   │   └── api.d.ts
│   │
│   ├── app.ts                 # Express app setup
│   └── server.ts              # Server entry point
│
├── /tests                     # Test files
│   ├── /unit
│   ├── /integration
│   └── /e2e
│
├── /uploads                   # Temporary upload directory
├── /logs                      # Application logs
├── .env.example              # Environment variables example
├── .env                      # Environment variables
├── .gitignore
├── package.json
├── tsconfig.json
├── docker-compose.yml
├── Dockerfile
└── README.md
```

---

## 🔐 Authentication System

### Google OAuth 2.0 Setup

```typescript
// config/auth.ts
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import { User } from "../models/User";

// Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: "/api/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Check if user exists
        let user = await User.findOne({
          where: { googleId: profile.id },
        });

        if (!user) {
          // Check if email already exists
          user = await User.findOne({
            where: { email: profile.emails[0].value },
          });

          if (user) {
            // Link Google account to existing user
            user.googleId = profile.id;
            await user.save();
          } else {
            // Create new user
            user = await User.create({
              googleId: profile.id,
              email: profile.emails[0].value,
              firstName: profile.name.givenName,
              lastName: profile.name.familyName,
              avatar: profile.photos[0].value,
              emailVerified: true,
              authProvider: "google",
            });
          }
        }

        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    }
  )
);

// JWT Strategy
passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET!,
    },
    async (payload, done) => {
      try {
        const user = await User.findByPk(payload.userId);
        if (user) {
          return done(null, user);
        }
        return done(null, false);
      } catch (error) {
        return done(error, false);
      }
    }
  )
);
```

### Auth Controller

```typescript
// controllers/auth.controller.ts
import { Request, Response } from "express";
import passport from "passport";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { User } from "../models/User";

export class AuthController {
  // Email/Password Registration
  async register(req: Request, res: Response) {
    try {
      const { email, password, firstName, lastName } = req.body;

      // Check if user exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = await User.create({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        authProvider: "email",
      });

      // Generate JWT
      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
        expiresIn: "30d",
      });

      res.status(201).json({
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        },
        token,
      });
    } catch (error) {
      res.status(500).json({ error: "Registration failed" });
    }
  }

  // Email/Password Login
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ where: { email } });
      if (!user || !user.password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
        expiresIn: "30d",
      });

      res.json({
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        },
        token,
      });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  }

  // Google OAuth Initiate
  googleAuth = passport.authenticate("google", {
    scope: ["profile", "email"],
  });

  // Google OAuth Callback
  async googleCallback(req: Request, res: Response) {
    try {
      const user = req.user as any;

      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
        expiresIn: "30d",
      });

      // Redirect to mobile app with token
      res.redirect(`myapp://auth?token=${token}`);
    } catch (error) {
      res.redirect("myapp://auth?error=authentication_failed");
    }
  }

  // Refresh Token
  async refreshToken(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      const decoded = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET!
      ) as any;
      const user = await User.findByPk(decoded.userId);

      if (!user) {
        return res.status(401).json({ error: "Invalid refresh token" });
      }

      const newToken = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
        expiresIn: "30d",
      });

      res.json({ token: newToken });
    } catch (error) {
      res.status(401).json({ error: "Invalid refresh token" });
    }
  }
}
```

---

## 🔄 Offline-First Sync System

### Sync Architecture

The sync system handles bi-directional synchronization between mobile clients and the server, ensuring data consistency across devices.

```typescript
// services/sync.service.ts
import { Transaction } from "../models/Transaction";
import { Expense } from "../models/Expense";
import { Budget } from "../models/Budget";
import { Op } from "sequelize";

export class SyncService {
  /**
   * Pull changes from server
   * Returns all changes since last sync
   */
  async pullChanges(userId: string, lastSyncTimestamp: number) {
    const lastSyncDate = new Date(lastSyncTimestamp);

    // Fetch all changes since last sync
    const changes = {
      expenses: await Expense.findAll({
        where: {
          [Op.or]: [
            { userId },
            {
              "$group.members.userId$": userId,
            },
          ],
          updatedAt: { [Op.gt]: lastSyncDate },
        },
        include: ["group", "category", "splits"],
      }),

      transactions: await Transaction.findAll({
        where: {
          userId,
          updatedAt: { [Op.gt]: lastSyncDate },
        },
        include: ["category", "account"],
      }),

      budgets: await Budget.findAll({
        where: {
          userId,
          updatedAt: { [Op.gt]: lastSyncDate },
        },
        include: ["category"],
      }),

      groups: await this.getUserGroups(userId, lastSyncDate),

      accounts: await this.getUserAccounts(userId, lastSyncDate),

      goals: await this.getUserGoals(userId, lastSyncDate),

      bills: await this.getUserBills(userId, lastSyncDate),
    };

    return {
      changes,
      timestamp: Date.now(),
    };
  }

  /**
   * Push changes from client
   * Handles conflict resolution
   */
  async pushChanges(userId: string, changes: any) {
    const results = {
      success: [],
      conflicts: [],
      errors: [],
    };

    // Process each entity type
    for (const entityType of Object.keys(changes)) {
      for (const change of changes[entityType]) {
        try {
          const result = await this.processChange(userId, entityType, change);

          if (result.conflict) {
            results.conflicts.push(result);
          } else {
            results.success.push(result);
          }
        } catch (error) {
          results.errors.push({
            entityType,
            id: change.id,
            error: error.message,
          });
        }
      }
    }

    return results;
  }

  /**
   * Process individual change with conflict detection
   */
  private async processChange(userId: string, entityType: string, change: any) {
    const Model = this.getModel(entityType);
    const existing = await Model.findByPk(change.id);

    // New record - create it
    if (!existing && change.action === "create") {
      const record = await Model.create({
        ...change.data,
        userId,
      });
      return { id: record.id, action: "created" };
    }

    // Update record
    if (existing && change.action === "update") {
      // Conflict detection - check if server version is newer
      if (existing.updatedAt > new Date(change.clientTimestamp)) {
        return {
          conflict: true,
          serverData: existing,
          clientData: change.data,
        };
      }

      await existing.update(change.data);
      return { id: existing.id, action: "updated" };
    }

    // Delete record
    if (existing && change.action === "delete") {
      // Soft delete
      await existing.update({ deletedAt: new Date() });
      return { id: existing.id, action: "deleted" };
    }

    throw new Error("Invalid change operation");
  }

  /**
   * Resolve conflicts - server wins by default
   * Client can choose different strategy
   */
  async resolveConflict(
    conflictId: string,
    resolution: "server" | "client" | "merge",
    mergedData?: any
  ) {
    if (resolution === "server") {
      return { resolved: true, action: "keep_server" };
    }

    if (resolution === "client" && mergedData) {
      // Apply client changes
      return { resolved: true, action: "apply_client" };
    }

    if (resolution === "merge" && mergedData) {
      // Apply merged data
      return { resolved: true, action: "merged" };
    }
  }

  private getModel(entityType: string) {
    const models = {
      expenses: Expense,
      transactions: Transaction,
      budgets: Budget,
      // ... other models
    };
    return models[entityType];
  }
}
```

### Sync Controller

```typescript
// controllers/sync.controller.ts
import { Request, Response } from "express";
import { SyncService } from "../services/sync.service";

export class SyncController {
  private syncService = new SyncService();

  async sync(req: Request, res: Response) {
    try {
      const userId = req.user.id;
      const { lastSyncTimestamp, changes } = req.body;

      // Push local changes first
      let pushResults;
      if (changes && Object.keys(changes).length > 0) {
        pushResults = await this.syncService.pushChanges(userId, changes);
      }

      // Pull server changes
      const pullResults = await this.syncService.pullChanges(
        userId,
        lastSyncTimestamp || 0
      );

      res.json({
        push: pushResults,
        pull: pullResults,
        syncTimestamp: Date.now(),
      });
    } catch (error) {
      res.status(500).json({ error: "Sync failed" });
    }
  }

  async getChanges(req: Request, res: Response) {
    try {
      const userId = req.user.id;
      const { lastSyncTimestamp } = req.query;

      const changes = await this.syncService.pullChanges(
        userId,
        Number(lastSyncTimestamp) || 0
      );

      res.json(changes);
    } catch (error) {
      res.status(500).json({ error: "Failed to get changes" });
    }
  }
}
```

---

## 💾 Database Schema

### Core Tables

```sql
-- Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  avatar_url TEXT,
  phone VARCHAR(20),
  date_of_birth DATE,
  currency VARCHAR(3) DEFAULT 'USD',
  timezone VARCHAR(50),
  language VARCHAR(10) DEFAULT 'en',

  -- OAuth fields
  google_id VARCHAR(255) UNIQUE,
  apple_id VARCHAR(255) UNIQUE,
  auth_provider VARCHAR(20),

  -- Settings
  email_verified BOOLEAN DEFAULT FALSE,
  phone_verified BOOLEAN DEFAULT FALSE,
  two_factor_enabled BOOLEAN DEFAULT FALSE,
  notifications_enabled BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,
  last_login_at TIMESTAMP
);

-- Groups Table
CREATE TABLE groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  avatar_url TEXT,
  category VARCHAR(50),
  currency VARCHAR(3) DEFAULT 'USD',
  created_by UUID REFERENCES users(id),
  simplified_debts BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- Group Members Table
CREATE TABLE group_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  role VARCHAR(20) DEFAULT 'member', -- admin, member
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  left_at TIMESTAMP,

  UNIQUE(group_id, user_id)
);

-- Expenses Table
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  description VARCHAR(255) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  date DATE NOT NULL,

  -- Relationship
  group_id UUID REFERENCES groups(id),
  category_id UUID REFERENCES categories(id),
  paid_by UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),

  -- Metadata
  receipt_url TEXT,
  notes TEXT,
  location VARCHAR(255),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),

  -- Split information
  split_method VARCHAR(20), -- equal, unequal, percentage, shares
  is_recurring BOOLEAN DEFAULT FALSE,
  recurring_frequency VARCHAR(20), -- weekly, monthly, yearly

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- Expense Splits Table
CREATE TABLE expense_splits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  expense_id UUID REFERENCES expenses(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  amount DECIMAL(15, 2) NOT NULL,
  percentage DECIMAL(5, 2),
  shares INTEGER,
  paid BOOLEAN DEFAULT FALSE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions Table (Personal Finance)
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  account_id UUID REFERENCES accounts(id),
  category_id UUID REFERENCES categories(id),

  description VARCHAR(255),
  amount DECIMAL(15, 2) NOT NULL,
  type VARCHAR(20), -- income, expense, transfer
  date DATE NOT NULL,

  merchant_name VARCHAR(255),
  notes TEXT,
  receipt_url TEXT,

  -- Bank integration
  external_id VARCHAR(255),
  pending BOOLEAN DEFAULT FALSE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- Accounts Table
CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),

  name VARCHAR(255) NOT NULL,
  type VARCHAR(50), -- checking, savings, credit_card, cash, investment
  balance DECIMAL(15, 2) DEFAULT 0,
  currency VARCHAR(3) DEFAULT 'USD',

  -- Bank integration
  institution_name VARCHAR(255),
  account_number_last4 VARCHAR(4),
  plaid_account_id VARCHAR(255),
  plaid_access_token TEXT,

  is_active BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- Budgets Table
CREATE TABLE budgets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  category_id UUID REFERENCES categories(id),

  name VARCHAR(255) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  period VARCHAR(20), -- weekly, monthly, yearly, custom
  start_date DATE,
  end_date DATE,

  rollover BOOLEAN DEFAULT FALSE,
  alert_threshold INTEGER DEFAULT 80, -- percentage

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- Categories Table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),

  name VARCHAR(100) NOT NULL,
  icon VARCHAR(50),
  color VARCHAR(7),
  type VARCHAR(20), -- income, expense
  parent_category_id UUID REFERENCES categories(id),

  is_default BOOLEAN DEFAULT FALSE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payments Table
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  from_user_id UUID REFERENCES users(id),
  to_user_id UUID REFERENCES users(id),
  group_id UUID REFERENCES groups(id),

  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  date DATE NOT NULL,

  method VARCHAR(50), -- cash, venmo, paypal, bank_transfer, upi
  status VARCHAR(20) DEFAULT 'pending', -- pending, completed, failed

  notes TEXT,
  proof_url TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Balances Table (Cached balances for performance)
CREATE TABLE balances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  user_id UUID REFERENCES users(id),
  friend_id UUID REFERENCES users(id),
  group_id UUID REFERENCES groups(id),

  amount DECIMAL(15, 2) DEFAULT 0,
  currency VARCHAR(3) DEFAULT 'USD',

  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE(user_id, friend_id, group_id)
);

-- Goals Table
CREATE TABLE goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),

  name VARCHAR(255) NOT NULL,
  description TEXT,
  target_amount DECIMAL(15, 2) NOT NULL,
  current_amount DECIMAL(15, 2) DEFAULT 0,
  currency VARCHAR(3) DEFAULT 'USD',

  deadline DATE,
  priority VARCHAR(20), -- high, medium, low

  achieved BOOLEAN DEFAULT FALSE,
  achieved_at TIMESTAMP,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- Bills Table
CREATE TABLE bills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  category_id UUID REFERENCES categories(id),

  name VARCHAR(255) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',

  due_date DATE,
  frequency VARCHAR(20), -- one_time, weekly, monthly, yearly

  auto_pay BOOLEAN DEFAULT FALSE,
  reminder_days INTEGER DEFAULT 3,

  next_due_date DATE,
  last_paid_date DATE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- Subscriptions Table
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),

  name VARCHAR(255) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  billing_cycle VARCHAR(20), -- monthly, yearly

  start_date DATE,
  next_billing_date DATE,
  cancellation_date DATE,

  is_active BOOLEAN DEFAULT TRUE,
  reminder_before_days INTEGER DEFAULT 7,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications Table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),

  type VARCHAR(50), -- expense_added, payment_received, bill_reminder
  title VARCHAR(255),
  message TEXT,

  data JSONB,

  read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sync Logs Table (Track sync operations)
CREATE TABLE sync_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  device_id VARCHAR(255),

  sync_type VARCHAR(20), -- pull, push, full
  status VARCHAR(20), -- success, failed, partial

  changes_pulled INTEGER DEFAULT 0,
  changes_pushed INTEGER DEFAULT 0,
  conflicts INTEGER DEFAULT 0,

  error_message TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_expenses_user ON expenses(created_by);
CREATE INDEX idx_expenses_group ON expenses(group_id);
CREATE INDEX idx_expenses_date ON expenses(date);
CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_date ON transactions(date);
CREATE INDEX idx_balances_users ON balances(user_id, friend_id);
CREATE INDEX idx_sync_logs_user ON sync_logs(user_id, created_at);
```

---

## 📡 API Endpoints

### Authentication Endpoints

```
POST   /api/auth/register           - Register with email/password
POST   /api/auth/login              - Login with email/password
GET    /api/auth/google             - Initiate Google OAuth
GET    /api/auth/google/callback    - Google OAuth callback
POST   /api/auth/refresh            - Refresh JWT token
POST   /api/auth/logout             - Logout user
POST   /api/auth/forgot-password    - Request password reset
POST   /api/auth/reset-password     - Reset password
```

### User Endpoints

```
GET    /api/users/me                - Get current user
PUT    /api/users/me                - Update current user
PUT    /api/users/me/avatar         - Upload avatar
GET    /api/users/search            - Search users
GET    /api/users/:id               - Get user by ID
```

### Sync Endpoints

```
POST   /api/sync                    - Full sync (push & pull)
GET    /api/sync/pull               - Pull changes only
POST   /api/sync/push               - Push changes only
POST   /api/sync/resolve-conflict   - Resolve sync conflict
```

### Expense Endpoints

```
GET    /api/expenses                - Get all expenses
POST   /api/expenses                - Create expense
GET    /api/expenses/:id            - Get expense details
PUT    /api/expenses/:id            - Update expense
DELETE /api/expenses/:id            - Delete expense
POST   /api/expenses/:id/receipt    - Upload receipt
POST   /api/expenses/scan-receipt   - OCR receipt scan
```

### Group Endpoints

```
GET    /api/groups                  - Get all groups
POST   /api/groups                  - Create group
GET    /api/groups/:id              - Get group details
PUT    /api/groups/:id              - Update group
DELETE /api/groups/:id              - Delete group
POST   /api/groups/:id/members      - Add member
DELETE /api/groups/:id/members/:userId - Remove member
GET    /api/groups/:id/expenses     - Get group expenses
GET    /api/groups/:id/balances     - Get group balances
```

### Budget Endpoints

```
GET    /api/budgets                 - Get all budgets
POST   /api/budgets                 - Create budget
GET    /api/budgets/:id             - Get budget details
PUT    /api/budgets/:id             - Update budget
DELETE /api/budgets/:id             - Delete budget
GET    /api/budgets/:id/progress    - Get budget progress
```

### Transaction Endpoints

```
GET    /api/transactions            - Get all transactions
POST   /api/transactions            - Create transaction
GET    /api/transactions/:id        - Get transaction details
PUT    /api/transactions/:id        - Update transaction
DELETE /api/transactions/:id        - Delete transaction
POST   /api/transactions/import     - Import transactions (CSV)
```

### Account Endpoints

```
GET    /api/accounts                - Get all accounts
POST   /api/accounts                - Create account
GET    /api/accounts/:id            - Get account details
PUT    /api/accounts/:id            - Update account
DELETE /api/accounts/:id            - Delete account
POST   /api/accounts/link-bank      - Link bank account (Plaid)
GET    /api/accounts/:id/transactions - Get account transactions
```

### Balance Endpoints

```
GET    /api/balances                - Get all balances
GET    /api/balances/summary        - Get balance summary
GET    /api/balances/group/:groupId - Get group balances
POST   /api/balances/settle         - Record settlement
GET    /api/balances/simplify       - Get simplified debts
```

### Payment Endpoints

```
GET    /api/payments                - Get payment history
POST   /api/payments                - Record payment
GET    /api/payments/:id            - Get payment details
PUT    /api/payments/:id/confirm    - Confirm payment
POST   /api/payments/:id/proof      - Upload payment proof
```

### Goal Endpoints

```
GET    /api/goals                   - Get all goals
POST   /api/goals                   - Create goal
GET    /api/goals/:id               - Get goal details
PUT    /api/goals/:id               - Update goal
DELETE /api/goals/:id               - Delete goal
POST   /api/goals/:id/contribute    - Add contribution
```

### Bill Endpoints

```
GET    /api/bills                   - Get all bills
POST   /api/bills                   - Create bill
GET    /api/bills/:id               - Get bill details
PUT    /api/bills/:id               - Update bill
DELETE /api/bills/:id               - Delete bill
POST   /api/bills/:id/pay           - Mark as paid
GET    /api/bills/upcoming          - Get upcoming bills
```

### Analytics Endpoints

```
GET    /api/analytics/spending      - Spending analytics
GET    /api/analytics/income        - Income analytics
GET    /api/analytics/trends        - Spending trends
GET    /api/analytics/categories    - Category breakdown
GET    /api/analytics/reports       - Generate reports
GET    /api/analytics/insights      - AI-powered insights
```

### Notification Endpoints

```
GET    /api/notifications           - Get notifications
PUT    /api/notifications/:id/read  - Mark as read
PUT    /api/notifications/read-all  - Mark all as read
DELETE /api/notifications/:id       - Delete notification
POST   /api/notifications/settings  - Update settings
```

---

## 🔒 Security Best Practices

### 1. Input Validation

```typescript
import { body, validationResult } from "express-validator";

export const validateExpense = [
  body("amount").isFloat({ min: 0.01 }).withMessage("Amount must be positive"),
  body("description").trim().notEmpty().withMessage("Description required"),
  body("date").isISO8601().withMessage("Invalid date"),
  body("currency").isLength({ min: 3, max: 3 }).withMessage("Invalid currency"),
];
```

### 2. Rate Limiting

```typescript
import rateLimit from "express-rate-limit";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests, please try again later",
});

app.use("/api/", limiter);
```

### 3. SQL Injection Prevention

- Use ORM (Prisma/TypeORM) parameterized queries
- Never concatenate user input into SQL

### 4. XSS Protection

```typescript
import helmet from "helmet";
app.use(helmet());
```

### 5. CORS Configuration

```typescript
import cors from "cors";

app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS?.split(","),
    credentials: true,
  })
);
```

### 6. Data Encryption

```typescript
import crypto from "crypto";

const algorithm = "aes-256-gcm";
const key = Buffer.from(process.env.ENCRYPTION_KEY!, "hex");

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag();

  return iv.toString("hex") + ":" + authTag.toString("hex") + ":" + encrypted;
}

export function decrypt(encrypted: string): string {
  const parts = encrypted.split(":");
  const iv = Buffer.from(parts[0], "hex");
  const authTag = Buffer.from(parts[1], "hex");
  const encryptedText = parts[2];

  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}
```

---

## 🚀 Performance Optimization

### 1. Database Query Optimization

```typescript
// Use database indexes
// Implement pagination
// Use select specific fields
// Implement caching with Redis

const expenses = await Expense.findAll({
  where: { userId },
  limit: 20,
  offset: page * 20,
  attributes: ["id", "amount", "description", "date"],
  order: [["date", "DESC"]],
});
```

### 2. Redis Caching

```typescript
import Redis from "ioredis";

const redis = new Redis(process.env.REDIS_URL);

// Cache user data
async function getCachedUser(userId: string) {
  const cached = await redis.get(`user:${userId}`);

  if (cached) {
    return JSON.parse(cached);
  }

  const user = await User.findByPk(userId);
  await redis.set(`user:${userId}`, JSON.stringify(user), "EX", 3600);

  return user;
}
```

### 3. Background Jobs

```typescript
import Bull from "bull";

const emailQueue = new Bull("email", process.env.REDIS_URL);

// Add job to queue
emailQueue.add("welcome-email", {
  userId: user.id,
  email: user.email,
});

// Process jobs
emailQueue.process("welcome-email", async (job) => {
  await sendWelcomeEmail(job.data.email);
});
```

---

## 📊 Monitoring & Logging

### Winston Logger Setup

```typescript
import winston from "winston";

export const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "logs/combined.log" }),
  ],
});

if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
    })
  );
}
```

---

## 🐳 Docker Configuration

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

```yaml
# docker-compose.yml
version: "3.8"

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:pass@postgres:5432/moneyapp
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis

  postgres:
    image: postgres:14-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
      POSTGRES_DB: moneyapp
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

---

## 🌐 Environment Variables

```env
# .env.example
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/moneyapp
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_REFRESH_SECRET=your-refresh-secret-key

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Apple Sign In
APPLE_CLIENT_ID=your-apple-client-id
APPLE_TEAM_ID=your-apple-team-id
APPLE_KEY_ID=your-apple-key-id

# File Storage
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
AWS_S3_BUCKET=your-bucket-name
AWS_REGION=us-east-1

# Email
SENDGRID_API_KEY=your-sendgrid-key
FROM_EMAIL=noreply@yourapp.com

# Payment Gateways
STRIPE_SECRET_KEY=your-stripe-key
PAYPAL_CLIENT_ID=your-paypal-id
PAYPAL_SECRET=your-paypal-secret

# External APIs
PLAID_CLIENT_ID=your-plaid-id
PLAID_SECRET=your-plaid-secret
PLAID_ENV=sandbox

# Google Vision API
GOOGLE_CLOUD_API_KEY=your-google-cloud-key

# Encryption
ENCRYPTION_KEY=your-256-bit-encryption-key-in-hex

# CORS
ALLOWED_ORIGINS=http://localhost:3000,https://yourapp.com

# Monitoring
SENTRY_DSN=your-sentry-dsn
```

---

This comprehensive backend architecture provides a robust, scalable, and secure foundation for your money management app with offline-first sync capabilities and Google Sign-in integration!
