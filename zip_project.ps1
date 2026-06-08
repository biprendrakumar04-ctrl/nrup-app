# PowerShell Script to Zip project excluding heavy folders
$source = "c:\Users\singh\OneDrive\Desktop\nrup app"
$tempDir = Join-Path $source "nrup_app_temp"
$zipFile = Join-Path $source "nrup_app.zip"

Write-Host "Cleaning up previous temporary directories or zip files..."
if (Test-Path $tempDir) { Remove-Item -Recurse -Force $tempDir }
if (Test-Path $zipFile) { Remove-Item -Force $zipFile }

Write-Host "Copying project files (excluding node_modules, .next, db_temp, .git)..."
$excludeDirs = @("node_modules", ".next", "db_temp", "nrup_app_temp", ".git")

# Call robocopy directly. Note that Robocopy has normal exit codes of 0-7 for success.
robocopy $source $tempDir /E /XD $excludeDirs /XF "*.zip" "zip_project.ps1" /R:1 /W:1

if ($LASTEXITCODE -le 7) {
    Write-Host "Files copied successfully. Compressing to ZIP..."
    Compress-Archive -Path "$tempDir\*" -DestinationPath $zipFile -Force
    Write-Host "Compression complete."
} else {
    Write-Error "Robocopy failed with exit code $LASTEXITCODE"
}

# Clean up
if (Test-Path $tempDir) {
    Write-Host "Cleaning up temporary folder..."
    Remove-Item -Recurse -Force $tempDir
}

if (Test-Path $zipFile) {
    $size = (Get-Item $zipFile).Length / 1KB
    Write-Host "Success! Created ZIP file at: $zipFile"
    Write-Host ("Zip file size: {0:N2} KB" -f $size)
} else {
    Write-Error "Failed to create ZIP file."
}
