/* 톡클라우드 만료 예고 UT (2차) — 1부 Recall 인터뷰(문제 인식) → 2부 A/B UT
   문제: 사용자는 톡클라우드의 필요성을 느끼지만 너무 늦게 느낀다 (파일이 사라지고 나서야)
   A/B 설계 (Figma 818:22931 'A/B 검증 설계' 871:8940)
     공통 시나리오: 오늘 11/3(화) 밤 11:01. 밤 10:01에 강팀장님이 밤늦게 미안하다며 10/21 UI 화면을 내일 출근 전까지 보내 달라고 했고,
       지현은 찾아서 메일로 보내 드림(10:52, 팀장님 '고마워요' 10:55). 그런데 그 자료(사진 6장 + 파일 2개 = 8개)는 단톡방에만 있고 내일(11/4) 사라짐.
       업무 파일을 기기에 따로 옮겨 두지 않았음 · 밤이라 다른 팀원에게 다시 달라고 하기 껄끄러움
     공통 시작: 11:01 잠금 화면에 톡클라우드 알림 '곧 보관이 만료되는 데이터가 있어요' (A·B 같음). 5초 보여 주고 누르지 않고 넘어감
     A · 단톡방 알림 (가설 ①): 잠금 화면 뒤 단톡방, 위에 '11월 4일까지 8개가 사라져요' → 누르면 톡클라우드 창(곧 사라지는 8개) → 사진·파일 탭 (?ab=A)
     B · 채팅 목록 점 (가설 ②): 잠금 화면 뒤 채팅 목록. Deasign Team 5 옆 주황 점 + 처음 한 번 '오른쪽으로 밀어 보세요' 신호 → 밀면 톡클라우드 버튼
       → 날짜별 보기 '11.4 만료 예정 D-1' · 캘린더 · 10/21 사진 뷰어 '11월 4일에 사라져요 · 영구 보관하기' (프로토타입 ?ab=B, Figma 8100-1 · 874:85496)
     끝은 같게 (가설 ③): 두 그룹 모두 구독 화면(50GB 추천 · 사용 패턴 · 구독 전 안내)
     그룹: 참여자를 반으로 나눠 A 또는 B 하나만. 연구 전체 요약은 그룹별로 나뉨(groupBy: ab)
     똑같이 잴 것: ① 사라지기 전에 알아챘나 ② 무엇이·언제 맞혔나 ③ 오늘 밤에 챙겨 뒀나 ④ 구독 의향(1~7)과 이유
   파일럿(11/8) 반영: 미구독자만 · 소리 내어 말하기 · 힌트 없음 · 구독 직전 멈추고 열린 질문 · 탓하는 말투 금지 · 참여자 문구에 정답 단어 금지 */
UT_STUDY(H => {
  const PROTO = 'https://ssio9x.github.io/talkdrawer-prototype/chat-swipe/?v=26';
  const frame = (ab, hash = '') => `<iframe title="프로토타입" src="${PROTO}&ab=${ab}${hash}" style="position:absolute;inset:0;width:402px;height:874px;border:0" allow="clipboard-read"></iframe>`;
  // 인터뷰 질문 단계: 참여자 화면 문구(p)와 진행자 대사(say)
  const q = (id, title, p, extra = {}) => Object.assign({ id, type: 'talk', title, participantText: p,
    checklist: [{ label: title, say: p.replace(/\n/g, ' ') }] }, extra);
  const NO_BLAME = '왜 그렇게 하셨어요? 대신 "그때 어떤 생각이 드셨어요?"로 물어요.';

  return {
    id: 'talkcloud-expiry-ut',
    title: '톡클라우드 만료 예고 UT (2차 · 미구독자)',
    desc: '1부 Recall 인터뷰(문제 인식) → 2부 A/B UT (A 경고 · B 탐색, 끝은 같은 구독 화면) · 대상: 지금 톡클라우드를 구독하지 않는 직장인(해 본 적 없음 · 해 봤지만 해지) · 약 35분',
    frame: { w: 402, h: 874 },
    participantView: 'screen-only',
    bannedWords: ['만료', '톡클라우드', '구독', '배너', '사라', '보관', '저장'],
    unavailableText: '이번 테스트에서는 구현되지 않은 기능이에요.',

    participantFields: [
      { id: 'ab', label: '그룹 (참여자를 반으로 나눠 하나만)', type: 'select', required: true, wide: true, options: [
        { value: 'A', label: 'A · 경고 (가설 ①: 알림을 받음)' },
        { value: 'B', label: 'B · 탐색 (가설 ②: 경고 없이 스스로 찾음)' },
      ] },
      { id: 'sub', label: '톡클라우드 구독 경험 (선별 설문)', type: 'select', required: true, wide: true, options: [
        { value: 'never', label: '구독해 본 적 없음 (대상)' },
        { value: 'past', label: '구독해 봤지만 지금은 구독하지 않음 (대상)' },
        { value: 'used', label: '지금 구독 중 (집계 제외)' },
      ] },
      { id: 'job', label: '직무', type: 'text' },
      { id: 'phone', label: '휴대폰', type: 'select', options: [{ value: 'iphone', label: '아이폰' }, { value: 'galaxy', label: '갤럭시' }] },
    ],
    groupBy: 'ab',
    order: { mode: 'fixed' },

    results: ['성공', '부분 성공', '실패', '포기'],
    marks: ['망설임·헷갈림', '진행자에게 질문', '광고로 느낌', '잘못 판단(오판)', '감정 표현'],

    scores: {
      seq: { label: 'SEQ', q: '방금 한 일은 얼마나 어렵거나 쉬웠나요?', min: '매우 어려웠다', max: '매우 쉬웠다' },
      regret: { label: '아쉬웠던 정도', q: '1부터 7까지 점수로 치면 얼마나 아쉬우셨어요?', min: '최악', max: '평범' },
      intent: { label: '구독 의향', q: '지금이라면 구독할 마음이 얼마나 드세요?', min: '전혀 없다', max: '매우 크다' },
      loss: { label: '잃으면 아까운 정도', q: '이 사진·파일을 못 보게 되면 얼마나 아까울 것 같아요?', min: '전혀 안 아깝다', max: '매우 아깝다' },
    },

    steps: [
      // ═════ 0. 시작 ═════
      { id: 'hello', type: 'talk', title: '인사 · 녹음 동의 · 진행 방법',
        participantText: '정답은 없어요.\n생각나는 걸 편하게 소리 내어 말씀해 주세요.',
        script: ['오늘은 앞부분은 편하게 경험을 여쭤보고, 뒷부분은 화면을 직접 써 보시는 순서예요.', 'OOO님을 평가하는 게 아니라 화면을 테스트하는 자리라, 틀린 답은 없어요.'],
        checklist: [
          { label: '녹음 동의', say: '진행 내용을 녹음해도 될까요? 제 학습에만 쓰고 밖에 공개하지 않아요.' },
          { label: '선별 확인 (미구독자만)', say: '카카오톡 톡클라우드(옛 톡서랍)를 구독해 보신 적 있으세요? (세션 시작 전 위 선별 설문 칸에서 확인)' },
          { label: '화면 공유 확인', say: '(시작 5분 전) 전체 화면 공유와 링크가 열리는지 확인했나요?' },
        ] },

      // ═════ 1부. Recall 인터뷰 — 문제 인식: "필요성을 너무 늦게 느낀다 (사라지고 나서야)" ═════
      q('c1', '맥락 · 업무 단톡방', '회사 일로 카톡 단톡방에서 사진이나 파일을 얼마나 자주 주고받으세요?\n주로 어떤 걸 주고받으세요?'),
      q('c2', '맥락 · 받은 뒤 하는 일', '받은 사진·파일은 보통 어떻게 하세요?\n따로 옮겨 두는 것과 그냥 두는 것은 어떻게 나뉘나요?'),

      q('r1', 'Recall 1 · 최근 경험', '카톡에서 예전에 주고받은 사진이나 파일을 다시 열려고 했는데\n안 열린 적이 있으세요? 가장 최근 일을 말씀해 주세요.',
        { checklist: [{ label: 'Recall 1 · 최근 경험', say: '예전에 주고받은 사진·파일을 다시 열려고 했는데 안 열린 적이 있으세요? 가장 최근 일을 말씀해 주세요. (없으면 → 주변에서 겪은 일 → 그래도 없으면 r5로)' }] }),
      q('r2', 'Recall 2 · 언제 알았는지 (늦게 느낌)', '못 보게 됐다는 걸 언제, 어떻게 처음 아셨어요?',
        { evals: [{ id: 'late', type: 'choice', label: '알게 된 시점', options: ['필요해서 열었을 때 처음 앎 (사라진 뒤)', '사라지기 전에 알았음', '기억 안 남'] }] }),
      q('r3', 'Recall 3 · 미리 알림을 받았는지 [가설 ①]', '안 열리기 전에, 곧 못 보게 된다는 걸 알려 주는 안내를 본 적이 있으세요?\n있었다면 어디에서, 어떤 안내였어요?',
        { evals: [{ id: 'warned', type: 'choice', label: '미리 받은 안내 [가설 ① 경고를 안 해줘서]', options: ['본 적 없음', '봤지만 신경 안 씀', '봤고 대비함'] }] }),
      q('r4', 'Recall 4 · 무엇이 사라질지 알았는지 [가설 ②]', '그때 어떤 사진·파일을 언제부터 못 보게 되는지 알 수 있었나요?\n지금 이 순간, 곧 못 보게 될 사진이 있는지 아세요?',
        { evals: [{ id: 'knowWhat', type: 'choice', label: '사라질 데이터를 아는지 [가설 ② 정확히 모름]', options: ['전혀 모름', '대충 앎 (오래되면 사라진다 정도)', '정확히 앎'] }] }),
      { id: 'r5', type: 'talk', title: 'Recall 5 · 그때 기분 · 아쉬운 정도', participantText: '그때 기분이 어떠셨어요?\n1부터 7까지 점수로 치면 얼마나 아쉬우셨어요?',
        checklist: [{ label: '그때 기분', say: '그때 기분이 어떠셨어요?' },
                    { label: '아쉬운 정도 (점수)', say: '1부터 7까지로 치면 얼마나 아쉬우셨어요? 화면에서 숫자를 눌러 주세요.', score: 'regret' },
                    { label: '그 점수를 고른 이유', say: '그 점수를 고르신 이유는요?' }],
        scores: ['regret'] },
      q('r6', 'Recall 6 · 그다음 한 일', '그다음에 어떻게 하셨어요? 결국 다시 구하셨어요?\n(보낸 사람에게 다시 요청, 갤러리 찾기, 포기 등)',
        { evals: [{ id: 'after', type: 'choice', label: '그 뒤 행동', options: ['다시 요청해 구함', '갤러리 등에서 찾음', '포기', '톡클라우드 구독 고민'] }] }),
      q('r7', 'Recall 7 · 그 뒤 바뀐 것', '그 일 이후에 사진·파일을 다루는 방식이 바뀐 게 있나요?'),
      q('r8', 'Recall 8 · 톡클라우드 인식 [가설 ③]', '카톡 사진·파일을 클라우드에 계속 남겨 주는 유료 서비스(옛 톡서랍)를\n들어보셨거나 안내를 보신 적 있으세요? 그때 쓰지 않으신 건 어떤 생각 때문이었어요?',
        { evals: [{ id: 'noValue', type: 'choice', label: '구독 안 한 이유 [가설 ③ 가치를 못 느낌]', options: ['필요를 못 느낌 (아직 잃은 게 없음)', '가격', '무엇을 해 주는지 모름', '몰랐음', '기타'] }] }),
      { id: 'r9', type: 'talk', title: 'Recall 9 · 문제 확인 정리', participantText: '그럼 이제 화면을 직접 써 보실게요.',
        checklist: [{ label: '정리 (진행자만)', say: '(속으로 정리) 사라진 뒤에야 알았나 / 미리 경고가 없었나 / 무엇이 사라질지 몰랐나 / 가치를 못 느꼈나 — 아래 평가에 표시' }],
        evals: [{ id: 'problem', type: 'choice', label: '문제(필요성을 너무 늦게 느낀다)가 이 참여자에게 있었나', options: ['있음 (사라진 뒤 앎)', '부분적', '없음'] }] },

      // ═════ 2부. A/B UT — 같은 시작·같은 과제, 다른 건 경고가 있느냐(A) / 스스로 찾게 하느냐(B) ═════
      { id: 's0', type: 'talk', title: '상황 안내 [A·B 공통]',
        participantText: '지금은 11월 3일 화요일 밤 11시예요.\nOOO님은 디자인팀 지현님이 되어 보실게요.\n팀 업무 자료는 회사 단톡방에서 주고받고, 따로 옮겨 두지는 않았어요.\n밤 10시쯤 강팀장님이 늦게 연락해 미안하다며\n10월 21일에 작업한 화면을 내일 출근 전까지 보내 달라고 했어요.\n조금 전에 찾아서 메일로 보내 드렸어요.',
        checklist: [
          { label: '상황 읽어 주기', say: '지금은 11월 3일 화요일 밤 11시예요. 지현님이 되어 보실게요. 팀 업무 자료는 회사 단톡방에서 주고받고, 따로 옮겨 두지는 않았어요. 밤 10시쯤 강팀장님이 10월 21일 화면을 내일 출근 전까지 보내 달라고 해서, 조금 전에 찾아서 메일로 보내 드렸어요.' },
          { label: '상황 보충 (물어보면)', say: '밤 11시라 다른 팀원에게 연락하기는 좀 껄끄러운 시간이에요.' },
        ] },
      { id: 't1', type: 'task', title: 'T1 [공통 시작 · 측정 ①③] 방금 온 알림 확인하기',
        participantText: '휴대폰에 알림이 와 있어요.\n잠깐 보고 평소처럼 넘긴 뒤 카톡을 열었어요.\n이제 하고 싶은 대로 해 보세요.',
        start: { A: 'p_lock_a', B: 'p_lock_b' },
        script: ['(힌트 없이 지켜봐요. 곧 못 보게 되는 사진·파일을 언제, 무엇을 보고 알아채는지 기록해요)',
          '(공통) 잠금 화면은 5초 뒤 저절로 넘어가요. 누르라고 하지 않아요',
          { A: '(A) 넘어가면 단톡방이에요. 위의 "11월 4일까지 8개가 사라져요" 알림을 누르는지, 누른 뒤 톡클라우드 창(곧 사라지는 8개)을 읽는지 지켜봐요', B: '(B) 넘어가면 채팅 목록이에요. 주황 점과 처음 한 번 뜨는 "오른쪽으로 밀어 보세요" 신호를 보고 줄을 미는지, 톡클라우드에서 "11.4 만료 예정 D-1"·캘린더를 보는지, 10/21 사진을 눌러 뷰어 위 "11월 4일에 사라져요 · 영구 보관하기"를 보는지 지켜봐요. 신호는 설명하지 않아요' }],
        outcome: {
          success: [H.manual('사라지기 전에 스스로 알아챘다')],
          partial: [H.manual('진행자가 물은 뒤에 알아챘다')],
          fail: [H.manual('끝까지 알아채지 못했다')],
        },
        scores: ['seq'],
        evals: [
          { id: 'notice', type: 'choice', label: '[측정 ①] 사라지기 전에 알아챘나', options: ['스스로 알아챔', '진행자가 물은 뒤 알아챔', '끝까지 모름'] },
          { id: 'route', type: 'choice', label: '무엇을 보고 알아챘나', options: ['(공통) 잠금 화면 알림을 기억하고 찾아감', '(A) 단톡방 위 알림 → 톡클라우드 창', '(B) 주황 점 + 밀기 신호 → 밀어서 톡클라우드', '(B) 채팅방 메뉴에서 톡클라우드', '(B) 날짜 줄 D-1 / 캘린더 표시', '(B) 사진을 눌러 뷰어의 "11월 4일에 사라져요"', '못 알아챔'] },
          { id: 'hint', type: 'choice', label: '(B만) 밀기 신호를 보고 밀었나', options: ['보고 바로 밀었음', '봤지만 안 밀었음', '못 봄', '해당 없음 (A)'] },
          { id: 'saved', type: 'choice', label: '[측정 ③] 오늘 밤에 챙겨 뒀나', options: ['[저장]으로 기기에 저장함', '구독 화면까지 감', '이미 보냈으니 괜찮다고 함', '아무것도 안 함'] },
          { id: 'whyNot', type: 'memo', label: '챙겨 두지 않은 이유 (그대로) — 예: 이미 보냈다 · 메일에 있다 · 내 PC에 있다', say: '(안 챙겼다면) 오늘 밤에 따로 챙기지 않으신 건 어떤 생각 때문이었어요?' },
          { id: 'adFeel', type: 'choice', label: '알림을 광고처럼 느꼈나', options: ['광고 같다고 말함', '내 정보라고 받아들임', '언급 없음'], say: '(알림을 본 경우) 이 안내를 봤을 때 어떤 생각이 드셨어요?' },
          { id: 'lockSeen', type: 'choice', label: '잠금 화면 알림(5초)을 읽었나', options: ['읽고 내용을 말함', '봤지만 내용은 모름', '못 봄'], say: '(끝나고) 처음 잠금 화면에서 본 알림이 기억나세요? 무슨 내용이었어요?' },
          { id: 't1memo', type: 'memo', label: '알아챈 순간 한 말 (그대로)' },
        ] },

      { id: 't2', type: 'task', title: 'T2 [측정 ②] 무엇이, 언제 어떻게 되는지 말하기',
        participantText: '지금 휴대폰에서 앞으로 볼 수 없게 될 사진이나 파일이 있는지\n화면을 짚으며 말씀해 주세요.\n없다고 생각되면 없다고 말씀해 주셔도 돼요.',
        start: { A: 'p_keep', B: 'p_media_b' },
        script: ['(T1에서 이어서 해도 돼요. 참여자가 다 볼 때까지 기다려요)', NO_BLAME],
        checklist: [
          { label: '무엇이', say: '어떤 사진이나 파일 얘기인 것 같아요?' },
          { label: '언제', say: '그게 언제 어떻게 된다는 걸까요? 어디를 보고 그렇게 생각하셨어요?' },
          { label: 'Recall과 비교', say: '아까 말씀하신 그때와 비교하면, 지금은 무엇이 사라질지 알 수 있나요?' },
          { label: '얼마나 아까운지 (점수)', say: '이걸 못 보게 되면 얼마나 아까울 것 같아요? 화면에서 숫자를 골라 주세요.', score: 'loss' },
        ],
        outcome: {
          success: [H.manual('무엇(와이어프레임 사진 6장 등 8개)과 언제(오늘·내일)를 모두 맞게 말했다')],
          partial: [H.manual('둘 중 하나만 맞게 말했다')],
          fail: [H.manual('무엇도 언제도 맞게 말하지 못했다')],
        },
        scores: ['seq', 'loss'],
        evals: [
          { id: 'what', type: 'correct', label: '[측정 ②] 무엇이 사라지는지 맞게 말함', say: '정답: 10/21 와이어프레임 사진 6장 + 파일 2개 (총 8개)' },
          { id: 'when', type: 'correct', label: '[측정 ②] 언제인지 맞게 말함', say: '정답: IA 초안은 오늘(11/3), 사진·콘티는 내일(11/4)' },
          { id: 'mislead', type: 'memo', label: '헷갈린 문구 (짚은 곳 그대로)' },
        ] },

      // 끝은 같게 — 가설 ③ 구독할 가치를 못 느낌 → 50GB 추천 · 내 사용 패턴 · 구독 전 안내
      { id: 't3', type: 'task', title: 'T3 [공통 끝 · 측정 ④ · 가설 ③] 이 사진·파일을 어떻게 할지 해 보기',
        participantText: '이번에는 이 화면이에요.\n이 사진·파일들을 어떻게 하실지\n평소 하시던 대로 직접 해 보세요.',
        start: 'p_keep',
        script: ['(두 그룹 모두 같은 화면이에요. 아래로 내려 50GB 추천·사용 패턴을 읽는지 봐요. 약관 동의 창이 뜨거나 노란 버튼에 손이 가면 멈추고 물어요)', NO_BLAME],
        checklist: [
          { label: '구독 직전 멈춤 · 기대', say: '잠깐 멈출게요. 여기서 이걸 하면 아까 그 사진은 어떻게 될 것 같아요?' },
          { label: '근거 문구', say: '어느 문구를 보고 그렇게 생각하셨어요? 짚어 주세요.' },
          { label: '이미 지난 사진', say: '10월 19일 이전에 받은 사진들도 이걸 하면 다시 볼 수 있을까요?' },
          { label: '가치를 느낀 부분', say: '이 화면에서 "돈 낼 만하다" 또는 "아직은 아니다"라고 느끼게 한 부분이 있었나요?' },
          { label: '구독 의향 (점수)', say: '지금이라면 구독할 마음이 얼마나 드세요? 화면에서 숫자를 골라 주세요.', score: 'intent' },
        ],
        outcome: {
          success: [H.manual('구독 효과를 맞게 이해하고, 자기 말로 구독 가치(앞으로의 보관 등)를 설명했다')],
          partial: [H.manual('선택은 했지만 구독 효과를 일부 잘못 이해했다')],
          fail: [H.manual('이미 지난 사진도 돌아온다고 오해했거나, 가치를 느끼지 못했다')],
        },
        scores: ['seq', 'intent'],
        evals: [
          { id: 'choice', type: 'choice', label: '처음 고른 행동', options: ['[저장] 무료 저장', '50GB로 시작하기', '다른 용량 보기', '닫기·나중에', '정하지 못함'] },
          { id: 'valuePart', type: 'choice', label: '가치를 느낀 부분', options: ['곧 사라지는 내 사진', '50GB면 충분 · 1년 넉넉', '나와의 채팅 메모 패턴', '자주 주고받는 팀', '가격', '없음'] },
          { id: 'subEffect', type: 'correct', label: '구독 효과를 맞게 설명 (아직 남은 것과 앞으로 받는 것만 계속 보관)', options: ['맞음', '틀림', '혼동'] },
          { id: 'restore', type: 'correct', label: '이미 지난 사진은 돌아오지 않는다는 걸 앎', options: ['맞음 (안 돌아옴)', '틀림 (돌아온다)', '혼동'] },
          { id: 'whySub', type: 'choice', label: '[측정 ④] 구독(또는 안 함) 이유', options: ['앞으로의 백업', '지금 사진 지키기', '가격', '광고 같아서 거부', '아직 필요 없음', '기타'] },
          { id: 't3memo', type: 'memo', label: '구독 직전에 한 말 (그대로)' },
        ] },

      // ═════ 3부. 결과 · 문제로 돌아가기 ═════
      { id: 'after', type: 'task', title: '결과 화면 · 그때 이 안내가 있었다면',
        participantText: '이 화면을 보시고 드는 생각을 말씀해 주세요.',
        start: 'p_kept',
        checklist: [
          { label: '결과 이해', say: '이 화면은 무엇이 어떻게 됐다는 걸까요?' },
          { label: '감정', say: '이 화면을 보니 어떤 기분이 드세요?' },
          { label: 'Recall로 돌아가기 (핵심)', say: '아까 사진을 못 보게 됐던 그때, 미리 이런 안내를 받았다면 무엇이 달라졌을 것 같아요?' },
          { label: '안 했을 때 다음 행동', say: '(챙겨 두지 않았다면) 나중에 이 원본이 다시 필요해지면 어떻게 하실 것 같아요?' },
        ],
        evals: [
          { id: 'earlier', type: 'choice', label: '미리 알았다면 달라졌을까 (문제 해결 신호)', options: ['미리 저장·구독했을 것', '그래도 안 했을 것', '모르겠다'] },
          { id: 'feel', type: 'memo', label: '감정 발화 (그대로)' },
          { id: 'next', type: 'choice', label: '다음 행동 분류', options: ['되는 방법 (갤러리 찾기·재전송 요청·무료 저장)', '틀린 방법 (구독 후 기다리기·고객센터)', '포기'] },
        ] },

      { id: 'end', type: 'talk', title: '마무리',
        participantText: '마지막으로 몇 가지만 더 여쭤볼게요.',
        checklist: [
          { label: '가장 기억나는 문구', say: '오늘 본 화면 중에 가장 기억에 남는 문구가 있나요?' },
          { label: '실제로 받는다면', say: '이런 안내를 실제로 받는다면 어떻게 하실 것 같아요?' },
          { label: '더 알고 싶은 것', say: '결정하기 전에 더 알고 싶었던 게 있었나요?' },
        ],
        outro: ['오늘 참여해 주셔서 정말 감사합니다.'] },
    ],

    // 화면 = 실제 프로토타입. 확인용 주소로 시작 지점을 정해요
    links: [
      { label: '프로토타입 A (경고) 새 창', href: 'https://ssio9x.github.io/talkdrawer-prototype/chat-swipe/?v=26&ab=A', group: 'A' },
      { label: '프로토타입 B (탐색) 새 창', href: 'https://ssio9x.github.io/talkdrawer-prototype/chat-swipe/?v=26&ab=B', group: 'B' },
    ],
    screens: [
      { id: 'p_lock_a', group: 'A', name: 'A · 11:01 잠금 화면 5초 → 단톡방', html: frame('A') },
      { id: 'p_lock_b', group: 'B', name: 'B · 11:01 잠금 화면 5초 → 채팅 목록', html: frame('B') },
      { id: 'p_home_b', group: 'B', name: 'B · 채팅 목록 (주황 점 · 밀기 신호)', html: frame('B', '#home') },
      { id: 'p_chat_a', group: 'A', name: 'A · 채팅방 (위에 알림)', html: frame('A', '#chat') },
      { id: 'p_chat_b', group: 'B', name: 'B · 채팅방 (알림 없음)', html: frame('B', '#chat') },
      { id: 'p_media_a', group: 'A', name: 'A · 톡클라우드 사진 탭 (탭 아래 알림 줄)', html: frame('A', '#media') },
      { id: 'p_media_b', group: 'B', name: 'B · 톡클라우드 사진 탭 (날짜 줄 D-1만)', html: frame('B', '#media') },
      { id: 'p_viewer_b', group: 'B', name: 'B · 사진 뷰어 (11월 4일에 사라져요 · 영구 보관하기)', html: frame('B', '#viewer') },
      { id: 'p_keep', name: '공통 · 곧 사라지는 사진·파일 8개 + 구독 추천', html: frame('A', '#keep') },
      { id: 'p_kept', name: '공통 · 계속 보관돼요', html: frame('A', '#kept') },
    ],


    overview: [
      // 1부 문제 인식
      { label: '[문제] 사라진 뒤에야 알게 된 비율', calc: H.o.rateEval('r2', 'late', '필요해서 열었을 때 처음 앎 (사라진 뒤)') },
      { label: '[문제] 문제가 있었던 참여자 비율', calc: H.o.rateEval('r9', 'problem', '있음 (사라진 뒤 앎)') },
      { label: '[문제] 아쉬웠던 정도 평균 (1 최악 ~ 7 평범)', calc: H.o.avgScore('r5', 'regret') },
      { label: '[가설 ①] 미리 안내를 본 적 없는 비율', calc: H.o.rateEval('r3', 'warned', '본 적 없음') },
      { label: '[가설 ②] 사라질 데이터를 전혀 모르는 비율', calc: H.o.rateEval('r4', 'knowWhat', '전혀 모름') },
      { label: '[가설 ③] 필요를 못 느껴 구독 안 한 비율', calc: H.o.rateEval('r8', 'noValue', '필요를 못 느낌 (아직 잃은 게 없음)') },
      // 2부 A/B — 요약은 그룹(A·B)별로 나뉘어 보여요
      { label: '[측정 ①] 사라지기 전에 스스로 알아챈 비율', calc: H.o.rateEval('t1', 'notice', '스스로 알아챔') },
      { label: '[측정 ②] 무엇이 사라지는지 맞힌 비율', calc: H.o.rateEval('t2', 'what', '맞음') },
      { label: '[측정 ②] 언제인지 맞힌 비율', calc: H.o.rateEval('t2', 'when', '맞음') },
      { label: '[측정 ③] [저장]으로 저장한 비율', calc: H.o.rateEval('t1', 'saved', '[저장]으로 저장함') },
      { label: '[측정 ④] 구독 의향 평균 (1~7)', calc: H.o.avgScore('t3', 'intent') },
      { label: '알림을 광고처럼 느낀 비율 (낮을수록 좋음)', calc: H.o.rateEval('t1', 'adFeel', '광고 같다고 말함') },
      { label: '[가설 ③] 구독 효과를 맞게 설명한 비율', calc: H.o.rateEval('t3', 'subEffect', '맞음') },
      { label: '[가설 ③] 이미 지난 사진은 안 돌아온다고 안 비율', calc: H.o.rateEval('t3', 'restore', '맞음 (안 돌아옴)') },
      { label: '[목표] 미리 알았다면 저장·구독했을 거라는 비율', calc: H.o.rateEval('after', 'earlier', '미리 저장·구독했을 것') },
    ],
  };
});
