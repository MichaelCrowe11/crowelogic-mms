-- Create function to increment AI usage atomically
CREATE OR REPLACE FUNCTION increment_ai_usage(
  p_user_id TEXT, -- Changed from UUID to TEXT for Clerk user IDs
  p_date DATE,
  p_model_id TEXT
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO ai_usage (user_id, date, model_id, query_count)
  VALUES (p_user_id, p_date, p_model_id, 1)
  ON CONFLICT (user_id, date)
  DO UPDATE SET 
    query_count = ai_usage.query_count + 1,
    model_id = p_model_id;
END;
$$ LANGUAGE plpgsql;
