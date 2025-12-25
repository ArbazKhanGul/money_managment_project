# API Documentation - Complete Reference

## 🌐 Base URL

```
Production: https://api.moneymanagement.app/v1
Development: http://localhost:3000/api/v1
```

## 🔐 Authentication

All authenticated endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

---

## 📚 API ENDPOINTS

### Authentication

#### POST /auth/register

Register a new user with email and password.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe",
  "currency": "USD"
}
```

**Response (201):**

```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "currency": "USD"
  },
  "token": "jwt_token_here"
}
```

#### POST /auth/login

Login with email and password.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response (200):**

```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "token": "jwt_token_here"
}
```

#### GET /auth/google

Initiate Google OAuth authentication.

**Response:**
Redirects to Google login page.

#### GET /auth/google/callback

Google OAuth callback URL.

**Response:**
Redirects to app with token: `myapp://auth?token=jwt_token_here`

---

### Sync

#### POST /sync

Full synchronization - push local changes and pull server changes.

**Request Body:**

```json
{
  "lastSyncTimestamp": 1640000000000,
  "changes": {
    "expenses": [
      {
        "id": "local_uuid",
        "action": "create",
        "clientTimestamp": 1640001000000,
        "data": {
          "description": "Grocery shopping",
          "amount": 150.5,
          "date": "2024-12-25",
          "categoryId": "uuid"
        }
      }
    ],
    "transactions": [],
    "budgets": []
  }
}
```

**Response (200):**

```json
{
  "push": {
    "success": [
      {
        "id": "local_uuid",
        "serverId": "server_uuid",
        "action": "created"
      }
    ],
    "conflicts": [],
    "errors": []
  },
  "pull": {
    "changes": {
      "expenses": [
        {
          "id": "uuid",
          "description": "Dinner",
          "amount": 75.0,
          "date": "2024-12-24",
          "updatedAt": "2024-12-24T20:00:00Z"
        }
      ],
      "groups": [],
      "budgets": []
    },
    "timestamp": 1640005000000
  },
  "syncTimestamp": 1640005000000
}
```

---

### Expenses

#### GET /expenses

Get all expenses for the authenticated user.

**Query Parameters:**

- `page` (number, default: 1)
- `limit` (number, default: 20)
- `startDate` (date)
- `endDate` (date)
- `groupId` (uuid)
- `categoryId` (uuid)
- `search` (string)

**Response (200):**

```json
{
  "expenses": [
    {
      "id": "uuid",
      "description": "Grocery shopping",
      "amount": 150.5,
      "currency": "USD",
      "date": "2024-12-25",
      "groupId": "uuid",
      "categoryId": "uuid",
      "paidBy": "uuid",
      "receiptUrl": "https://s3.amazonaws.com/...",
      "notes": "Weekly groceries",
      "splitMethod": "equal",
      "splits": [
        {
          "userId": "uuid",
          "amount": 75.25,
          "paid": false
        }
      ],
      "createdAt": "2024-12-25T10:00:00Z",
      "updatedAt": "2024-12-25T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  }
}
```

#### POST /expenses

Create a new expense.

**Request Body:**

```json
{
  "description": "Dinner at restaurant",
  "amount": 120.0,
  "currency": "USD",
  "date": "2024-12-25",
  "groupId": "uuid",
  "categoryId": "uuid",
  "paidBy": "uuid",
  "notes": "Birthday celebration",
  "splitMethod": "equal",
  "splits": [
    {
      "userId": "uuid1",
      "amount": 60.0
    },
    {
      "userId": "uuid2",
      "amount": 60.0
    }
  ]
}
```

**Response (201):**

```json
{
  "id": "uuid",
  "description": "Dinner at restaurant",
  "amount": 120.0,
  "currency": "USD",
  "date": "2024-12-25",
  "groupId": "uuid",
  "categoryId": "uuid",
  "paidBy": "uuid",
  "notes": "Birthday celebration",
  "splitMethod": "equal",
  "splits": [
    {
      "id": "uuid",
      "userId": "uuid1",
      "amount": 60.0,
      "paid": false
    },
    {
      "id": "uuid",
      "userId": "uuid2",
      "amount": 60.0,
      "paid": false
    }
  ],
  "createdAt": "2024-12-25T19:00:00Z",
  "updatedAt": "2024-12-25T19:00:00Z"
}
```

#### GET /expenses/:id

Get a specific expense by ID.

**Response (200):**

```json
{
  "id": "uuid",
  "description": "Dinner at restaurant",
  "amount": 120.0,
  "currency": "USD",
  "date": "2024-12-25",
  "group": {
    "id": "uuid",
    "name": "Trip to Paris"
  },
  "category": {
    "id": "uuid",
    "name": "Food & Dining",
    "icon": "restaurant"
  },
  "paidBy": {
    "id": "uuid",
    "firstName": "John",
    "lastName": "Doe"
  },
  "splits": [
    {
      "user": {
        "id": "uuid",
        "firstName": "Jane",
        "lastName": "Smith"
      },
      "amount": 60.0,
      "paid": false
    }
  ],
  "receiptUrl": "https://...",
  "notes": "Birthday celebration",
  "createdAt": "2024-12-25T19:00:00Z",
  "updatedAt": "2024-12-25T19:00:00Z"
}
```

#### PUT /expenses/:id

Update an expense.

**Request Body:**

```json
{
  "description": "Updated description",
  "amount": 130.0,
  "notes": "Updated notes"
}
```

**Response (200):**

```json
{
  "id": "uuid",
  "description": "Updated description",
  "amount": 130.00,
  ...
}
```

#### DELETE /expenses/:id

Delete an expense (soft delete).

**Response (200):**

```json
{
  "message": "Expense deleted successfully"
}
```

#### POST /expenses/:id/receipt

Upload a receipt for an expense.

**Request:**
Multipart form-data with file field named `receipt`.

**Response (200):**

```json
{
  "receiptUrl": "https://s3.amazonaws.com/bucket/receipts/uuid.jpg"
}
```

#### POST /expenses/scan-receipt

Scan a receipt using OCR.

**Request:**
Multipart form-data with file field named `image`.

**Response (200):**

```json
{
  "amount": 150.5,
  "date": "2024-12-25",
  "merchant": "Walmart",
  "items": [
    {
      "name": "Milk",
      "price": 4.99
    },
    {
      "name": "Bread",
      "price": 3.5
    }
  ],
  "rawText": "Full OCR text..."
}
```

---

### Groups

#### GET /groups

Get all groups for the authenticated user.

**Response (200):**

```json
{
  "groups": [
    {
      "id": "uuid",
      "name": "Trip to Paris",
      "description": "Summer vacation 2024",
      "avatarUrl": "https://...",
      "category": "travel",
      "currency": "EUR",
      "memberCount": 4,
      "totalExpenses": 2500.0,
      "yourBalance": -150.0,
      "createdAt": "2024-06-01T00:00:00Z"
    }
  ]
}
```

#### POST /groups

Create a new group.

**Request Body:**

```json
{
  "name": "Road Trip 2024",
  "description": "Cross-country adventure",
  "category": "travel",
  "currency": "USD",
  "memberIds": ["uuid1", "uuid2"]
}
```

**Response (201):**

```json
{
  "id": "uuid",
  "name": "Road Trip 2024",
  "description": "Cross-country adventure",
  "category": "travel",
  "currency": "USD",
  "members": [
    {
      "userId": "uuid1",
      "role": "admin"
    },
    {
      "userId": "uuid2",
      "role": "member"
    }
  ],
  "createdAt": "2024-12-25T00:00:00Z"
}
```

#### GET /groups/:id

Get group details.

**Response (200):**

```json
{
  "id": "uuid",
  "name": "Trip to Paris",
  "description": "Summer vacation 2024",
  "avatarUrl": "https://...",
  "category": "travel",
  "currency": "EUR",
  "members": [
    {
      "userId": "uuid",
      "firstName": "John",
      "lastName": "Doe",
      "role": "admin",
      "balance": -150.0
    }
  ],
  "totalExpenses": 2500.0,
  "simplifiedDebts": true,
  "createdBy": "uuid",
  "createdAt": "2024-06-01T00:00:00Z"
}
```

#### GET /groups/:id/balances

Get balances for a group.

**Response (200):**

```json
{
  "balances": [
    {
      "userId": "uuid1",
      "userName": "John Doe",
      "balance": -150.0,
      "owes": [
        {
          "toUserId": "uuid2",
          "toUserName": "Jane Smith",
          "amount": 150.0
        }
      ]
    }
  ],
  "settlements": [
    {
      "from": {
        "userId": "uuid1",
        "name": "John Doe"
      },
      "to": {
        "userId": "uuid2",
        "name": "Jane Smith"
      },
      "amount": 150.0
    }
  ]
}
```

---

### Budgets

#### GET /budgets

Get all budgets.

**Response (200):**

```json
{
  "budgets": [
    {
      "id": "uuid",
      "name": "Monthly Groceries",
      "amount": 500.0,
      "spent": 350.0,
      "remaining": 150.0,
      "percentage": 70,
      "period": "monthly",
      "categoryId": "uuid",
      "categoryName": "Groceries",
      "startDate": "2024-12-01",
      "endDate": "2024-12-31",
      "status": "on_track"
    }
  ]
}
```

#### POST /budgets

Create a new budget.

**Request Body:**

```json
{
  "name": "Dining Out Budget",
  "amount": 300.0,
  "period": "monthly",
  "categoryId": "uuid",
  "alertThreshold": 80,
  "rollover": true
}
```

**Response (201):**

```json
{
  "id": "uuid",
  "name": "Dining Out Budget",
  "amount": 300.0,
  "spent": 0.0,
  "remaining": 300.0,
  "period": "monthly",
  "categoryId": "uuid",
  "alertThreshold": 80,
  "rollover": true,
  "startDate": "2024-12-01",
  "endDate": "2024-12-31"
}
```

---

### Transactions

#### GET /transactions

Get all personal transactions.

**Query Parameters:**

- `page`, `limit`, `startDate`, `endDate`, `categoryId`, `accountId`, `type`

**Response (200):**

```json
{
  "transactions": [
    {
      "id": "uuid",
      "description": "Salary",
      "amount": 5000.0,
      "type": "income",
      "date": "2024-12-01",
      "category": {
        "id": "uuid",
        "name": "Salary"
      },
      "account": {
        "id": "uuid",
        "name": "Checking Account"
      },
      "pending": false,
      "createdAt": "2024-12-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 500,
    "pages": 25
  }
}
```

#### POST /transactions

Create a new transaction.

**Request Body:**

```json
{
  "description": "Freelance Payment",
  "amount": 1500.0,
  "type": "income",
  "date": "2024-12-25",
  "categoryId": "uuid",
  "accountId": "uuid",
  "notes": "Client ABC payment"
}
```

**Response (201):**

```json
{
  "id": "uuid",
  "description": "Freelance Payment",
  "amount": 1500.0,
  "type": "income",
  "date": "2024-12-25",
  "categoryId": "uuid",
  "accountId": "uuid",
  "notes": "Client ABC payment",
  "createdAt": "2024-12-25T10:00:00Z"
}
```

---

### Accounts

#### GET /accounts

Get all accounts.

**Response (200):**

```json
{
  "accounts": [
    {
      "id": "uuid",
      "name": "Checking Account",
      "type": "checking",
      "balance": 5250.0,
      "currency": "USD",
      "institutionName": "Chase Bank",
      "accountNumberLast4": "1234",
      "isActive": true
    }
  ],
  "totalBalance": 15750.0
}
```

#### POST /accounts

Create a new account.

**Request Body:**

```json
{
  "name": "Savings Account",
  "type": "savings",
  "balance": 10000.0,
  "currency": "USD",
  "institutionName": "Wells Fargo"
}
```

#### POST /accounts/link-bank

Link a bank account via Plaid.

**Request Body:**

```json
{
  "publicToken": "plaid_public_token",
  "accountId": "plaid_account_id"
}
```

**Response (200):**

```json
{
  "account": {
    "id": "uuid",
    "name": "Chase Checking",
    "type": "checking",
    "balance": 5000.0,
    "institutionName": "Chase",
    "accountNumberLast4": "1234",
    "plaidAccountId": "plaid_id"
  }
}
```

---

### Analytics

#### GET /analytics/spending

Get spending analytics.

**Query Parameters:**

- `startDate`, `endDate`, `groupBy` (day|week|month)

**Response (200):**

```json
{
  "totalSpending": 2500.0,
  "byCategory": [
    {
      "categoryId": "uuid",
      "categoryName": "Food & Dining",
      "amount": 800.0,
      "percentage": 32,
      "transactionCount": 45
    }
  ],
  "byDay": [
    {
      "date": "2024-12-01",
      "amount": 150.0
    }
  ],
  "topMerchants": [
    {
      "name": "Starbucks",
      "amount": 120.0,
      "count": 12
    }
  ]
}
```

#### GET /analytics/trends

Get spending trends.

**Response (200):**

```json
{
  "monthly": [
    {
      "month": "2024-12",
      "income": 5000.0,
      "expenses": 3500.0,
      "savings": 1500.0,
      "savingsRate": 30
    }
  ],
  "categories": [
    {
      "category": "Food & Dining",
      "trend": "increasing",
      "changePercentage": 15
    }
  ]
}
```

---

### Balances

#### GET /balances

Get all balances with friends.

**Response (200):**

```json
{
  "balances": [
    {
      "friendId": "uuid",
      "friendName": "Jane Smith",
      "amount": -150.0,
      "currency": "USD",
      "groupCount": 2
    }
  ],
  "totalOwed": -300.0,
  "totalOwedToYou": 450.0,
  "netBalance": 150.0
}
```

#### POST /balances/settle

Record a settlement.

**Request Body:**

```json
{
  "fromUserId": "uuid",
  "toUserId": "uuid",
  "amount": 150.0,
  "currency": "USD",
  "method": "venmo",
  "groupId": "uuid",
  "notes": "Payment for dinner"
}
```

**Response (201):**

```json
{
  "id": "uuid",
  "fromUserId": "uuid",
  "toUserId": "uuid",
  "amount": 150.0,
  "currency": "USD",
  "method": "venmo",
  "status": "completed",
  "date": "2024-12-25"
}
```

---

## 🚨 Error Responses

All error responses follow this format:

**400 Bad Request:**

```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "amount",
      "message": "Amount must be positive"
    }
  ]
}
```

**401 Unauthorized:**

```json
{
  "error": "Authentication required"
}
```

**403 Forbidden:**

```json
{
  "error": "You don't have permission to access this resource"
}
```

**404 Not Found:**

```json
{
  "error": "Resource not found"
}
```

**429 Too Many Requests:**

```json
{
  "error": "Rate limit exceeded. Please try again later."
}
```

**500 Internal Server Error:**

```json
{
  "error": "Internal server error",
  "message": "Something went wrong"
}
```

---

## 📝 Notes

- All dates are in ISO 8601 format
- All timestamps are in Unix milliseconds
- All amounts are in decimal format with 2 decimal places
- Currency codes follow ISO 4217 (3-letter codes)
- All IDs are UUIDs v4
- Pagination default: 20 items per page
- Rate limiting: 100 requests per 15 minutes per IP

---

This API documentation covers all the main endpoints needed for the money management app! 🚀
