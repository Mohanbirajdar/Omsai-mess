# Supabase Connection Troubleshooting Guide

## Error: "Failed to fetch" / "Network error"

This error indicates the application cannot connect to Supabase servers. Here are the common causes and solutions:

### 1. Supabase Project Paused (Most Common)
**Free tier projects pause after 7 days of inactivity.**

**Solution:**
1. Visit your Supabase Dashboard: https://supabase.com/dashboard/project/kolxlgrgokgzphdwgdib
2. Log in with your Supabase account
3. If you see a "Paused" status, click "Restore" or "Unpause"
4. Wait 1-2 minutes for the project to resume
5. Try logging in again

### 2. Network/Internet Connection Issues
**Your computer may not have internet access or connectivity is unstable.**

**Solution:**
1. Check if you can access other websites
2. Try restarting your router/modem
3. Disable VPN if you're using one
4. Try a different network (mobile hotspot, etc.)

### 3. Firewall/Antivirus Blocking
**Security software may be blocking connections to Supabase.**

**Solution:**
1. Temporarily disable your firewall/antivirus
2. Add supabase.co to your firewall's whitelist
3. Check corporate network restrictions

### 4. CORS Issues (Cross-Origin Resource Sharing)
**Browser blocking requests due to CORS policy.**

**Solution:**
1. Go to Supabase Dashboard → Authentication → URL Configuration
2. Add your local URL: `http://localhost:3000`
3. Add any deployed URLs (e.g., Vercel URL)
4. Make sure "Allow all origins" is enabled during development

### 5. Invalid API Credentials
**Environment variables are missing or incorrect.**

**Solution:**
1. Check `.env.local` file exists in project root
2. Verify these variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://kolxlgrgokgzphdwgdib.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
3. Restart your Next.js dev server after changing env variables

### 6. Browser Cache/Cookie Issues
**Corrupted cache or cookies causing auth failures.**

**Solution:**
1. Clear browser cache and cookies
2. Try in Incognito/Private mode
3. Try a different browser
4. Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)

## Quick Diagnostic Steps

### Step 1: Run Built-in Diagnostics
Navigate to: `http://localhost:3000/diagnostics`

This page will automatically test:
- Environment variable configuration
- Network connectivity to Supabase
- Database access
- Auth service status
- CORS configuration

### Step 2: Manual Connection Test
Open browser console (F12) and run:
```javascript
fetch('https://kolxlgrgokgzphdwgdib.supabase.co/rest/v1/')
  .then(r => console.log('Connected!', r.status))
  .catch(e => console.error('Failed:', e.message))
```

### Step 3: Check Supabase Status
Visit: https://status.supabase.com/
Verify there are no ongoing incidents.

### Step 4: Test with cURL (Terminal)
```bash
curl -I https://kolxlgrgokgzphdwgdib.supabase.co/rest/v1/
```

Expected response: `HTTP/2 200`

## Common Error Messages & Solutions

| Error Message | Likely Cause | Solution |
|--------------|--------------|----------|
| `Failed to fetch` | Project paused, no internet, firewall | Check Supabase dashboard, verify network |
| `Network error` | Connection timeout, DNS issue | Check internet, try mobile hotspot |
| `Invalid login credentials` | Wrong email/password | Double-check credentials |
| `Email not confirmed` | Email verification pending | Check inbox for verification email |
| `Too many requests` | Rate limiting | Wait 5-10 minutes, then retry |
| `Auth timeout` | Slow connection, server overload | Refresh and try again |

## Developer Tools

### Check Network Tab (Browser DevTools)
1. Open DevTools (F12)
2. Go to "Network" tab
3. Try logging in
4. Look for requests to `supabase.co`
5. Check if they're failing (red) or successful (green)

### Check Console for Errors
1. Open DevTools (F12)
2. Go to "Console" tab
3. Look for red error messages
4. Copy full error for debugging

## Still Having Issues?

### Contact Information
- **Project Admin:** Usha Pawar (usha011993@gmail.com)
- **Supabase Support:** https://supabase.com/support

### Provide This Information:
1. Error message screenshot
2. Browser console logs
3. Results from /diagnostics page
4. Network tab screenshot (if request failed)
5. Operating system and browser version

## Alternative Solutions

### Use Service Role Key (Development Only - UNSAFE for Production)
If you absolutely need to bypass auth issues temporarily:

1. In `.env.local`, add:
   ```
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

2. Create a temporary admin bypass (use with caution)

⚠️ **WARNING:** Never expose service role key in production or commit to git!

## Preventive Measures

1. **Keep Project Active:** Visit dashboard weekly to prevent pause
2. **Monitor Status:** Subscribe to Supabase status updates
3. **Backup Auth:** Have admin credentials ready
4. **Test Regularly:** Run /diagnostics after deployments
5. **Update Dependencies:** Keep `@supabase/supabase-js` updated

## Useful Links
- Supabase Dashboard: https://supabase.com/dashboard
- Project URL: https://supabase.com/dashboard/project/kolxlgrgokgzphdwgdib
- Supabase Docs: https://supabase.com/docs
- Supabase Status: https://status.supabase.com
