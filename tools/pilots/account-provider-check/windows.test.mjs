import assert from 'node:assert/strict'
import test from 'node:test'
import {spawnSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const file=fileURLToPath(new URL('windows.ps1',import.meta.url))
test('interactive staging launcher cannot put access material in a command line or transcript',()=>{
 const script=readFileSync(file,'utf8')
 assert.match(script,/Read-Host -AsSecureString/)
 assert.doesNotMatch(script,/Get-Clipboard|Start-Transcript|Invoke-Expression|Set-Content|Out-File|Export-Clixml|SetEnvironmentVariable|ExecutionPolicy/i)
 assert.match(script,/EnvironmentVariables\.Clear\(\)/)
 assert.match(script,/ZeroFreeBSTR/)
 assert.match(script,/Read-Host '준비 완료 후 START'/)
 const order=["Invoke-IslandOperator 'prepare'","Read-Host '준비 완료 후 START'","Invoke-IslandOperator 'check-ready'",
  "Read-IslandSetting '1.", "Read-IslandSetting '3.", "Invoke-IslandOperator 'run-once'"].map(s=>script.indexOf(s))
 assert.ok(order.every((i,n)=>i>=0&&(!n||i>order[n-1])),'Prepare, explicitly start, validate, then prompt once')
 assert.match(script,/mlmbhuvndgqysjeqlehm/)
 assert.doesNotMatch(script,/ohluxikhsosbldkoneft/)
})
test('Windows checks prerequisites without asking for keys, touching disk or connecting',{skip:process.platform!=='win32'},()=>{
 const p=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-File',file,'-Check'],{encoding:'utf8',timeout:12000})
 assert.equal(p.status,0)
 assert.equal(p.stdout.trim(),'LOCAL_CHECK_OK')
})
test('Windows resolves the actual folder casing and retries only a malformed field offline',{skip:process.platform!=='win32'},()=>{
 const command=`
  $ErrorActionPreference='Stop'
  . $env:ISLAND_TEST_LAUNCHER -Check
  if (!(Confirm-IslandStart ' start ') -or (Confirm-IslandStart 'START now') -or (Confirm-IslandStart '')) {throw 'start'}
  $local=[Environment]::GetFolderPath('LocalApplicationData')
  if ((Resolve-IslandLocalPath $local.ToUpperInvariant()) -cne (Resolve-IslandLocalPath $local)) {throw 'case'}
  $script:count=0
  function Read-Host([switch]$AsSecureString,[string]$Prompt) {
   $script:count++
   if (!$AsSecureString -or $script:count -gt 2) {throw 'retry'}
   $mock=[Security.SecureString]::new()
   foreach ($ch in ('sample'+$script:count).ToCharArray()) { $mock.AppendChar($ch) }
   return $mock
  }
  $v=Read-IslandSetting 'test' '^sample2$'
  if ($v -isnot [Security.SecureString] -or $script:count -ne 2) {throw 'input'}
  $v.Dispose()
  Write-Output 'FINISHED'
 `
 const result=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',command],
  {encoding:'utf8',timeout:12000,env:{...process.env,ISLAND_TEST_LAUNCHER:file}})
 assert.equal(result.status,0)
 assert.doesNotMatch(result.stdout+result.stderr,/sample[12]/)
 assert.match(result.stdout,/FINISHED/)
})
