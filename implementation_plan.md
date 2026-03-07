# Implementation Plan - Switch to OpenAI & Enhance Generation Flow

## Goal Description
Switch the underlying AI models from Gemini to OpenAI:
- **Refinement**: `gpt-4o`
- **Generation**: `gpt-image-1.5 medium`

Implement a robust generation flow:
1. Check Credits & Rate Limit (1 gen / 30s / user)
2. Lock Credits (Deduct immediately)
3. Call OpenAI
4. Commit (No-op as deducted) or Refund (on failure)

## Proposed Changes

### Database
#### [NEW] [20240204_add_rate_limiting.sql](file:///e:/FOLDER_SAIF/Project%20Pribadi/product-image-generator/supabase/migrations/20240204_add_rate_limiting.sql)
- Add `last_generated_at` column to `user_profiles` table to track rate limits.

### Backend
#### [MODIFY] [route.ts](file:///e:/FOLDER_SAIF/Project%20Pribadi/product-image-generator/app/api/generate/route.ts)
- Replace `@google/generative-ai` with `openai`.
- Implement `limit` check (30s cooldown).
- Implement `LOCK` -> `CALL` -> `REFUND` flow.
- Use specified model names.

#### [MODIFY] [package.json](file:///e:/FOLDER_SAIF/Project%20Pribadi/product-image-generator/package.json)
- Add `openai` dependency.
- Remove `@google/generative-ai` (optional, or keep if needed elsewhere).

## Verification Plan

### Automated
- **Build Check**: Run `npm run build` to ensure type safety.

### Manual Verification
- **Rate Limit**: Try generating twice within 30s. Expect 2nd attempt to fail.
- **Credit Flow**: Check credits before generation. Click generate. If it fails (e.g. invalid model), check if credits are refunded.
- **Generation**: Verify the API calls go through successfully (if valid models/keys are present).
