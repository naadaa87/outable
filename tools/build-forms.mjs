/* 양식 자료실(/forms), 전체 페이지(/all), 콘텐츠 원칙(/editorial), AI가 읽는 마크다운(.md) — build.mjs 에서 불러 씁니다 */

const listMd = (a) => a.map((x) => `- ${x}`).join('\n');
const faqMd = (f) => f.map(([q, a]) => `### ${q}\n${a}`).join('\n\n');

export function buildForms({ page, write, S, crumb, hero, faqHtml, faqLd, esc, C, forms, FDATE }) {
  const G = Object.fromEntries(C.guides.map((g) => [g.id, g]));
  const groups = [...new Set(forms.map((f) => f.group))];
  const cr = crumb(S, [['홈', '/'], ['양식 자료실']]);
  const hubFaq = [
    ['양식은 무료인가요?', '무료입니다. 가입하지 않아도 복사하거나 텍스트 파일로 받을 수 있고, 모임과 학교 안에서 자유롭게 고쳐 써도 됩니다.'],
    ['한글(HWP)이나 워드 파일로도 받을 수 있나요?', '지금은 텍스트로 드립니다. 복사해서 한글, 워드, 구글 문서, 노션에 붙여 넣으면 줄이 그대로 들어갑니다. 표로 바꿀 칸은 세로줄(|)로 나눠 두었습니다.'],
    ['법률 검토를 받은 문서인가요?', '아닙니다. 모임과 행사에서 자주 쓰는 상황을 바탕으로 만든 예시입니다. 규모가 큰 행사나 계약에는 학교 담당 부서나 전문가의 확인을 받으세요.'],
  ];
  page('forms.html', {
    path: '/forms', page: 'forms', pri: 0.9,
    title: `동아리·학생회 양식 모음 — 회칙·기획서·결산서·협찬 제안서 ${forms.length}종 | 아웃테이블`,
    desc: '동아리 회칙, 가입 신청서, 모집글, 인수인계서, 행사 기획서, MT 안내문, 개인정보 동의서, 환불 규정, 결산서, 협찬 제안서까지. 복사해서 바로 쓰는 양식을 무료로 모았습니다.',
    main: `${cr.html}${hero('FORMS', '양식 자료실', '모임과 행사를 준비할 때 꼭 찾게 되는 문서를 모았습니다. 대괄호 안만 바꿔 쓰세요. 가입하지 않아도 됩니다.')}
<section class="sec"><div class="wrap"><p class="chips guide-nav">${groups.map((g, i) => `<a class="chip" href="#g${i + 1}">${esc(g)} ${forms.filter((f) => f.group === g).length}</a>`).join('')}</p>
${groups.map((g, i) => `<h2 class="sec-title sm" id="g${i + 1}">${esc(g)}</h2><div class="grid3">${forms.filter((f) => f.group === g).map((f) => `<a class="card guide-card" href="/forms/${f.id}"><h3>${f.icon} ${esc(f.name)} 양식</h3><p>${esc(f.desc)}</p></a>`).join('')}</div>`).join('\n')}
<div class="narrow prose"><h2>자주 묻는 것</h2>${faqHtml(hubFaq)}</div>
<p class="center mt"><a class="btn line" href="/guide">운영 가이드 읽기</a> <a class="btn line" href="/play">모임 도구 쓰기</a></p></div></section>`,
    jsonld: [cr.ld, faqLd(hubFaq), { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '동아리·학생회 양식 자료실', url: S.site + '/forms', isPartOf: { '@id': S.site + '/#site' }, mainEntity: { '@type': 'ItemList', numberOfItems: forms.length, itemListElement: forms.map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: f.name + ' 양식', url: `${S.site}/forms/${f.id}` })) } }],
  });
  for (const f of forms) {
    const c2 = crumb(S, [['홈', '/'], ['양식 자료실', '/forms'], [f.name]]);
    const same = [...forms.filter((x) => x.id !== f.id && x.group === f.group), ...forms.filter((x) => x.group !== f.group)].slice(0, 5);
    page(`forms/${f.id}.html`, {
      path: `/forms/${f.id}`, page: 'form', pri: 0.8, ogType: 'article', title: `${f.title} | 아웃테이블`, desc: f.desc, md: `/forms/${f.id}.md`, published: FDATE,
      main: `${c2.html}<article class="sec"><div class="wrap narrow prose">
<p class="chips"><a class="chip" href="/forms">${esc(f.group)}</a></p><h1 class="h-page">${f.icon} ${esc(f.title.split(' — ')[0])}</h1><p class="lead sm">${esc(f.desc)}</p>
<div class="answer"><b>한눈에 보기</b><p>${esc(f.answer)}</p></div>
<h2>이럴 때 씁니다</h2><ul>${f.use.map((u) => `<li>${esc(u)}</li>`).join('')}</ul>
<h2 id="form">${esc(f.name)} 양식</h2>
<div class="form-bar"><button class="btn" data-copy-from="#form-body">전체 복사</button><a class="btn line" href="/forms/${f.id}.txt" download="${esc(f.name)} 양식.txt">텍스트로 받기</a><button class="btn line" data-print>인쇄</button></div>
<pre class="form-body" id="form-body" tabindex="0">${esc(f.body)}</pre>
${f.note ? `<p class="mute small">${esc(f.note)}</p>` : ''}
<h2>쓸 때 도움이 되는 점</h2>${f.tips.map(([h, p]) => `<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join('')}
<div class="points"><b>자주 빠뜨리는 것</b><ul>${f.miss.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></div>
<h2 id="faq">자주 묻는 것</h2>${faqHtml(f.faq)}
<div class="card rel"><b>함께 보면 좋은 글</b><ul class="link-list">${f.tool ? `<li><a href="${f.tool[1]}">${esc(f.tool[0])} →</a></li>` : ''}${f.guides.filter((i) => G[i]).map((i) => `<li><a href="/guide/${i}">${esc(G[i].title)} →</a></li>`).join('')}</ul></div>
<h2>다른 양식</h2><p class="chips kind-chips">${same.map((x) => `<a class="chip" href="/forms/${x.id}">${x.icon} ${esc(x.name)}</a>`).join('')}<a class="chip" href="/forms">전체 ${forms.length}종</a></p>
<p><button class="btn line" data-share>이 양식 공유</button></p></div></article>`,
      jsonld: [c2.ld, faqLd(f.faq), { '@context': 'https://schema.org', '@type': 'DigitalDocument', '@id': `${S.site}/forms/${f.id}#doc`, name: `${f.name} 양식`, description: f.answer, url: `${S.site}/forms/${f.id}`, inLanguage: 'ko', isAccessibleForFree: true, datePublished: FDATE, encodingFormat: 'text/plain', keywords: `${f.name} 양식, ${f.name} 예시`, author: { '@id': S.site + '/#org' }, publisher: { '@id': S.site + '/#org' }, isPartOf: { '@id': S.site + '/#site' } }],
    });
    write(`forms/${f.id}.txt`, f.body + `\n\n―\n아웃테이블 양식 자료실 ${S.site}/forms/${f.id}\n`);
    write(`forms/${f.id}.md`, `# ${f.title.split(' — ')[0]}\n\n> ${f.answer}\n\n원문: ${S.site}/forms/${f.id}\n발행: 아웃테이블(OUTABLE)\n\n## 이럴 때 씁니다\n${listMd(f.use)}\n\n## 양식\n\n\`\`\`text\n${f.body}\n\`\`\`\n\n## 쓸 때 도움이 되는 점\n${f.tips.map(([h, p]) => `### ${h}\n${p}`).join('\n\n')}\n\n## 자주 빠뜨리는 것\n${listMd(f.miss)}\n\n## 자주 묻는 것\n${faqMd(f.faq)}\n`);
  }
}

/* 가이드·안내 페이지의 마크다운판 */
export function guideMd(g, S) {
  return `# ${g.title}\n\n> ${g.answer}\n\n원문: ${S.site}/guide/${g.id}\n분류: ${g.cat} · 처음 쓴 날 ${g.date} · 고친 날 ${g.updated || g.date}\n발행: 아웃테이블(OUTABLE)\n${g.points ? `\n## 핵심\n${listMd(g.points)}\n` : ''}${g.steps ? `\n## 순서\n${g.steps.map(([n, t], i) => `${i + 1}. **${n}** ${t}`).join('\n')}\n` : ''}\n${g.sections.map(([h, p, l]) => `## ${h}\n${p}${l ? '\n' + listMd(l) : ''}`).join('\n\n')}\n${g.table ? `\n## ${g.table.cap}\n\n| ${g.table.head.join(' | ')} |\n|${g.table.head.map(() => '---').join('|')}|\n${g.table.rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}\n` : ''}\n## 자주 묻는 것\n${faqMd(g.faq)}\n${g.links ? `\n## 관련 도구\n${g.links.map(([l, h]) => `- [${l}](${S.site}${h})`).join('\n')}\n` : ''}`;
}

export function buildMeta({ page, S, crumb, hero, esc, out }) {
  const e = crumb(S, [['홈', '/'], ['콘텐츠 원칙']]);
  page('editorial.html', { path: '/editorial', page: 'editorial', pri: 0.4, title: '콘텐츠 원칙 — 가이드와 양식을 쓰고 고치는 기준 | 아웃테이블', desc: '아웃테이블의 가이드, 모임 사전, 양식 자료실을 누가 쓰고 어떤 기준으로 고치는지, 틀린 내용을 알리는 방법을 안내합니다.',
    main: `${e.html}${hero('EDITORIAL', '콘텐츠 원칙', '가이드와 양식을 쓰고 고치는 기준입니다.')}<section class="sec"><div class="wrap narrow prose">
<h2>누가 쓰나</h2><p>가이드, 모임 사전, 양식은 아웃테이블 운영팀이 올리고 관리합니다. 아웃테이블은 2014년 대학생 연합동아리 네트워크로 시작했고, 그때 함께 겪은 장소·후원·홍보 고민을 글의 출발점으로 삼습니다. 회원이 게시판에 쓴 글은 회원 개인의 의견입니다.</p>
<h2>지키는 것</h2><ul><li>맨 위에 답을 먼저 쓰고, 이유와 방법을 그 아래에 적습니다.</li><li>금액, 수량, 기간은 이해를 돕는 예시입니다. 실제 조건은 지역과 시기에 따라 다릅니다.</li><li>개인정보, 환불, 세금, 광고 표시처럼 법과 관련된 내용은 일반적인 안내이며 법률·세무 자문이 아닙니다.</li><li>협찬이나 제휴로 쓴 글이 생기면 글머리에 그 사실을 적습니다.</li><li>아웃테이블의 기능을 소개할 때는 되는 것과 아직 안 되는 것을 함께 적습니다.</li></ul>
<h2>고치는 방법</h2><p>제도가 바뀌거나 틀린 내용을 알게 되면 고치고, 글 위쪽의 고친 날을 바꿉니다. 잘못된 곳을 발견하셨다면 <a href="mailto:${S.email}?subject=콘텐츠 정정">${S.email}</a>로 주소와 함께 알려 주세요.</p>
<h2>옮겨 쓰기</h2><p>양식은 모임과 학교 안에서 자유롭게 고쳐 쓰셔도 됩니다. 가이드를 인용할 때는 글 주소를 함께 적어 주세요. AI 검색 서비스가 읽을 수 있도록 <a href="/llms.txt">llms.txt</a>와 글마다 마크다운 문서를 공개하고 있습니다.</p>
<p class="btns"><a class="btn line" href="/guide">운영 가이드</a><a class="btn line" href="/forms">양식 자료실</a><a class="btn line" href="/about">아웃테이블 이야기</a></p></div></section>`, jsonld: [e.ld] });

  const c = crumb(S, [['홈', '/'], ['전체 페이지']]);
  const sect = [['행사 운영', (p) => /^\/(organize|events|quote|sponsor|for)(\/|$)/.test(p)], ['모임과 커뮤니티', (p) => /^\/(tables|community|collab|ranking|register|levels|season|benefits|partner|join)$/.test(p)], ['운영 가이드', (p) => p.startsWith('/guide')], ['양식 자료실', (p) => p.startsWith('/forms')], ['놀이터와 도구', (p) => p.startsWith('/play')]];
  const used = new Set();
  const blocks = sect.map(([n, t]) => { const l = out.filter((p) => t(p.path)); l.forEach((p) => used.add(p.path)); return [n, l]; });
  blocks.push(['아웃테이블', out.filter((p) => !used.has(p.path) && p.path !== '/all')]);
  page('all.html', { path: '/all', page: 'all', pri: 0.5, title: '전체 페이지 — 아웃테이블 한눈에 찾기 | 아웃테이블', desc: '아웃테이블의 행사 운영 안내, 모임 찾기, 운영 가이드, 양식, 도구를 한 페이지에서 모두 찾을 수 있습니다.',
    main: `${c.html}${hero('ALL', '전체 페이지', '찾는 것이 어디 있는지 모르겠다면 여기서 찾아보세요.')}<section class="sec"><div class="wrap narrow">${blocks.map(([n, l]) => `<h2 class="sec-title sm">${n}</h2><ul class="all-list">${l.map((p) => `<li><a href="${p.path}">${esc(p.title.split(' | ')[0])}</a></li>`).join('')}</ul>`).join('')}</div></section>`, jsonld: [c.ld] });
}
