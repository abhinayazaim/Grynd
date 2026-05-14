-- Function to calculate points for an activity
CREATE OR REPLACE FUNCTION public.calculate_activity_points(
  p_type activity_type,
  p_duration_minutes INTEGER,
  p_has_photo BOOLEAN,
  p_pages_read INTEGER DEFAULT 0,
  p_has_active_streak BOOLEAN DEFAULT FALSE
) RETURNS INTEGER AS $$
DECLARE
  base_points NUMERIC := 0;
  total_points NUMERIC := 0;
BEGIN
  -- Validate duration
  IF p_duration_minutes < 15 THEN
    RAISE EXCEPTION 'Sessions under 15 minutes don''t count. Put in the work.';
  END IF;

  -- Base formula
  IF p_type = 'workout' THEN
    base_points := (p_duration_minutes / 10.0) * 10;
  ELSIF p_type = 'reading' THEN
    base_points := ((p_duration_minutes / 10.0) * 8) + ((p_pages_read / 10.0) * 2);
  ELSIF p_type = 'deep_work' THEN
    base_points := (p_duration_minutes / 10.0) * 10;
  END IF;

  total_points := base_points;

  -- Photo bonus (+20%)
  IF p_has_photo THEN
    total_points := total_points + (base_points * 0.20);
  END IF;

  -- Streak bonus (+10%)
  IF p_has_active_streak THEN
    total_points := total_points + (base_points * 0.10);
  END IF;

  RETURN ROUND(total_points)::INTEGER;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to calculate tier based on points
CREATE OR REPLACE FUNCTION public.calculate_tier(p_points INTEGER)
RETURNS tier_level AS $$
BEGIN
  IF p_points >= 20000 THEN RETURN 'legendary';
  ELSIF p_points >= 7500 THEN RETURN 'elite';
  ELSIF p_points >= 2000 THEN RETURN 'dedicated';
  ELSIF p_points >= 500 THEN RETURN 'focused';
  ELSE RETURN 'grinder';
  END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Trigger function to run BEFORE INSERT on activities
CREATE OR REPLACE FUNCTION public.before_activity_insert()
RETURNS trigger AS $$
DECLARE
  v_pages_read INTEGER := 0;
  v_has_active_streak BOOLEAN := FALSE;
  v_user_current_streak INTEGER := 0;
  v_last_activity_date DATE;
  v_current_date DATE := CURRENT_DATE;
BEGIN
  -- Extract pages_read if reading
  IF NEW.type = 'reading' AND NEW.metadata ? 'pages_read' THEN
    v_pages_read := (NEW.metadata->>'pages_read')::INTEGER;
  END IF;

  -- Get user streak info
  SELECT current_streak, last_activity_date 
  INTO v_user_current_streak, v_last_activity_date
  FROM public.users WHERE id = NEW.user_id;

  -- Determine if streak is active (>=7 days implies active 7-day streak for +10% bonus)
  IF v_user_current_streak >= 7 AND (v_last_activity_date >= v_current_date - INTERVAL '1 day') THEN
    v_has_active_streak := TRUE;
  END IF;

  -- Calculate points
  NEW.points_earned := public.calculate_activity_points(
    NEW.type, 
    NEW.duration_minutes, 
    NEW.photo_url IS NOT NULL, 
    v_pages_read, 
    v_has_active_streak
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER calculate_points_before_insert
  BEFORE INSERT ON activities
  FOR EACH ROW EXECUTE PROCEDURE public.before_activity_insert();

-- Trigger function to run AFTER INSERT on activities to update user stats
CREATE OR REPLACE FUNCTION public.after_activity_insert()
RETURNS trigger AS $$
DECLARE
  v_current_date DATE := CURRENT_DATE;
  v_last_activity_date DATE;
  v_current_streak INTEGER;
  v_longest_streak INTEGER;
  v_new_tier tier_level;
  
  v_total_all_time_points INTEGER;
  v_weeks_active NUMERIC;
  v_personal_weekly_avg NUMERIC;
  v_last_7_days_points NUMERIC;
  v_form_ratio NUMERIC;
  v_new_form form_rating;
  
  v_week_start DATE := date_trunc('week', v_current_date)::date;
BEGIN
  -- 1. Get user data
  SELECT last_activity_date, current_streak, longest_streak, total_points
  INTO v_last_activity_date, v_current_streak, v_longest_streak, v_total_all_time_points
  FROM public.users WHERE id = NEW.user_id FOR UPDATE;

  -- 2. Update Streak
  IF v_last_activity_date IS NULL OR v_last_activity_date < (v_current_date - INTERVAL '1 day') THEN
    -- Reset or start streak
    v_current_streak := 1;
  ELSIF v_last_activity_date = (v_current_date - INTERVAL '1 day') THEN
    -- Increment streak
    v_current_streak := v_current_streak + 1;
  END IF;
  
  IF v_current_streak > v_longest_streak THEN
    v_longest_streak := v_current_streak;
  END IF;

  -- 3. Update Points and Tier
  v_total_all_time_points := v_total_all_time_points + NEW.points_earned;
  v_new_tier := public.calculate_tier(v_total_all_time_points);

  -- 4. Calculate Form Rating
  -- Get total points in last 7 days
  SELECT COALESCE(SUM(points_earned), 0)
  INTO v_last_7_days_points
  FROM public.activities
  WHERE user_id = NEW.user_id AND created_at >= (NOW() - INTERVAL '7 days');

  -- Get weeks active (time since first activity)
  SELECT GREATEST(1.0, EXTRACT(DAY FROM (NOW() - MIN(created_at))) / 7.0)
  INTO v_weeks_active
  FROM public.activities
  WHERE user_id = NEW.user_id;

  -- Personal weekly average
  IF v_weeks_active > 0 THEN
    v_personal_weekly_avg := v_total_all_time_points / v_weeks_active;
  ELSE
    v_personal_weekly_avg := 0;
  END IF;

  IF v_personal_weekly_avg > 0 THEN
    v_form_ratio := v_last_7_days_points / v_personal_weekly_avg;
    
    IF v_form_ratio >= 1.50 THEN v_new_form := 'S';
    ELSIF v_form_ratio >= 1.00 THEN v_new_form := 'A';
    ELSIF v_form_ratio >= 0.60 THEN v_new_form := 'B';
    ELSIF v_form_ratio >= 0.20 THEN v_new_form := 'C';
    ELSE v_new_form := 'D';
    END IF;
  ELSE
    v_new_form := 'C'; -- Default for new users
  END IF;

  -- 5. Update user table
  UPDATE public.users SET
    total_points = v_total_all_time_points,
    current_streak = v_current_streak,
    longest_streak = v_longest_streak,
    last_activity_date = v_current_date,
    tier = v_new_tier,
    form_rating = v_new_form
  WHERE id = NEW.user_id;

  -- 6. Upsert Weekly Points
  INSERT INTO public.weekly_points (user_id, week_start_date, points)
  VALUES (NEW.user_id, v_week_start, NEW.points_earned)
  ON CONFLICT (user_id, week_start_date)
  DO UPDATE SET points = public.weekly_points.points + EXCLUDED.points;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_stats_after_insert
  AFTER INSERT ON activities
  FOR EACH ROW EXECUTE PROCEDURE public.after_activity_insert();
