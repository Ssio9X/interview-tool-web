/* 톡클라우드 만료 예고 UT (2차) — 11/8 의진님 파일럿 회고 반영
   - 화면은 실제 프로토타입(chat-swipe, 오늘 = 2026.11.3)을 그대로 띄워요. 참여자가 직접 누르며 진행해요.
     프로토타입 안에서 누른 곳은 도구가 자동으로 기록하지 못하니, 행동은 진행자가 평가 칸에 적어요.
   - 상황: 회사 단톡방 'Deasign Team 5'에 내가 10/21에 올린 '누리은행 메인 홈 와이어프레임' 사진 6장이 내일(11/4) 사라짐.
     강팀장님이 "내일 회의 때 메인 홈 시안 같이 봐요"라고 보낸 메시지에 답하러 들어가는 흐름.
   - 파일럿에서 고친 것: 미구독자만 모집 · 생각 소리 내어 말하기 안내 · 힌트 없음 · 구독 직전에 멈추고 열린 질문 ·
     결과 화면 보여 주고 감정 기록 · 참여자를 탓하는 말투 금지 · 참여자 안내 문구에 정답 단어 금지(bannedWords) */
UT_STUDY(H => {
  const PROTO = 'https://ssio9x.github.io/talkdrawer-prototype/chat-swipe/?v=17';
  const frame = hash => `<iframe title="프로토타입" src="${PROTO}${hash}" style="position:absolute;inset:0;width:402px;height:874px;border:0" allow="clipboard-read"></iframe>`;
  const NO_BLAME = '왜 그렇게 하셨어요? 대신 "그때 어떤 생각이 드셨어요?"로 물어요.';

  return {
    id: 'talkcloud-expiry-ut',
    title: '톡클라우드 만료 예고 UT (2차 · 미구독자)',
    desc: '프로토타입을 직접 눌러 보며 진행 · 대상: 톡클라우드를 구독해 본 적 없는 직장인 · 약 25분',
    frame: { w: 402, h: 874 },
    participantView: 'screen-only',
    bannedWords: ['만료', '톡클라우드', '구독', '배너', '사라', '보관', '저장'],
    unavailableText: '이번 테스트에서는 구현되지 않은 기능이에요.',

    participantFields: [
      { id: 'sub', label: '톡클라우드 구독 경험 (선별 설문)', type: 'select', required: true, wide: true, options: [
        { value: 'never', label: '구독해 본 적 없음 (대상)' },
        { value: 'used', label: '구독 중이거나 해 본 적 있음 (집계 제외)' },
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
      loss: { label: '잃으면 아까운 정도', q: '이 사진·파일을 못 보게 되면 얼마나 아까울 것 같아요?', min: '전혀 안 아깝다', max: '매우 아깝다' },
    },

    steps: [
      // ── 시작 ──
      { id: 'hello', type: 'talk', title: '인사 · 녹음 동의 · 진행 방법',
        participantText: '정답은 없어요.\n화면을 테스트하는 자리라, 생각나는 걸 소리 내어 말씀해 주세요.',
        script: ['오늘은 OOO님을 평가하는 게 아니라 화면을 테스트하는 자리예요.', '보시면서 드는 생각을 소리 내어 말해 주시면 큰 도움이 돼요.', '제가 중간에 답을 알려 드리진 않을 거예요.'],
        checklist: [
          { label: '녹음 동의', say: '진행 내용을 녹음해도 될까요? 제 학습에만 쓰고 밖에 공개하지 않아요.' },
          { label: '화면 공유 확인', say: '(시작 5분 전) 전체 화면 공유와 링크가 열리는지 확인했나요?' },
          { label: '진행자 마이크', say: '과제 중에는 진행자 마이크를 음소거해요.' },
        ] },

      { id: 'pre', type: 'talk', title: '사전 질문 · 원래 알고 있던 것',
        participantText: '시작하기 전에 몇 가지 여쭤볼게요.',
        checklist: [
          { label: '선별 확인', say: '혹시 카카오톡 톡클라우드(옛 톡서랍)를 구독해 보신 적 있으세요?', field: 'sub' },
          { label: '회사 단톡방 사용', say: '회사 일로 카톡 단톡방에서 사진이나 파일을 주고받으세요? 얼마나 자주요?' },
          { label: '사진이 언제 안 보이게 되는지', say: '카톡으로 받은 사진은 얼마나 지나면 못 보게 되는지 아세요?' },
          { label: '못 보게 된 사진을 다시 볼 방법', say: '그렇게 못 보게 된 사진을 다시 볼 방법이 있을까요?' },
        ],
        evals: [
          { id: 'knowRule', type: 'choice', label: '보관 기간을 알았나', options: ['정확히 앎', '대충 앎', '모름'] },
          { id: 'preBelief', type: 'choice', label: '만료된 사진을 되살릴 수 있다고 생각했나 (화면 보기 전)', options: ['못 살린다고 앎', '구독하면 돌아온다', '잘 모름', '다른 방법을 말함'] },
        ] },

      // ── T1: 자연스러운 진입, 알림을 스스로 알아채는지 ──
      { id: 't1', type: 'task', title: 'T1 · 팀장님 메시지에 답하러 들어가기',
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

      // ── T2: 무엇이 · 언제 사라지는지 ──
      { id: 't2', type: 'task', title: 'T2 · 무엇이, 언제 어떻게 되는지 말하기',
        participantText: '방금 채팅방 위에 떠 있던 안내를 눌러 보세요.\n이 화면이 무엇을 알려 주는지 화면을 짚으며 말씀해 주세요.',
        start: 'p_chat',
        script: ['(참여자가 다 읽을 때까지 기다려요)', NO_BLAME],
        checklist: [
          { label: '무엇이', say: '어떤 사진이나 파일 얘기인 것 같아요?' },
          { label: '언제', say: '그게 언제 어떻게 된다는 걸까요? 어디를 보고 그렇게 생각하셨어요?' },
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

      // ── T3: 무엇을 고르는지 · 구독 직전 멈춤 ──
      { id: 't3', type: 'task', title: 'T3 · 이 사진·파일을 어떻게 할지 직접 해 보기',
        participantText: '이 사진·파일들을 어떻게 하실지\n평소 하시던 대로 직접 해 보세요.',
        start: 'p_keep',
        script: ['(약관 동의 창이 뜨거나 노란 버튼에 손이 가면 멈추고 물어요)', NO_BLAME],
        checklist: [
          { label: '구독 직전 멈춤 · 기대', say: '잠깐 멈출게요. 여기서 이걸 하면 아까 그 사진은 어떻게 될 것 같아요?' },
          { label: '근거 문구', say: '어느 문구를 보고 그렇게 생각하셨어요? 짚어 주세요.' },
          { label: '이미 지난 사진', say: '10월 19일 이전에 받은 사진들도 이걸 하면 다시 볼 수 있을까요?' },
          { label: '고른 이유', say: '(무료 저장·닫기를 골랐다면) 그걸 고를 때 어떤 생각이 드셨어요?' },
        ],
        outcome: {
          success: [H.manual('자기 상황에 맞는 선택(무료 저장 또는 구독)을 하고, 구독 효과를 맞게 설명했다')],
          partial: [H.manual('선택은 했지만 구독 효과를 일부 잘못 이해했다')],
          fail: [H.manual('이미 지난 사진도 돌아온다고 오해했거나, 무엇을 할지 정하지 못했다')],
        },
        scores: ['seq'],
        evals: [
          { id: 'choice', type: 'choice', label: '처음 고른 행동', options: ['[저장] 무료 저장', '50GB로 시작하기', '다른 용량 보기', '닫기·나중에', '정하지 못함'] },
          { id: 'subEffect', type: 'correct', label: '구독 효과를 맞게 설명 (앞으로·아직 남은 것만 계속 보관)', options: ['맞음', '틀림', '혼동'] },
          { id: 'restore', type: 'correct', label: '이미 지난 사진은 돌아오지 않는다는 걸 앎', options: ['맞음 (안 돌아옴)', '틀림 (돌아온다)', '혼동'] },
          { id: 'whySub', type: 'choice', label: '구독(또는 안 함) 이유', options: ['앞으로의 백업', '지금 사진 지키기', '가격', '광고 같아서 거부', '기타'] },
          { id: 't3memo', type: 'memo', label: '구독 직전에 한 말 (그대로)' },
        ] },

      // ── T4: 다른 입구 · 사진 모아보기 아래 버튼 → 팝업 ──
      { id: 't4', type: 'task', title: 'T4 · 사진 모아보기에서 곧 못 보게 될 것 찾기',
        participantText: '이번에는 채팅방의 사진 모아보기 화면이에요.\n앞으로 볼 수 없게 될 사진이 있는지 확인해 보세요.',
        start: 'p_media',
        script: ['(하단 [만료 예정 데이터 확인] 버튼을 찾는지, 날짜 옆 표시를 먼저 보는지 지켜봐요)'],
        outcome: {
          success: [H.manual('하단 버튼이나 날짜 옆 표시로 곧 못 보게 될 사진을 찾았다')],
          partial: [H.manual('찾았지만 오래 걸리거나 진행자에게 물었다')],
          fail: [H.manual('찾지 못했다')],
        },
        scores: ['seq'],
        evals: [
          { id: 'route', type: 'choice', label: '어떻게 찾았나', options: ['하단 버튼 → 팝업', '날짜 옆 D-1 표시', '스크롤하며 회색(만료) 사진', '못 찾음'] },
          { id: 'popupOk', type: 'correct', label: '팝업이 T2 화면과 같은 내용이라는 걸 알아봄' },
        ] },

      // ── 결과 화면 · 감정 ──
      { id: 'after', type: 'task', title: '결과 화면 보여 주기 · 감정',
        participantText: '이 화면을 보시고 드는 생각을 말씀해 주세요.',
        start: 'p_kept',
        checklist: [
          { label: '결과 이해', say: '이 화면은 무엇이 어떻게 됐다는 걸까요?' },
          { label: '감정', say: '이 화면을 보니 어떤 기분이 드세요?' },
          { label: '안 했을 때 다음 행동', say: '(구독하지 않았다면) 내일 회의 때 이 사진이 필요하면 어떻게 하실 것 같아요?' },
        ],
        evals: [
          { id: 'feel', type: 'memo', label: '감정 발화 (그대로)' },
          { id: 'next', type: 'choice', label: '다음 행동 분류', options: ['되는 방법 (갤러리 찾기·재전송 요청·무료 저장)', '틀린 방법 (구독 후 기다리기·고객센터)', '포기'] },
        ] },

      // ── 마무리 ──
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
      { id: 'p_home', name: '채팅 목록 (오늘 11/3)', html: frame('') },
      { id: 'p_chat', name: '채팅방 · 상단 알림', html: frame('#chat') },
      { id: 'p_keep', name: '곧 사라지는 사진·파일 8개 (837:1934)', html: frame('#keep') },
      { id: 'p_media', name: '사진 모아보기 · [만료 예정 데이터 확인]', html: frame('#media') },
      { id: 'p_kept', name: '계속 보관돼요 (838:1934)', html: frame('#kept') },
    ],

    overview: [
      { label: 'T1 알림을 스스로 알아챈 비율', calc: H.o.rateEval('t1', 'notice', '스스로 알아채고 누름') },
      { label: 'T1 광고처럼 느낀 비율', calc: H.o.rateEval('t1', 'adFeel', '광고 같다고 말함') },
      { label: 'T2 무엇이 사라지는지 맞힌 비율', calc: H.o.rateEval('t2', 'what', '맞음') },
      { label: 'T2 언제인지 맞힌 비율', calc: H.o.rateEval('t2', 'when', '맞음') },
      { label: 'T2 잃으면 아까운 정도 평균', calc: H.o.avgScore('t2', 'loss') },
      { label: 'T3 이미 지난 사진은 안 돌아온다고 안 비율 (성공 기준 4/5)', calc: H.o.rateEval('t3', 'restore', '맞음 (안 돌아옴)') },
      { label: 'T3 구독 효과를 맞게 설명한 비율', calc: H.o.rateEval('t3', 'subEffect', '맞음') },
      { label: 'T4 하단 버튼으로 찾은 비율', calc: H.o.rateEval('t4', 'route', '하단 버튼 → 팝업') },
      { label: 'T3 SEQ 평균', calc: H.o.avgScore('t3', 'seq') },
    ],
  };
});
