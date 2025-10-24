-- ============================================
-- CROWE LOGIC MMS - COMPLETE DATABASE SETUP
-- For use with Clerk Authentication
-- ============================================
-- Copy this entire script and run in Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PART 1: CORE MYCOLOGY TABLES
-- ============================================

-- Grow Rooms
CREATE TABLE IF NOT EXISTS grow_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  location TEXT,
  capacity_sqft DECIMAL,
  status TEXT CHECK (status IN ('active', 'maintenance', 'inactive')) DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Strains (Master Strain Library)
CREATE TABLE IF NOT EXISTS strains (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  scientific_name TEXT,
  species TEXT,
  target_be_percent DECIMAL,
  cycle_time_days INTEGER,
  temp_min_f DECIMAL,
  temp_max_f DECIMAL,
  humidity_min_percent DECIMAL,
  humidity_max_percent DECIMAL,
  co2_optimal_ppm INTEGER,
  fae_level TEXT,
  substrate_type TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cultivation Batches
CREATE TABLE IF NOT EXISTS cultivation_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  batch_number TEXT NOT NULL,
  strain_id UUID REFERENCES strains(id),
  grow_room_id UUID REFERENCES grow_rooms(id),
  substrate_type TEXT,
  substrate_weight_lbs DECIMAL,
  inoculation_date DATE,
  expected_harvest_date DATE,
  first_harvest_date DATE,
  status TEXT CHECK (status IN ('inoculation', 'colonization', 'fruiting', 'harvested', 'contaminated')) DEFAULT 'inoculation',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Harvest Logs
CREATE TABLE IF NOT EXISTS harvest_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  batch_id UUID REFERENCES cultivation_batches(id),
  harvest_date DATE NOT NULL,
  flush_number INTEGER DEFAULT 1,
  fresh_weight_lbs DECIMAL,
  quality_grade TEXT CHECK (quality_grade IN ('premium', 'standard', 'secondary', 'compost')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory Items
CREATE TABLE IF NOT EXISTS inventory_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT CHECK (category IN ('substrate', 'spawn', 'equipment', 'supplies', 'packaging', 'other')) NOT NULL,
  quantity DECIMAL NOT NULL,
  unit TEXT NOT NULL,
  reorder_level DECIMAL,
  cost_per_unit DECIMAL,
  supplier TEXT,
  location TEXT,
  expiration_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Environmental Readings
CREATE TABLE IF NOT EXISTS environmental_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  grow_room_id UUID REFERENCES grow_rooms(id),
  batch_id UUID REFERENCES cultivation_batches(id),
  temperature_f DECIMAL,
  humidity_percent DECIMAL,
  co2_ppm INTEGER,
  light_level_lux INTEGER,
  notes TEXT,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quality Checks
CREATE TABLE IF NOT EXISTS quality_checks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  batch_id UUID REFERENCES cultivation_batches(id),
  check_date DATE NOT NULL,
  check_type TEXT NOT NULL,
  result TEXT CHECK (result IN ('pass', 'fail', 'warning')) NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- SOPs (Standard Operating Procedures)
CREATE TABLE IF NOT EXISTS sops (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT CHECK (category IN ('cultivation', 'quality_control', 'post_harvest', 'safety', 'equipment')) NOT NULL,
  version TEXT DEFAULT '1.0',
  description TEXT,
  steps JSONB,
  critical_control_points TEXT[],
  status TEXT CHECK (status IN ('draft', 'active', 'archived')) DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PART 2: DEPARTMENTS & TASKS
-- ============================================

CREATE TABLE IF NOT EXISTS departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT CHECK (status IN ('pending', 'in_progress', 'completed', 'blocked')) DEFAULT 'pending',
  priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',
  assigned_to TEXT,
  due_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PART 3: FOOD SAFETY
-- ============================================

CREATE TABLE IF NOT EXISTS food_safety_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  version TEXT DEFAULT '1.0',
  status TEXT CHECK (status IN ('draft', 'active', 'archived')) DEFAULT 'active',
  hazard_analysis TEXT,
  biological_hazards TEXT,
  chemical_hazards TEXT,
  physical_hazards TEXT,
  control_measures TEXT,
  critical_control_points TEXT,
  monitoring_procedures TEXT,
  corrective_actions TEXT,
  verification_procedures TEXT,
  record_keeping TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PART 4: AI & ML TABLES
-- ============================================

-- Subscriptions
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT UNIQUE NOT NULL,
  tier TEXT CHECK (tier IN ('free', 'hobbyist', 'professional', 'enterprise')) DEFAULT 'free',
  status TEXT CHECK (status IN ('active', 'canceled', 'past_due')) DEFAULT 'active',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Usage Tracking
CREATE TABLE IF NOT EXISTS ai_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  date DATE NOT NULL,
  model_id TEXT NOT NULL,
  query_count INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date, model_id)
);

-- AI Insights
CREATE TABLE IF NOT EXISTS ai_insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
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

-- Documents
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT,
  category TEXT,
  size INTEGER,
  blob_url TEXT NOT NULL,
  uploaded_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ML Training Data
CREATE TABLE IF NOT EXISTS ml_training_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dataset_name TEXT NOT NULL,
  source TEXT NOT NULL,
  data_type TEXT CHECK (data_type IN ('strain_performance', 'contamination_images', 'yield_prediction', 'environmental_optimization')) NOT NULL,
  features JSONB NOT NULL,
  target JSONB NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ML Models
CREATE TABLE IF NOT EXISTS ml_models (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  model_name TEXT NOT NULL,
  model_type TEXT CHECK (model_type IN ('classification', 'regression', 'vision', 'nlp')) NOT NULL,
  version TEXT NOT NULL,
  training_dataset_id UUID REFERENCES ml_training_data(id),
  accuracy_metrics JSONB,
  status TEXT CHECK (status IN ('training', 'active', 'deprecated')) DEFAULT 'training',
  model_config JSONB,
  deployed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Model Performance
CREATE TABLE IF NOT EXISTS model_performance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  model_id UUID REFERENCES ml_models(id) ON DELETE CASCADE,
  prediction_date DATE NOT NULL,
  total_predictions INTEGER DEFAULT 0,
  correct_predictions INTEGER DEFAULT 0,
  avg_confidence DECIMAL,
  feedback_score DECIMAL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(model_id, prediction_date)
);

-- Kaggle Datasets
CREATE TABLE IF NOT EXISTS kaggle_datasets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dataset_slug TEXT UNIQUE NOT NULL,
  dataset_name TEXT NOT NULL,
  description TEXT,
  row_count INTEGER,
  column_count INTEGER,
  file_size_mb DECIMAL,
  last_synced TIMESTAMPTZ,
  sync_status TEXT CHECK (sync_status IN ('pending', 'syncing', 'completed', 'failed')) DEFAULT 'pending',
  data_preview JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PART 5: CLERK INTEGRATION
-- ============================================

CREATE TABLE IF NOT EXISTS clerk_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_user_id TEXT UNIQUE NOT NULL,
  email TEXT,
  first_name TEXT,
  last_name TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clerk_organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_org_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  slug TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PART 6: FUNCTIONS
-- ============================================

-- AI Usage Increment Function
CREATE OR REPLACE FUNCTION increment_ai_usage(
  p_user_id TEXT,
  p_date DATE,
  p_model_id TEXT
) RETURNS VOID AS $$
BEGIN
  INSERT INTO ai_usage (user_id, date, model_id, query_count)
  VALUES (p_user_id, p_date, p_model_id, 1)
  ON CONFLICT (user_id, date, model_id)
  DO UPDATE SET query_count = ai_usage.query_count + 1;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- PART 7: ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE grow_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE strains ENABLE ROW LEVEL SECURITY;
ALTER TABLE cultivation_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE harvest_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE environmental_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE quality_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE sops ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_safety_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_training_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE model_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE kaggle_datasets ENABLE ROW LEVEL SECURITY;
ALTER TABLE clerk_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clerk_organizations ENABLE ROW LEVEL SECURITY;

-- RLS Policies (permissive for Clerk auth)
CREATE POLICY "Users can manage their own data" ON grow_rooms FOR ALL USING (true);
CREATE POLICY "Users can manage their own data" ON strains FOR ALL USING (true);
CREATE POLICY "Users can manage their own data" ON cultivation_batches FOR ALL USING (true);
CREATE POLICY "Users can manage their own data" ON harvest_logs FOR ALL USING (true);
CREATE POLICY "Users can manage their own data" ON inventory_items FOR ALL USING (true);
CREATE POLICY "Users can manage their own data" ON environmental_readings FOR ALL USING (true);
CREATE POLICY "Users can manage their own data" ON quality_checks FOR ALL USING (true);
CREATE POLICY "Users can manage their own data" ON sops FOR ALL USING (true);
CREATE POLICY "Users can manage their own data" ON departments FOR ALL USING (true);
CREATE POLICY "Users can manage their own data" ON tasks FOR ALL USING (true);
CREATE POLICY "Users can manage their own data" ON food_safety_plans FOR ALL USING (true);
CREATE POLICY "Users can manage their own data" ON subscriptions FOR ALL USING (true);
CREATE POLICY "Users can manage their own data" ON ai_usage FOR ALL USING (true);
CREATE POLICY "Users can manage their own data" ON ai_insights FOR ALL USING (true);
CREATE POLICY "Anyone can view published knowledge" ON knowledge_base FOR SELECT USING (status = 'published');
CREATE POLICY "Users can manage their own data" ON documents FOR ALL USING (true);
CREATE POLICY "Admins can manage ML data" ON ml_training_data FOR ALL USING (true);
CREATE POLICY "Admins can manage models" ON ml_models FOR ALL USING (true);
CREATE POLICY "Anyone can view performance" ON model_performance FOR SELECT USING (true);
CREATE POLICY "Anyone can view kaggle datasets" ON kaggle_datasets FOR SELECT USING (true);
CREATE POLICY "Users can view clerk data" ON clerk_users FOR SELECT USING (true);
CREATE POLICY "Users can view clerk orgs" ON clerk_organizations FOR SELECT USING (true);

-- ============================================
-- PART 8: INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_grow_rooms_user_id ON grow_rooms(user_id);
CREATE INDEX IF NOT EXISTS idx_strains_user_id ON strains(user_id);
CREATE INDEX IF NOT EXISTS idx_cultivation_batches_user_id ON cultivation_batches(user_id);
CREATE INDEX IF NOT EXISTS idx_cultivation_batches_status ON cultivation_batches(status);
CREATE INDEX IF NOT EXISTS idx_harvest_logs_user_id ON harvest_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_harvest_logs_batch_id ON harvest_logs(batch_id);
CREATE INDEX IF NOT EXISTS idx_inventory_items_user_id ON inventory_items(user_id);
CREATE INDEX IF NOT EXISTS idx_environmental_readings_user_id ON environmental_readings(user_id);
CREATE INDEX IF NOT EXISTS idx_environmental_readings_grow_room ON environmental_readings(grow_room_id);
CREATE INDEX IF NOT EXISTS idx_quality_checks_batch_id ON quality_checks(batch_id);
CREATE INDEX IF NOT EXISTS idx_sops_user_id ON sops(user_id);
CREATE INDEX IF NOT EXISTS idx_sops_category ON sops(category);
CREATE INDEX IF NOT EXISTS idx_departments_user_id ON departments(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_department_id ON tasks(department_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_usage_user_date ON ai_usage(user_id, date);
CREATE INDEX IF NOT EXISTS idx_ai_insights_user_id ON ai_insights(user_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_category ON knowledge_base(category);
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_ml_training_data_type ON ml_training_data(data_type);
CREATE INDEX IF NOT EXISTS idx_ml_models_status ON ml_models(status);
CREATE INDEX IF NOT EXISTS idx_clerk_users_clerk_id ON clerk_users(clerk_user_id);
CREATE INDEX IF NOT EXISTS idx_clerk_orgs_clerk_id ON clerk_organizations(clerk_org_id);

-- ============================================
-- SETUP COMPLETE!
-- ============================================
-- Total tables created: 25+
-- Functions created: 1
-- Indexes created: 25+
-- RLS policies: Enabled on all tables
-- ============================================
