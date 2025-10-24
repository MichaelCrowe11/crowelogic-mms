-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create user_roles table for role-based access control
CREATE TABLE IF NOT EXISTS user_roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'manager', 'operator', 'viewer')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Create grow_rooms table
CREATE TABLE IF NOT EXISTS grow_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  location TEXT,
  capacity_sqft DECIMAL,
  status TEXT CHECK (status IN ('active', 'maintenance', 'inactive')) DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create strains table (Master Strain Library)
CREATE TABLE IF NOT EXISTS strains (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cl_code TEXT UNIQUE NOT NULL, -- e.g., CL-LM-001
  common_name TEXT NOT NULL,
  scientific_name TEXT,
  species TEXT,
  target_be_percent DECIMAL,
  optimal_temp_f DECIMAL,
  optimal_humidity_percent DECIMAL,
  optimal_co2_ppm INTEGER,
  light_requirements TEXT,
  substrate_recipe TEXT,
  colonization_days INTEGER,
  fruiting_days INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create cultivation_batches table
CREATE TABLE IF NOT EXISTS cultivation_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  batch_number TEXT UNIQUE NOT NULL,
  strain_id UUID REFERENCES strains(id) ON DELETE SET NULL,
  grow_room_id UUID REFERENCES grow_rooms(id) ON DELETE SET NULL,
  substrate_type TEXT,
  substrate_weight_lbs DECIMAL,
  inoculation_date DATE,
  colonization_date DATE,
  fruiting_date DATE,
  harvest_date DATE,
  status TEXT CHECK (status IN ('inoculation', 'colonization', 'fruiting', 'harvested', 'contaminated')) DEFAULT 'inoculation',
  sterilization_temp_psi DECIMAL,
  sterilization_duration_hours DECIMAL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create inventory_items table
CREATE TABLE IF NOT EXISTS inventory_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  category TEXT CHECK (category IN ('substrate', 'spawn', 'supplies', 'packaging', 'equipment')) NOT NULL,
  quantity DECIMAL NOT NULL DEFAULT 0,
  unit TEXT NOT NULL,
  reorder_level DECIMAL,
  cost_per_unit DECIMAL,
  supplier TEXT,
  storage_location TEXT,
  last_restocked DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create environmental_readings table
CREATE TABLE IF NOT EXISTS environmental_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  grow_room_id UUID REFERENCES grow_rooms(id) ON DELETE CASCADE,
  temperature_f DECIMAL,
  humidity_percent DECIMAL,
  co2_ppm INTEGER,
  light_level_lux INTEGER,
  recorded_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT
);

-- Create harvest_logs table
CREATE TABLE IF NOT EXISTS harvest_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  batch_id UUID REFERENCES cultivation_batches(id) ON DELETE CASCADE,
  harvest_date DATE NOT NULL,
  flush_number INTEGER DEFAULT 1,
  fresh_weight_lbs DECIMAL,
  quality_grade TEXT CHECK (quality_grade IN ('A+', 'A', 'B', 'C')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create sops table (SOP Master Library)
CREATE TABLE IF NOT EXISTS sops (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sop_code TEXT UNIQUE NOT NULL, -- e.g., SOP-CL-LM-001
  title TEXT NOT NULL,
  strain_id UUID REFERENCES strains(id) ON DELETE SET NULL,
  category TEXT CHECK (category IN ('cultivation', 'sterilization', 'inoculation', 'fruiting', 'harvest', 'quality_control', 'safety')) NOT NULL,
  version TEXT NOT NULL DEFAULT '1.0',
  content TEXT NOT NULL,
  substrate_recipe TEXT,
  sterilization_protocol TEXT,
  environmental_parameters JSONB,
  critical_control_points TEXT,
  status TEXT CHECK (status IN ('draft', 'active', 'archived')) DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create quality_control table
CREATE TABLE IF NOT EXISTS quality_control (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  batch_id UUID REFERENCES cultivation_batches(id) ON DELETE CASCADE,
  inspection_date DATE NOT NULL,
  grade TEXT CHECK (grade IN ('A+', 'A', 'B', 'C')) NOT NULL,
  cap_diameter_inches DECIMAL,
  stem_length_inches DECIMAL,
  color_uniformity INTEGER CHECK (color_uniformity BETWEEN 1 AND 5),
  texture_quality INTEGER CHECK (texture_quality BETWEEN 1 AND 5),
  defects TEXT,
  photo_url TEXT,
  inspector_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create kpi_metrics table (Command Center)
CREATE TABLE IF NOT EXISTS kpi_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  period TEXT CHECK (period IN ('daily', 'weekly', 'monthly')) NOT NULL,
  recorded_date DATE NOT NULL,
  be_improvement_percent DECIMAL,
  revenue_growth_percent DECIMAL,
  csat_score DECIMAL CHECK (csat_score BETWEEN 0 AND 5),
  total_production_lbs DECIMAL,
  premium_grade_percent DECIMAL,
  inventory_turns DECIMAL,
  order_accuracy_percent DECIMAL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, period, recorded_date)
);

-- Enable Row Level Security on all tables
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE grow_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE strains ENABLE ROW LEVEL SECURITY;
ALTER TABLE cultivation_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE environmental_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE harvest_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE sops ENABLE ROW LEVEL SECURITY;
ALTER TABLE quality_control ENABLE ROW LEVEL SECURITY;
ALTER TABLE kpi_metrics ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user_roles
CREATE POLICY "Users can view their own role" ON user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own role" ON user_roles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for grow_rooms
CREATE POLICY "Users can view their own grow rooms" ON grow_rooms FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own grow rooms" ON grow_rooms FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own grow rooms" ON grow_rooms FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own grow rooms" ON grow_rooms FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for strains
CREATE POLICY "Users can view their own strains" ON strains FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own strains" ON strains FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own strains" ON strains FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own strains" ON strains FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for cultivation_batches
CREATE POLICY "Users can view their own batches" ON cultivation_batches FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own batches" ON cultivation_batches FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own batches" ON cultivation_batches FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own batches" ON cultivation_batches FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for inventory_items
CREATE POLICY "Users can view their own inventory" ON inventory_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own inventory" ON inventory_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own inventory" ON inventory_items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own inventory" ON inventory_items FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for environmental_readings
CREATE POLICY "Users can view their own readings" ON environmental_readings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own readings" ON environmental_readings FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for harvest_logs
CREATE POLICY "Users can view their own harvests" ON harvest_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own harvests" ON harvest_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own harvests" ON harvest_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own harvests" ON harvest_logs FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for sops
CREATE POLICY "Users can view their own SOPs" ON sops FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own SOPs" ON sops FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own SOPs" ON sops FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own SOPs" ON sops FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for quality_control
CREATE POLICY "Users can view their own QC records" ON quality_control FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own QC records" ON quality_control FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own QC records" ON quality_control FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own QC records" ON quality_control FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for kpi_metrics
CREATE POLICY "Users can view their own KPIs" ON kpi_metrics FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own KPIs" ON kpi_metrics FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own KPIs" ON kpi_metrics FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own KPIs" ON kpi_metrics FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX idx_grow_rooms_user_id ON grow_rooms(user_id);
CREATE INDEX idx_strains_user_id ON strains(user_id);
CREATE INDEX idx_cultivation_batches_user_id ON cultivation_batches(user_id);
CREATE INDEX idx_cultivation_batches_status ON cultivation_batches(status);
CREATE INDEX idx_inventory_items_user_id ON inventory_items(user_id);
CREATE INDEX idx_environmental_readings_user_id ON environmental_readings(user_id);
CREATE INDEX idx_environmental_readings_grow_room ON environmental_readings(grow_room_id);
CREATE INDEX idx_harvest_logs_user_id ON harvest_logs(user_id);
CREATE INDEX idx_sops_user_id ON sops(user_id);
CREATE INDEX idx_quality_control_user_id ON quality_control(user_id);
CREATE INDEX idx_kpi_metrics_user_id ON kpi_metrics(user_id);
