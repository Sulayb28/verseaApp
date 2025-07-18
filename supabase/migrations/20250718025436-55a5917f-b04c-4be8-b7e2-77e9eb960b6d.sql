-- Ensure user profile exists for the current user
INSERT INTO profiles (user_id, level, total_xp, streak_count, preferred_religious_text, updated_at)
VALUES ('6d9145e8-9123-45dd-9d53-9913f199b815', 1, 0, 1, 'bible', now())
ON CONFLICT (user_id) 
DO UPDATE SET 
  updated_at = now(),
  preferred_religious_text = COALESCE(profiles.preferred_religious_text, 'bible');