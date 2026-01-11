# Automatic Subscription Expiry System

## Overview
This system automatically handles subscription expiry and accumulates dues for members who haven't paid for the next month.

## How It Works

### 1. **Expiry Detection**
When a member's subscription expiry date passes:
- System checks expiry date vs. current date
- Calculates days/months overdue
- Marks subscription as expired

### 2. **Accumulated Dues Calculation**

**Formula:**
```
Total Due = Previous Remaining Amount + (Months Overdue × Plan Price)
```

**Example Scenario:**
- User has ₹2600/month plan (full_month)
- User paid ₹2500 in November
- Remaining from November: ₹100
- Expiry date: November 30, 2025
- Today: December 27, 2025
- Days overdue: 27 days (≈ 1 month)

**Calculation:**
```
Total Due = ₹100 (previous remaining) + (1 month × ₹2600) = ₹2700
```

### 3. **Status Changes on Expiry**

When subscription expires:
- ✅ `is_active`: `true` → `false`
- ✅ `payment_status`: any → `'due'`
- ✅ `total_amount_due`: Updates to accumulated amount
- ✅ Member shown as "Inactive" in admin dashboard

### 4. **Multi-Month Accumulation**

If user doesn't pay for 2 months:
```
Total Due = Previous Remaining + (2 × Plan Price)
Example: ₹100 + (2 × ₹2600) = ₹5300
```

If user doesn't pay for 3 months:
```
Total Due = Previous Remaining + (3 × Plan Price)
Example: ₹100 + (3 × ₹2600) = ₹7900
```

## Components

### 1. Cron Job API
**File:** `src/pages/api/cron/check-expired-subscriptions.ts`

**Purpose:** Runs daily at midnight (00:00 UTC) to check and update expired subscriptions

**What it does:**
- Fetches all active members with `expiry_date < today`
- Calculates months overdue
- Accumulates dues: `previous_remaining + (months × plan_price)`
- Updates database: `is_active = false`, `payment_status = 'due'`

**Schedule:** Daily at 00:00 UTC (configured in `vercel.json`)

### 2. Members API (Real-time Check)
**File:** `src/pages/api/members.ts`

**Purpose:** When admin views members list, calculates current dues in real-time

**What it does:**
- Checks expiry date on every request
- If expired, calculates accumulated dues dynamically
- Displays accurate "Total Amount Due" even between cron runs

### 3. Update Member API
**File:** `src/pages/api/update-member.ts`

**Purpose:** When admin updates member, handles expired subscriptions properly

**What it does:**
- Fetches current accumulated dues before update
- If subscription expired, adds overdue months to dues
- Subtracts new payment from total accumulated amount
- Forces `is_active = false` if subscription expired

## Setup Instructions

### Step 1: Add Environment Variable
Add to `.env.local`:
```bash
CRON_SECRET=your_secure_random_string_here
```

Generate a secure secret:
```bash
# On Windows PowerShell
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})

# Or use this example (change it!)
CRON_SECRET=4f8b2a9c6e1d3f7a5b8c2e9d4f6a1c3e
```

### Step 2: Deploy to Vercel
The `vercel.json` file is already configured with the cron job:
```json
{
  "crons": [{
    "path": "/api/cron/check-expired-subscriptions",
    "schedule": "0 0 * * *"
  }]
}
```

**Schedule format:** `minute hour day month dayOfWeek`
- `0 0 * * *` = Every day at midnight (00:00 UTC)
- `0 2 * * *` = Every day at 2:00 AM UTC
- `0 */6 * * *` = Every 6 hours

### Step 3: Configure Vercel Cron
1. Go to Vercel Dashboard → Your Project
2. Go to Settings → Environment Variables
3. Add: `CRON_SECRET` with your generated value
4. Deploy your project
5. Go to Deployments → Your latest deployment
6. Check "Functions" tab to see cron job registered

### Step 4: Verify Cron Job
After deployment, check logs:
```bash
vercel logs --follow
```

You should see daily at midnight:
```
✅ Subscription expiry check completed: {
  totalExpired: 5,
  updated: 5,
  timestamp: "2025-11-27T00:00:00.000Z"
}
```

## Manual Testing

### Test the Cron Endpoint
```bash
# Windows PowerShell
$headers = @{
    "Authorization" = "Bearer your_cron_secret_here"
}
Invoke-RestMethod -Uri "http://localhost:3000/api/cron/check-expired-subscriptions" -Method POST -Headers $headers
```

### Expected Response
```json
{
  "success": true,
  "message": "Updated 3 expired subscriptions",
  "updated": 3,
  "details": [
    {
      "memberId": "abc123",
      "status": "expired",
      "newDue": 2700
    }
  ]
}
```

## How Members See It

### Before Expiry (Nov 25, 2025)
- **Status:** Active
- **Expiry Date:** Nov 30, 2025
- **Amount Paid:** ₹2500
- **Total Amount Due:** ₹100 (remaining)

### After Expiry (Dec 27, 2025)
- **Status:** Inactive ❌
- **Expiry Date:** Nov 30, 2025 (expired 27 days ago)
- **Amount Paid:** ₹2500
- **Total Amount Due:** ₹2700 (₹100 + ₹2600 for December)

### When User Pays ₹2700
- **Status:** Active ✅
- **New Expiry Date:** Dec 31, 2025
- **Amount Paid:** ₹2700
- **Total Amount Due:** ₹0

## Database Schema Impact

### `mess_members` table fields used:
```sql
expiry_date         -- When subscription ends
total_amount_due    -- Accumulated dues (previous + overdue months)
advance_payment     -- Last payment amount
is_active           -- Auto-set to false on expiry
payment_status      -- 'success', 'due', 'pending'
subscription_type   -- 'full_month', 'half_month', 'single_time'
```

## Edge Cases Handled

### 1. User Pays Partial Amount for Overdue
```
Scenario: User owes ₹2700, pays ₹1000
Result: 
- is_active = true (partial payment accepted)
- payment_status = 'pending'
- total_amount_due = ₹1700
```

### 2. User Pays Full Amount for Overdue
```
Scenario: User owes ₹2700, pays ₹2700
Result:
- is_active = true
- payment_status = 'success'
- total_amount_due = ₹0
- New expiry date calculated
```

### 3. Multiple Months Overdue
```
Scenario: User hasn't paid for 3 months
Nov: owed ₹100
Dec: + ₹2600
Jan: + ₹2600
Feb: + ₹2600

Total Due = ₹100 + (3 × ₹2600) = ₹7900
```

## Monitoring

### Check Cron Job Logs (Vercel)
```bash
vercel logs --follow
```

Look for:
```
✅ Subscription expiry check completed
📅 Member xyz expired - Days: 27, Months: 1, Previous: ₹100, New Due: ₹2700
```

### Check Failed Updates
```bash
Failed to update member abc123: [error details]
```

### Database Query to Find Expired Members
```sql
SELECT 
  id,
  user_id,
  subscription_type,
  expiry_date,
  total_amount_due,
  is_active,
  CURRENT_DATE - expiry_date::date AS days_overdue
FROM mess_members
WHERE expiry_date < CURRENT_DATE
  AND is_active = true
ORDER BY expiry_date ASC;
```

## Troubleshooting

### Cron Not Running
1. Check `vercel.json` has cron config
2. Verify `CRON_SECRET` in Vercel env vars
3. Check Vercel Dashboard → Functions for cron registration
4. Ensure project is deployed (crons don't work in dev mode)

### Dues Not Accumulating
1. Check member has `expiry_date` set
2. Verify `total_amount_due` is not null in database
3. Check API logs for calculation errors
4. Test manually with cron endpoint

### Members Still Active After Expiry
1. Wait for midnight UTC (cron runs once daily)
2. Run manual cron test endpoint
3. Check if `is_active` field is being updated
4. Verify no errors in Vercel logs

## Future Enhancements

### 1. Email/WhatsApp Notifications
Send alerts when:
- Subscription expires (D-day)
- 3 days before expiry (reminder)
- 7 days after expiry (payment overdue)

### 2. Grace Period
Add 3-day grace period before marking inactive:
```typescript
const gracePeriodDays = 3;
const isExpired = expiryDate < new Date(today.getTime() - (gracePeriodDays * 24 * 60 * 60 * 1000));
```

### 3. Automatic Suspension
After 2 months overdue, suspend account completely (no login access)

### 4. Payment History
Track all payments and show breakdown:
```
Nov 2025: Paid ₹2500 (₹100 remaining)
Dec 2025: Unpaid (₹2600 added)
Total Due: ₹2700
```

## Summary

✅ **Automated:** Cron runs daily to check expirations  
✅ **Accurate:** Real-time calculation in members API  
✅ **Fair:** Accumulates only actual overdue amounts  
✅ **Transparent:** Shows breakdown to admin  
✅ **Flexible:** Handles partial payments on overdue amounts  

The system ensures members cannot use the mess service without paying accumulated dues while providing clear visibility to admins on who owes what amount.
