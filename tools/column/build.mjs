// 칼럼 빌드: node tools/column/build.mjs [--publish]
// --publish 공개용, 없으면 미리보기(noindex).
// 감수 표시는 변호사가 실제로 확인한 글(reviewed:true)에만 나온다. 확인 없이 true 로 바꾸지 말 것.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const pub = process.argv.includes('--publish');
const SITE = 'https://hyeonam.com';
const STAGES = [
  ['신청하기 전', 's1', '맡길 곳과 내 빚이 되는지 알아볼 때'],
  ['신청한 직후', 's2', '독촉과 압류를 멈춰야 할 때'],
  ['법원이 심사할 때', 's3', '집회·보정·우편물을 챙길 때'],
  ['납부하는 동안', 's4', '인가 뒤 납부하고 면책받을 때'],
];
const posts = [];
for (const f of fs.readdirSync(path.join(here, 'posts')).filter((f) => f.endsWith('.mjs')))
  posts.push((await import(pathToFileURL(path.join(here, 'posts', f)))).default);
posts.sort((a, b) => b.published.localeCompare(a.published));
for (const p of posts) {
  if (!STAGES.some((s) => s[0] === p.stage)) throw new Error(`단계 오류: ${p.slug}`);
  if (!/^[a-z0-9-]+$/.test(p.slug)) throw new Error(`주소 오류: ${p.slug}`);
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// 원본 줄바꿈(CRLF/LF)을 그대로 지킨다
const load = (f) => { const raw = fs.readFileSync(path.join(root, f), 'utf8'); return { text: raw.replace(/\r\n/g, '\n'), crlf: raw.includes('\r\n') }; };
const save = (f, text, crlf) => fs.writeFileSync(path.join(root, f), crlf ? text.replace(/\n/g, '\r\n') : text);
const homeFile = load('index.html'), home = homeFile.text;
const pick = (re) => (home.match(re) || [''])[0];
const pixel = pick(/<!-- Meta Pixel Code -->[\s\S]*?<!-- End Meta Pixel Code -->/);
const smart = pick(/<!-- Smartlog -->[\s\S]*?<!-- End Smartlog -->/);
if (!pixel || !smart) throw new Error('홈의 추적 코드를 찾지 못함');

const head = ({ title, desc, url, ld, type }) => `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
${pixel}
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta name="author" content="법무법인 현암" />
<meta name="robots" content="${pub ? 'index, follow, max-snippet:-1, max-image-preview:large' : 'noindex, nofollow'}" />
<link rel="canonical" href="${url}" />
<link rel="icon" href="/favicon.ico" sizes="32x32" />
<link rel="icon" type="image/png" href="/favicon-192.png" sizes="192x192" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<meta property="og:type" content="${type}" />
<meta property="og:site_name" content="법무법인 현암" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}/assets/img/og.jpg" />
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
<link rel="stylesheet" href="/css/style.css" />
<link rel="stylesheet" href="/css/column.css" />
<script>
/* 칼럼으로 처음 들어온 방문을 접수 시트에 '칼럼'으로 남긴다 (js/main.js 의 hy_src/hy_land 와 같은 규칙) */
try{if(!sessionStorage.getItem('hy_src')){var u=new URLSearchParams(location.search),s=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].map(function(k){return u.get(k)}).filter(Boolean).join(' / ');if(!s){var r=document.referrer,h=r?new URL(r).hostname:'';s=!h?'직접 유입':/google/.test(h)?'구글':/naver/.test(h)?'네이버':/daum|kakao/.test(h)?'다음/카카오':/bing/.test(h)?'빙':/hyeonam\\.com/.test(h)?'사이트 내부':h}sessionStorage.setItem('hy_src',s);sessionStorage.setItem('hy_land',u.get('utm_source')==='bittalgil'?'빚탈길':'칼럼')}}catch(e){}
</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body class="cl">
<a class="skip-link" href="#main">본문 바로가기</a>
<header class="cl-top"><div class="cl-in">
<a href="/" aria-label="법무법인 현암 홈"><img src="/assets/img/logo.webp" alt="법무법인 현암" width="700" height="273" /></a>
<nav aria-label="주 메뉴"><a href="/#about">소개</a><a href="/#cases">성공사례</a><a href="/#faq">자주 묻는 질문</a><a href="/column" class="on">칼럼</a><a href="/#location">오시는 길</a></nav>
<a class="cl-tel" href="tel:1668-5831">1668-5831</a><a class="cl-pill" href="/#contact">무료 자격진단 신청</a>
<details class="cl-menu"><summary>메뉴</summary><div><a href="/">홈</a><a href="/#about">소개</a><a href="/#cases">성공사례</a><a href="/#faq">자주 묻는 질문</a><a href="/column">칼럼</a><a href="/#location">오시는 길</a></div></details>
</div></header>`;
const foot = `<footer class="cl-foot"><div class="cl-in"><div>법무법인 현암 서초분사무소<br />서울특별시 서초구 서초중앙로22길 97, 5층 (서초동)<br />대표 이상곤 &nbsp; 광고책임변호사 정창희 &nbsp; <span>사업자등록번호 156-85-02574</span><br /><a href="/privacy">개인정보처리방침</a> &nbsp; <a href="/terms">이용약관</a></div><a class="cl-num" href="tel:1668-5831">1668-5831</a></div></footer>
<div class="cl-bar"><a href="tel:1668-5831">전화상담</a><a href="https://pf.kakao.com/_xbqUSX/chat" target="_blank" rel="noopener">카톡상담</a><a class="go" href="/#contact">무료 자격진단 신청</a></div>
${smart}
</body>
</html>
`;
const org = { '@type': 'LegalService', '@id': `${SITE}/#organization`, name: '법무법인 현암 서초분사무소', url: `${SITE}/` };
const row = (p) => `<li><a href="/column/${p.slug}"><h3>${esc(p.title)}</h3><p>${esc(p.answer)}</p></a></li>`;
const crumb = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
const out = path.join(root, 'column');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// 홈 칸에 보여 줄 글
const FEATURE = ['choegeun-daechul-3gaewol', 'geumji-myeongryeong-gigak', 'chaegwonja-jiphoe-bulcham'].map((s) => posts.find((p) => p.slug === s)).filter(Boolean);
const shown = STAGES.filter((s) => posts.some((p) => p.stage === s[0]));
fs.writeFileSync(path.join(out, 'index.html'), head({
  title: '개인회생·파산 칼럼 | 법무법인 현암',
  desc: '개인회생을 알아볼 때, 신청한 직후, 법원이 심사할 때, 납부하는 동안 많이 묻는 질문과 답을 단계별로 모았습니다.',
  url: `${SITE}/column`, type: 'website',
  ld: { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': `${SITE}/column`, url: `${SITE}/column`, name: '개인회생·파산 칼럼', inLanguage: 'ko-KR', publisher: org },
    { '@type': 'ItemList', itemListElement: posts.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/column/${p.slug}`, name: p.title })) },
    crumb([['홈', `${SITE}/`], ['칼럼', `${SITE}/column`]]),
  ] },
}) + `<main id="main"><section class="cl-hero"><div class="cl-in"><h1>개인회생·파산 칼럼</h1><p>지금 어느 단계인지 고르세요. 그때 많이 묻는 질문과 답을 모았습니다.</p><ul>${shown.map((s) => `<li><a href="#${s[1]}">${s[0]}<span>${posts.filter((p) => p.stage === s[0]).length}편</span></a></li>`).join('')}</ul></div></section><div class="cl-in">${shown.map((s) => `<section class="cl-grp" id="${s[1]}"><div><h2>${s[0]}</h2><p>${s[2]}</p></div><ul class="cl-rows">${posts.filter((p) => p.stage === s[0]).map(row).join('')}</ul></section>`).join('')}</div></main>` + foot);

for (const p of posts) {
  const url = `${SITE}/column/${p.slug}`;
  // 같은 단계 안에서 다음 글 3편을 돌아가며 잇는다(모든 글이 다른 글에서 링크를 받게)
  const same = posts.filter((x) => x.stage === p.stage), at = same.indexOf(p);
  const rel = [...same.slice(at + 1), ...same.slice(0, at), ...posts.filter((x) => x.stage !== p.stage)].slice(0, 3);
  const person = { '@type': 'Person', '@id': `${SITE}/#lawyer-jeongchanghee`, name: p.reviewer, jobTitle: "변호사", worksFor: { '@id': `${SITE}/#organization` } };
  const day = p.updated || p.published;
  fs.writeFileSync(path.join(out, `${p.slug}.html`), head({
    title: `${p.title} | 법무법인 현암`, desc: p.description, url, type: 'article',
    ld: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'Article', '@id': `${url}#article`, headline: p.title, description: p.description, inLanguage: 'ko-KR', datePublished: p.published, dateModified: day, mainEntityOfPage: url, image: `${SITE}/assets/img/og.jpg`, author: org, publisher: org, ...(p.reviewed ? { editor: person } : {}) },
      crumb([['홈', `${SITE}/`], ['칼럼', `${SITE}/column`], [p.title, url]]),
    ] },
  }) + `<main id="main" class="cl-art"><article><nav class="cl-bc" aria-label="현재 위치"><a href="/column">칼럼</a> &nbsp;›&nbsp; <a href="/column#${STAGES.find((s) => s[0] === p.stage)[1]}">${p.stage}</a></nav><h1>${esc(p.title)}</h1>
<div class="cl-by"><span>작성 <b>법무법인 현암</b></span>${p.reviewed ? `<span>감수 <b>변호사 ${p.reviewer}</b></span>` : ''}<span>${p.updated ? '고친 날' : '올린 날'} <b>${day.replace(/-/g, '. ')}.</b></span></div>
<div class="cl-ans"><h2>먼저 답부터</h2><p>${esc(p.lead)}</p></div>
<div class="cl-body">${p.sections.map(([h, b], i) => `<h2 id="p${i + 1}">${esc(h)}</h2>${b}`).join('')}</div>
<div class="cl-src"><b>근거</b>${p.sources.map(([t, u]) => (u ? `<a href="${encodeURI(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t))).join('<br />')}<br />이 글은 일반적인 안내이며, 사건마다 결론이 다를 수 있습니다.</div></article>
<aside><div class="cl-cta"><h3>${esc(p.cta)}</h3><a class="w" href="/#contact">무료 자격진단 신청</a><a class="t" href="tel:1668-5831">1668-5831</a></div>
<div class="cl-toc"><h3>이 글의 순서</h3><ul>${p.sections.map(([h], i) => `<li><a href="#p${i + 1}">${esc(h)}</a></li>`).join('')}</ul></div>
${rel.length ? `<div class="cl-rel"><h3>이어서 볼 글</h3><ul>${rel.map((r) => `<li><a href="/column/${r.slug}">${esc(r.title)}</a></li>`).join('')}</ul></div>` : ''}</aside></main>` + foot);
}

// 홈: 자주 묻는 질문 아래 칸 + 모바일 메뉴 + CSS. 표식 사이만 바꾼다(여러 번 돌려도 같음).
let h = home.replace(/<!-- COLUMN:START -->[\s\S]*?<!-- COLUMN:END -->\n\n/g, '');
const block = `<!-- COLUMN:START -->\n<section class="cl-home section" id="column"><div class="cl-in"><div><h2>개인회생 칼럼</h2><p>상담에서 자주 나오는 질문에 답한 글입니다.</p><a class="cl-pill" href="/column">칼럼 전체 보기</a></div><ul class="cl-rows">${FEATURE.map(row).join('')}</ul></div></section>\n<!-- COLUMN:END -->\n\n`;
const mark = '\n<!-- ================= ⑪ 오시는 길 ====';
if (h.split(mark).length !== 2) throw new Error('홈 삽입 위치를 찾지 못함');
h = h.replace(mark, '\n' + block + mark.slice(1));
if (!h.includes('css/column.css')) h = h.replace('<link rel="stylesheet" href="css/style.css" />', '<link rel="stylesheet" href="css/style.css" />\n<link rel="stylesheet" href="css/column.css" />');
if (!h.includes('href="/column">칼럼</a>')) h = h.replace('<li><a href="#contact">상담신청</a></li>', '<li><a href="/column">칼럼</a></li>\n      <li><a href="#contact">상담신청</a></li>');
save('index.html', h, homeFile.crlf);

const smFile = load('sitemap.xml');
let sm = smFile.text.replace(/\s*<url>\s*<loc>https:\/\/hyeonam\.com\/column[\s\S]*?<\/url>/g, '');
const last = posts.map((p) => p.updated || p.published).sort().pop();
sm = sm.replace(/\s*<\/urlset>/, `\n  <url>\n    <loc>${SITE}/column</loc>\n    <lastmod>${last}</lastmod>\n  </url>${posts.map((p) => `\n  <url>\n    <loc>${SITE}/column/${p.slug}</loc>\n    <lastmod>${p.updated || p.published}</lastmod>\n  </url>`).join('')}\n</urlset>`);
save('sitemap.xml', sm, smFile.crlf);
console.log(`${pub ? '공개용' : '미리보기(noindex)'} 빌드: 글 ${posts.length}편`);
