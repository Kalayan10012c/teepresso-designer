# TEEPRESSO — Custom T-Shirt Design Studio

A complete, ready-to-deploy custom T-shirt designing and ordering platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **React Konva**, **Zustand**, and **Supabase** (with automatic local persistence fallback for instant testing).

## Features

- **TEEPRESSO Brand Theme**: Espresso (`#5A3421`), Warm Cream (`#EFE3CE`), Light Beige (`#F8F4EC`) UI while keeping all 30 T-shirt fabric colours 100% true to the supplied colour chart.
- **2 Garment Categories**: Classic Round Neck & Signature Polo (with collar, placket, buttons, and back views).
- **30 Fabric Colours**: Instant live colour switching on all 4 mockup views.
- **Interactive React Konva Studio (`/designer`)**:
  - **Upload**: PNG (transparent preserved), JPG, JPEG, SVG (sanitized) up to 25 MB, with low-resolution warning.
  - **Text**: Custom fonts, size, bold/italic, alignment, rotation, and colour picker.
  - **Graphics**: Expandable vector clipart library with custom colour selection.
  - **Independent Front & Back Layers**: Switch `[ FRONT ]` `[ BACK ]` `[ PREVIEW BOTH ]` without losing work.
  - **Print Area Guides**: Dashed printable boundary (`16" × 20"` Round Neck, `14" × 16"` Polo front) with out-of-bounds warnings.
  - **Undo / Redo, Duplicate, Layer Order, Delete**, plus **High-Res Transparent Print-Ready PNG Export**.
- **Customer Ordering**: Live pricing calculator (`(Shirt + Print) × Qty` + bulk discounts for 10+, 25+, 50+), Website Checkout, and WhatsApp Order submission.
- **Admin Dashboard (`/admin`)**: View orders, inspect Front & Back previews, download print-ready PNGs, update order status, configure pricing, and toggle the 30 fabric colours. (Default local passcode: `teepresso2026`).

## Quick Start (Local)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Connect Supabase (Production Database & Storage)

1. Create a project in [Supabase](https://supabase.com).
2. Open **SQL Editor → New Query** and run `supabase/migrations/001_initial_schema.sql`.
3. Copy `.env.local.example` to `.env.local` and fill in:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_project_url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
   NEXT_PUBLIC_WHATSAPP_NUMBER=919999999999
   NEXT_PUBLIC_ADMIN_PASSCODE=your_admin_passcode
   ```

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Add your `.env.local` variables in Vercel Project Settings → Environment Variables.
4. Click **Deploy**.
