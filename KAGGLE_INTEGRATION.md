# Kaggle Dataset Integration

## Quick Start

### 1. Install Dependencies

```bash
pip install kagglehub[pandas-datasets] supabase pandas
```

### 2. Set Environment Variables

```bash
export SUPABASE_URL="https://your-project.supabase.co"
export SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

Or on Windows:
```powershell
$env:SUPABASE_URL="https://your-project.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

### 3. Run the Loader

```bash
python scripts/kaggle_loader.py
```

## What It Does

1. **Loads your Kaggle dataset** (`crowelogic/crowelogicdata`)
2. **Syncs to Supabase** `ml_training_data` table
3. **Updates metadata** in `kaggle_datasets` table
4. **Ready for ML training** and AI features

## Manual Loading (Quick Test)

```python
import kagglehub
from kagglehub import KaggleDatasetAdapter

# Load your dataset
df = kagglehub.load_dataset(
    KaggleDatasetAdapter.PANDAS,
    "crowelogic/crowelogicdata",
    ""  # Leave empty to load all files
)

print("First 5 records:", df.head())
print("Shape:", df.shape)
print("Columns:", df.columns.tolist())
```

## API Integration

Your app already has a Kaggle sync endpoint:

```bash
POST /api/ai/kaggle/sync-dataset
{
  "datasetSlug": "crowelogic/crowelogicdata"
}
```

## Database Tables

### ml_training_data
Stores the actual training data:
```sql
- dataset_name: "crowelogic/crowelogicdata"
- source: "kaggle"
- data_type: "strain_performance" | "contamination_images" | etc.
- features: JSONB (your data columns)
- target: JSONB (prediction target)
- metadata: JSONB (additional info)
```

### kaggle_datasets
Stores dataset metadata:
```sql
- dataset_slug: "crowelogic/crowelogicdata"
- dataset_name: "Crowe Logic Data"
- row_count: number of records
- column_count: number of columns
- sync_status: "completed" | "syncing" | "failed"
- data_preview: JSONB (sample data)
```

## Use Cases

### 1. Train ML Models
```python
from scripts.kaggle_loader import CroweLogicKaggleLoader

loader = CroweLogicKaggleLoader(supabase_url, supabase_key)
df = loader.load_crowelogic_dataset()

# Your ML training code here
# model.fit(df[features], df[target])
```

### 2. Populate Knowledge Base
Use the data to enhance AI assistant responses with real cultivation data.

### 3. Yield Prediction
Train models on historical yield data to predict future harvests.

### 4. Contamination Detection
If your dataset includes contamination images, train vision models.

## Data Types Supported

- `strain_performance` - Strain characteristics and yields
- `contamination_images` - Images of contaminated batches
- `yield_prediction` - Historical yield data
- `environmental_optimization` - Environmental conditions and outcomes

## Troubleshooting

### Kaggle Authentication
If you get authentication errors:
```bash
kaggle config set -n username -v YOUR_USERNAME
kaggle config set -n key -v YOUR_API_KEY
```

Get your API key from: https://www.kaggle.com/settings/account

### Supabase Connection
Make sure your service role key has permission to insert into:
- `ml_training_data`
- `kaggle_datasets`

### Large Datasets
For datasets > 100MB, consider:
- Batch processing
- Streaming inserts
- Data sampling

## Next Steps

1. ✅ Load your Kaggle dataset
2. ✅ Sync to Supabase
3. 🔄 Train ML models
4. 🔄 Integrate predictions into dashboard
5. 🔄 Use for AI assistant context

## Example: Complete Workflow

```python
from scripts.kaggle_loader import CroweLogicKaggleLoader
import os

# Setup
loader = CroweLogicKaggleLoader(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_SERVICE_ROLE_KEY")
)

# Load data
df = loader.load_crowelogic_dataset()

# Analyze
print(f"Dataset shape: {df.shape}")
print(f"Columns: {df.columns.tolist()}")
print(f"Missing values: {df.isnull().sum()}")

# Sync to database
loader.sync_to_ml_training_data(df, data_type="strain_performance")
loader.update_kaggle_dataset_metadata(df)

print("✅ Ready for ML training!")
```

## Integration with AI Features

Once synced, your AI features can use this data:

- **Chat Assistant**: Query training data for insights
- **Yield Prediction**: Use historical data for predictions
- **Strain Recommendations**: Match conditions to best strains
- **Contamination Detection**: Compare against known patterns

Your data is now part of the AI-powered system! 🚀
