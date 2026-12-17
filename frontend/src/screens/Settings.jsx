/* 설정 (로그인 화면의 탭, 방 선택의 창). 값은 lobby/js/core/utils.js 의 settings 에 두고 소리·연출 코드가 바로 읽음 */
import { useState } from 'react';

export default function Settings() {
  const [s, setS] = useState({ ...settings });
  const save = (k, v) => { settings[k] = v; saveSettings(); setS({ ...settings }); };
  const range = (k) => ({ type: 'range', min: 0, max: 1, step: 0.05, value: s[k], onChange: (e) => save(k, +e.target.value) });
  const toggle = (k, after) => <label className="toggle"><input type="checkbox" checked={s[k]} onChange={(e) => { save(k, e.target.checked); after?.(); }} /><span /></label>;
  const ding = () => { audio(); SFX.select(); };   // 바꾼 크기로 한 번 들려줌
  return <div>
    <div className="set-row"><div>효과음<small>입장·탈출 연출 사운드</small></div>{toggle('sound', () => { audio(); SFX.click(); })}</div>
    <div className="set-row"><div>효과음 볼륨</div><input {...range('sfx')} aria-label="효과음 볼륨" onPointerUp={ding} onKeyUp={ding} /></div>
    <div className="set-row"><div>배경음 볼륨<small>로비 음악 (효과음과 따로)</small></div><input {...range('bgm')} aria-label="배경음 볼륨" /></div>
    <div className="set-row"><div>입장 / 탈출 연출<small>간단히: 스토리 영상 없이 짧은 연출만</small></div>
      <div className="seg2">{[['full', '스토리 영상'], ['short', '간단히']].map(([v, label]) =>
        <button key={v} className={s.anim === v ? 'on' : ''} onClick={() => { save('anim', v); SFX.click(); }}>{label}</button>)}</div></div>
    <div className="set-row"><div>화면 흔들림</div>{toggle('shake')}</div>
    <div className="set-row"><div>언어</div><select><option value="ko">한국어</option><option value="en" disabled>English (예정)</option></select></div>
    <p className="note" style={{ marginTop: 14 }}>설정은 이 브라우저에 자동 저장돼요</p>
  </div>;
}
