#!/usr/bin/env bash
# Convert Rocketbox avatars + animations -> assets/models/characters/*.glb
# Run from lobby/rooms/room2:  bash tools/convert_characters.sh [boy dad mom sister gentleman]
# Needs Blender (portable): set BLENDER or it defaults to D:/tools/blender-5.3.0-windows-x64/blender.exe
# 캐릭터마다 Blender를 따로 띄워 병렬로 굽는다 (동작 1개당 1~2분).
BLENDER="${BLENDER:-/d/tools/blender-5.3.0-windows-x64/blender.exe}"
R=assets/raw/rocketbox
A=$R/_animations
O=assets/models/characters
mkdir -p "$O"

conv() { # out avatar anims...
  local out=$1 av=$2; shift 2
  local list=()
  for a in "$@"; do list+=("$A/$a.fbx"); done
  "$BLENDER" -b --factory-startup -P tools/rb_to_glb.py -- "$R/$av/$av.fbx" "$O/$out.glb" "${list[@]}" > "$O/$out.log" 2>&1
  grep -E "^(AVATAR|ANIM|WROTE)|Error|Traceback" "$O/$out.log" | sed "s/^/[$out] /"
  rm -f "$O/$out.log"
}

want=" ${*:-boy dad mom sister gentleman} "
run() { [[ "$want" == *" $1 "* ]] && conv "$@" & }

# 주인공 소년
run boy Male_Child_01 m_idle_neutral_01 m_idle_look_around_01 m_walk_neutral_01 m_run_fast_01 \
  m_sit_table_idle_neutral_01 m_sit_stand_up_table_left
# 아빠: 휴대폰 문자
run dad Male_Adult_14 m_cell_phone_textmessage m_sit_table_idle_neutral_01
# 엄마: 통화 중
run mom Female_Adult_09 f_cell_phone_talk_01
# 누나: 이어폰
run sister Female_Child_01 f_headphones_idle f_sit_table_idle_touch_hair
# 신사 (임시: Rocketbox 노신사, 나중에 코트·모자 모델로 교체 가능)
run gentleman Male_Adult_03 m_idle_neutral_01 m_walk_slow_01
wait
ls -la "$O"
