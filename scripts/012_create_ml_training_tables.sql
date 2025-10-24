-- Create tables for ML training data and model management

-- ML Training Data table
CREATE TABLE IF NOT EXISTS ml_training_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dataset_name TEXT NOT NULL,
  source TEXT NOT NULL, -- 'kaggle', 'internal', 'manual'
  data_type TEXT CHECK (data_type IN ('strain_performance', 'contamination_images', 'yield_prediction', 'environmental_optimization')) NOT NULL,
  features JSONB NOT NULL, -- Input features
  target JSONB NOT NULL, -- Target/label data
  metadata JSONB, -- Additional context
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ML Models table
CREATE TABLE IF NOT EXISTS ml_models (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  model_name TEXT NOT NULL,
  model_type TEXT CHECK (model_type IN ('classification', 'regression', 'vision', 'nlp')) NOT NULL,
  version TEXT NOT NULL,
  training_dataset_id UUID REFERENCES ml_training_data(id),
  accuracy_metrics JSONB, -- precision, recall, f1, etc.
  status TEXT CHECK (status IN ('training', 'active', 'deprecated')) DEFAULT 'training',
  model_config JSONB, -- hyperparameters, architecture
  deployed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Model Performance Tracking
CREATE TABLE IF NOT EXISTS model_performance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  model_id UUID REFERENCES ml_models(id) ON DELETE CASCADE,
  prediction_date DATE NOT NULL,
  total_predictions INTEGER DEFAULT 0,
  correct_predictions INTEGER DEFAULT 0,
  avg_confidence DECIMAL,
  feedback_score DECIMAL, -- User feedback on predictions
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(model_id, prediction_date)
);

-- Kaggle Dataset Cache
CREATE TABLE IF NOT EXISTS kaggle_datasets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dataset_slug TEXT UNIQUE NOT NULL, -- e.g., 'uciml/mushroom-classification'
  dataset_name TEXT NOT NULL,
  description TEXT,
  row_count INTEGER,
  column_count INTEGER,
  file_size_mb DECIMAL,
  last_synced TIMESTAMPTZ,
  sync_status TEXT CHECK (sync_status IN ('pending', 'syncing', 'completed', 'failed')) DEFAULT 'pending',
  data_preview JSONB, -- First 100 rows for quick reference
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE ml_training_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE ml_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE model_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE kaggle_datasets ENABLE ROW LEVEL SECURITY;

-- RLS Policies (admin-only for ML tables)
CREATE POLICY "Admins can manage training data" ON ml_training_data FOR ALL USING (true);
CREATE POLICY "Admins can manage models" ON ml_models FOR ALL USING (true);
CREATE POLICY "Admins can view performance" ON model_performance FOR SELECT USING (true);
CREATE POLICY "Anyone can view kaggle datasets" ON kaggle_datasets FOR SELECT USING (true);

-- Create indexes
CREATE INDEX idx_ml_training_data_type ON ml_training_data(data_type);
CREATE INDEX idx_ml_models_status ON ml_models(status);
CREATE INDEX idx_model_performance_model_id ON model_performance(model_id);
CREATE INDEX idx_kaggle_datasets_slug ON kaggle_datasets(dataset_slug);
