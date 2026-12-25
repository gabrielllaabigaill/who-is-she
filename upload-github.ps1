
$ErrorActionPreference = "Stop"

# ==========================================
# GITHUB CONFIGURATION
# ==========================================

$githubUsername = "gabrielllaabigaill"
$githubEmail = "1umi.gabriel10@gmail.com"
$repoName = "who-is-she"
$repoDescription = "Who Is She - Personal Portfolio"

$projectPath = "E:\test\who-is-she"

# ==========================================
# VALIDATE PROJECT
# ==========================================

Set-Location $projectPath

if (!(Test-Path $projectPath)) {
    throw "Folder project tidak ditemukan."
}

if (!(Get-Command git -ErrorAction SilentlyContinue)) {
    throw "Git belum terinstall atau belum masuk PATH."
}

Write-Host "`nGITHUB REPOSITORY UPLOADER" -ForegroundColor Cyan
Write-Host "Account : $githubUsername"
Write-Host "Email   : $githubEmail"
Write-Host "Repo    : $repoName"
Write-Host ""

# ==========================================
# INPUT TOKEN SECURELY
# ==========================================

$token = Read-Host "Paste GitHub Token"
$token = $token.Trim()
$token = $token.Trim()
$token = $token -replace '[\r\n\t]', ''

if ($token -notmatch '^github_pat_[A-Za-z0-9_]+$') {
    throw "Format token tidak valid. Masukkan Fine-grained Personal Access Token yang baru."
}
if ([string]::IsNullOrWhiteSpace($token)) {
    throw "Token tidak boleh kosong."
}

$headers = @{
    Authorization = "Bearer $token"
    Accept = "application/vnd.github+json"
    "X-GitHub-Api-Version" = "2022-11-28"
}

try {

    # ==========================================
    # VERIFY GITHUB ACCOUNT
    # ==========================================

    Write-Host "`nMemverifikasi akun GitHub..." -ForegroundColor Yellow

    $account = Invoke-RestMethod `
        -Uri "https://api.github.com/user" `
        -Headers $headers

    if ($account.login -ne $githubUsername) {
        throw "Token milik akun $($account.login), bukan $githubUsername. Proses dibatalkan."
    }

    Write-Host "Akun berhasil diverifikasi: $($account.login)" -ForegroundColor Green

    # ==========================================
    # CHECK REPOSITORY
    # ==========================================

    Write-Host "`nMemeriksa repository..." -ForegroundColor Yellow

    $repoUrl = "https://api.github.com/repos/$githubUsername/$repoName"

    $repo = $null

    try {
        $repo = Invoke-RestMethod -Uri $repoUrl -Headers $headers
        Write-Host "Repository sudah tersedia." -ForegroundColor Yellow
    }
    catch {
        $statusCode = [int]$_.Exception.Response.StatusCode

        if ($statusCode -ne 404) {
            throw
        }
    }

    # ==========================================
    # CREATE REPOSITORY IF NOT EXISTS
    # ==========================================

    if ($null -eq $repo) {

        Write-Host "Membuat repository baru..." -ForegroundColor Yellow

        $body = @{
            name = $repoName
            description = $repoDescription
            private = $false
            auto_init = $false
        } | ConvertTo-Json

        $repo = Invoke-RestMethod `
            -Uri "https://api.github.com/user/repos" `
            -Method POST `
            -Headers $headers `
            -ContentType "application/json" `
            -Body $body

        Write-Host "Repository berhasil dibuat!" -ForegroundColor Green
    }

    # ==========================================
    # GIT CONFIGURATION
    # ==========================================

    git config --global user.name $githubUsername
    if ($LASTEXITCODE -ne 0) { throw "Git username gagal diatur." }

    git config --global user.email $githubEmail
    if ($LASTEXITCODE -ne 0) { throw "Git email gagal diatur." }

    # ==========================================
    # CREATE GITIGNORE
    # ==========================================

    if (!(Test-Path ".gitignore")) {

        @"
node_modules/
.next/
.env
.env.*
!.env.example
!.env.*.example
dist/
build/
coverage/
.vercel/
"@ | Set-Content ".gitignore"

        Write-Host ".gitignore berhasil dibuat." -ForegroundColor Green
    }

    # ==========================================
    # INITIALIZE GIT
    # ==========================================

    if (!(Test-Path ".git")) {
        git init
        if ($LASTEXITCODE -ne 0) { throw "Git init gagal." }
    }

    # ==========================================
    # ADD FILES
    # ==========================================

    Write-Host "`nMenambahkan file project..." -ForegroundColor Yellow

    git add .
    if ($LASTEXITCODE -ne 0) { throw "Git add gagal." }

    # ==========================================
    # COMMIT
    # ==========================================

    git diff --cached --quiet

    if ($LASTEXITCODE -eq 1) {

        git commit -m "Initial commit"
        if ($LASTEXITCODE -ne 0) { throw "Git commit gagal." }

    }
    elseif ($LASTEXITCODE -gt 1) {
        throw "Pemeriksaan perubahan Git gagal."
    }
    else {
        git rev-parse --verify HEAD *> $null

        if ($LASTEXITCODE -ne 0) {
            git commit --allow-empty -m "Initial commit"
            if ($LASTEXITCODE -ne 0) { throw "Git commit gagal." }
        }
    }

    # ==========================================
    # SET REMOTE
    # ==========================================

    $remoteUrl = "https://github.com/$githubUsername/$repoName.git"

    $existingRemote = git remote

    if ($existingRemote -contains "origin") {
        git remote set-url origin $remoteUrl
    }
    else {
        git remote add origin $remoteUrl
    }

    if ($LASTEXITCODE -ne 0) {
        throw "Pengaturan remote gagal."
    }

    git branch -M main

    if ($LASTEXITCODE -ne 0) {
        throw "Pengaturan branch gagal."
    }

    # ==========================================
    # PUSH TO GITHUB
    # ==========================================

    Write-Host "`nMengupload project ke GitHub..." -ForegroundColor Yellow

    $basicAuth = [Convert]::ToBase64String(
        [Text.Encoding]::ASCII.GetBytes("x-access-token:$token")
    )

    git -c "http.extraheader=AUTHORIZATION: basic $basicAuth" push -u origin main

    if ($LASTEXITCODE -ne 0) {
        throw "Upload gagal. Periksa permission token dan koneksi internet."
    }

    # ==========================================
    # SUCCESS
    # ==========================================

    Write-Host "`n====================================" -ForegroundColor Green
    Write-Host "PROJECT BERHASIL DIUPLOAD!" -ForegroundColor Green
    Write-Host "====================================" -ForegroundColor Green

    Write-Host "GitHub Account : $githubUsername"
    Write-Host "Repository     : $repoName"
    Write-Host "URL            : $remoteUrl"

}
finally {

    # Clear token variables
    $token = $null
    $basicAuth = $null
    $secureToken = $null
    $headers = $null

}
