# Task: Switch to OpenAI & Implement Generation Flow

- [x] **Database**
  - [x] Create migration for `last_generated_at` in `user_profiles` <!-- id: 0 -->

- [x] **Backend Implementation**
  - [x] Add `openai` dependency <!-- id: 1 -->
  - [x] Update `app/api/generate/route.ts` <!-- id: 2 -->
    - [x] Implement Rate Limiting (1/30s) <!-- id: 3 -->
    - [x] Implement Credit Lock/Refund logic <!-- id: 4 -->
    - [x] Switch Refinement to `gpt-4o` <!-- id: 5 -->
    - [x] Switch Generation to `gpt-image-1.5 medium` <!-- id: 6 -->

- [x] **Verification**
  - [x] Verify Build (Success) <!-- id: 7 -->
  - [x] Manual Check of Rate Limit & Flow (See Walkthrough) <!-- id: 8 -->
