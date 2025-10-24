# Environment Variable Mapping Helper
# Maps POSTGRE_* variables to standard names
# Run before database setup: .\setup-env.ps1

Write-Host "🔧 Setting up environment variables..." -ForegroundColor Cyan
Write-Host ""

# Pull latest from Vercel
Write-Host "📥 Pulling environment variables from Vercel..." -ForegroundColor Yellow
npx vercel env pull .env.local --yes

if (-not (Test-Path ".env.local")) {
    Write-Host "❌ Error: Failed to pull .env.local" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Environment variables pulled" -ForegroundColor Green
Write-Host ""

# Read and map variables
Write-Host "🔄 Mapping POSTGRE_* variables..." -ForegroundColor Yellow

$envContent = Get-Content ".env.local"
$mappings = @{}

foreach ($line in $envContent) {
    if ($line -match '^POSTGRE_(.+)=(.*)$') {
        $standardName = $matches[1]
        $value = $matches[2].Trim('"')
        $mappings[$standardName] = $value
        
        # Set in current process
        [Environment]::SetEnvironmentVariable($standardName, $value, "Process")
        
        Write-Host "  ✓ $standardName" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "✅ Environment ready!" -ForegroundColor Green
Write-Host ""
Write-Host "Mapped variables:" -ForegroundColor Cyan
Write-Host "  NEXT_PUBLIC_SUPABASE_URL: $($env:NEXT_PUBLIC_SUPABASE_URL -ne $null)" -ForegroundColor White
Write-Host "  SUPABASE_SERVICE_ROLE_KEY: $($env:SUPABASE_SERVICE_ROLE_KEY -ne $null)" -ForegroundColor White
Write-Host "  NEXT_PUBLIC_SUPABASE_ANON_KEY: $($env:NEXT_PUBLIC_SUPABASE_ANON_KEY -ne $null)" -ForegroundColor White
Write-Host ""
Write-Host "Now run: .\setup-database.ps1" -ForegroundColor Cyan
