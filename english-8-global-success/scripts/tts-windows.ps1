# Tao audio cho app Tieng Anh 8 bang giong doc co san cua Windows (System.Speech: Microsoft David / Zira...).
# Doc danh sach file tu audio\tts-jobs.json (tao bang: npm run tts:jobs), ghi mp3 vao audio\..., roi build lai data.js.
#
# Can: Windows 10/11, ffmpeg (cai: winget install Gyan.FFmpeg), giong tieng Anh (Settings > Time & language > Speech).
# Chay trong thu muc english-8-global-success:
#   powershell -ExecutionPolicy Bypass -File scripts\tts-windows.ps1              # tao file con thieu
#   powershell -ExecutionPolicy Bypass -File scripts\tts-windows.ps1 -Force       # tao lai tat ca
#   powershell -ExecutionPolicy Bypass -File scripts\tts-windows.ps1 -Only u1-    # chi file co "u1-" trong ten
#   powershell -ExecutionPolicy Bypass -File scripts\tts-windows.ps1 -ListVoices  # xem giong dang co
#   ... -Female "Microsoft Zira Desktop" -Male "Microsoft David Desktop"            # chon giong theo ten
param(
  [switch]$Force,
  [string]$Only = '',
  [switch]$ListVoices,
  [string]$Female = '',
  [string]$Male = ''
)
$ErrorActionPreference = 'Stop'
if ($PSVersionTable.PSEdition -eq 'Core') {
  throw 'PowerShell 7 (pwsh) khong co System.Speech. Hay chay bang Windows PowerShell: powershell -ExecutionPolicy Bypass -File scripts\tts-windows.ps1'
}
Add-Type -AssemblyName System.Speech

$root = Split-Path -Parent $PSScriptRoot
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$all = @($synth.GetInstalledVoices() | Where-Object { $_.Enabled } | ForEach-Object { $_.VoiceInfo })

if ($ListVoices) {
  $all | ForEach-Object { '{0,-34} {1,-6} {2}' -f $_.Name, $_.Culture.Name, $_.Gender }
  exit 0
}

function Pick-Voice([string]$name, [string]$gender) {
  if ($name) {
    $v = $all | Where-Object { $_.Name -eq $name } | Select-Object -First 1
    if (-not $v) { throw "Khong thay giong '$name'. Xem danh sach: -ListVoices" }
    return $v
  }
  # Uu tien en-US, roi cac giong tieng Anh khac (en-GB, en-AU...).
  $en = $all | Where-Object { $_.Culture.Name -like 'en-*' } |
    Sort-Object @{ Expression = { if ($_.Culture.Name -eq 'en-US') { 0 } else { 1 } } }
  return ($en | Where-Object { $_.Gender -eq $gender } | Select-Object -First 1)
}
$vf = Pick-Voice $Female 'Female'
$vm = Pick-Voice $Male 'Male'
if (-not $vf -and -not $vm) {
  throw 'Chua co giong tieng Anh. Vao Settings > Time & language > Speech > Add voices, chon English (United States).'
}
if (-not $vf) { $vf = $vm; Write-Warning 'Khong co giong nu tieng Anh, dung giong nam cho ca hai vai.' }
if (-not $vm) { $vm = $vf; Write-Warning 'Khong co giong nam tieng Anh, dung giong nu cho ca hai vai.' }
Write-Host ('Giong nu: ' + $vf.Name + ' | Giong nam: ' + $vm.Name)

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
  throw 'Chua co ffmpeg de nen mp3. Cai bang lenh: winget install Gyan.FFmpeg  (roi mo cua so PowerShell moi va chay lai).'
}

$jobsFile = Join-Path $root 'audio\tts-jobs.json'
if (-not (Test-Path $jobsFile)) { throw "Khong thay $jobsFile. Chay: npm run tts:jobs" }
$jobs = Get-Content -Raw -Encoding UTF8 $jobsFile | ConvertFrom-Json

$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(22050,
  [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$wav = Join-Path ([IO.Path]::GetTempPath()) 'e8gs-tts.wav'
$made = 0; $skipped = 0; $i = 0

foreach ($j in $jobs) {
  $i++
  if ($Only -and ($j.out -notlike "*$Only*")) { continue }
  $out = Join-Path $root ($j.out -replace '/', '\')
  if ((Test-Path $out) -and -not $Force) { $skipped++; continue }
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $out) | Out-Null

  $pb = New-Object System.Speech.Synthesis.PromptBuilder
  $pb.AppendBreak([TimeSpan]::FromMilliseconds(250))
  foreach ($p in $j.parts) {
    if ($p.voice -eq 'm') { $pb.StartVoice($vm) } else { $pb.StartVoice($vf) }
    $pb.AppendText([string]$p.text)
    $pb.EndVoice()
    if ([int]$p.pause -gt 0) { $pb.AppendBreak([TimeSpan]::FromMilliseconds([int]$p.pause)) }
  }
  $synth.Rate = [int]$j.rate
  $synth.SetOutputToWaveFile($wav, $fmt)
  $synth.Speak($pb)
  $synth.SetOutputToNull()

  & ffmpeg -hide_banner -loglevel error -y -i $wav -ac 1 -ar 22050 -codec:a libmp3lame -b:a 48k $out
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg loi khi tao $out" }
  $made++
  Write-Host ('[{0}/{1}] {2}' -f $i, $jobs.Count, $j.out)
}
Remove-Item -ErrorAction SilentlyContinue $wav
$synth.Dispose()
Write-Host "Xong: tao $made file, bo qua $skipped file da co (dung -Force de tao lai)."

if (Get-Command node -ErrorAction SilentlyContinue) {
  Push-Location $root
  try { & node scripts/build-data.js } finally { Pop-Location }
  Write-Host 'Da build lai data.js. Tiep theo: git add audio data.js; git commit; git push'
} else {
  Write-Host 'Chua co Node: hay commit + push thu muc audio, data.js se duoc build lai sau (npm run data).'
}
