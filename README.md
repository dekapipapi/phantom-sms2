# PhantomSMS — Virtual Number Rental Platform

Resell DaisySMS numbers through your own branded platform with a credit system.

## How It Works

```
You (admin) ──► Generate redeem codes or accept Stripe payments
                        ↓
Customer ──────► Redeems code or pays → gets credits
                        ↓
Customer ──────► Picks a service (Telegram, WhatsApp, etc.)
                        ↓
Your server ───► Rents number from DaisySMS (your API key, server-side)
                        ↓
Customer ──────► Sees number + receives SMS code
                        ↓
You profit ────► DaisySMS costs ~$0.50, you charge 100 SEK per credit
```

## Features

- **Auth** — Email/password registration via Supabase
- **Credit System** — Buy via Stripe (SEK) or redeem codes
- **Admin Panel** — Generate codes, grant credits, view all users
- **20+ Services** — Telegram, WhatsApp, Instagram, Google, etc.
- **Real-time SMS** — Auto-polls for codes + DaisySMS webhook support
- **Cancel & Refund** — Credits refunded if rental cancelled
- **Webhook** — DaisySMS pushes SMS directly → instant code delivery
- **Secure** — API key never touches the frontend

## Quick Setup (15 min)

### 1. Supabase
1. Create project → [supabase.com](https://supabase.com)
2. SQL Editor → paste `supabase/schema.sql` → Run
3. Settings → API → copy URL, anon key, service role key

### 2. Environment
```bash
cp .env.example .env.local
# Fill in: Supabase keys, Stripe keys
# DaisySMS key is already set
```

### 3. Install & Run
```bash
npm install
npm run dev
```

### 4. Make Yourself Admin
In Supabase SQL Editor:
```sql
UPDATE profiles SET is_admin = true WHERE email = 'your@email.com';
```

### 5. Stripe (for card payments)
1. [stripe.com](https://stripe.com) → Developers → API Keys
2. Add webhook endpoint: `https://yourdomain.com/api/webhook/stripe`
3. Event: `checkout.session.completed`
4. Copy webhook secret to `.env.local`

### 6. DaisySMS Webhook (optional but recommended)
On your DaisySMS profile page, set webhook URL to:
```
https://yourdomain.com/api/webhook/daisy
```
This gives **instant** SMS delivery instead of polling.

## Pricing

Edit `lib/services.js`:

| Pack | Credits | Price |
|------|---------|-------|
| Basic | 5 | 500 SEK |
| Popular | 15 | 1,200 SEK |
| Pro | 50 | 3,500 SEK |

Each service costs 1 credit by default. Change `creditCost` per service.

## Deploy to Vercel

```bash
npm i -g vercel
vercel
```
Set env vars in Vercel dashboard. Update Stripe + DaisySMS webhook URLs.

## File Structure

```
├── app/
│   ├── (auth)/login, register     # Auth pages
│   ├── (dashboard)/               # Protected pages
│   │   ├── dashboard/             # Credits, buy, redeem
│   │   ├── rent/                  # Browse & rent numbers
│   │   ├── history/               # Past rentals
│   │   └── admin/                 # Admin panel
│   └── api/
│       ├── credits/redeem/        # Redeem codes
│       ├── sms/rent,status,cancel,done  # DaisySMS operations
│       ├── stripe/checkout/       # Create payment
│       ├── webhook/stripe/        # Stripe payment confirmation
│       ├── webhook/daisy/         # DaisySMS SMS push
│       └── admin/                 # Generate codes, grant credits
├── lib/
│   ├── daisysms.js               # DaisySMS API (server only)
│   ├── services.js               # Service catalog + pricing
│   ├── credits.js                # Credit operations
│   ├── auth.js                   # Auth helpers
│   └── supabase-*.js             # DB clients
└── supabase/schema.sql           # Database schema
```
