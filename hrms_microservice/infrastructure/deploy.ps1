param(
    [string]$Profile = 'hrms-deploy',
    [string]$Region = 'ap-southeast-2',
    [string]$Suffix = 'demo'
)

$ErrorActionPreference = 'Stop'
$aws = 'C:\Program Files\Amazon\AWSCLIV2\aws.exe'
if (-not (Test-Path -LiteralPath $aws)) { throw 'AWS CLI v2 was not found at the configured path.' }

$infra = $PSScriptRoot
$artifact = Join-Path $infra 'hrms-demo-artifact.zip'
if (-not (Test-Path -LiteralPath $artifact)) { throw 'Run build-artifact.ps1 before deploying.' }

$env:AWS_PROFILE = $Profile
$env:AWS_DEFAULT_REGION = $Region
$env:CDK_DEFAULT_REGION = $Region
$env:CDK_DEFAULT_ACCOUNT = (& $aws sts get-caller-identity --profile $Profile --query Account --output text)
if ($LASTEXITCODE -ne 0) { throw 'AWS profile could not be authenticated.' }

Push-Location $infra
try {
    npx cdk synth --strict --context "suffix=$Suffix"
    if ($LASTEXITCODE -ne 0) { throw 'CDK synthesis failed.' }

    $artifactTemplate = Join-Path $infra 'cdk.out\HrmsDemoArtifacts.template.json'
    $demoTemplate = Join-Path $infra 'cdk.out\HrmsUbuntuDemoRetry2.template.json'
    & $aws cloudformation deploy --profile $Profile --region $Region --stack-name HrmsDemoArtifacts --template-file $artifactTemplate
    if ($LASTEXITCODE -ne 0) { throw 'Artifact bucket deployment failed.' }

    $bucket = & $aws cloudformation describe-stacks --profile $Profile --region $Region --stack-name HrmsDemoArtifacts --query "Stacks[0].Outputs[?OutputKey=='ArtifactBucketName'].OutputValue | [0]" --output text
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($bucket)) { throw 'Could not read artifact bucket output.' }
    & $aws s3api head-object --profile $Profile --region $Region --bucket $bucket --key hrms-demo-artifact.zip *> $null
    if ($LASTEXITCODE -ne 0) {
        & $aws s3 cp $artifact "s3://$bucket/hrms-demo-artifact.zip" --profile $Profile --region $Region
        if ($LASTEXITCODE -ne 0) { throw 'Release artifact upload failed.' }
    }

    & $aws cloudformation deploy --profile $Profile --region $Region --stack-name HrmsUbuntuDemoRetry2 --template-file $demoTemplate --capabilities CAPABILITY_IAM
    if ($LASTEXITCODE -ne 0) { throw 'Ubuntu demo stack deployment failed.' }

    $outputs = & $aws cloudformation describe-stacks --profile $Profile --region $Region --stack-name HrmsUbuntuDemoRetry2 --query 'Stacks[0].Outputs' --output json | ConvertFrom-Json
    $ip = ($outputs | Where-Object OutputKey -eq 'PublicIp').OutputValue
    if ([string]::IsNullOrWhiteSpace($ip)) { throw 'Could not read the Ubuntu public IP output.' }
    $url = "http://$ip"

    $healthy = $false
    for ($attempt = 0; $attempt -lt 40; $attempt++) {
        try {
            $response = Invoke-WebRequest -Uri "$url/v1/user/api/" -TimeoutSec 10 -UseBasicParsing
            if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 400) { $healthy = $true; break }
        } catch { }
        Start-Sleep -Seconds 15
    }
    if (-not $healthy) { throw "The public IP is deployed, but the backend health check did not pass: $url" }
    Write-Output "HRMS demo IP URL: $url"
}
finally {
    Pop-Location
}
