param([string]$Movie='output/Evening.mp4',[string]$Dest='output/review',[switch]$Phone)
$ErrorActionPreference='Stop'
$bin='node_modules/@remotion/compositor-win32-x64-msvc'
$ff="$bin/ffmpeg.exe"
$probe="$bin/ffprobe.exe"
New-Item -ItemType Directory -Force $Dest | Out-Null
& $probe -v error -show_entries 'stream=codec_name,profile,width,height,r_frame_rate,nb_frames,duration,pix_fmt,sample_rate' -of json $Movie | Set-Content "$Dest/probe.json"
if($LASTEXITCODE){throw 'FFprobe failed'}
Add-Type -AssemblyName System.Drawing
function Export-Frames([int]$Frame,[int]$Count,[string]$File,[string]$Filter){
  $time=($Frame/30).ToString('0.000000',[Globalization.CultureInfo]::InvariantCulture)
  & $ff -y -v error -ss $time -i $Movie -an -vf $Filter -frames:v $Count -start_number $Frame -f image2 "$Dest/$File"
  if($LASTEXITCODE){throw "Frame $Frame failed"}
}
function New-FrameSheet([int[]]$Numbers,[int]$Columns,[int]$W,[int]$H,[string]$Name){
  $sheet=[Drawing.Bitmap]::new($Columns*$W,[int]([math]::Ceiling($Numbers.Count/$Columns)*$H))
  $g=[Drawing.Graphics]::FromImage($sheet)
  $g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $font=[Drawing.Font]::new('Consolas',10)
  for($i=0;$i -lt $Numbers.Count;$i++){
    $n=$Numbers[$i]
    $file=(Resolve-Path "$Dest/$Name-$n.png").Path
    $pic=[Drawing.Image]::FromFile($file)
    $x=($i%$Columns)*$W
    $y=[int][math]::Floor($i/$Columns)*$H
    $g.DrawImage($pic,[int]$x,[int]$y,$W,$H)
    $g.FillRectangle([Drawing.Brushes]::Black,$x,$y+$H-19,47,19)
    $g.DrawString(('F{0:D3}' -f $n),$font,[Drawing.Brushes]::White,$x+4,$y+$H-18)
    $pic.Dispose()
  }
  $sheet.Save([IO.Path]::GetFullPath("$Dest/$Name.png"),[Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $font.Dispose()
  $sheet.Dispose()
}
# The shot list refers to the 30 fps eight-message sample.
$keys=0,40,102,175,232,290,339,394,460,494,499,514
foreach($n in $keys){Export-Frames $n 1 'key-%d.png' 'scale=960:540'}
if ($Phone) {
  Export-Frames 253 12 'motion-%d.png' 'crop=1440:1080:180:0,scale=720:540'
} else {
  Export-Frames 253 12 'motion-%d.png' 'crop=960:1080:960:0,scale=480:540'
}
Export-Frames 232 1 'poster-%d.png' 'scale=1920:1080'
New-FrameSheet $keys 3 480 270 'key'
if ($Phone) {
  New-FrameSheet (253..264) 3 480 360 'motion'
  # Six samples per reply, from the lead-in through the thumb's return.
  $replyFrames=205,209,212,215,219,226,357,361,364,367,371,378
  foreach($n in $replyFrames){Export-Frames $n 1 'grip-%d.png' 'crop=860:600:1060:480,scale=430:300'}
  New-FrameSheet $replyFrames 3 430 300 'grip'
} else {
  New-FrameSheet (253..264) 4 300 338 'motion'
}
Get-Content "$Dest/probe.json"
