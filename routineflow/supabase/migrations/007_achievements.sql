-- supabase/migrations/007_achievements.sql
-- Create user_achievements table for unlock state

-- 1. Create user_achievements table
CREATE TABLE user_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    achievement_id VARCHAR(100) NOT NULL, -- Corresponds to the string key in our definitions
    unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Ensure a user can only unlock an achievement once
    UNIQUE(user_id, achievement_id)
);

-- 2. Enable RLS
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;

-- 3. Create Policies for user_achievements
CREATE POLICY "Users can view their own achievements"
    ON user_achievements FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own achievements"
    ON user_achievements FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Note: We generally don't allow UPDATE or DELETE on achievements, 
-- but if we ever needed to reset progress, we could add a DELETE policy.

-- 4. Create indexes for performance
CREATE INDEX idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX idx_user_achievements_achievement_id ON user_achievements(achievement_id);
