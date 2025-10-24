"""
Quick test to load your Kaggle dataset
Run: python test_kaggle.py
"""

# Install dependencies if needed
try:
    from kagglehub import dataset_load
    import pandas as pd
except ImportError:
    print("Installing kagglehub...")
    import os
    os.system("pip install kagglehub pandas")
    from kagglehub import dataset_load
    import pandas as pd

# Load your dataset using the new API
print("Loading crowelogic/crowelogicdata from Kaggle...")
print("This may take a moment on first run...\n")

# Option 1: If you have a specific CSV file in your dataset
try:
    df = dataset_load(
        adapter="kaggle",
        handle="crowelogic/crowelogicdata",
        path="data.csv",  # Replace with your actual CSV filename
        pandas_kwargs={"dtype": str}
    )
except Exception as e:
    print(f"Note: Specify the actual file path in your dataset")
    print(f"Error: {e}\n")
    
    # Option 2: Download the dataset and list files
    print("Downloading dataset to inspect files...")
    import kagglehub
    path = kagglehub.dataset_download("crowelogic/crowelogicdata")
    print(f"Dataset downloaded to: {path}")
    
    # List files in the dataset
    import os
    print("\nFiles in dataset:")
    for root, dirs, files in os.walk(path):
        for file in files:
            print(f"  - {os.path.join(root, file)}")
    
    print("\nUpdate the 'path' parameter in test_kaggle.py with one of these files")
    exit(0)

# Display info
print("✅ Dataset loaded successfully!\n")
print(f"Shape: {df.shape[0]} rows × {df.shape[1]} columns")
print(f"\nColumns: {df.columns.tolist()}\n")
print("First 5 records:")
print(df.head())
print("\nData types:")
print(df.dtypes)
print("\nMissing values:")
print(df.isnull().sum())
print("\n✅ All done! Your data is ready to use.")
