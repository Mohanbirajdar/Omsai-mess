# Photo Upload Fix - Documentation

## Issues Fixed

### 1. **Avatar URL Not Being Saved in Membership Requests**
   - **Problem**: Photos were uploading successfully to Supabase Storage, but the URL was not being included in the membership request
   - **Root Cause**: In `src/app/signup/page.tsx` line 462, `avatarData` was hardcoded to `undefined`
   - **Fix**: Changed to use `uploadedAvatarUrl` state variable that stores the Supabase public URL

### 2. **Missing Debug Logging**
   - **Problem**: No visibility into what data was being sent to the API or stored in the database
   - **Fix**: Added comprehensive console logging throughout the photo upload and submission flow

## Changes Made

### File: `src/app/signup/page.tsx`

#### 1. Photo Upload Function (lines 327-365)
Added detailed logging:
```typescript
const uploadCapturedPhoto = async () => {
  if (!photoFile) {
    console.log('No photo file to upload');
    return;
  }
  console.log('Starting photo upload:', photoFile.name, photoFile.size);
  console.log('Upload path:', filePath);
  console.log('Upload successful:', data);
  console.log('Public URL generated:', publicUrl);
  // ... rest of function
};
```

#### 2. Form Submission (lines 465-490)
- **Changed**: `const avatarData = undefined` → `const avatarData = uploadedAvatarUrl`
- **Added**: Logging of request body before sending to API
```typescript
console.log('Submitting membership request with avatar_url:', avatarData);
console.log('Request body:', JSON.stringify(requestBody, null, 2));
```

### File: `src/pages/api/create-membership-request.ts`

#### 1. Request Logging (lines 13-15)
```typescript
console.log('Received request body:', { full_name, email, phone, parent_mobile, joining_date, avatar_url });
console.log('Avatar URL received:', avatar_url);
```

#### 2. Database Insert Logging (lines 62-70)
```typescript
const insertData = {
  full_name,
  email,
  phone: phone || null,
  parent_mobile: parent_mobile || null,
  joining_date: joining_date || new Date().toISOString().split('T')[0],
  password_hash: password,
  avatar_url: avatar_url || null,
  status: 'pending'
};
console.log('Inserting membership request with data:', JSON.stringify(insertData, null, 2));
```

#### 3. Confirmation Logging (lines 83-84)
```typescript
console.log('Membership request created successfully:', request.id);
console.log('Stored avatar_url:', request.avatar_url);
```

## How Photo Upload Works Now

### User Flow:
1. **User captures/uploads photo** → `photoFile` state updated
2. **User clicks "Upload Photo" button** → `uploadCapturedPhoto()` executes
3. **Photo uploads to Supabase Storage** → File stored in `member-photos` bucket at `public/{timestamp}_{random}.{ext}`
4. **Public URL generated** → URL stored in `uploadedAvatarUrl` state
5. **User fills form and clicks Sign Up** → `handleSubmit()` executes
6. **Avatar URL included in request** → `avatarData = uploadedAvatarUrl` (not undefined anymore)
7. **API receives and stores data** → `membership_requests` table updated with `avatar_url`

### Database Schema:
```sql
-- membership_requests table includes:
avatar_url TEXT,  -- Stores the Supabase public URL
```

## Testing Instructions

### 1. Open Browser Console
- Navigate to: http://localhost:3002/signup
- Open Developer Tools (F12)
- Go to Console tab

### 2. Complete Signup with Photo
1. Select "Member" role
2. Click "Open Camera" or "Upload Photo"
3. Capture/select a photo
4. Click "Upload Photo" button
5. Wait for "Photo uploaded successfully!" alert
6. Fill in all required fields
7. Click "Sign Up"

### 3. Verify in Console Logs

You should see:
```
Starting photo upload: photo.jpg 123456
Upload path: public/1732540800000_abc123.jpg
Upload successful: {path: "public/1732540800000_abc123.jpg"}
Public URL generated: https://[project].supabase.co/storage/v1/object/public/member-photos/public/1732540800000_abc123.jpg
Submitting membership request with avatar_url: https://[project].supabase.co/storage/v1/object/public/member-photos/public/1732540800000_abc123.jpg
Request body: {
  "full_name": "...",
  "email": "...",
  "avatar_url": "https://[project].supabase.co/storage/v1/object/public/member-photos/public/1732540800000_abc123.jpg"
}
```

### 4. Verify in Supabase Dashboard

#### Check Storage:
1. Go to Supabase Dashboard → Storage
2. Open `member-photos` bucket
3. Navigate to `public/` folder
4. Verify your photo file exists

#### Check Database:
1. Go to Supabase Dashboard → Table Editor
2. Open `membership_requests` table
3. Find your email record
4. Verify `avatar_url` column contains the full Supabase URL

### 5. Verify Admin Can See Photo

1. Login as admin
2. Go to Dashboard → Membership Requests section
3. Your request should display with the uploaded photo visible

## Troubleshooting

### Photo Not Uploading
**Symptoms**: "Failed to upload photo" error
**Check**:
- Browser console for upload errors
- Supabase Storage bucket `member-photos` exists
- Bucket has public access enabled
- RLS policies allow anonymous inserts

### Photo URL Still NULL
**Symptoms**: Database shows `avatar_url` as NULL
**Check**:
- Console log shows "Public URL generated: https://..."
- Console log shows avatar_url in request body (not null/undefined)
- API log shows "Avatar URL received: https://..." (not null)
- API log shows "Stored avatar_url: https://..." (not null)

### File Permissions
**Symptoms**: EPERM errors when running dev server
**Fix**: 
```powershell
Remove-Item -Path ".next" -Recurse -Force -ErrorAction SilentlyContinue
npm run dev
```

## Admin Photo Upload ✅ COMPLETED

The admin can now add members with photos directly through the dashboard.

**Implemented Features**:
1. ✅ API endpoint: `/api/admin/add-member` 
2. ✅ Photo upload to Supabase Storage (`member-photos/members/` folder)
3. ✅ Creates auth account + user profile + membership record
4. ✅ Stores avatar_url in users and membership tables
5. ✅ Password field in add member form
6. ✅ Upload photo button with loading state
7. ✅ Success indicators and validation

### Admin Add Member Flow:
1. Admin clicks "Add Member" → Opens modal
2. Capture/upload photo → Preview shown
3. Click "Upload Photo to Storage" → Uploads to Supabase
4. Fill form (name, email, password, phone, plan, date)
5. Click "Add Member" → Creates complete account
6. Member can login immediately

### New Files:
- `src/pages/api/admin/add-member.ts` - Complete API endpoint

### Modified Functions:
- `handleAddMember()` - Now calls API and creates real accounts
- `uploadMemberPhoto()` - Uploads to `member-photos/members/` path
- `resetMemberForm()` - Clears all photo states
- Added `uploadedMemberAvatarUrl` and `uploadingMemberPhoto` states
- Added password field to `newMemberData`

## Files Modified
- ✅ `src/app/signup/page.tsx` - Fixed avatar_url usage, added logging
- ✅ `src/pages/api/create-membership-request.ts` - Added comprehensive logging
- ✅ `src/app/dashboard/page.tsx` - Admin add member fully implemented  
- ✅ `src/pages/api/admin/add-member.ts` - New API endpoint created

## Dev Server
- Running on: http://localhost:3002
- Previous port (3000) in use by another process
