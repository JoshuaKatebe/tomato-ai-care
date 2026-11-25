# Tomato AI Care

AI-powered tomato plant foliar disease detection system built with **Next.js 16 (App Router)**, **NeonDB (Postgres + Drizzle ORM)**, **Google Gemini (`gemini-4-hydrogen`)**, and **Amazon Bedrock**, with zero-config local fallbacks so the application runs end-to-end out of the box.

## Features

- **10 PlantVillage Tomato Leaf Classes**: Bacterial Spot, Early Blight, Late Blight, Leaf Mold, Septoria Leaf Spot, Spider Mites, Target Spot, Yellow Leaf Curl Virus, Tomato Mosaic Virus, and Healthy Leaves.
- **Server-Side Image Validation & Preprocessing**: Uses `sharp` to reject corrupted or unsupported uploads, auto-orient images, normalize to `1024x1024` JPEG for inference, and generate compact `240x240` WebP thumbnails for history.
- **Automatic Multi-Provider AI Switching**:
  1. **Google Gemini** (`@google/genai` Interactions API, default `gemini-4-hydrogen`) when `GEMINI_API_KEY` is configured.
  2. **Amazon Bedrock** (`@aws-sdk/client-bedrock-runtime` `ConverseCommand`, default `us.amazon.nova-pro-v1:0`) when `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` are configured (or `AI_PROVIDER=bedrock`).
  3. **Local Fallback Classifier** (`lib/ai/local-fallback.ts`) using `sharp` RGB color profiling when cloud credentials are not yet configured.
- **Dual Storage Persistence**:
  1. **Neon Postgres** (`@neondatabase/serverless` + Drizzle ORM) when `DATABASE_URL` is configured.
  2. **Local JSON Store** (`.data/predictions.json`) automatically when `DATABASE_URL` is empty.

## Quick Start (Zero Config / Local Fallback Mode)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The navbar badges will display `AI: Local Fallback` and `DB: Local Store` until you configure `.env.local`.

## Switching to Production Services

Copy `.env.example` to `.env.local` and fill in the providers you want to enable.

### 1. Enable NeonDB (Postgres)

1. Create a Neon project and copy your pooled Postgres connection string into `.env.local`:
   ```env
   DATABASE_URL=postgresql://user:password@ep-example.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
2. Push the Drizzle schema to Neon (`drizzle-kit` does not auto-load `.env.local`, so pass `DATABASE_URL` or use `dotenv-cli`):
   ```bash
   npx dotenv -e .env.local -- npx drizzle-kit push
   ```
3. Restart `npm run dev` — the navbar will show `DB: Neon Postgres`.

### 2. Enable Google Gemini (`gemini-4-hydrogen`)

Add your Gemini API key to `.env.local`:

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL_ID=gemini-4-hydrogen
```

### 3. Enable Amazon Bedrock

Configure AWS credentials and your preferred Bedrock multimodal model ID in `.env.local`:

```env
AI_PROVIDER=bedrock
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
BEDROCK_MODEL_ID=us.amazon.nova-pro-v1:0
```

## Verification Commands

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Disclaimer

Tomato AI Care is a decision-support aid only and complements rather than replaces professional agronomic advice. Automated chemical or pesticide prescriptions are intentionally out of scope.
