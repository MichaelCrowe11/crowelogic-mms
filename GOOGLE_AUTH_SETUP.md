# Google OAuth Setup Guide

## Prerequisites
- Supabase project
- Production URL: https://crowelogicmms.com

## Step 1: Enable Google Provider in Supabase

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** → **Providers**
3. Find **Google** in the list
4. Toggle it to **Enabled**
5. Note the **Callback URL** shown (format: `https://[project-ref].supabase.co/auth/v1/callback`)

## Step 2: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. Select **Web application**
6. Configure:
   - **Name**: Crowe Logic MMS
   - **Authorized JavaScript origins**:
     - `https://crowelogicmms.com`
     - `https://[your-project-ref].supabase.co`
   - **Authorized redirect URIs**:
     - `https://[your-project-ref].supabase.co/auth/v1/callback`
7. Click **Create**
8. Copy the **Client ID** and **Client Secret**

## Step 3: Configure Supabase

1. Return to Supabase Dashboard → **Authentication** → **Providers** → **Google**
2. Paste your **Client ID**
3. Paste your **Client Secret**
4. Click **Save**

## Step 4: Test

1. Go to https://crowelogicmms.com
2. Click **Continue with Google**
3. Select your Google account
4. Grant permissions
5. You should be redirected to `/dashboard`

## Troubleshooting

**Error: redirect_uri_mismatch**
- Verify the redirect URI in Google Cloud Console matches exactly: `https://[project-ref].supabase.co/auth/v1/callback`

**Error: Invalid client**
- Double-check Client ID and Secret in Supabase settings

**Not redirecting after login**
- Check that `/auth/callback` route exists and handles the OAuth callback properly
- Verify `NEXT_PUBLIC_SUPABASE_URL` environment variable is set correctly

## Current Status

✅ Google OAuth button implemented in login/signup pages
✅ Callback route configured
⚠️ Requires Supabase configuration (Steps 1-3 above)
⚠️ Requires Google Cloud Console setup (Step 2 above)
