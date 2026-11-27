/* 새 연구 설정 템플릿
   1) 이 폴더를 통째로 복사해 새 이름을 붙여요 (예: studies/myStudy/). 영문 소문자·숫자·하이픈만.
   2) 아래 빈칸을 채우고, 화면 이미지를 screens/<화면 ID>.png 로 넣어요.
   3) studies/registry.js 에 폴더 이름을 한 줄 추가해요.
   H 도우미
     조건:  H.reached('화면ID'), H.tapped('화면ID','탭영역ID'), H.not(조건), H.all([..]), H.any([..]),
            H.manual('진행자가 체크할 문장'), H.finished(), H.endedAt('화면ID')
     지표:  H.m.tapped(화면,영역), H.m.reached(화면), H.m.dwell(화면), H.m.choice(화면,{영역ID:'이름'}),
            H.m.countReached([화면들]), H.m.lastScreen()   · 직접 쓰기: rows => 값
     요약:  H.o.avgScore(단계,점수), H.o.rateScore(단계,점수,v=>조건), H.o.rateResult(단계,['성공']),
            H.o.rateReached(단계,화면), H.o.rateEval(단계,평가ID,값), H.o.count(단계) */
UT_STUDY(H => ({
  title: '',                 // 연구 이름
  desc: '',                  // 한 줄 설명
  frame: { w: 402, h: 874 }, // 휴대폰 틀 = 피그마 프레임 크기
  participantView: 'screen-only', // 참여자 화면에 휴대폰 화면만 (안내 문구·질문 숨김). 지우면 안내 문구도 보여요
  bannedWords: [],           // 참여자 화면 안내 문구에 쓰면 안 되는 단어
  unavailableText: '이번 테스트에서는 구현되지 않은 기능이에요.',  // to 없는 탭 영역을 누르면 뜨는 안내 (영역마다 message로 바꾸거나 silent: true로 끌 수 있음)

  participantFields: [
    // { id: 'ptype', label: '참여자 유형', type: 'select', required: true, wide: true, options: [{ value: 'A', label: 'A. ...' }] },
    // { id: 'job', label: '직업', type: 'text' },
  ],
  groupBy: '',               // 연구 전체 요약을 나눠 볼 참여자 항목 id (예: 'ptype')

  order: { mode: 'fixed' },  // 섞기: { mode: 'counterbalance', blocks: [['단계ID', ...], ['단계ID', ...]] }

  results: ['성공', '부분 성공', '실패', '포기'],
  marks: ['망설임·헷갈림', '진행자에게 질문', '잘못 판단(오판)'],

  scores: {
    seq: { label: 'SEQ', q: '이 과제는 얼마나 어렵거나 쉬웠나요?', min: '매우 어려웠다', max: '매우 쉬웠다' },
  },

  steps: [
    {
      id: 'pre', type: 'talk', title: '사전 질문',
      participantText: '잠시 이야기를 나눠요',
      script: [''],          // 진행자 대사 · 시작할 때 (outro: 마칠 때)
      checklist: [
        { label: '', say: '' },   // say: 진행자 대사. 참여자 항목별로 다르면 { A: '...', B: '...' } (groupBy 기준)
        // { label: '유형 분류', say: '...', field: 'ptype' },              // 질문 칸에서 참여자 항목을 바로 고름
        // { label: '불편한 정도', say: '...', score: 'pain' },             // [참여자 화면에 점수 띄우기] 버튼 (scores에 정의, 이 단계 scores에도 넣기)
        // { label: '구독한 경우', say: '...', when: { step: '과제ID', cond: H.tapped('화면','영역'), label: '구독함' } },  // 앞 과제 행동에 따라 해당/해당 없음 표시
      ],
    },
    {
      id: 't1', type: 'task', ver: 'tobe', title: 'T1',
      participantText: '',
      start: '',             // 시작 화면 ID
      // when: { step: '앞 단계 ID', cond: H.reached('화면ID'), label: '건너뛰기 권장 이유' },
      // continueFrom: { step: '앞 과제 ID', when: H.reached('화면ID') },  // 앞 과제 중 조건을 채우면 화면 그대로 이 과제로 자동으로 이어짐 (점수 질문은 이 과제 뒤에 함께)
      // scoreContext: '점수 질문을 함께 띄울 때 참여자에게 보이는 맥락',
      outcome: {
        success: [],
        partial: [],
        fail: [],
      },
      scores: ['seq'],
      evals: [
        // { id: 'understand', type: 'correct', label: '...', say: '물어볼 대사' },  // 맞음/틀림 + 답한 내용
        // { id: 'memo1', type: 'memo', label: '...' },                    // 메모
        // { id: 'pick', type: 'choice', label: '...', options: ['가', '나'] }, // 선택지
      ],
      metrics: [
        // { label: '...', calc: H.m.dwell('화면ID') },
      ],
    },
  ],

  screens: [
    // { id: 'tb-01', name: '화면 이름', scroll: false, hotspots: [
    // { id: 'Recall_1', name: '진행자가 넘기는 화면', control: 'moderator', next: 'Recall_2' },  // 참여자가 눌러도 이동 안 함, 진행자가 [다음 화면]으로 넘김
    //   { id: 'btn', label: '버튼 이름', x: 0, y: 0, w: 100, h: 44, to: '다음 화면 ID' },  // to 없으면 기록만, '__end'는 닫힘 화면
    //   { id: 'back', label: '뒤로 가기', x: 16, y: 62, w: 44, h: 44, to: '__back', fallback: '이전 기록이 없을 때 갈 화면 ID' },
    // ] },
    // { id: 'tb-02', name: '긴 화면', h: 1263, scroll: true, fixedTop: 116, fixedBottom: 210, hotspots: [] },  // fixedTop/fixedBottom: 스크롤해도 고정되는 위·아래 띠 높이(px)
  ],

  overview: [
    // { label: 'T1 SEQ 평균', calc: H.o.avgScore('t1', 'seq') },
  ],
}));
