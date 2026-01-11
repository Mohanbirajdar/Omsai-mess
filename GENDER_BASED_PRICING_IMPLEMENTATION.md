# Gender-Based Pricing System Implementation

## Overview
Successfully implemented a 4-tier gender-based pricing system for the mess management platform with the following pricing structure:

### Pricing Plans

#### Male Members
1. **Full Time (Lunch + Dinner)**: ₹2,600/month
2. **Half Time (Lunch OR Dinner)**: ₹1,500/month

#### Female Members
1. **Full Time (Lunch + Dinner)**: ₹1,800/month
2. **Half Time (Lunch OR Dinner)**: ₹1,000/month

## Changes Made

### 1. Type System Updates (`src/types/index.ts`)
- ✅ Added `Gender` type: `'male' | 'female'`
- ✅ Added `gender` field to `User` type
- ✅ Updated `Mess` pricing structure to support gender-based pricing:
  - `male_full_month`: ₹2,600
  - `male_half_month`: ₹1,500
  - `female_full_month`: ₹1,800
  - `female_half_month`: ₹1,000

### 2. User Signup Form (`src/app/signup/page.tsx`)
- ✅ Added `gender` field to form state (default: 'male')
- ✅ Added gender selection dropdown (Male/Female)
- ✅ Implemented dynamic pricing display based on selected gender
- ✅ Updated membership type options to show gender-specific pricing:
  - Male: Both ₹2,600, Lunch/Dinner ₹1,500
  - Female: Both ₹1,800, Lunch/Dinner ₹1,000
- ✅ Added gender and membership_type to API request payload

### 3. Admin Member Registration (`src/app/members/page.tsx`)
- ✅ Added `gender` field to `newMember` state
- ✅ Updated subscription options with gender-based pricing:
  ```typescript
  { value: 'full_month', label: 'Both (Lunch + Dinner)', malePrice: 2600, femalePrice: 1800 }
  { value: 'half_month', label: 'Half Time (Lunch OR Dinner)', malePrice: 1500, femalePrice: 1000 }
  ```
- ✅ Added Gender dropdown in member registration form
- ✅ Updated plan display to show gender-specific pricing dynamically
- ✅ Modified `getSelectedPlanPrice()` function to return correct price based on gender
- ✅ Modified `getPlanPrice()` function to accept gender parameter
- ✅ Updated payment amount to recalculate when gender changes
- ✅ Added gender field to API request payload
- ✅ Updated plan labels to remove gender-specific text

### 4. API Endpoints

#### `src/pages/api/add-member.ts`
- ✅ Added `gender` field extraction from request body
- ✅ Updated user profile creation to include gender field (default: 'male')
- ✅ Updated comments to reflect gender column

#### `src/pages/api/create-membership-request.ts`
- ✅ Added `gender` and `membership_type` field extraction
- ✅ Updated membership request creation with:
  - `gender` (default: 'male')
  - `membership_type` (default: 'both')
- ✅ Updated logging to include new fields

### 5. Database Migrations

#### `supabase/add_gender_column.sql`
Created migration to add gender column to `users` table:
- ✅ Adds `gender` column with CHECK constraint ('male' or 'female')
- ✅ Sets default value to 'male' for existing users
- ✅ Creates index for performance
- ✅ Includes verification queries
- ✅ Displays gender distribution statistics
- ✅ Safe migration - only adds, never deletes

#### `supabase/add_gender_to_membership_requests.sql`
Created migration for `membership_requests` table:
- ✅ Adds `gender` column with CHECK constraint
- ✅ Adds `membership_type` column with CHECK constraint ('both', 'lunch', 'dinner')
- ✅ Sets appropriate default values
- ✅ Creates indexes for both columns
- ✅ Includes verification queries
- ✅ Displays membership request distribution statistics
- ✅ Safe migration - preserves all existing data

## User Experience

### For New Members (Signup)
1. Select gender (Male/Female)
2. See pricing update dynamically based on gender
3. Choose meal plan:
   - Both meals (Lunch + Dinner)
   - Lunch only
   - Dinner only
4. Clear pricing display shows exact monthly cost

### For Admin (Member Registration)
1. Fill member details
2. Select gender from dropdown
3. Choose subscription plan
4. See gender-specific pricing displayed automatically
5. Payment amount updates when gender or plan changes

## Technical Implementation

### Dynamic Pricing Calculation
```typescript
const getSelectedPlanPrice = () => {
  const selected = subscriptionOptions.find(opt => opt.value === newMember.plan);
  return selected ? (newMember.gender === 'male' ? selected.malePrice : selected.femalePrice) : 0;
};
```

### Form Validation
- Gender is required field
- Default to 'male' if not provided (backward compatibility)
- Membership type defaults to 'both' if not specified

## Database Schema

### users table
```sql
ALTER TABLE users ADD COLUMN gender TEXT CHECK (gender IN ('male', 'female')) DEFAULT 'male';
```

### membership_requests table
```sql
ALTER TABLE membership_requests ADD COLUMN gender TEXT CHECK (gender IN ('male', 'female')) DEFAULT 'male';
ALTER TABLE membership_requests ADD COLUMN membership_type TEXT CHECK (membership_type IN ('both', 'lunch', 'dinner')) DEFAULT 'both';
```

## Next Steps

To complete the implementation:

1. **Run Database Migrations**:
   ```bash
   # In Supabase SQL Editor, run these files in order:
   1. supabase/add_gender_column.sql
   2. supabase/add_gender_to_membership_requests.sql
   ```

2. **Test the System**:
   - Test user signup with male/female selection
   - Test admin member registration with gender selection
   - Verify pricing displays correctly
   - Verify payment calculations use correct gender-based amounts

3. **Update Existing Data** (if needed):
   ```sql
   -- Update existing members to set appropriate gender
   UPDATE users SET gender = 'female' WHERE name LIKE '%specific_names%';
   ```

## Benefits

✅ **Fair Pricing**: Different pricing for male and female members
✅ **Flexibility**: Members can choose full-time or half-time plans
✅ **Transparency**: Clear pricing displayed during signup
✅ **Admin Control**: Easy member registration with gender-based pricing
✅ **Backward Compatible**: Existing data preserved with sensible defaults
✅ **Type Safe**: Full TypeScript support throughout the codebase

## Summary

The gender-based pricing system has been successfully implemented across:
- Frontend forms (signup and admin)
- Type definitions
- API endpoints
- Database schema

All 4 pricing tiers are now supported:
1. Male Full Time - ₹2,600
2. Male Half Time - ₹1,500
3. Female Full Time - ₹1,800
4. Female Half Time - ₹1,000

The system is production-ready pending database migration execution.
