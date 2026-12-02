Set-Location -Path $PSScriptRoot
$env:HF_HUB_DISABLE_SYMLINKS_WARNING = "1"
Write-Host "Starting PulseMD AI with verified virtual environment Python..." -ForegroundColor Green
& "$PSScriptRoot\.venv\Scripts\python.exe" "$PSScriptRoot\app.py"
