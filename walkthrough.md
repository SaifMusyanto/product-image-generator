# Walkthrough - OpenAI Migration & Generation Flow

## Changes
- **Refinement Model**: Switched to `gpt-4o`.
- **Generation Model**: Switched to `gpt-image-1.5 medium`.
- **Rate Limiting**: Implemented 1 generation / 30 seconds per user.
- **Credit Flow**:
  1. Check Credits & Rate Limit.
  2. Lock Credits (Deduct).
  3. Call OpenAI.
  4. Refund if OpenAI fails.

## Verification

### 1. Build Verification
Ran `npm run build` to ensure type safety and build success.

### 2. Manual Testing Steps
1.  **Rate Limit**:
    - Click "Generate".
    - Immediately Click "Generate" again.
    - **Expected**: Error message "Rate limit exceeded. Please wait X seconds."
2.  **Credit Deduction**:
    - Note current credits.
    - Generate Image.
    - **Expected**: Credits deducted by 1 (or 2 for 4 images).
3.  **Refund Logic**:
    - *Simulate Failure*: Temporarily change API Key to invalid or model to invalid name.
    - Click Generate.
    - **Expected**: Error "Generation failed...", Credits should NOT be deducted (deducted then refunded).
    - *Check DB*: Profile credits should match original.
