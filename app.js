const $ = s => document.querySelector(s)
const T = (ko, en) => `<span class="ko" lang="ko">${ko}</span><span class="en" lang="en">${en}</span>`
const reduce = matchMedia('(prefers-reduced-motion:reduce)')
const phoneView = matchMedia('(max-width:760px) and (orientation:portrait)')
const store = {
  get(k) { try { return localStorage.getItem(k) } catch { return null } },
  set(k, v) { try { localStorage.setItem(k, v) } catch { /* 저장이 막힌 브라우저에서는 이번 방문에만 유지 */ } },
}

/* 04 주제 영역 */
const AREAS = [
  ['home', '집', 'Home', '빈집 전기 낭비 감지, 세탁 종료 알림, 외출 전 점검', 'Spot wasted power in an empty home, laundry-done alerts, checks before you leave', 'PIR, 문 센서, 전류 센서, 릴레이', 'PIR, door sensor, current sensor, relay'],
  ['wear', '건강·웨어러블', 'Health', '자세·활동량 코칭, 수면 환경 조언', 'Posture and activity coaching, advice on sleep conditions', 'IMU, 온습도, 조도', 'IMU, temperature/humidity, light'],
  ['care', '돌봄', 'Care', '혼자 사는 어르신의 생활 패턴 이상 알림', 'Alerts when the routine of an older person living alone changes', 'PIR, 문 센서, 버튼', 'PIR, door sensor, button'],
  ['pet', '반려동물', 'Pets', '급식·급수 관리, 실내 온도 경보', 'Food and water tracking, room temperature alarms', '로드셀, 수위, 서보', 'Load cell, water level, servo'],
  ['plant', '식물·텃밭', 'Plants', '물 주기·조명 자동화, 상태 사진 진단', 'Automatic watering and lighting, photo-based diagnosis', '토양수분, 조도, 카메라, 펌프', 'Soil moisture, light, camera, pump'],
  ['shared', '공용공간', 'Shared spaces', '강의실·스터디룸 혼잡도와 환기 안내', 'Crowding and ventilation guidance for classrooms and study rooms', 'PIR, CO2, 마이크', 'PIR, CO2, microphone'],
  ['safe', '안전', 'Safety', '가스·화기 방치 감지, 낙상 감지', 'Unattended gas or flame detection, fall detection', '온도, IMU, 부저', 'Temperature, IMU, buzzer'],
  ['energy', '에너지', 'Energy', '전력 피크 시간대 가전 사용 조정', 'Shift appliance use away from peak hours', '전류 센서, 릴레이', 'Current sensor, relay'],
]
$('#areas').innerHTML = AREAS.map(a => `<button type="button"><svg aria-hidden="true"><use href="#${a[0]}"/></svg><span>${T(a[1], a[2])}</span></button>`).join('')
const areaBtns = [...document.querySelectorAll('#areas button')]
function pickArea(i) {
  areaBtns.forEach((b, k) => b.setAttribute('aria-pressed', k === i))
  const a = AREAS[i]
  $('#areaInfo').innerHTML = `<h3>${T(a[1], a[2])}</h3><dl><dt>${T('에이전트 예시', 'Example agents')}</dt><dd>${T(a[3], a[4])}</dd><dt>${T('주요 센서·장치', 'Main sensors and devices')}</dt><dd>${T(a[5], a[6])}</dd></dl>`
}
areaBtns.forEach((b, i) => b.addEventListener('click', () => pickArea(i)))
pickArea(4)

/* 12 체크리스트 */
const CHECKS = [
  ['노트북 사양 확인 (RAM 16GB 이상 권장)', 'Check laptop specs (16 GB RAM or more advised)', '시스템 정보 캡처', 'System info screenshot'],
  ['GitHub 팀 저장소 생성, 전원 초대', 'Create the team GitHub repo, invite everyone', '저장소 URL', 'Repository URL'],
  ['Wokwi 계정 생성, 템플릿 실행', 'Create a Wokwi account, run the template', '시뮬레이션 화면 캡처', 'Simulation screenshot'],
  ['Node.js LTS 설치, 웹 앱 템플릿 로컬 실행', 'Install Node.js LTS, run the web app template', '브라우저 화면 캡처', 'Browser screenshot'],
  ['배포 계정 (Vercel·Netlify·GitHub Pages 중 하나)', 'Hosting account (Vercel, Netlify or GitHub Pages)', '배포 주소', 'Deployed URL'],
  ['LLM API 키 발급, 응답 확인', 'Get an LLM API key and test a response', '응답 캡처 (키는 가리기)', 'Response screenshot (hide the key)'],
  ['Arduino IDE 2.x + ESP32 패키지, 예제 컴파일', 'Arduino IDE 2.x + ESP32 package, compile an example', '완료 메시지 캡처. 첫 빌드는 수 분 이상 걸린다', 'Success message. First build is slow'],
  ['Discord 가입, 팀 채널 확인', 'Join Discord and find your team channel', '닉네임 목록', 'List of nicknames'],
  ['설계 트랙만: KiCad 또는 CAD 도구 설치', 'Design track only: install KiCad or a CAD tool', '도구 화면 캡처', 'Tool screenshot'],
]
$('#chk').innerHTML = CHECKS.map((c, i) => `<label><input type="checkbox" id="chk${i}"><span><b>${T(c[0], c[1])}</b><span class="small">${T(c[2], c[3])}</span></span></label>`).join('')
const boxes = [...document.querySelectorAll('#chk input')]
const saved = store.get('ot-checks') || ''
boxes.forEach((b, i) => { b.checked = saved[i] === '1' })
function count() { $('#cnt').textContent = `${boxes.filter(b => b.checked).length} / ${boxes.length}` }
boxes.forEach(b => b.addEventListener('change', () => { count(); store.set('ot-checks', boxes.map(x => +x.checked).join('')) }))
count()

/* 03 에이전트 데모: 28도를 넘으면 팬이 켜지는 규칙 */
const temp = $('#temp')
let demoRaf = 0
$('#alert').innerHTML = T('방이 28°C를 넘어서 팬을 켰어요.', 'The room passed 28°C, so I turned the fan on.')
function drawDemo() {
  const v = Number(temp.value), on = v > 28, s = v.toFixed(1)
  $('#demo').classList.toggle('on', on)
  $('#tOut').textContent = $('#pT').textContent = s + '°C'
  $('#f1').innerHTML = T(`온도 센서 ${s}°C`, `Sensor reads ${s}°C`)
  $('#f2').textContent = `team3/room/temp ${s}`
  $('#f3').innerHTML = on ? T('28°C 초과, 조건 충족', 'Above 28°C, condition met') : T('28°C 이하, 대기', '28°C or below, waiting')
  $('#f4').innerHTML = on ? T('팬 켜기, 앱 알림', 'Fan on, app alert') : T('아무것도 하지 않음', 'Nothing to do')
  $('#pF').innerHTML = on ? T('켜짐', 'on') : T('꺼짐', 'off')
}
function stopDemo() { cancelAnimationFrame(demoRaf) }
function playDemo() {
  stopDemo()
  if (reduce.matches) { temp.value = 29.4; drawDemo(); return }
  temp.value = 25; drawDemo()
  let t0 = 0
  const step = t => {
    t0 ||= t
    const p = Math.min(1, Math.max(0, (t - t0 - 1200) / 4200))
    temp.value = 25 + 4.4 * p; drawDemo()
    if (p < 1) demoRaf = requestAnimationFrame(step)
  }
  demoRaf = requestAnimationFrame(step)
}
temp.addEventListener('pointerdown', stopDemo)
temp.addEventListener('input', () => { stopDemo(); drawDemo() })
drawDemo()

/* 넘기기 */
const strip = $('#strip'), pages = [...document.querySelectorAll('section')], nav = $('nav')
let cur = -1
function go(i, push = true) {
  i = Math.max(0, Math.min(pages.length - 1, i))
  if (i === cur) return
  cur = i
  strip.style.transform = `translateY(${-i * 90}rem)`
  if (!phoneView.matches) pages.forEach((p, k) => { p.classList.toggle('active', k === i); p.inert = k !== i })
  $('#prev').disabled = i === 0
  $('#next').disabled = i === pages.length - 1
  if (push) history.replaceState(null, '', '#' + (i + 1))
  if (pages[i].id === 'demoSlide') playDemo(); else stopDemo()
}
function layout() {
  if (phoneView.matches) {
    stopDemo()
    pages.forEach(p => { p.inert = false; p.classList.remove('active') })
    temp.value = 29.4; drawDemo()
  } else { const c = Math.max(0, cur); cur = -1; go(c, false) }
}
const fromHash = () => (parseInt(location.hash.slice(1), 10) || 1) - 1
go(fromHash(), false)
layout()
phoneView.addEventListener('change', layout)
addEventListener('hashchange', () => { if (!phoneView.matches) go(fromHash(), false) })
$('#prev').onclick = () => go(cur - 1)
$('#next').onclick = () => go(cur + 1)

const MODES = { both: '한+EN', ko: '한국어', en: 'English' } // 기본은 한·영 병기
function setLang(l) {
  const root = document.documentElement
  root.dataset.lang = l
  root.lang = l === 'en' ? 'en' : 'ko'
  $('#lang').textContent = MODES[l]
  $('#lang').setAttribute('aria-label', `언어 바꾸기 / Change language (${MODES[l]})`)
  document.title = l === 'en' ? 'AI Life Agent Make-a-thon Orientation' : 'AI 생활 에이전트 메이커톤 오리엔테이션'
  store.set('ot-lang', l)
}
const toggleLang = () => {
  const m = Object.keys(MODES)
  setLang(m[(m.indexOf(document.documentElement.dataset.lang) + 1) % m.length])
}
$('#lang').onclick = toggleLang
const q = new URLSearchParams(location.search).get('lang')
setLang([q, store.get('ot-lang')].find(l => l && Object.hasOwn(MODES, l)) || 'both')

function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen?.().catch(() => {})
}
$('#full').onclick = fullscreen

addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  const k = e.key.toLowerCase(), onControl = e.target.closest?.('button,input')
  if (k === 'l' || k === 'ㅣ') return toggleLang()
  if (k === 'f' || k === 'ㄹ') return fullscreen()
  if (phoneView.matches) return
  if (e.target === temp && k.startsWith('arrow')) return
  if (onControl && (k === ' ' || k === 'enter')) return
  const d = { arrowdown: 1, arrowright: 1, pagedown: 1, ' ': e.shiftKey ? -1 : 1, enter: 1, arrowup: -1, arrowleft: -1, pageup: -1 }[k]
  if (d) { e.preventDefault(); go(cur + d) }
  else if (k === 'home') go(0)
  else if (k === 'end') go(pages.length - 1)
})

let wheelLock = 0, acc = 0, lastWheel = 0
addEventListener('wheel', e => {
  if (phoneView.matches || e.ctrlKey) return
  const now = performance.now()
  if (now - lastWheel > 180) acc = 0
  lastWheel = now
  if (now < wheelLock) return
  acc += e.deltaY
  if (Math.abs(acc) > 40) { go(cur + Math.sign(acc)); acc = 0; wheelLock = now + 850 }
}, { passive: true })

let sx = 0, sy = 0, tracking = false
addEventListener('touchstart', e => { tracking = e.touches.length === 1 && e.target !== temp; sx = e.touches[0].clientX; sy = e.touches[0].clientY }, { passive: true })
addEventListener('touchend', e => {
  if (!tracking || phoneView.matches) return
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy
  const d = Math.abs(dy) > Math.abs(dx) ? dy : dx
  if (Math.abs(d) > 45) go(cur + (d < 0 ? 1 : -1))
}, { passive: true })

let hide = 0
function showNav() { nav.classList.add('open'); clearTimeout(hide); hide = setTimeout(() => nav.classList.remove('open'), 2200) }
addEventListener('pointermove', showNav)
addEventListener('pointerdown', showNav)
showNav()
