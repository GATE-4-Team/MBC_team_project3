#!/bin/bash
# 컷 8-2: 유리창 사진 위에 금빛 문구가 한 줄씩 떠오르고, 끝에 하얗게 번짐 (6초)
# 사용: make.sh <사진> <출력.mp4> <유리창중심X> <유리창중심Y> <글자크기> [유리창반지름(안쪽 어둡게, 0=안 함)] [시작확대] [끝확대]   (좌표·크기는 사진 원본 픽셀 기준)
cd "$(dirname "$0")"
FF=$(ls -d /c/Users/404_18/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_*/*/bin | head -1)
IMG=$1; OUT=$2; CX=$3; CY=$4; FS=$5; R=${6:-0}; Z0=${7:-1.0}; Z1=${8:-1.08}
SZ=$("$FF/ffprobe" -v error -select_streams v -show_entries stream=width,height -of csv=p=0:s=x "$IMG")
SZ=${SZ//[$'\r\n']/}
W=${SZ%x*}; H=${SZ#*x}
G=$((FS*14/10))
FONT="C\\:/Windows/Fonts/batang.ttc"
T=""
for i in 1 2 3 4; do
  st=$(python -c "print(0.6+($i-1)*1.0)")
  y=$((CY - 2*G + (i-1)*G + G/2 - FS/2))
  T="$T,drawtext=fontfile='$FONT':textfile=l$i.txt:fontsize=$FS:fontcolor=0xFFD98A:x=$CX-text_w/2:y=$y:alpha='clip((t-$st)/0.9\\,0\\,1)'"
done
"$FF/ffmpeg" -v error -y -loop 1 -t 6 -i "$IMG" -f lavfi -t 6 -i "color=black@0:s=${W}x${H}:r=24,format=rgba" -f lavfi -t 6 -i "color=black:s=${W}x${H}:r=24,format=rgba" -filter_complex "[2:v]geq=r=0:g=0:b=0:a='175*clip(($R-hypot(X-$CX\,Y-$CY))/25\,0\,1)'[dark];[1:v]null${T}[txt];[txt]split[t1][t2];[t2]gblur=sigma=$((FS/4)),colorchannelmixer=aa=1.6[glow];[0:v]fps=24,format=rgba[b0];[b0][dark]overlay[base];[base][glow]overlay[b1];[b1][t1]overlay,format=yuv420p,scale=$((W*2)):$((H*2)),zoompan=z='$Z0+($Z1-$Z0)*in/144':x='$((CX*2))-iw/zoom/2':y='$((CY*2))-ih/zoom/2':d=1:s=1280x720:fps=24,fade=t=out:st=5.0:d=1.0:color=white" -frames:v 144 -c:v libx264 -crf 18 "$OUT"
