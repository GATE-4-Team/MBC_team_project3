/* 설정 (로그인 화면의 탭, 방 선택의 창). 값은 lobby/js/core/utils.js 의 settings 에 두고 소리·연출 코드가 바로 읽음 */
import { useRef, useState } from 'react';

export default function Settings() {
  const [s, setS] = useState({ ...settings }), ask = useRef(null);
  const save = (k, v) => { settings[k] = v; saveSettings(); setS({ ...settings }); };
  const range = (k) => ({ type: 'range', min: 0, max: 1, step: 0.05, value: s[k], onChange: (e) => save(k, +e.target.value) });
  const toggle = (k, after) => <label className="toggle"><input type="checkbox" checked={s[k]} onChange={(e) => { save(k, e.target.checked); after?.(); }} /><span /></label>;
  const story = (v) => { SFX.click(); if (v === 'short' && s.anim !== 'short') ask.current.showModal(); else save('anim', v); };   // 안보기는 한 번 더 물어봄
  const ding = () => { audio(); SFX.select(); };   // 바꾼 크기로 한 번 들려줌
  return <div>
    <div className="set-row"><div>효과음<small>입장·탈출 연출 사운드</small></div>{toggle('sound', () => { audio(); SFX.click(); })}</div>
    <div className="set-row"><div>효과음 볼륨</div><input {...range('sfx')} aria-label="효과음 볼륨" onPointerUp={ding} onKeyUp={ding} /></div>
    <div className="set-row"><div>배경음 볼륨<small>로비 음악 (효과음과 따로)</small></div><input {...range('bgm')} aria-label="배경음 볼륨" /></div>
    <div className="set-row"><div>스토리 영상<small>안보기: 영상 없이 바로 진행</small></div>
      <div className="seg2">{[['full', '스토리 보기'], ['short', '스토리 안보기']].map(([v, label]) =>
        <button key={v} type="button" className={s.anim === v ? 'on' : ''} aria-pressed={s.anim === v} onClick={() => story(v)}>{label}</button>)}</div></div>
    {/* Esc 는 이 안내만 닫고 뒤의 설정 창은 그대로 둠 */}
    <dialog ref={ask} className="rbox ask" aria-labelledby="askStory" onKeyDown={(e) => e.stopPropagation()}>
      <p id="askStory">스토리 안보기를 선택 하실 경우 게임의 스토리를 온전히 이해하기 어려울 수 있습니다. 하시겠습니까?</p>
      <div className="ractions">
        <button type="button" className="btn-main" onClick={() => { SFX.click(); save('anim', 'short'); ask.current.close(); }}>예</button>
        <button type="button" className="btn-sub" onClick={() => { SFX.click(); ask.current.close(); }}>아니오</button>
      </div>
    </dialog>
    <div className="set-row"><div>화면 흔들림</div>{toggle('shake')}</div>
    <div className="set-row"><div>언어</div><select><option value="ko">한국어</option><option value="en" disabled>English (예정)</option></select></div>
    <p className="note" style={{ marginTop: 14 }}>설정은 이 브라우저에 자동 저장돼요</p>
  </div>;
}
