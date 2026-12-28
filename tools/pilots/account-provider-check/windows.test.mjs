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
 assert.match(script,/mlmbhuvndgqysjeqlehm/)
 assert.doesNotMatch(script,/ohluxikhsosbldkoneft/)
})
test('Windows checks prerequisites without asking for keys, touching disk or connecting',{skip:process.platform!=='win32'},()=>{
 const p=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-File',file,'-Check'],{encoding:'utf8',timeout:12000})
 assert.equal(p.status,0)
 assert.equal(p.stdout.trim(),'LOCAL_CHECK_OK')
})
