/* 톡클라우드 만료 예고 UT (2차) — 1부 Recall 인터뷰(문제 인식) → 2부 UT(가설별 UI 검증)
   문제: 사용자는 톡클라우드의 필요성을 느끼지만 너무 늦게 느낀다 (파일이 사라지고 나서야)
   검증할 가설 (Goal: 톡클라우드 구독)
     ① 경고를 안 해줘서          → 채팅방 상단 알림(T1) · 사진 탭 위 알림 줄(T4)
     ② 어떤 데이터가 사라지는지 정확히 모름 → 곧 사라지는 사진·파일 8개 화면(T2)
     ③ 구독할 가치를 못 느낌      → 50GB 추천 · 내 사용 패턴 · 구독 전 안내(T3)
   이번에 다루지 않는 가설: 경로가 긴 UI는 복잡하다 · 시니어는 구독 과정에서 어려움을 겪는다
   11/8 의진님 파일럿 회고 반영
   - 화면은 실제 프로토타입(chat-swipe, 오늘 = 2026.11.3)을 그대로 띄워요. 참여자가 직접 누르며 진행해요.
     프로토타입 안에서 누른 곳은 도구가 자동으로 기록하지 못하니, 행동은 진행자가 평가 칸에 적어요.
   - 상황: 회사 단톡방 'Deasign Team 5'에 내가 10/21에 올린 '누리은행 메인 홈 와이어프레임' 사진 6장이 내일(11/4) 사라짐.
     강팀장님이 "내일 회의 때 메인 홈 시안 같이 봐요"라고 보낸 메시지에 답하러 들어가는 흐름.
   - 파일럿에서 고친 것: 미구독자만 모집 · 생각 소리 내어 말하기 안내 · 힌트 없음 · 구독 직전에 멈추고 열린 질문 ·
     결과 화면 보여 주고 감정 기록 · 참여자를 탓하는 말투 금지 · 참여자 안내 문구에 정답 단어 금지(bannedWords) */
UT_STUDY(H => {
  const PROTO = 'https://ssio9x.github.io/talkdrawer-prototype/chat-swipe/?v=20';
  const frame = hash => `<iframe title="프로토타입" src="${PROTO}${hash}" style="position:absolute;inset:0;width:402px;height:874px;border:0" allow="clipboard-read"></iframe>`;
  // 인터뷰 질문 단계: 참여자 화면 문구(p)와 진행자 대사(say)
  const q = (id, title, p, extra = {}) => Object.assign({ id, type: 'talk', title, participantText: p,
    checklist: [{ label: title, say: p.replace(/\n/g, ' ') }] }, extra);
  const NO_BLAME = '왜 그렇게 하셨어요? 대신 "그때 어떤 생각이 드셨어요?"로 물어요.';

  return {
    id: 'talkcloud-expiry-ut',
    title: '톡클라우드 만료 예고 UT (2차 · 미구독자)',
    desc: '1부 Recall 인터뷰(문제 인식) → 2부 UT(가설 ①②③별 UI 검증) · 대상: 지금 톡클라우드를 구독하지 않는 직장인(해 본 적 없음 · 해 봤지만 해지) · 약 35분',
    frame: { w: 402, h: 874 },
    participantView: 'screen-only',
    bannedWords: ['만료', '톡클라우드', '구독', '배너', '사라', '보관', '저장'],
    unavailableText: '이번 테스트에서는 구현되지 않은 기능이에요.',

    participantFields: [
      { id: 'sub', label: '톡클라우드 구독 경험 (선별 설문)', type: 'select', required: true, wide: true, options: [
        { value: 'never', label: '구독해 본 적 없음 (대상)' },
        { value: 'past', label: '구독해 봤지만 지금은 구독하지 않음 (대상)' },
        { value: 'used', label: '지금 구독 중 (집계 제외)' },
      ] },
      { id: 'job', label: '직무', type: 'text' },
      { id: 'phone', label: '휴대폰', type: 'select', options: [{ value: 'iphone', label: '아이폰' }, { value: 'galaxy', label: '갤럭시' }] },
    ],
    groupBy: 'sub',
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

      // ═════ 2부. UT — 가설별로 우리가 만든 UI가 작동하는지 ═════
      // 가설 ① 경고를 안 해줘서 → 채팅방 상단 알림 · 사진 탭 위 알림 줄
      { id: 't1', type: 'task', title: 'T1 [가설 ①] 팀장님 메시지에 답하러 들어가기',
        participantText: '오늘은 11월 3일 화요일이에요.\n회사 단톡방 ‘Deasign Team 5’에서 강팀장님이 메시지를 보냈어요.\n메시지를 확인하고 평소처럼 답장하려는 상황이에요.',
        start: 'p_home',
        script: ['(힌트 없이 지켜봐요. 상단 알림을 누르거나 닫거나 언급하면 기록해요)'],
        outcome: {
          success: [H.manual('상단 알림을 스스로 알아채고 언급하거나 눌렀다')],
          partial: [H.manual('알림을 봤지만 그냥 닫거나 넘겼다')],
          fail: [H.manual('알림을 보지 못했다')],
        },
        scores: ['seq'],
        evals: [
          { id: 'notice', type: 'choice', label: '알림을 알아챘나', options: ['스스로 알아채고 누름', '스스로 알아챘지만 닫음/넘김', '진행자가 물은 뒤에 봄', '못 봄'] },
          { id: 'adFeel', type: 'choice', label: '광고처럼 느꼈나', options: ['광고 같다고 말함', '내 정보라고 받아들임', '언급 없음'], say: '(알림을 본 경우) 이 안내를 봤을 때 어떤 생각이 드셨어요?' },
          { id: 't1memo', type: 'memo', label: '알림에 대해 한 말 (그대로)' },
        ] },

      // 가설 ② 어떤 데이터가 사라지는지 정확히 모름 → 곧 사라지는 8개 화면
      { id: 't2', type: 'task', title: 'T2 [가설 ②] 무엇이, 언제 어떻게 되는지 말하기',
        participantText: '방금 채팅방 위에 떠 있던 안내를 눌러 보세요.\n이 화면이 무엇을 알려 주는지 화면을 짚으며 말씀해 주세요.',
        start: 'p_chat',
        script: ['(참여자가 다 읽을 때까지 기다려요)', NO_BLAME],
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
          { id: 'what', type: 'correct', label: '무엇이 사라지는지 맞게 말함', say: '정답: 10/21 와이어프레임 사진 6장 + 파일 2개 (총 8개)' },
          { id: 'when', type: 'correct', label: '언제인지 맞게 말함', say: '정답: IA 초안은 오늘(11/3), 사진·콘티는 내일(11/4)' },
          { id: 'mislead', type: 'memo', label: '헷갈린 문구 (짚은 곳 그대로)' },
        ] },

      // 가설 ③ 구독할 가치를 못 느낌 → 50GB 추천 · 내 사용 패턴 · 구독 전 안내
      { id: 't3', type: 'task', title: 'T3 [가설 ③] 이 사진·파일을 어떻게 할지 직접 해 보기',
        participantText: '이 사진·파일들을 어떻게 하실지\n평소 하시던 대로 직접 해 보세요.',
        start: 'p_keep',
        script: ['(아래로 내려 50GB 추천·사용 패턴을 읽는지 봐요. 약관 동의 창이 뜨거나 노란 버튼에 손이 가면 멈추고 물어요)', NO_BLAME],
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
          { id: 'whySub', type: 'choice', label: '구독(또는 안 함) 이유', options: ['앞으로의 백업', '지금 사진 지키기', '가격', '광고 같아서 거부', '아직 필요 없음', '기타'] },
          { id: 't3memo', type: 'memo', label: '구독 직전에 한 말 (그대로)' },
        ] },

      // 가설 ① 다른 입구 — 사진 모아보기 탭 아래 알림 줄 → 팝업
      { id: 't4', type: 'task', title: 'T4 [가설 ①] 사진 모아보기에서 곧 못 보게 될 것 찾기',
        participantText: '이번에는 채팅방의 사진 모아보기 화면이에요.\n앞으로 볼 수 없게 될 사진이 있는지 확인해 보세요.',
        start: 'p_media',
        script: ['(탭 아래 알림 줄 [알아보기]를 누르는지, 날짜 옆 표시를 먼저 보는지 지켜봐요)'],
        outcome: {
          success: [H.manual('탭 아래 알림 줄이나 날짜 옆 표시로 곧 못 보게 될 사진을 찾았다')],
          partial: [H.manual('찾았지만 오래 걸리거나 진행자에게 물었다')],
          fail: [H.manual('찾지 못했다')],
        },
        scores: ['seq'],
        evals: [
          { id: 'route', type: 'choice', label: '어떻게 찾았나', options: ['탭 아래 알림 줄 → 팝업', '날짜 옆 D-1 표시', '스크롤하며 회색(만료) 사진', '못 찾음'] },
          { id: 'popupOk', type: 'correct', label: '팝업이 T2 화면과 같은 내용이라는 걸 알아봄' },
        ] },

      // ═════ 3부. 결과 · 문제로 돌아가기 ═════
      { id: 'after', type: 'task', title: '결과 화면 · 그때 이 안내가 있었다면',
        participantText: '이 화면을 보시고 드는 생각을 말씀해 주세요.',
        start: 'p_kept',
        checklist: [
          { label: '결과 이해', say: '이 화면은 무엇이 어떻게 됐다는 걸까요?' },
          { label: '감정', say: '이 화면을 보니 어떤 기분이 드세요?' },
          { label: 'Recall로 돌아가기 (핵심)', say: '아까 사진을 못 보게 됐던 그때, 미리 이런 안내를 받았다면 무엇이 달라졌을 것 같아요?' },
          { label: '안 했을 때 다음 행동', say: '(구독하지 않았다면) 내일 회의 때 이 사진이 필요하면 어떻게 하실 것 같아요?' },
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
    screens: [
      { id: 'p_home', name: '채팅 목록 (오늘 11/3)', html: frame('#home') },
      { id: 'p_lock', name: '잠금 화면 · 톡클라우드 알림 (839:53002)', html: frame('') },
      { id: 'p_chat', name: '채팅방 · 상단 알림', html: frame('#chat') },
      { id: 'p_keep', name: '곧 사라지는 사진·파일 8개 (837:1934)', html: frame('#keep') },
      { id: 'p_media', name: '톡클라우드 사진 탭 · 알림 줄 [알아보기]', html: frame('#media') },
      { id: 'p_kept', name: '계속 보관돼요 (838:1934)', html: frame('#kept') },
    ],

    overview: [
      // 1부 문제 인식
      { label: '[문제] 사라진 뒤에야 알게 된 비율', calc: H.o.rateEval('r2', 'late', '필요해서 열었을 때 처음 앎 (사라진 뒤)') },
      { label: '[문제] 문제가 있었던 참여자 비율', calc: H.o.rateEval('r9', 'problem', '있음 (사라진 뒤 앎)') },
      { label: '[문제] 아쉬웠던 정도 평균 (1 최악 ~ 7 평범)', calc: H.o.avgScore('r5', 'regret') },
      { label: '[가설 ①] 미리 안내를 본 적 없는 비율', calc: H.o.rateEval('r3', 'warned', '본 적 없음') },
      { label: '[가설 ②] 사라질 데이터를 전혀 모르는 비율', calc: H.o.rateEval('r4', 'knowWhat', '전혀 모름') },
      { label: '[가설 ③] 필요를 못 느껴 구독 안 한 비율', calc: H.o.rateEval('r8', 'noValue', '필요를 못 느낌 (아직 잃은 게 없음)') },
      // 2부 UI 검증 (성공 기준: 5명 중 4명)
      { label: '[UI ①] 채팅방 알림을 스스로 알아챈 비율', calc: H.o.rateEval('t1', 'notice', '스스로 알아채고 누름') },
      { label: '[UI ①] 알림을 광고처럼 느낀 비율 (낮을수록 좋음)', calc: H.o.rateEval('t1', 'adFeel', '광고 같다고 말함') },
      { label: '[UI ①] 사진 탭 알림 줄로 찾은 비율', calc: H.o.rateEval('t4', 'route', '탭 아래 알림 줄 → 팝업') },
      { label: '[UI ②] 무엇이 사라지는지 맞힌 비율', calc: H.o.rateEval('t2', 'what', '맞음') },
      { label: '[UI ②] 언제인지 맞힌 비율', calc: H.o.rateEval('t2', 'when', '맞음') },
      { label: '[UI ③] 구독 효과를 맞게 설명한 비율', calc: H.o.rateEval('t3', 'subEffect', '맞음') },
      { label: '[UI ③] 이미 지난 사진은 안 돌아온다고 안 비율', calc: H.o.rateEval('t3', 'restore', '맞음 (안 돌아옴)') },
      { label: '[UI ③] 구독 의향 평균 (1~7)', calc: H.o.avgScore('t3', 'intent') },
      { label: '[목표] 미리 알았다면 저장·구독했을 거라는 비율', calc: H.o.rateEval('after', 'earlier', '미리 저장·구독했을 것') },
    ],
  };
});
