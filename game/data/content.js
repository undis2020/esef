// 게임 내용 데이터. 코드를 건드리지 않고 문장과 수치만 고쳐서 내용을 늘릴 수 있도록 분리했습니다.
// 판독 문장 앞의 "!" 는 "이상 소견"(부품에 경고 표시)을 뜻합니다.
window.GAME_DATA = {
  dayMinutes: 480,
  maxQuestions: 2,
  questionMinutes: 10,

  factions: {
    earth:   { name: "지구 세력" },
    auto:    { name: "자치 세력" },
    crime:   { name: "범죄조직" },
    merc:    { name: "용병" },
    civ:     { name: "일반 시민" },
    station: { name: "정거장 관리" }
  },

  questions: [
    { id: "when",     label: "언제부터 그랬나요?" },
    { id: "where",    label: "어디서 쓰셨나요?" },
    { id: "who",      label: "누가 손댄 적 있나요?" },
    { id: "deadline", label: "언제까지 필요하세요?" }
  ],

  tools: [
    { id: "look", name: "육안 검사",     time: 5,  normal: "눈에 띄는 이상 없음." },
    { id: "temp", name: "온도계",       time: 10, normal: "온도 정상 범위." },
    { id: "elec", name: "전기 측정기",   time: 10, normal: "전압·저항 정상. 오류 기록 없음." },
    { id: "rad",  name: "방사선 측정기", time: 15, normal: "배경 수준. 방사화 흔적 없음." },
    { id: "leak", name: "누설 검사기",   time: 15, normal: "기밀 정상. 누설 없음." },
    { id: "open", name: "분해",         time: 30, normal: "내부 깨끗함. 이상 없음." }
  ],

  methods: [
    { id: "lube",     name: "분리 후 윤활·코팅",            time: 30, cost: 40 },
    { id: "radclean", name: "방열면 세척·재도장",           time: 20, cost: 30 },
    { id: "chip",     name: "차폐 보강 + 제어 칩 교체",       time: 30, cost: 90, note: "재고 칩은 자치령 인증품뿐" },
    { id: "firmware", name: "펌웨어 재설치",               time: 15, cost: 0 },
    { id: "optic",    name: "광학면 세척",                 time: 15, cost: 10 },
    { id: "seal",     name: "실링재 교체 + 광학면 세척",      time: 30, cost: 50 },
    { id: "solder",   name: "재납땜",                     time: 25, cost: 20 },
    { id: "patch",    name: "외피 패치",                  time: 20, cost: 30 },
    { id: "ground",   name: "접지선 수리·방전 경로 확보",     time: 20, cost: 20 }
  ],

  // 기술 편람: 실제 우주 환경에서 일어나는 고장 원인 (설계서 5.3, 출처는 설계서 12절)
  causes: [
    { id: "coldweld", name: "진공 냉간 용접",
      fact: "진공에서는 금속 표면의 산화막이 다시 생기지 않아, 깨끗한 금속끼리 닿으면 서로 들러붙을 수 있다.",
      signs: "관절·밸브가 움직이지 않는다. 억지로 돌리는 모터가 뜨겁고 전류가 많이 흐른다.",
      fix: "분리 후 윤활·코팅" },
    { id: "thermal", name: "열을 버리지 못함",
      fact: "진공에는 공기가 없어 대류로 식지 않는다. 열은 복사로만 버린다. 방열면이 덮이면 열이 쌓인다.",
      signs: "장비 전체가 뜨겁다. 과열 보호 장치가 장비를 스스로 끈다. 방열면 상태를 보라.",
      fix: "방열면 세척·재도장" },
    { id: "seu", name: "방사선에 의한 오작동",
      fact: "고에너지 입자가 전자 소자에 부딪히면 기억값이 뒤바뀌거나(단일 사건 오류) 소자가 서서히 망가진다.",
      signs: "가끔 엉뚱한 값, 재부팅 반복. 피폭량과 차폐 상태를 보라. 소프트웨어만 다시 깔면 잠깐 괜찮다가 재발한다.",
      fix: "차폐 보강 + 제어 칩 교체" },
    { id: "outgas", name: "가스 방출",
      fact: "진공에서 재료 속 기체·성분이 빠져나와 렌즈·센서처럼 차가운 표면에 달라붙는다.",
      signs: "광학면이 뿌옇다. 진공에서 더 심해진다. 닦기만 하면 다시 낀다. 진공용이 아닌 재료를 찾아라.",
      fix: "실링재 교체 + 광학면 세척" },
    { id: "fatigue", name: "열 순환 피로",
      fact: "햇빛과 그림자를 오가며 늘어났다 줄어들기를 반복해 접합부에 금이 간다.",
      signs: "접촉 불량이 생겼다 사라졌다 한다. 땜납이 갈라진다.",
      fix: "재납땜" },
    { id: "impact", name: "미세 충돌",
      fact: "작은 먼지·파편도 아주 빠르게 부딪히면 구멍을 낸다.",
      signs: "아주 작은 구멍으로 느리게 기체가 샌다. 계기는 정상인데 잔량이 빨리 준다.",
      fix: "외피 패치" },
    { id: "charging", name: "우주선 대전",
      fact: "장비 표면에 전하가 쌓였다가 한꺼번에 방전된다.",
      signs: "접지가 안 된 장비에서 불꽃, 회로 손상.",
      fix: "접지선 수리·방전 경로 확보" }
  ],

  firms: [
    { id: "official", name: "정거장 공인 정비소 (자치령)", days: "3일", rate: 0.2, desc: "비싸지만 확실하다. 지구연합 쪽 손님은 맡기기를 꺼린다." },
    { id: "earthco",  name: "지구연합 지정 업체",          days: "2일", rate: 0.2, desc: "지구 인증이 있다. 자치령 손님은 달가워하지 않는다." },
    { id: "alley",    name: "뒷골목 기술자",              days: "당일", rate: 0.3, desc: "싸고 빠르다. 수수료도 후하다. 장비에 무엇이 남을지는 모른다." }
  ],

  memos: [
    { from: "정거장 관리국 (자치령)", meta: "오늘 07:30 발신 · 정거장 내부망",
      lines: [
        "금일 보안과는 출항 예정 화물 드론을 집중 검색함. 개조 흔적이 있는 장비를 접수하면 즉시 신고할 것.",
        "수리 부품은 자치령 인증품을 우선 사용할 것."
      ] },
    { from: "지구연합 지부 (지구 본부 지시 전달)", meta: "지구 본부 발신 · 빛 통신 · 수년 전 발신, 오늘 도착",
      lines: [
        "지구연합 소속 장비의 수리에는 지구 인증 부품만 사용할 것.",
        "귀 지부의 개소를 진심으로 축하함. (지부 메모: 우리 지부는 3년째 운영 중)"
      ] }
  ],
  // 카운터 배경 그림과 그 위에 덮는 정보 칸의 위치. 그림을 바꾸면 여기 숫자만 고치면 됩니다.
  // 좌표는 그림 원본 픽셀 기준 [왼쪽 x, 위쪽 y, 너비, 높이]. 그림 편집기에서 칸의 모서리 위치를 재서 넣으면 됩니다.
  // wide: 가로 화면(PC, 태블릿 가로)용, tall: 세로 화면(휴대폰)용. 화면 방향이 바뀌면 자동으로 바뀝니다.
  // textScale: 글자 크기 배율. 칸이 그림에 비해 크면 키우고, 작으면 줄입니다.
  scene: {
    wide: {
      image: "img/counter.jpg", width: 1672, height: 941, textScale: 1,
      terminal: [182, 470, 350, 192],   // 왼쪽 단말 화면: 상태, 현재 번호, 장비
      board:    [1250, 92, 192, 122],   // 오른쪽 위 대기 번호판
      note:     [150, 712, 140, 132],   // 포스트잇 메모
      noteTilt: -4,                     // 포스트잇 기울기(도)
      person:   { x: 840, counterTop: 692, scale: 1.7 }  // 손님이 설 가로 위치, 카운터 윗면 높이(이 아래는 가려짐), 크기
    },
    tall: {
      image: "img/counter-mobile.jpg", width: 941, height: 1672, textScale: 0.86,
      visibleHeight: 1330,              // 그림 아래쪽은 잘라서 화면을 덜 차지하게 함 (이 높이까지만 보임)
      terminal: [40, 884, 302, 212],
      board:    [700, 330, 212, 125],
      note:     [24, 1194, 158, 106],
      noteTilt: -2,
      person:   { x: 500, counterTop: 1150, scale: 1.5 }
    }
  },
  stickyNote: "오늘 드론 집중 검색! 지구 칩 재고 0개",
  stockNote: "제어 칩 재고: 자치령 인증품 3개, 지구 인증품 0개 (주문하면 다음 빛 통신 화물편에 도착).",

  customers: [
    {
      id: "miner", name: "마르타 오예", faction: "auto", claim: "자치령 광산공사 3구역 굴착팀",
      look: { suit: "#d98b3a", skin: "#8d5a3b", hat: "helmet" },
      price: 400,
      intro: "안녕하세요. 이거 산소 재생 팩인데요.",
      symptom: "등에 메고 한 시간쯤 지나면 혼자 꺼져요. 꺼질 때 만져 보면 엄청 뜨겁고요.",
      answers: {
        when: "3구역 발파 끝나고 표면 작업 들어간 뒤부터요. 그 전엔 멀쩡했어요.",
        where: "소행성 표면이요. 중력이 거의 없어서 발파 먼지가 아직 둥둥 떠 있는데, 일정이 밀려서 그냥 나갔죠.",
        who: "동료가 펌프 문제라고 새 걸로 바꿔 줬는데 똑같아요. 펌프값만 날렸죠.",
        deadline: "내일 아침 교대 전에만 주시면 돼요. 아니면 숨 참고 일해야 하니까."
      },
      device: {
        name: "선외용 산소 재생 팩",
        parts: [
          { id: "power",   name: "전원팩",     at: [0, 1] },
          { id: "ctrl",    name: "제어기판",   at: [1, 0] },
          { id: "reactor", name: "촉매 반응기", at: [2, 0] },
          { id: "pump",    name: "순환 펌프",  at: [2, 2] },
          { id: "rad",     name: "방열판",     at: [4, 1] }
        ],
        links: [["power","ctrl"],["ctrl","reactor"],["ctrl","pump"],["reactor","pump"],["reactor","rad"],["pump","rad"]]
      },
      fault: {
        cause: "thermal",
        readings: {
          rad:     { look: "! 방열판 표면이 회색 미세 먼지로 고르게 덮여 있다. 손가락으로 문지르니 금속 광택이 드러난다.",
                     temp: "! 79°C (정상 25~45°C). 열은 방열판까지 오는데 빠져나가지 못하고 있다." },
          reactor: { temp: "! 92°C (정상 40~60°C)." },
          ctrl:    { elec: "! 과열 보호 차단 기록 14회. 마지막 기록은 어제 18:42.",
                     temp: "48°C (정상 범위지만 높은 편)." },
          pump:    { look: "새 부품이다. 최근 교체한 흔적.", elec: "회전·전류 모두 정상." }
        },
        fixes: { "rad:radclean": "full" }
      },
      lines: {
        full: "어, 원래 이렇게 시원했었나? 동료한테 펌프값 받아내야겠네요.",
        temp: "일단 켜지네요. 고마워요.",
        refuse: "…알겠어요. 산소통 두 개 메고 가죠, 뭐.",
        transfer: "3일이요? 그동안 예비 장비 빌려야겠네요.",
        report: "네? 제 산소 팩을요? 왜요?"
      }
    },
    {
      id: "envoy", name: "제임스 오코너", faction: "earth", claim: "지구연합 지부 행정관",
      look: { suit: "#3d6db3", skin: "#e8c3a8", hat: "none", tie: true },
      price: 600,
      intro: "실례합니다. 지구연합 지부에서 왔습니다.",
      symptom: "단말기가 가끔 엉뚱한 숫자를 띄우고 혼자 재부팅합니다. 본부 보고서를 쓰다가 세 번 날렸어요.",
      answers: {
        when: "게이트를 타고 이 항성계에 들어온 뒤부터입니다. 그 전엔 문제없었어요.",
        where: "게이트 통과할 때 가방에 넣어 뒀습니다. 선미 쪽 짐칸 옆 좌석이었죠. 표가 싸길래.",
        who: "아무도요. 아, 정거장에 내리다가 한 번 떨어뜨렸습니다. 뭔가 굴러가는 소리가 났던 것 같기도 하고.",
        deadline: "급하진 않습니다. 다만 본부 규정상 지구 인증 부품만 써야 한다는 건 아시죠?"
      },
      device: {
        name: "휴대 통신 단말",
        parts: [
          { id: "batt",    name: "배터리",   at: [0, 1] },
          { id: "ctrl",    name: "제어 칩",  at: [2, 1] },
          { id: "mem",     name: "기억 장치", at: [4, 0] },
          { id: "antenna", name: "안테나",   at: [4, 2] },
          { id: "shield",  name: "차폐 판",  at: [2, 0] }
        ],
        links: [["batt","ctrl"],["ctrl","mem"],["ctrl","antenna"],["shield","ctrl"]]
      },
      fault: {
        cause: "seu",
        readings: {
          shield:  { look: "! 차폐 판 고정 나사 하나가 없다. 판이 한쪽으로 밀려 제어 칩 일부가 드러나 있다.",
                     rad: "! 차폐 판이 밀린 쪽으로 피폭 흔적이 몰려 있다." },
          ctrl:    { rad: "! 누적 피폭량이 같은 기종 평균의 여섯 배.",
                     elec: "! 메모리 오류 정정 기록 312회. 대부분 게이트 통과 기간에 몰려 있다." },
          mem:     { elec: "저장 데이터 정상. 오류 기록은 기억 장치가 아니라 제어 칩 쪽에서 나왔다." },
          antenna: { look: "정상. 지구연합 문장 스티커가 거꾸로 붙어 있다." }
        },
        fixes: { "ctrl:chip": "full", "shield:chip": "full", "ctrl:firmware": "temp" }
      },
      lines: {
        full: "고맙습니다. 재부팅이 멈췄네요. 그런데… 이 칩, 어디 인증이죠?",
        temp: "재부팅이 멈췄네요. 다행입니다. 본부에 보고할 게 많거든요.",
        refuse: "그렇군요. 지부 예산으로 지구에서 새로 주문하죠. 몇 년 걸리겠지만.",
        transfer: "지정 업체라면 규정상 문제없겠군요.",
        report: "…지구연합 행정 장비를 자치령 보안과에 넘기시겠다고요? 흥미롭군요."
      }
    },
    {
      id: "courier", name: "빅토르 렌", faction: "crime", claim: "렌 운송 (소형 운송 회사)",
      look: { suit: "#5b5f66", skin: "#d9b08c", hat: "cap" },
      price: 500, tip: 300, contraband: true,
      intro: "바쁘실 텐데 금방 끝나는 일입니다.",
      symptom: "화물 드론 집게가 안 움직여요. 화물을 물면 안 놓고, 안 물면 안 물고. 하역장 일이 밀려서요.",
      answers: {
        when: "지난주 외부 하역장 작업 뒤로요. 밖에 며칠 세워 뒀거든요.",
        where: "정거장 외부 하역장이요. 평범한 화물이에요. 정말 평범한.",
        who: "아무도요. 우리 회사는 장비를 남한테 안 맡겨요. 오늘이 처음입니다.",
        deadline: "오늘 저녁 화물편에 실어야 해요. 수리비는 넉넉히 드리죠. 대신 빨리, 조용히."
      },
      device: {
        name: "화물 드론",
        parts: [
          { id: "batt",  name: "배터리",   at: [0, 1] },
          { id: "fc",    name: "비행 제어기", at: [1, 1] },
          { id: "thr",   name: "추진기",   at: [3, 0] },
          { id: "arm",   name: "집게 관절", at: [3, 2] },
          { id: "cargo", name: "화물칸",   at: [4, 1] }
        ],
        links: [["batt","fc"],["fc","thr"],["fc","arm"],["arm","cargo"],["thr","cargo"]]
      },
      fault: {
        cause: "coldweld",
        readings: {
          arm:   { look: "! 관절 접촉면의 윤활 코팅이 벗겨져 맨 금속이 드러나 있다.",
                   temp: "! 관절 모터 81°C (정상 30~50°C). 안 움직이는 관절을 억지로 돌리려 한다.",
                   elec: "! 관절 모터 전류가 정격의 세 배.",
                   open: "! 관절 안쪽 금속 면 두 개가 서로 붙어 있다. 떼어 내니 표면이 뜯긴 자국이 남았다." },
          fc:    { elec: "! '관절 응답 없음' 오류 기록 다수. 제어기 자체는 정상." },
          cargo: { look: "! 화물칸 바닥판이 규격보다 4cm 두껍다. 옆면 일련번호를 갈아 낸 흔적이 있다.",
                   open: "! 바닥판 아래에 설계에 없는 빈 공간. 밀봉된 손바닥만 한 용기 세 개가 들어 있다." }
        },
        suspicious: { part: "cargo", tools: ["look", "open"] },
        fixes: { "arm:lube": "full" }
      },
      lines: {
        full: "역시 소문대로네요. 이건 수고비. 장부에는 안 적으셔도 됩니다.",
        temp: "움직이네요. 수고비 받으세요.",
        refuse: "다른 데 알아보죠. 아쉽네요.",
        transfer: "업체요? …뭐, 알아서 잘 아는 데로 부탁해요.",
        report: "…네? 보안과요? 잠깐만요, 이건 그냥 운송용…"
      }
    },
    {
      id: "merc", name: "세라 칸", faction: "merc", claim: "독립 용병 (호위 계약)",
      look: { suit: "#3f5a3a", skin: "#c99a6e", hat: "hood" },
      price: 800, deadline: 120,
      intro: "빨리 봐 줘.",
      symptom: "조준경이 뿌옇다. 진공에 나가면 더 심해져. 의뢰인 호위가 두 시간 뒤다.",
      answers: {
        when: "사흘 전 외부 순찰 다녀온 뒤로.",
        where: "정거장 바깥 순찰. 늘 하던 일이야.",
        who: "아무도. 내 장비는 내가 관리해.",
        deadline: "두 시간. 계약 위약금이 수리비보다 비싸."
      },
      device: {
        name: "조준 광학 센서",
        parts: [
          { id: "power", name: "전원부",    at: [0, 1] },
          { id: "proc",  name: "영상 처리기", at: [1, 1] },
          { id: "fins",  name: "냉각 핀",   at: [1, 2] },
          { id: "lens",  name: "렌즈 경통",  at: [3, 1] },
          { id: "house", name: "외장 하우징", at: [4, 0] }
        ],
        links: [["power","proc"],["proc","lens"],["proc","fins"],["lens","house"]]
      },
      fault: {
        cause: "outgas",
        readings: {
          lens:  { look: "! 렌즈 안쪽 면에 얇은 기름막 같은 흐림이 고르게 끼어 있다. 바깥 면은 깨끗하다.",
                   open: "! 렌즈 안쪽 막을 닦아 분석하니 실리콘 성분이 나온다." },
          proc:  { elec: "영상 신호 자체는 정상. 흐림은 광학 쪽 문제다." },
          house: { look: "! 이음새 실링재 색이 다른 곳과 다르다. 새것으로 보인다.",
                   open: "! 이음새에 진공용이 아닌 값싼 실리콘 실링재. 표면이 끈적하다." }
        },
        fixes: { "house:seal": "full", "lens:optic": "temp" }
      },
      lines: {
        full: "선명하네. …그 실링재, 내가 바른 거야. 철물점에서 샀는데. 영수증 두 장 줘. 하나는 경비 처리용.",
        temp: "보이네. 됐어. 영수증 두 장, 하나는 경비 처리용.",
        late: "늦었어. 위약금은 내가 물고, 수리비는 반만 낸다.",
        refuse: "시간 낭비했네.",
        transfer: "며칠? 나한테 필요한 건 두 시간이야.",
        report: "용병 장비를 신고해? 무슨 근거로?"
      }
    },
    {
      id: "family", name: "아라브 메타", faction: "civ", claim: "이주민, 외벽 청소 아르바이트",
      look: { suit: "#c9c3b4", skin: "#a26b48", hat: "none", kid: true },
      price: 250,
      intro: "안녕하세요. 니샤, 인사해야지.",
      symptom: "작업복 산소가 평소보다 빨리 줄어요. 처음엔 제가 숨을 너무 많이 쉬는 줄 알았어요.",
      answers: {
        when: "지난주 수요일부터요. 계기판이 고장 난 줄 알았는데, 계기판 가게에서는 멀쩡하대요.",
        where: "정거장 외벽 태양광 패널 닦는 일이요. 이주민 자격 심사 답이 지구에서 오려면 몇 년 걸린대서, 그동안요.",
        who: "아무도요. 딸이 스티커를 붙이긴 했는데, 그건 헬멧이에요.",
        deadline: "모레 근무라서 내일까지만 되면 돼요."
      },
      device: {
        name: "선외 작업복",
        parts: [
          { id: "tank",     name: "산소 탱크", at: [0, 1] },
          { id: "valve",    name: "조절 밸브", at: [1, 1] },
          { id: "helmet",   name: "헬멧",     at: [2, 0] },
          { id: "shoulder", name: "어깨 외피", at: [3, 1] },
          { id: "glove",    name: "장갑 관절", at: [4, 2] }
        ],
        links: [["tank","valve"],["valve","helmet"],["helmet","shoulder"],["shoulder","glove"],["valve","shoulder"]]
      },
      fault: {
        cause: "impact",
        readings: {
          shoulder: { leak: "! 왼쪽 어깨 외피에서 아주 느린 누설. 구멍 지름 약 0.3mm.",
                      look: "! 바늘 끝만 한 자국. 둘레가 살짝 녹아 작은 분화구처럼 솟아 있다." },
          tank:     { elec: "압력 센서 정상. 잔량 계산도 정확하다. 산소가 실제로 빠지고 있다." },
          helmet:   { look: "별 모양 스티커 세 개. 기능에는 영향 없음." },
          glove:    { look: "손가락 관절이 많이 닳았다. 정상 마모 범위." }
        },
        fixes: { "shoulder:patch": "full" }
      },
      lines: {
        full: "니샤, 아빠 이제 숨 아껴 쉬지 않아도 된대.",
        temp: "고맙습니다!",
        refuse: "아… 네. 다른 곳을 알아볼게요.",
        transfer: "며칠이요? 그럼 그 사이 일은… 네, 어떻게든 해 볼게요.",
        report: "네? 저희가 뭘 잘못했나요?"
      }
    }
  ]
};
