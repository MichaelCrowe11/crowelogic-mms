-- Create departments table for organizational structure
CREATE TABLE IF NOT EXISTS departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create tasks table for department task management
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',
  status TEXT CHECK (status IN ('pending', 'in_progress', 'completed', 'blocked')) DEFAULT 'pending',
  assigned_to TEXT,
  due_date DATE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create food_safety_plans table
CREATE TABLE IF NOT EXISTS food_safety_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  version TEXT DEFAULT '1.0',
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
  status TEXT CHECK (status IN ('draft', 'active', 'archived')) DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_safety_plans ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for departments
CREATE POLICY "Users can view their own departments" ON departments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own departments" ON departments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own departments" ON departments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own departments" ON departments FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for tasks
CREATE POLICY "Users can view their own tasks" ON tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own tasks" ON tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own tasks" ON tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own tasks" ON tasks FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for food_safety_plans
CREATE POLICY "Users can view their own food safety plans" ON food_safety_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own food safety plans" ON food_safety_plans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own food safety plans" ON food_safety_plans FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own food safety plans" ON food_safety_plans FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX idx_departments_user_id ON departments(user_id);
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_department_id ON tasks(department_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_food_safety_plans_user_id ON food_safety_plans(user_id);
