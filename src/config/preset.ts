import type { GameConfig, Member, Team } from '../types';

/**
 * Default preset "MLN122 - Quẹt 60 - Nhóm 3".
 * Every value here is a default and can be replaced by an imported preset.
 */

const TEAM_SEED: Array<[string, string, string]> = [
  ['1', '#FF8A3D', 'orange'],
  ['2', '#3B9DFF', 'tuxedo'],
  ['4', '#B26BFF', 'siamese'],
  ['5', '#2ED47A', 'grumpy'],
  ['6', '#FF4D85', 'blep'],
  ['7', '#00C2D1', 'black'],
  ['8', '#F5A524', 'fluffy'],
  ['9', '#8B93FF', 'sphynx'],
];

const teams: Team[] = TEAM_SEED.map(([n, color, avatar], i) => ({
  id: `team-${n}`,
  name: `Nhóm ${n}`,
  short: n,
  color,
  avatar,
  order: i,
  active: true,
}));

const MEMBER_NAMES = [
  'An', 'Bình', 'Chi', 'Dũng', 'Giang', 'Hà', 'Hiếu', 'Huy', 'Khánh', 'Lan',
  'Linh', 'Long', 'Mai', 'Nam', 'Ngọc', 'Phúc', 'Quân', 'Quỳnh', 'Sơn', 'Thảo',
  'Trang', 'Trí', 'Tú', 'Uyên', 'Việt', 'Vy', 'Yến', 'Đạt', 'Hằng', 'Tâm',
  'Thư', 'Tùng', 'Nhi', 'Kiên', 'Hân', 'Phong', 'Hưng', 'Duy', 'Thanh', 'Ánh',
];

// Unequal team sizes on purpose: the game must not assume a fixed size.
const TEAM_SIZES = [5, 4, 6, 5, 3, 5, 4, 6];

const members: Member[] = [];
let nameCursor = 0;
teams.forEach((team, i) => {
  for (let k = 0; k < TEAM_SIZES[i]; k++) {
    const isMe = team.id === 'team-5' && k === 0;
    members.push({
      id: isMe ? 'm-me' : `m-${team.short}-${k}`,
      teamId: team.id,
      name: isMe ? 'Minh Anh' : MEMBER_NAMES[nameCursor++ % MEMBER_NAMES.length],
    });
  }
});

export const defaultConfig: GameConfig = {
  id: 'mln122-quet60-nhom3',
  presetName: 'MLN122 - Quẹt 60 - Nhóm 3',
  title: 'QUẸT 60',
  tagline: 'Quẹt đúng kiến thức, ghép đôi với điểm số.',
  course: 'MLN122',
  chapter: 'Chương 6',
  organizer: 'Nhóm 3',
  startingScore: 0,
  turn: {
    durationMs: 60_000,
    introCountdownSteps: 3,
    introStepMs: 750,
    feedbackMs: 1_100,
    warningAtMs: 20_000,
    criticalAtMs: 10_000,
  },
  scoring: {
    useDifficultyPoints: false,
    correctPoints: 10,
    incorrectPenalty: 0,
    skipPenalty: 0,
  },
  priority: { enabled: true, maxPerTurn: 2, multiplier: 2 },
  undo: { enabled: true, maxPerTurn: 2 },
  swipe: {
    distanceRatio: 0.35,
    upDistanceRatio: 0.22,
    velocityPxPerMs: 0.6,
    rotateFactor: 0.06,
    maxRotateDeg: 15,
    flyOutMs: 340,
  },
  deck: { seed: 60, shuffleOptions: true, stackSize: 3 },
  ranking: {
    tieBreakerLabel: 'Bằng điểm: nhóm đạt mức điểm đó sớm hơn xếp trên.',
    rankChangeWindowMs: 60 * 60 * 1000,
  },
  leaderboard: { pollMs: 7_000, simulateOtherTeams: true },
  mascot: { happy: 'blep', excited: 'yawn', confused: 'grumpy', sleepy: 'sleepy', panic: 'stare' },
  labels: {
    skip: 'Bỏ qua',
    accept: 'Trả lời',
    acceptStamp: 'NHẬN KÈO',
    priority: 'Ưu tiên',
    undo: 'Hoàn tác',
    correct: ['MEOW TUYỆT VỜI!', 'CHUẨN LUÔN!', 'QUÁ MƯỢT!', 'ĐÚNG BÀI!', 'KIẾN THỨC ĐẦY MÌNH!', 'AI CŨNG PHẢI NỂ!'],
    incorrect: [
      'MÈO ĐƠ LUÔN…',
      'ỦA ALO?',
      'HƠI SAI RỒI NHA!',
      'AI CŨNG CÓ LÚC HALLUCINATION!',
      'THỬ LẠI Ở CÂU SAU!',
    ],
  },
  categories: [
    { id: 'employment', label: 'Việc làm', gradient: ['#3B2DBE', '#00B8D9'], art: 'robot', image: 'laptop' },
    { id: 'productivity', label: 'Năng suất lao động', gradient: ['#0C7C59', '#B7FF58'], art: 'stopwatch', image: 'longcat' },
    { id: 'ownership', label: 'Quan hệ sở hữu', gradient: ['#4B1D8F', '#8257FF'], art: 'vault', image: 'box' },
    { id: 'distribution', label: 'Quan hệ phân phối', gradient: ['#7A4A00', '#FFD580'], art: 'scale', image: 'loaf' },
    { id: 'management', label: 'Quản trị', gradient: ['#8A1538', '#FF5268'], art: 'alarm', image: 'yawn' },
    { id: 'revolution', label: 'Cách mạng công nghiệp', gradient: ['#2B3245', '#BFC8E5'], art: 'gear', image: 'stare' },
    { id: 'ai', label: 'Trí tuệ nhân tạo', gradient: ['#1B1464', '#00E5FF'], art: 'brain', image: 'kitten' },
    { id: 'education', label: 'Đào tạo lại', gradient: ['#123F7A', '#3B9DFF'], art: 'cap', image: 'scottish' },
    { id: 'artpulse', label: 'ArtPulse', gradient: ['#6A0F5C', '#FF4D85'], art: 'studio', image: 'grumpy2' },
    { id: 'labor', label: 'Lao động', gradient: ['#5A2A0C', '#FF8A3D'], art: 'people', image: 'sleepy' },
  ],
  difficulties: [
    { id: 'easy', label: 'Dễ', points: 10, order: 1 },
    { id: 'medium', label: 'Vừa', points: 20, order: 2 },
    { id: 'hard', label: 'Khó', points: 30, order: 3 },
  ],
  teams,
  members,
  session: { myTeamId: 'team-5', myMemberId: 'm-me', representative: 'Minh Anh' },
};
