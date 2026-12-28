$ErrorActionPreference = "Stop"
$envFile = Join-Path $PSScriptRoot "..\..\..\.env"
$email = $null
$password = $null
Get-Content $envFile | ForEach-Object {
  if ($_ -match '^ADMIN_EMAIL="([^"]+)"') { $email = $Matches[1] }
  if ($_ -match '^ADMIN_PASSWORD="([^"]+)"') { $password = $Matches[1] }
}

$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$csrfResp = Invoke-WebRequest -Uri "http://localhost:3000/api/auth/csrf" -WebSession $session -UseBasicParsing
$csrf = ($csrfResp.Content | ConvertFrom-Json).csrfToken
$body = @{
  csrfToken = $csrf
  email = $email
  password = $password
  callbackUrl = "http://localhost:3000/admin/member-organisations"
  json = "true"
}
try {
  Invoke-WebRequest -Uri "http://localhost:3000/api/auth/callback/credentials" -Method POST -WebSession $session -Body $body -UseBasicParsing -MaximumRedirection 5 | Out-Null
} catch {}

$new = Invoke-WebRequest -Uri "http://localhost:3000/admin/member-organisations/new" -WebSession $session -UseBasicParsing
$html = $new.Content
Write-Output "---- NEW FORM MARKERS ----"
@("websiteUrl","socialUrl","logo","bio","Organisation logo","Social media","Short bio","Photos","Click to upload") | ForEach-Object {
  Write-Output ("MARKER " + $_ + "=" + ($html.Contains($_)))
}

$list = Invoke-WebRequest -Uri "http://localhost:3000/admin/member-organisations" -WebSession $session -UseBasicParsing
if ($list.Content -match '/admin/member-organisations/([0-9a-f-]{36})') {
  $id = $Matches[1]
  Write-Output ("EDIT_ID_FOUND=" + $id)
  $edit = Invoke-WebRequest -Uri ("http://localhost:3000/admin/member-organisations/" + $id) -WebSession $session -UseBasicParsing
  $ehtml = $edit.Content
  Write-Output ("EDIT_STATUS=" + $edit.StatusCode)
  Write-Output ("EDIT_PATH=" + $edit.BaseResponse.ResponseUri.AbsolutePath)
  @("websiteUrl","socialUrl","Organisation logo","Social media","Short bio","Photos","Save changes") | ForEach-Object {
    Write-Output ("EDIT_MARKER " + $_ + "=" + ($ehtml.Contains($_)))
  }
} else {
  Write-Output "EDIT_ID_FOUND=none"
}
