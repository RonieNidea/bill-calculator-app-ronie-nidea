# E-Bill Calculator - Supabase Integration Setup Guide

## Quick Start

### 1. **Supabase Database Setup**

1. Go to your Supabase project: https://supabase.com/dashboard/project/veywejqqtkfqizbcfyae
2. Navigate to the **SQL Editor** section
3. Click **"New Query"**
4. Copy the entire contents of `database_schema.sql` from this project
5. Paste it into the SQL editor
6. Click **"Run"** to execute the schema setup

This will create:
- **calculations** table - stores all bill calculations
- **profiles** table - stores user profile information
- **Row Level Security (RLS)** policies - ensures users can only see their own data
- **Indexes** - for better query performance

### 2. **Enable Email Authentication**

1. Go to **Authentication → Providers** in your Supabase dashboard
2. Ensure **Email** provider is **Enabled**
3. Go to **Authentication → Email Templates** to customize welcome/verification emails (optional)

### 3. **Configure CORS (if needed)**

If you're testing from a local file (file://), you may need to allow CORS:
1. Go to **Project Settings → API**
2. Add your domain to the CORS allowlist if needed

## Project Structure

```
bill-calculator-app-ronie-nidea/
├── index.html                 # Homepage
├── login.html                 # Login page
├── register.html              # Registration page
├── Dashboard.html             # Main dashboard (protected)
├── Calculator.html            # Bill calculator (protected)
├── History.html               # Calculation history (protected)
├── Profile.html               # User profile (protected)
├── js/
│   ├── supabase-config.js    # Supabase client initialization
│   └── database.js            # Database helper functions
├── Css/
│   ├── style.css              # Homepage styles
│   ├── login.css              # Login page styles
│   ├── register.css           # Registration page styles
│   ├── Calculator.css         # Calculator styles
│   ├── Dashboard.css          # Dashboard styles
│   ├── History.css            # History page styles
│   └── Profile.css            # Profile page styles
├── images/                    # Image assets
└── database_schema.sql        # Database schema (for reference)
```

## User Flow

### Registration
1. User clicks **Register** button on homepage
2. Fills in: Full Name, Email, Password, Confirm Password
3. System creates user in Supabase Auth
4. User is redirected to login page
5. User receives confirmation email (optional based on Supabase settings)

### Login
1. User enters email and password
2. System authenticates with Supabase
3. Session is stored in browser
4. User is redirected to Dashboard

### Using the Calculator
1. User enters: Month, Power Consumption (kWh), Cost per kWh
2. System calculates: Result = Power Consumption × Cost per kWh
3. Data is saved to Supabase `calculations` table
4. User sees success message

### Viewing History
1. All user's calculations are displayed in a table
2. User can delete individual calculations
3. Most recent calculations appear first

### Updating Profile
1. User can update their Full Name
2. Email is read-only (managed through Auth)
3. Changes are saved to `profiles` table

### Logout
1. User clicks Logout
2. Session is cleared
3. User is redirected to login page
4. Protected pages automatically redirect to login if accessing directly

## Testing Checklist

### 1. Registration
- [ ] Can register with valid email and password
- [ ] Password must be at least 6 characters
- [ ] Passwords must match
- [ ] Success message appears
- [ ] Redirected to login page

### 2. Login
- [ ] Can login with registered credentials
- [ ] Invalid credentials show error
- [ ] Successful login redirects to Dashboard
- [ ] Welcome message shows user's name/email

### 3. Page Protection
- [ ] Cannot access Dashboard without login
- [ ] Cannot access Calculator without login
- [ ] Cannot access History without login
- [ ] Cannot access Profile without login
- [ ] Unlogged pages redirect to login.html

### 4. Calculator
- [ ] Can enter month, consumption, and cost
- [ ] Calculate button works
- [ ] Result shows: ₱ (calculated amount)
- [ ] Data is saved to database
- [ ] Form clears after submission
- [ ] Success message appears

### 5. History
- [ ] All calculations appear in table
- [ ] Most recent calculations shown first
- [ ] Can delete calculations
- [ ] Delete confirmation appears
- [ ] Page updates after deletion
- [ ] Empty state message if no calculations

### 6. Profile
- [ ] Can view current profile information
- [ ] Can update full name
- [ ] Email field is read-only
- [ ] Update button saves changes
- [ ] Success message appears after update

### 7. Logout
- [ ] Logout button works
- [ ] Session is cleared
- [ ] Redirected to login page
- [ ] Cannot access protected pages after logout

## Troubleshooting

### Issue: "User is not authenticated" error
**Solution:**
- Clear browser localStorage and cookies
- Make sure user is logged in
- Check that session is valid in browser DevTools

### Issue: "Cannot read property 'signUp' of undefined"
**Solution:**
- Make sure Supabase script is loaded: `<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>`
- Check that `supabase-config.js` is loaded AFTER the Supabase script
- Verify API key and URL are correct in `supabase-config.js`

### Issue: Calculations don't save
**Solution:**
- Check browser console (F12) for errors
- Verify `calculations` table exists in Supabase
- Verify Row Level Security policies are set up correctly
- Check that user is authenticated

### Issue: Cannot register
**Solution:**
- Check that email provider is enabled in Supabase
- Verify email format is valid
- Check password is at least 6 characters
- Look for error messages in browser console

### Issue: "CORS error"
**Solution:**
- If using local file (file://), run a local server instead: `python -m http.server`
- Or add your domain to CORS allowlist in Supabase

## Database Schema Reference

### calculations table
```
- id: BIGSERIAL PRIMARY KEY
- user_id: UUID (foreign key to auth.users)
- month: VARCHAR(50)
- power_consumption: DECIMAL(10, 2)
- cost_per_kwh: DECIMAL(10, 2)
- result: DECIMAL(10, 2)
- created_at: TIMESTAMPTZ (auto-set to now)
- updated_at: TIMESTAMPTZ (auto-updated)
```

### profiles table
```
- id: BIGSERIAL PRIMARY KEY
- user_id: UUID (foreign key to auth.users, unique)
- full_name: VARCHAR(255)
- email: VARCHAR(255)
- updated_at: TIMESTAMPTZ (auto-updated)
```

## Security Features

✅ **Row Level Security (RLS)** - Users can only access their own data
✅ **Session-based Authentication** - Secure token-based auth
✅ **Email Verification** - Optional email verification (configurable in Supabase)
✅ **Password Hashing** - Passwords are hashed by Supabase
✅ **Protected Routes** - Pages redirect to login if not authenticated
✅ **Automatic Logout** - Session management handled by Supabase

## Additional Features to Consider

- [ ] Email verification requirement
- [ ] Password reset functionality
- [ ] Social authentication (Google, GitHub, etc.)
- [ ] Analytics dashboard
- [ ] Export calculations to PDF/CSV
- [ ] Mobile app using React Native or Flutter
- [ ] Calculations sharing between users
- [ ] Monthly/yearly billing summaries
- [ ] Tariff comparison tools
- [ ] Usage alerts and notifications

## API Documentation

All functions are in `js/database.js` and `js/supabase-config.js`:

### Authentication Functions
- `checkAuth()` - Returns current session
- `getCurrentUser()` - Returns current user object
- `logoutUser()` - Logs out user
- `protectPage()` - Redirects to login if not authenticated
- `redirectIfAuthenticated()` - Redirects to dashboard if already authenticated

### Database Functions
- `getCalculations()` - Fetches all user's calculations
- `saveCalculation(month, powerConsumption, costPerKWh, result)` - Saves a calculation
- `deleteCalculation(id)` - Deletes a calculation
- `getUserProfile()` - Fetches user's profile
- `updateUserProfile(fullName, email)` - Updates user's profile

## Support

For issues with Supabase, visit: https://supabase.com/docs
For JavaScript/Web development questions, refer to: MDN Web Docs

---

**Setup Date:** December 5, 2025
**Project Version:** 1.0.0
**Last Updated:** December 5, 2025
