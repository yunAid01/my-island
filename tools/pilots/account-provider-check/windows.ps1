# Run interactively on the operator's Windows desktop. Nothing is sent until START.
param([switch]$Check)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$node = Join-Path $env:ProgramFiles 'nodejs\node.exe'
$runner = Join-Path $PSScriptRoot 'run.mjs'
$target = 'mlmbhuvndgqysjeqlehm'
if (-not (Test-Path -LiteralPath $node -PathType Leaf) -or -not (Test-Path -LiteralPath $runner -PathType Leaf)) {throw 'LOCAL_FILES_MISSING'}
if ($env:NODE_OPTIONS -or $env:NODE_DEBUG -or $env:NODE_TLS_REJECT_UNAUTHORIZED -or $env:VERCEL -or $env:VERCEL_ENV) {throw 'LOCAL_ONLY'}
$version = [version]((& $node --version).TrimStart('v'))
if ($version -lt [version]'22.20.0') {throw 'NODE_22_20_REQUIRED'}
if ($Check) {Write-Output 'LOCAL_CHECK_OK'; exit 0}
if ([Console]::IsInputRedirected -or [Console]::IsOutputRedirected) {throw 'CONSOLE_REQUIRED'}
function Read-IslandSetting([string]$Label,[string]$Pattern) {
 $value = Read-Host -AsSecureString -Prompt $Label
 $memory = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($value)
 try {
  if ([Runtime.InteropServices.Marshal]::PtrToStringBSTR($memory) -cnotmatch $Pattern) {
   $value.Dispose()
   throw 'CHECK_INPUT'
  }
  return $value
 } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($memory) }
}
function Invoke-IslandOperator([string]$Mode,[string]$Directory,[hashtable]$Fields) {
 $info = New-Object System.Diagnostics.ProcessStartInfo
 $info.FileName = $node
 $info.UseShellExecute = $false
 $info.WorkingDirectory = $PSScriptRoot
 $info.Arguments = '--experimental-strip-types "' + $runner + '" ' + $Mode + ' ' + $target + ' "' + $Directory + '"'
 $info.EnvironmentVariables.Clear()
 $info.EnvironmentVariables['SystemRoot'] = $env:SystemRoot
 $info.EnvironmentVariables['TEMP'] = $env:TEMP
 $info.EnvironmentVariables['TMP'] = $env:TEMP
 try {
  foreach ($name in $Fields.Keys) {
   $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Fields[$name])
   try { $info.EnvironmentVariables[$name] = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
   finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
  }
  if ($Mode -eq 'run-once') { $info.EnvironmentVariables['ISLAND_OPERATOR_TEMPORARY_HINT'] = '1' }
  $proc = [Diagnostics.Process]::Start($info)
 } finally { $info.EnvironmentVariables.Clear() }
 try {
  $proc.WaitForExit()
  if ($proc.ExitCode -ne 0) { throw 'STOP' }
 } finally { $proc.Dispose() }
}
$fields = @{}
try {
 Write-Host '꾸익섬 | 검수판만  my-island-preview  mlmbhuvndgqysjeqlehm'
 Write-Host '기존 검수 키 3개를 한 칸씩 입력하세요. 키는 파일이나 채팅에 남기지 않습니다.'
 Write-Host '운영 프로젝트 키는 사용하지 마세요. 새 키를 만들거나 교체할 필요가 없습니다.'
 Write-Host '숫자 1과 2는 Project Settings > API Keys, 3은 JWT Keys > Legacy JWT Secret입니다.'
 Write-Host '입력 후 로컬 합성 계정 검수 자료만 준비합니다. 중단하려면 창을 닫으세요.'
 $fields['ISLAND_ACCOUNT_SCENE_PUBLISHABLE_KEY'] = Read-IslandSetting '1. Publishable key' '^sb_publishable_[a-zA-Z0-9_-]{20,200}$'
 $fields['ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY'] = Read-IslandSetting '2. Secret key' '^sb_secret_[a-zA-Z0-9_-]{24,200}$'
 $fields['ISLAND_ACCOUNT_REALTIME_JWT_SECRET'] = Read-IslandSetting '3. Legacy JWT Secret' '^(?!sb_|eyJ)[!-~]{32,256}$'
 $base = [Environment]::GetFolderPath('LocalApplicationData')
 $root = Join-Path $base ('IslandStage-' + [guid]::NewGuid().ToString('N'))
 $acl = New-Object Security.AccessControl.DirectorySecurity
 $acl.SetAccessRuleProtection($true,$false)
 $user = [Security.Principal.WindowsIdentity]::GetCurrent().User
 $acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new($user,'FullControl','ContainerInherit,ObjectInherit','None','Allow'))
 [void][IO.Directory]::CreateDirectory($root,$acl)
 $dir = Join-Path $root 'trial'
 Invoke-IslandOperator 'prepare' $dir @{}
 Write-Host '여기서 멈추고 채팅에 준비됐어 라고 알려주세요. 키나 화면 캡처는 보내지 마세요.'
 Write-Host 'DB와 무료 사용량 확인을 마쳤다는 안내를 받은 뒤에만 START를 입력하세요.'
 Write-Host 'START로 일회용 이동 서명키를 메모리에 만들고 검수판에서만 3인 확인을 시작합니다.'
 if ((Read-Host '준비 완료 후 START') -ceq 'START') {
  Invoke-IslandOperator 'run-once' $dir $fields
 }
} catch {
 Write-Host '중단했습니다. 자동 재시도하지 않습니다. 입력값을 공유하지 말고 중단됐다고 알려주세요.'
} finally {
 foreach ($value in $fields.Values) { $value.Dispose() }
 $fields.Clear()
}
[void](Read-Host '창을 닫으려면 Enter')
