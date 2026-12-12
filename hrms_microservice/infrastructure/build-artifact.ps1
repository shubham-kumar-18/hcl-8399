$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot

$services = @(
    @{ Source = 'hrmsapigateway\target\hrmsapigateway-0.0.1-SNAPSHOT.jar'; Name = 'gateway.jar' },
    @{ Source = 'hrmsdatabase\target\hrmsdatabase-0.0.1-SNAPSHOT.jar'; Name = 'attendance.jar' },
    @{ Source = 'hrmsPayroll\target\hrmsPayroll-0.0.1-SNAPSHOT.jar'; Name = 'payroll.jar' },
    @{ Source = 'hrmseurekaserver\target\hrmseurekaserver-0.0.1-SNAPSHOT.jar'; Name = 'eureka.jar' }
)

$stage = Join-Path $env:TEMP ("hrms-demo-artifact-" + [guid]::NewGuid().ToString('N'))
$frontendStage = Join-Path $stage 'frontend'
New-Item -ItemType Directory -Path $frontendStage -Force | Out-Null

foreach ($service in $services) {
    $source = Join-Path $repoRoot $service.Source
    if (-not (Test-Path -LiteralPath $source)) {
        throw "Missing build artifact: $($service.Source). Build the backend first."
    }
    Copy-Item -LiteralPath $source -Destination (Join-Path $stage $service.Name)
}

$frontendDist = Join-Path $repoRoot 'hrms-frontend\dist'
if (-not (Test-Path -LiteralPath (Join-Path $frontendDist 'index.html'))) {
    throw 'Missing hrms-frontend\dist\index.html. Build the frontend first.'
}
Copy-Item -Path (Join-Path $frontendDist '*') -Destination $frontendStage -Recurse -Force

$zipPath = Join-Path $PSScriptRoot 'hrms-demo-artifact.zip'
Compress-Archive -Path (Join-Path $stage '*') -DestinationPath $zipPath -Force
Get-Item -LiteralPath $zipPath | Select-Object FullName, Length
