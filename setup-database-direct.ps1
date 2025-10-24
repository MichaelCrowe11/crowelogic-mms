# Direct Database Setup via Supabase SQL API
# This uses the proper Supabase SQL execution endpoint

Write-Host "🚀 Starting database setup (Direct SQL)..." -ForegroundColor Cyan
Write-Host ""

# Load environment variables
if (Test-Path ".env.local") {
    Write-Host "📖 Loading environment variables..." -ForegroundColor Yellow
    Get-Content ".env.local" | ForEach-Object {
        if ($_ -match '^([^=]+)=(.*)$') {
            $name = $matches[1]
            $value = $matches[2].Trim('"')
            [Environment]::SetEnvironmentVariable($name, $value, "Process")
        }
    }
} else {
    Write-Host "❌ Error: .env.local not found" -ForegroundColor Red
    Write-Host "Run: npx vercel env pull .env.local --yes" -ForegroundColor Yellow
    exit 1
}

# Get Supabase credentials
$SUPABASE_URL = $env:NEXT_PUBLIC_SUPABASE_URL
if (-not $SUPABASE_URL) { $SUPABASE_URL = $env:POSTGRE_NEXT_PUBLIC_SUPABASE_URL }

$SUPABASE_KEY = $env:SUPABASE_SERVICE_ROLE_KEY
if (-not $SUPABASE_KEY) { $SUPABASE_KEY = $env:POSTGRE_SUPABASE_SERVICE_ROLE_KEY }

if (-not $SUPABASE_URL -or -not $SUPABASE_KEY) {
    Write-Host "❌ Error: Missing Supabase credentials" -ForegroundColor Red
    exit 1
}

# Extract project ref from URL
$SUPABASE_URL -match 'https://([^.]+)\.supabase\.co' | Out-Null
$PROJECT_REF = $matches[1]

Write-Host "✅ Environment loaded" -ForegroundColor Green
Write-Host "   Project: $PROJECT_REF" -ForegroundColor Cyan
Write-Host ""

# Read SQL file
$sqlPath = "scripts\COMPLETE_SETUP.sql"
if (-not (Test-Path $sqlPath)) {
    Write-Host "❌ Error: $sqlPath not found" -ForegroundColor Red
    exit 1
}

Write-Host "📖 Reading SQL script..." -ForegroundColor Yellow
$sql = Get-Content $sqlPath -Raw
$sql = $sql.Trim()

if ($sql.Length -eq 0) {
    Write-Host "❌ Error: SQL script is empty" -ForegroundColor Red
    exit 1
}

Write-Host "✅ SQL script loaded: $($sql.Length) characters" -ForegroundColor Green
Write-Host ""

# Execute via Supabase SQL API
Write-Host "⚙️  Executing SQL via Supabase API..." -ForegroundColor Yellow
Write-Host ""

try {
    $headers = @{
        "Content-Type" = "application/json"
        "apikey" = $SUPABASE_KEY
        "Authorization" = "Bearer $SUPABASE_KEY"
    }
    
    $body = @{
        query = $sql
    } | ConvertTo-Json -Depth 10
    
    # Use the database REST API endpoint
    $apiUrl = "$SUPABASE_URL/rest/v1/"
    
    Write-Host "📡 Sending SQL to Supabase..." -ForegroundColor Cyan
    
    # Try using pg_query if available
    $response = Invoke-RestMethod `
        -Uri "$apiUrl" `
        -Method Post `
        -Headers $headers `
        -Body $body `
        -ErrorAction Stop
    
    Write-Host "✅ SQL executed successfully!" -ForegroundColor Green
    
} catch {
    Write-Host "⚠️  REST API method not available" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "📋 Please run the SQL manually:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Open Supabase Dashboard: https://supabase.com/dashboard/project/$PROJECT_REF/sql" -ForegroundColor White
    Write-Host "2. Copy the contents of: scripts\COMPLETE_SETUP.sql" -ForegroundColor White
    Write-Host "3. Paste into the SQL Editor" -ForegroundColor White
    Write-Host "4. Click 'Run'" -ForegroundColor White
    Write-Host ""
    Write-Host "Or use Supabase CLI:" -ForegroundColor Cyan
    Write-Host "   supabase db push --db-url `"$SUPABASE_URL`"" -ForegroundColor White
    Write-Host ""
    
    # Save SQL to a temp file for easy copying
    $tempSql = "temp_setup.sql"
    $sql | Out-File -FilePath $tempSql -Encoding UTF8
    Write-Host "✅ SQL saved to: $tempSql (ready to copy)" -ForegroundColor Green
    
    exit 1
}

Write-Host ""
Write-Host ("=" * 60) -ForegroundColor Cyan
Write-Host "✅ Database setup complete!" -ForegroundColor Green
Write-Host ("=" * 60) -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Visit: https://crowelogicmms-1q.vercel.app" -ForegroundColor White
Write-Host "  2. Sign up with Clerk" -ForegroundColor White
Write-Host "  3. Access your dashboard" -ForegroundColor White
Write-Host "  4. Start using the app!" -ForegroundColor White
Write-Host ""
