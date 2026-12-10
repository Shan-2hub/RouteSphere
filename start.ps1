$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function New-Secret([int]$Bytes = 48) {
    $buffer = New-Object byte[] $Bytes
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($buffer)
    $rng.Dispose()
    return [Convert]::ToBase64String($buffer).TrimEnd('=').Replace('+','-').Replace('/','_')
}

if (-not (Test-Path ".env")) {
    $content = Get-Content ".env.example" -Raw
    $content = $content.Replace("change-this-to-a-long-random-secret-before-any-shared-deployment", (New-Secret 48))
    $content = $content.Replace("routesphere_local_dev_only", (New-Secret 24))
    Set-Content ".env" $content -Encoding utf8
    Write-Host "Created .env with locally generated secrets."
} else {
    Write-Host "Existing .env found; leaving it unchanged."
}

docker compose up --build -d
if ($LASTEXITCODE -ne 0) { throw "Docker Compose failed. Check Docker Desktop and the output above." }

Write-Host ""
Write-Host "RouteSphere containers are starting."
Write-Host "Frontend:  http://localhost:3210"
Write-Host "API:       http://localhost:4210/health"
Write-Host "API docs:  http://localhost:4210/api-docs"
Write-Host "Tracking:  http://localhost:8210/docs"
Write-Host ""
Write-Host "To inspect: docker compose ps"
Write-Host "To stop:    docker compose down"
