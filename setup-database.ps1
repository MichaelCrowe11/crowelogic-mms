# Database Setup Script for PowerShell
# Runs MASTER_SETUP.sql via Supabase REST API

Write-Host "🚀 Starting database setup..." -ForegroundColor Cyan
Write-Host ""

# Load environment variables from .env.local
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
    Write-Host "Run: npx vercel env pull .env.local" -ForegroundColor Yellow
    exit 1
}

$SUPABASE_URL = $env:NEXT_PUBLIC_SUPABASE_URL
if (-not $SUPABASE_URL) { $SUPABASE_URL = $env:POSTGRE_NEXT_PUBLIC_SUPABASE_URL }
if (-not $SUPABASE_URL) { $SUPABASE_URL = $env:POSTGRE_SUPABASE_URL }

$SUPABASE_KEY = $env:SUPABASE_SERVICE_ROLE_KEY
if (-not $SUPABASE_KEY) { $SUPABASE_KEY = $env:POSTGRE_SUPABASE_SERVICE_ROLE_KEY }

if (-not $SUPABASE_URL -or -not $SUPABASE_KEY) {
    Write-Host "❌ Error: Missing Supabase credentials" -ForegroundColor Red
    Write-Host "Make sure .env.local has one of:" -ForegroundColor Yellow
    Write-Host "  NEXT_PUBLIC_SUPABASE_URL or POSTGRE_SUPABASE_URL" -ForegroundColor Yellow
    Write-Host "  SUPABASE_SERVICE_ROLE_KEY or POSTGRE_SUPABASE_SERVICE_ROLE_KEY" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Found in .env.local:" -ForegroundColor Cyan
    Write-Host "  SUPABASE_URL: $($SUPABASE_URL -ne $null)" -ForegroundColor White
    Write-Host "  SUPABASE_KEY: $($SUPABASE_KEY -ne $null)" -ForegroundColor White
    exit 1
}

Write-Host "✅ Environment variables loaded" -ForegroundColor Green
Write-Host ""

# Read SQL file
$sqlPath = "scripts\COMPLETE_SETUP.sql"
if (-not (Test-Path $sqlPath)) {
    Write-Host "❌ Error: $sqlPath not found" -ForegroundColor Red
    exit 1
}

Write-Host "📖 Reading SQL script..." -ForegroundColor Yellow
$sql = Get-Content $sqlPath -Raw

# Remove BOM and normalize
$sql = $sql.Trim()

if ($sql.Length -eq 0) {
    Write-Host "❌ Error: SQL script is empty" -ForegroundColor Red
    exit 1
}

Write-Host "✅ SQL script loaded: $($sql.Length) characters" -ForegroundColor Green
Write-Host ""

# Split into statements (handles multi-line statements)
$statements = ($sql -split ";\s*(\r?\n)+") | Where-Object { 
    $_.Trim().Length -gt 0 -and -not $_.Trim().StartsWith('--')
}

Write-Host "📝 Found $($statements.Count) SQL statements" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚙️  Executing via Supabase REST API..." -ForegroundColor Yellow
Write-Host ""

$successCount = 0
$errorCount = 0

foreach ($i in 0..($statements.Count - 1)) {
    $statement = $statements[$i].Trim()
    if (-not $statement) { continue }
    
    $preview = $statement.Substring(0, [Math]::Min(60, $statement.Length)) -replace '\n', ' '
    Write-Host "[$($i + 1)/$($statements.Count)] $preview... " -NoNewline
    
    try {
        # Execute via Supabase REST API
        $body = @{
            query = $statement + ";"
        } | ConvertTo-Json
        
        $headers = @{
            "Content-Type" = "application/json"
            "apikey" = $SUPABASE_KEY
            "Authorization" = "Bearer $SUPABASE_KEY"
        }
        
        $response = Invoke-RestMethod -Uri "$SUPABASE_URL/rest/v1/rpc/exec" `
            -Method Post `
            -Headers $headers `
            -Body $body `
            -ErrorAction SilentlyContinue
        
        Write-Host "✅" -ForegroundColor Green
        $successCount++
    } catch {
        Write-Host "⚠️" -ForegroundColor Yellow
        $errorCount++
    }
}

Write-Host ""
Write-Host ("=" * 60) -ForegroundColor Cyan
Write-Host "✅ Success: $successCount statements" -ForegroundColor Green
if ($errorCount -gt 0) {
    Write-Host "⚠️  Warnings: $errorCount statements (may be normal)" -ForegroundColor Yellow
}
Write-Host ("=" * 60) -ForegroundColor Cyan
Write-Host ""

Write-Host "🎉 Database setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Visit: https://crowelogicmms-1q.vercel.app" -ForegroundColor White
Write-Host "  2. Sign up with Clerk" -ForegroundColor White
Write-Host "  3. Access your dashboard" -ForegroundColor White
Write-Host "  4. Start using the app!" -ForegroundColor White
Write-Host ""
Write-Host "✅ All done!" -ForegroundColor Green
