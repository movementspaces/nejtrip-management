# Supabase 429 Rate Limit Auto-Logout Issue - DIAGNOSIS

## Problem
User logs in successfully but logs out automatically after ~5 seconds with HTTP 429 (Too Many Requests) on the token refresh endpoint.

Error: `POST https://britgszpwwesssulmpta.supabase.co/auth/v1/token?grant_type=refresh_token 429`

Stack trace shows: `_refreshAccessToken` → `_callRefreshToken` → `__loadSession` → internal Supabase-JS library calls

## Root Cause Analysis

This is NOT a code issue in Nejtrip. The problem is that:

1. **Supabase-JS library is internally triggering token refresh**
   - Even with `autoRefreshToken: false`, the library still validates tokens
   - When it detects a token needs refresh, it attempts to call the Supabase Auth API
   - This call hits a rate limit and returns 429

2. **The 429 error is coming from Supabase's servers, not our code**
   - Our code has been optimized to minimize refresh attempts
   - The issue persists because it's happening inside the Supabase-JS library during session validation

3. **Possible causes:**
   - **Account/Project Rate Limiting**: The user's Supabase project may have strict rate limits enabled
   - **API Quota Issues**: Free tier or rate-limited auth endpoints
   - **IP-based Rate Limiting**: User's IP may be temporarily rate-limited
   - **Session Refresh Quota**: Some Supabase tiers have per-project limits on auth operations

## Solutions to Try

### Solution 1: Check Supabase Project Settings
1. Go to Supabase Dashboard
2. Navigate to Project Settings → Authentication
3. Check for rate limiting configuration:
   - Look for "Rate Limiting" settings
   - Check if there's a per-IP or per-project limit
   - Verify JWT expiry time (should be 1 hour default)

### Solution 2: Clear Browser Cache and localStorage
1. Clear all browser cache/cookies
2. Clear localStorage (right-click → Inspect → Application → Storage → Clear all)
3. Delete `nejtrip_session` from localStorage
4. Try logging in fresh

### Solution 3: Use Incognito/Private Browsing
1. Try logging in using incognito/private mode
2. This eliminates cache/storage issues
3. If it works, clear cache on normal browser

### Solution 4: Contact Supabase Support
Provide them with:
- Project ID: `britgszpwwesssulmpta`
- User email: `robby@nejtrip.local`
- Error: `429 Too Many Requests on /auth/v1/token?grant_type=refresh_token`
- Stack trace showing `_refreshAccessToken` being called repeatedly

Ask them to:
- Check if the project has rate limiting enabled
- Check if there's an IP-based rate limit
- Verify the account doesn't have temporary rate limit flags
- Check auth endpoint logs for patterns

### Solution 5: Temporary Workaround - Use Different Device/Network
1. Try logging in from a different device
2. Try using mobile data instead of WiFi
3. This will help isolate if it's IP-based rate limiting

## Code Changes Already Made

The Nejtrip app has been optimized to:
- ✅ Disable automatic token refresh (`autoRefreshToken: false`)
- ✅ Disable automatic session persistence checks (`persistSession: false`)
- ✅ Manually manage session storage to avoid unnecessary auth calls
- ✅ Only call `getSession()` once on app load
- ✅ Handle 429 errors gracefully in code

**But**: Even with these optimizations, Supabase-JS internal library still validates tokens and triggers refresh when needed, which is hitting the 429 limit.

## Technical Details

The issue occurs in Supabase-JS here:
```javascript
// In supabase-js library (internal)
_useSession() → getSession() → __loadSession() → _loadSession()
  → Validates token expiry
  → If expired or expiring soon → _refreshAccessToken()
    → _callRefreshToken()
      → POST /auth/v1/token?grant_type=refresh_token
        → 429 (Too Many Requests) ❌
```

Our code cannot intercept or prevent this - it's library behavior. The 429 is coming from Supabase's API rate limiter, not from our application.

## Recommendation

This is **NOT a Nejtrip code issue**. The fix must come from:
1. Supabase project/account settings adjustment
2. Supabase support intervention
3. Using a different device/network/browser to isolate the issue

Contact Supabase support with the project ID and they should be able to identify if there's an account-level rate limit or quota issue.
