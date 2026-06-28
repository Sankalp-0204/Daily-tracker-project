-- supabase/migrations/006_goals.sql
-- Create goals and goal_habits tables

-- 1. Create enum for goal period (frequency)
CREATE TYPE goal_period AS ENUM ('daily', 'weekly', 'monthly', 'yearly');

-- 2. Create enum for goal type (how it is tracked)
CREATE TYPE goal_track_type AS ENUM ('binary', 'count', 'duration', 'percentage', 'custom');

-- 3. Create goals table
CREATE TABLE goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    period goal_period NOT NULL DEFAULT 'monthly',
    goal_type goal_track_type NOT NULL DEFAULT 'count',
    target_value NUMERIC NOT NULL,
    due_date DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'active', -- active, completed, archived
    priority VARCHAR(20) NOT NULL DEFAULT 'medium', -- low, medium, high
    color VARCHAR(30) NOT NULL DEFAULT '#6366f1',
    icon VARCHAR(30) NOT NULL DEFAULT 'target',
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    archived_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ
);

-- 4. Create goal_habits link table (many-to-many relationship)
CREATE TABLE goal_habits (
    goal_id UUID NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
    habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (goal_id, habit_id)
);

-- 5. Add triggers for updated_at
CREATE TRIGGER set_goals_updated_at
    BEFORE UPDATE ON goals
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 6. Enable RLS
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE goal_habits ENABLE ROW LEVEL SECURITY;

-- 7. Create Policies for goals
CREATE POLICY "Users can view their own goals"
    ON goals FOR SELECT
    USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Users can create their own goals"
    ON goals FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own goals"
    ON goals FOR UPDATE
    USING (auth.uid() = user_id AND deleted_at IS NULL)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own goals"
    ON goals FOR DELETE
    USING (auth.uid() = user_id);

-- 8. Create Policies for goal_habits
-- A user can see goal_habits if they own the goal
CREATE POLICY "Users can view their own goal_habits"
    ON goal_habits FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM goals WHERE goals.id = goal_habits.goal_id AND goals.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert their own goal_habits"
    ON goal_habits FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM goals WHERE goals.id = goal_habits.goal_id AND goals.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete their own goal_habits"
    ON goal_habits FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM goals WHERE goals.id = goal_habits.goal_id AND goals.user_id = auth.uid()
        )
    );

-- 9. Create indexes for performance
CREATE INDEX idx_goals_user_id ON goals(user_id);
CREATE INDEX idx_goals_status ON goals(status);
CREATE INDEX idx_goal_habits_goal_id ON goal_habits(goal_id);
CREATE INDEX idx_goal_habits_habit_id ON goal_habits(habit_id);
