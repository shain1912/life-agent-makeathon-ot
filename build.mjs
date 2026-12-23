// src/index.html 의 [[한국어||English]] 표기를 두 언어 span 으로 펼치고 쪽번호를 채운다.
// 실행: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs'
let s = readFileSync('src/index.html', 'utf8')
s = s.replace(/\[\[([\s\S]*?)\|\|([\s\S]*?)\]\]/g, '<span class="ko" lang="ko">$1</span><span class="en" lang="en">$2</span>')
const total = (s.match(/<section/g) || []).length
let n = 0
s = s.replace(/%N%/g, () => String(++n + 1).padStart(2, '0') + ' / ' + total)
if (n !== total - 1) throw new Error(`머리글 ${n}개, 표지를 뺀 슬라이드 ${total - 1}장`)
if (s.includes('[[') || s.includes('||')) throw new Error('펼치지 못한 [[ || ]] 표기가 남아 있음')
writeFileSync('index.html', s)
console.log(`index.html 생성 (${total}장)`)
