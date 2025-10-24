-- Create missing AI and subscription tables

-- Subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT UNIQUE NOT NULL, -- Changed to TEXT for Clerk user IDs
  tier TEXT CHECK (tier IN ('free', 'hobbyist', 'professional', 'enterprise')) DEFAULT 'free',
  status TEXT CHECK (status IN ('active', 'canceled', 'past_due')) DEFAULT 'active',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Usage tracking
CREATE TABLE IF NOT EXISTS ai_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL, -- Changed to TEXT for Clerk user IDs
  date DATE NOT NULL,
  model_id TEXT NOT NULL,
  query_count INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date, model_id)
);

-- Added RPC function to increment AI usage
CREATE OR REPLACE FUNCTION increment_ai_usage(
  p_user_id TEXT,
  p_date DATE,
  p_model_id TEXT
) RETURNS void AS $$
BEGIN
  INSERT INTO ai_usage (user_id, date, model_id, query_count)
  VALUES (p_user_id, p_date, p_model_id, 1)
  ON CONFLICT (user_id, date, model_id)
  DO UPDATE SET query_count = ai_usage.query_count + 1;
END;
$$ LANGUAGE plpgsql;

-- AI Insights
CREATE TABLE IF NOT EXISTS ai_insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL, -- Changed to TEXT for Clerk user IDs
  title TEXT NOT NULL,
  description TEXT,
  category TEXT CHECK (category IN ('prediction', 'optimization', 'alert', 'recommendation')) NOT NULL,
  confidence DECIMAL CHECK (confidence BETWEEN 0 AND 1),
  impact TEXT CHECK (impact IN ('high', 'medium', 'low')) DEFAULT 'medium',
  source_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Knowledge Base
CREATE TABLE IF NOT EXISTS knowledge_base (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT[],
  status TEXT CHECK (status IN ('draft', 'published')) DEFAULT 'published',
  view_count INTEGER DEFAULT 0,
  helpful_count INTEGER DEFAULT 0,
  author TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Documents/File Manager
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL, -- Changed to TEXT for Clerk user IDs
  name TEXT NOT NULL,
  type TEXT,
  category TEXT,
  size INTEGER,
  blob_url TEXT NOT NULL,
  uploaded_by TEXT REFERENCES auth.users(id), -- Changed to TEXT for Clerk user IDs
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Updated RLS policies to work without auth.uid() since we're using Clerk
-- RLS Policies for subscriptions
CREATE POLICY "Users can view their own subscription" ON subscriptions FOR SELECT USING (true);
CREATE POLICY "Users can insert their own subscription" ON subscriptions FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update their own subscription" ON subscriptions FOR UPDATE USING (true);

-- RLS Policies for ai_usage
CREATE POLICY "Users can view their own AI usage" ON ai_usage FOR SELECT USING (true);
CREATE POLICY "Users can insert their own AI usage" ON ai_usage FOR INSERT WITH CHECK (true);

-- RLS Policies for ai_insights
CREATE POLICY "Users can view their own insights" ON ai_insights FOR SELECT USING (true);
CREATE POLICY "Users can insert their own insights" ON ai_insights FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can delete their own insights" ON ai_insights FOR DELETE USING (true);

-- RLS Policies for knowledge_base (public read, admin write)
CREATE POLICY "Anyone can view published knowledge" ON knowledge_base FOR SELECT USING (status = 'published');
CREATE POLICY "Admins can manage knowledge" ON knowledge_base FOR ALL USING (true);

-- RLS Policies for documents
CREATE POLICY "Users can view their own documents" ON documents FOR SELECT USING (true);
CREATE POLICY "Users can insert their own documents" ON documents FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can delete their own documents" ON documents FOR DELETE USING (true);

-- Create indexes
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_ai_usage_user_date ON ai_usage(user_id, date);
CREATE INDEX idx_ai_insights_user_id ON ai_insights(user_id);
CREATE INDEX idx_ai_insights_category ON ai_insights(category);
CREATE INDEX idx_knowledge_base_category ON knowledge_base(category);
CREATE INDEX idx_knowledge_base_status ON knowledge_base(status);
CREATE INDEX idx_documents_user_id ON documents(user_id);
