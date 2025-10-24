"""
Kaggle Dataset Loader for Crowe Logic MMS
Loads data from Kaggle and syncs to Supabase
"""

import os
from typing import Optional
import pandas as pd
from supabase import create_client, Client

# Install dependencies:
# pip install kagglehub pandas supabase

try:
    import kagglehub
    from kagglehub import KaggleDatasetAdapter
except ImportError:
    print("Installing kagglehub...")
    os.system("pip install kagglehub[pandas-datasets]")
    import kagglehub
    from kagglehub import KaggleDatasetAdapter


class CroweLogicKaggleLoader:
    """Load Kaggle datasets into Crowe Logic MMS"""
    
    def __init__(self, supabase_url: str, supabase_key: str):
        self.supabase: Client = create_client(supabase_url, supabase_key)
        
    def load_crowelogic_dataset(self, file_path: str = "") -> pd.DataFrame:
        """
        Load the Crowe Logic dataset from Kaggle
        
        Args:
            file_path: Specific file to load (empty for all files)
            
        Returns:
            DataFrame with the loaded data
        """
        print("Loading Crowe Logic dataset from Kaggle...")
        
        df = kagglehub.load_dataset(
            KaggleDatasetAdapter.PANDAS,
            "crowelogic/crowelogicdata",
            file_path
        )
        
        print(f"Loaded {len(df)} records")
        print(f"Columns: {list(df.columns)}")
        print("\nFirst 5 records:")
        print(df.head())
        
        return df
    
    def sync_to_ml_training_data(self, df: pd.DataFrame, data_type: str = "strain_performance"):
        """
        Sync DataFrame to ml_training_data table
        
        Args:
            df: DataFrame to sync
            data_type: Type of data (strain_performance, contamination_images, etc.)
        """
        print(f"\nSyncing {len(df)} records to Supabase...")
        
        records = []
        for idx, row in df.iterrows():
            # Convert row to features and target
            record = {
                "dataset_name": "crowelogic/crowelogicdata",
                "source": "kaggle",
                "data_type": data_type,
                "features": row.to_dict(),
                "target": {},  # You'll need to specify target based on your data
                "metadata": {
                    "row_index": idx,
                    "loaded_at": pd.Timestamp.now().isoformat()
                }
            }
            records.append(record)
        
        # Batch insert
        batch_size = 100
        for i in range(0, len(records), batch_size):
            batch = records[i:i + batch_size]
            result = self.supabase.table("ml_training_data").insert(batch).execute()
            print(f"Inserted batch {i//batch_size + 1}/{(len(records)-1)//batch_size + 1}")
        
        print(f"✅ Successfully synced {len(records)} records!")
        
    def update_kaggle_dataset_metadata(self, df: pd.DataFrame):
        """Update kaggle_datasets table with metadata"""
        
        metadata = {
            "dataset_slug": "crowelogic/crowelogicdata",
            "dataset_name": "Crowe Logic Data",
            "description": "Crowe Logic mycology cultivation data",
            "row_count": len(df),
            "column_count": len(df.columns),
            "file_size_mb": df.memory_usage(deep=True).sum() / 1024 / 1024,
            "last_synced": pd.Timestamp.now().isoformat(),
            "sync_status": "completed",
            "data_preview": {
                "columns": list(df.columns),
                "sample": df.head(10).to_dict(orient="records")
            }
        }
        
        result = self.supabase.table("kaggle_datasets").upsert(metadata).execute()
        print("✅ Updated dataset metadata")


def main():
    """Main execution"""
    
    # Get environment variables
    SUPABASE_URL = os.getenv("SUPABASE_URL")
    SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
    
    if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
        print("❌ Error: Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables")
        print("\nExample:")
        print('export SUPABASE_URL="https://your-project.supabase.co"')
        print('export SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"')
        return
    
    # Initialize loader
    loader = CroweLogicKaggleLoader(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    
    # Load dataset
    df = loader.load_crowelogic_dataset()
    
    # Sync to database
    loader.sync_to_ml_training_data(df, data_type="strain_performance")
    
    # Update metadata
    loader.update_kaggle_dataset_metadata(df)
    
    print("\n✅ All done! Your Kaggle data is now in Supabase.")


if __name__ == "__main__":
    main()
