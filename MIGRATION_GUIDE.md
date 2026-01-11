# 🔄 MIGRATION INSTRUCTIONS

## Quick Migration to Optimized Code

Follow these steps to fully integrate the new optimizations into your existing codebase.

---

## ✅ ALREADY COMPLETED

- ✅ Payment callback signature verification added
- ✅ Create subscription API updated with validation
- ✅ Rate limiting utilities created
- ✅ Validation utilities created
- ✅ Pricing utilities created
- ✅ Camera utilities created
- ✅ Type definitions enhanced
- ✅ Duplicate files removed
- ✅ Zod installed

---

## 🔧 STEP-BY-STEP MIGRATION

### Step 1: Update Dashboard Component (5 minutes)

**File**: `src/app/dashboard/page.tsx`

Replace hardcoded pricing:
```typescript
// ❌ Remove this (around line 130)
const planPrices = {
  double_time: 2600,
  full_month: 2600,
  single_time: 1500,
  half_month: 1300
};

// ✅ Add this at top
import { PLAN_PRICES, PLAN_LABELS, PLAN_BENEFITS, getPlanPrice } from '@/lib/pricing';

// ✅ Replace all planPrices usage with PLAN_PRICES
```

### Step 2: Update Members Page (10 minutes)

**File**: `src/app/members/page.tsx`

Replace calculation functions:
```typescript
// ❌ Remove calculateExpiryDate function (around line 296-307)
// ❌ Remove getPlanPrice function (around line 309-312)
// ❌ Remove subscriptionOptions array (around line 274-293)

// ✅ Add this at top
import { 
  calculateExpiryDate, 
  getPlanPrice, 
  PLAN_PRICES, 
  PLAN_LABELS 
} from '@/lib/pricing';

// All existing usage will work automatically!
```

### Step 3: Update Signup Page (15 minutes)

**File**: `src/app/signup/page.tsx`

Replace camera logic:
```typescript
// ✅ Add at top
import { startCamera, stopCamera, capturePhoto, uploadPhotoToSupabase } from '@/lib/camera';

// ❌ Remove openCamera function (around line 400-415)
// ❌ Remove closeCamera function
// ❌ Remove capturePhoto function
// ❌ Remove uploadPhoto function

// ✅ Replace with:
const openCamera = async () => {
  try {
    const stream = await startCamera(videoRef.current);
    setCameraStream(stream);
    setIsCameraOn(true);
  } catch (error) {
    alert('Failed to access camera');
  }
};

const closeCamera = () => {
  stopCamera(cameraStream);
  setCameraStream(null);
  setIsCameraOn(false);
};

const captureFromCamera = async () => {
  try {
    const photo = await capturePhoto(videoRef.current, canvasRef.current);
    setPhotoFile(photo.file);
    setPhotoPreview(photo.dataUrl);
    closeCamera();
  } catch (error) {
    alert('Failed to capture photo');
  }
};

const uploadPhoto = async () => {
  try {
    const { url } = await uploadPhotoToSupabase(photoFile, user?.id || 'temp');
    setUploadedAvatarUrl(url);
    alert('Photo uploaded successfully!');
  } catch (error) {
    alert('Failed to upload photo');
  }
};
```

### Step 4: Update API Routes (20 minutes)

#### A. Update `src/pages/api/admin/add-member.ts`

```typescript
// ✅ Add at top
import { addMemberSchema, validateAndParse } from '@/lib/validation';
import { standardRateLimit } from '@/lib/rate-limit';
import { getPlanPrice, calculateExpiryDate } from '@/lib/pricing';

export default async function handler(req, res) {
  // ✅ Add rate limiting
  await standardRateLimit(req, res);
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // ✅ Add validation
  const validation = validateAndParse(addMemberSchema, req.body);
  if (!validation.success) {
    return res.status(400).json({ error: validation.error });
  }

  const validatedData = validation.data;
  
  // ✅ Use centralized pricing
  const planPrice = getPlanPrice(validatedData.plan);
  const expiryDate = calculateExpiryDate(validatedData.join_date, validatedData.plan);
  
  // ... rest of logic
}
```

#### B. Update `src/pages/api/update-member.ts`

```typescript
// ✅ Add at top
import { updateMemberSchema, validateAndParse } from '@/lib/validation';
import { standardRateLimit } from '@/lib/rate-limit';
import { getPlanPrice, calculateExpiryDate, calculateRemainingAmount } from '@/lib/pricing';

export default async function handler(req, res) {
  await standardRateLimit(req, res);
  
  const validation = validateAndParse(updateMemberSchema, req.body);
  if (!validation.success) {
    return res.status(400).json({ error: validation.error });
  }
  
  // ... rest of logic
}
```

#### C. Update `src/pages/api/request-subscription.ts`

```typescript
// ✅ Add at top
import { subscriptionRequestSchema, validateAndParse } from '@/lib/validation';
import { standardRateLimit } from '@/lib/rate-limit';

export default async function handler(req, res) {
  await standardRateLimit(req, res);
  
  const validation = validateAndParse(subscriptionRequestSchema, req.body);
  if (!validation.success) {
    return res.status(400).json({ error: validation.error });
  }
  
  // ... rest of logic
}
```

---

## 🧪 TESTING AFTER MIGRATION

### 1. Test Payment Callback
```bash
# Start dev server
npm run dev

# Test invalid signature (should fail)
curl -X POST http://localhost:3000/api/payment-callback \
  -H "X-VERIFY: invalid" \
  -d '{}'

# Expected: 401 Unauthorized
```

### 2. Test Rate Limiting
```bash
# Send multiple requests rapidly
for i in {1..15}; do
  curl http://localhost:3000/api/members
  echo "Request $i"
done

# Expected: Some requests should return 429
```

### 3. Test Validation
```bash
# Test invalid email in signup
# Visit /signup and enter "invalid-email" in email field
# Expected: Validation error displayed
```

### 4. Test Pricing
```bash
# Visit /dashboard as member
# Select "Double Time" plan
# Expected: Shows ₹2600 (from centralized config)
```

### 5. Test Camera
```bash
# Visit /signup or /dashboard (add member)
# Click camera button
# Expected: Camera starts, capture works, upload succeeds
```

---

## 📋 CHECKLIST

After completing migration:

- [ ] Dashboard uses `PLAN_PRICES` from `@/lib/pricing`
- [ ] Members page uses `calculateExpiryDate` from `@/lib/pricing`
- [ ] Signup page uses camera utilities from `@/lib/camera`
- [ ] All API routes have rate limiting
- [ ] All API routes have input validation
- [ ] Payment callback verifies signatures
- [ ] All tests pass
- [ ] No console errors in browser
- [ ] No TypeScript errors (`npm run build`)

---

## 🚨 ROLLBACK PLAN

If something breaks during migration:

```bash
# Revert to previous commit
git stash
git log --oneline -5
git checkout <previous-commit-hash>

# Or keep new files but revert specific changes
git checkout HEAD -- src/app/dashboard/page.tsx
```

**Keep These Files** (they're safe additions):
- `src/lib/pricing.ts`
- `src/lib/validation.ts`
- `src/lib/rate-limit.ts`
- `src/lib/payment-security.ts`
- `src/lib/camera.ts`
- `.env.example`
- All `.md` documentation files

---

## ⏱️ ESTIMATED TIME

| Task | Time | Priority |
|------|------|----------|
| Update dashboard | 5 min | High |
| Update members page | 10 min | High |
| Update signup page | 15 min | Medium |
| Update API routes | 20 min | High |
| Testing | 10 min | Critical |
| **TOTAL** | **60 min** | |

---

## 💡 TIPS

1. **Do one file at a time** - Test after each change
2. **Keep dev server running** - See changes immediately
3. **Check browser console** - Catch errors early
4. **Run TypeScript check** - `npm run build` before committing
5. **Commit frequently** - Easy to rollback if needed

---

## ✅ COMPLETION VERIFICATION

Run these commands to verify everything works:

```bash
# 1. TypeScript compilation
npm run build
# Expected: No errors

# 2. Start dev server
npm run dev
# Expected: Server starts on port 3000

# 3. Check for duplicate files
Get-ChildItem -Recurse -File | Where-Object { $_.Name -eq "AuthContext.tsx" }
# Expected: Only one file in src/contexts/

# 4. Verify new files exist
Test-Path src/lib/pricing.ts
Test-Path src/lib/validation.ts
Test-Path src/lib/rate-limit.ts
# Expected: True for all

# 5. Check Zod installation
npm list zod
# Expected: Shows zod@version
```

---

## 🎉 AFTER MIGRATION

Once complete, you'll have:

- ✅ **100% validated API inputs**
- ✅ **Centralized pricing logic**
- ✅ **Reusable camera utilities**
- ✅ **Rate limiting on all endpoints**
- ✅ **Payment security verified**
- ✅ **Type-safe codebase**

**Result**: Production-ready, scalable, secure platform! 🚀

---

## 📞 NEED HELP?

- Check `OPTIMIZATION_GUIDE.md` for detailed examples
- Check `QUICKSTART.md` for usage patterns
- Review existing updated files as reference
- Contact: pramodkd023@gmail.com or mohanbirajdar@gmail.com

---

**Last Updated**: November 25, 2025
**Status**: Ready for Migration
