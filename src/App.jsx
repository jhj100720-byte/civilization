import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';

const MAP_W = 16;
const MAP_H = 12;

const ZONES = [
  {
    id: 0,
    name: '제1지대: 초원·강가 계곡',
    desc: '돌멩이, 나뭇가지, 참나무와 야생 곡물이 풍부한 시작 계곡입니다.',
    terrain: [
      [3,3,2,2,0,0,0,1,1,0,0,2,2,5,5,5],
      [3,2,2,0,0,0,0,1,1,0,4,4,0,5,5,5],
      [2,2,0,0,0,0,0,1,1,0,4,4,0,0,5,5],
      [2,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,7],
      [0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,7],
      [0,0,2,2,0,0,0,1,1,0,0,2,2,0,0,0],
      [2,2,2,0,0,0,0,1,1,0,2,2,2,0,0,5],
      [3,2,0,0,0,0,0,1,1,0,0,2,0,0,5,5],
      [3,3,0,0,0,0,0,1,1,0,0,0,0,5,5,5],
      [3,3,3,0,0,0,0,1,1,0,0,0,5,5,5,5],
      [3,3,3,2,0,0,0,1,1,0,0,0,5,5,5,5],
    ],
    nodePool: [
      { type: 'stone', name: '차돌멩이 무더기', reqTool: 'hand', yieldItem: 'stone', yieldAmt: 2, maxHp: 2 },
      { type: 'stone', name: '부싯돌 바위', reqTool: 'hand', yieldItem: 'stone', yieldAmt: 2, maxHp: 2 },
      { type: 'stone', name: '강가 현무암', reqTool: 'hand', yieldItem: 'stone', yieldAmt: 2, maxHp: 2 },
      { type: 'stick', name: '마른 나뭇가지 & 칡덩굴', reqTool: 'hand', yieldItem: 'wood', yieldAmt: 2, maxHp: 1 },
      { type: 'stick', name: '덤불 가지', reqTool: 'hand', yieldItem: 'wood', yieldAmt: 2, maxHp: 1 },
      { type: 'stick', name: '버드나무 가지', reqTool: 'hand', yieldItem: 'wood', yieldAmt: 2, maxHp: 1 },
      { type: 'tree', name: '단단한 참나무', reqTool: 'stone_axe', yieldItem: 'log', yieldAmt: 3, maxHp: 3 },
      { type: 'tree', name: '거대한 소나무', reqTool: 'stone_axe', yieldItem: 'log', yieldAmt: 3, maxHp: 3 },
      { type: 'tree', name: '고목 느티나무', reqTool: 'stone_axe', yieldItem: 'log', yieldAmt: 3, maxHp: 3 },
      { type: 'wild_wheat', name: '야생 벼·밀 군락', reqTool: 'hand', yieldItem: 'seed', yieldAmt: 2, maxHp: 1 },
      { type: 'wild_wheat', name: '야생 곡물 이삭', reqTool: 'hand', yieldItem: 'seed', yieldAmt: 2, maxHp: 1 },
      { type: 'iron_ore', name: '노천 적철석 광맥', reqTool: 'stone_axe', yieldItem: 'iron_ore', yieldAmt: 2, maxHp: 3 },
      { type: 'iron_ore', name: '산기슭 철광석', reqTool: 'stone_axe', yieldItem: 'iron_ore', yieldAmt: 2, maxHp: 3 },
    ],
    spawn: { x: 4, y: 4 }
  },
  {
    id: 1,
    name: '제2지대: 고원 철광산·구릉',
    desc: '철광석과 역청탄(석탄)이 대규모로 매장된 산업혁명 핵심 지대입니다.',
    terrain: [
      [3,3,5,5,5,3,3,0,0,2,2,0,0,5,5,5],
      [3,5,5,5,3,3,0,0,0,2,0,0,5,5,5,5],
      [5,5,3,3,0,0,0,0,0,0,0,5,5,5,3,3],
      [3,3,0,0,0,0,0,2,2,0,0,0,3,3,3,0],
      [7,0,0,0,0,0,2,2,0,0,0,0,0,0,0,7],
      [7,0,0,0,0,0,0,0,0,0,0,0,0,0,0,7],
      [0,0,3,3,0,0,0,0,0,3,3,0,0,5,5,0],
      [3,3,5,5,0,0,2,2,0,5,5,3,0,5,5,5],
      [5,5,5,3,0,0,2,0,0,5,5,5,3,3,5,5],
      [5,5,3,3,0,0,0,0,0,3,5,5,5,3,3,5],
      [3,3,3,0,0,0,0,0,0,0,3,3,5,5,3,3],
      [3,3,0,0,0,0,0,0,0,0,0,3,3,5,3,3],
    ],
    nodePool: [
      { type: 'iron_ore', name: '고품위 적철석 광맥', reqTool: 'stone_axe', yieldItem: 'iron_ore', yieldAmt: 3, maxHp: 3 },
      { type: 'iron_ore', name: '심층 자철석 광맥', reqTool: 'iron_pick', yieldItem: 'iron_ore', yieldAmt: 4, maxHp: 3 },
      { type: 'iron_ore', name: '고원 철광석 노두', reqTool: 'stone_axe', yieldItem: 'iron_ore', yieldAmt: 3, maxHp: 3 },
      { type: 'coal', name: '역청탄(석탄) 광맥', reqTool: 'iron_pick', yieldItem: 'coal', yieldAmt: 3, maxHp: 3 },
      { type: 'coal', name: '무연탄 광맥', reqTool: 'iron_pick', yieldItem: 'coal', yieldAmt: 4, maxHp: 3 },
      { type: 'coal', name: '갈탄 노두', reqTool: 'iron_pick', yieldItem: 'coal', yieldAmt: 3, maxHp: 3 },
      { type: 'stone', name: '화강암 암반', reqTool: 'hand', yieldItem: 'stone', yieldAmt: 3, maxHp: 2 },
      { type: 'tree', name: '고산 소나무', reqTool: 'stone_axe', yieldItem: 'log', yieldAmt: 3, maxHp: 3 },
      { type: 'tree', name: '자작나무 숲', reqTool: 'stone_axe', yieldItem: 'log', yieldAmt: 3, maxHp: 3 },
    ],
    spawn: { x: 1, y: 4 }
  },
  {
    id: 2,
    name: '제3지대: 첨단 규사·실리콘 협곡',
    desc: '광학 유리용 규사와 반도체 웨이퍼용 고순도 실리콘이 풍부한 미래 과학 지대입니다.',
    terrain: [
      [6,6,6,0,0,2,2,0,0,6,6,6,6,0,0,6],
      [6,6,0,0,0,2,0,0,6,6,6,0,0,0,6,6],
      [6,0,0,0,0,0,0,6,6,0,0,0,0,6,6,6],
      [0,0,0,4,4,0,0,0,0,0,0,4,4,0,6,6],
      [7,0,0,4,4,0,0,0,0,0,0,4,4,0,0,0],
      [7,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,2,2,2,0,0,0,0,6,6,0],
      [6,6,0,0,0,0,0,2,0,0,0,0,6,6,6,6],
      [6,6,6,0,0,0,0,0,0,0,6,6,6,6,6,6],
      [6,6,6,6,0,0,0,0,0,6,6,6,6,6,6,6],
      [6,6,6,0,0,0,0,0,0,0,6,6,6,6,6,6],
      [6,6,0,0,0,0,0,0,0,0,0,6,6,6,6,6],
    ],
    nodePool: [
      { type: 'copper_silica', name: '구리 & 규사(석영) 광맥', reqTool: 'iron_pick', yieldItem: 'copper_silica', yieldAmt: 3, maxHp: 3 },
      { type: 'copper_silica', name: '고순도 석영 결정', reqTool: 'iron_pick', yieldItem: 'copper_silica', yieldAmt: 4, maxHp: 3 },
      { type: 'copper_silica', name: '황동·구리 광맥', reqTool: 'iron_pick', yieldItem: 'copper_silica', yieldAmt: 3, maxHp: 3 },
      { type: 'silicon', name: '단결정 실리콘 원석', reqTool: 'iron_pick', yieldItem: 'silicon', yieldAmt: 3, maxHp: 3 },
      { type: 'silicon', name: '반도체용 규소 광맥', reqTool: 'iron_pick', yieldItem: 'silicon', yieldAmt: 4, maxHp: 3 },
      { type: 'silicon', name: '희토류·실리콘 암반', reqTool: 'iron_pick', yieldItem: 'silicon', yieldAmt: 3, maxHp: 3 },
      { type: 'wild_wheat', name: '개량 곡물 군락', reqTool: 'hand', yieldItem: 'seed', yieldAmt: 3, maxHp: 1 },
      { type: 'tree', name: '협곡 삼나무', reqTool: 'stone_axe', yieldItem: 'log', yieldAmt: 3, maxHp: 3 },
    ],
    spawn: { x: 1, y: 4 }
  }
];

const ITEM_META = {
  stone: { name: '돌멩이', icon: '🪨', color: 0x94a3b8 },
  wood: { name: '나뭇가지', icon: '🌿', color: 0xa16207 },
  log: { name: '통나무', icon: '🪵', color: 0x78350f },
  seed: { name: '곡물 씨앗', icon: '🌱', color: 0x4ade80 },
  wheat: { name: '수확한 밀', icon: '🌾', color: 0xfacc15 },
  iron_ore: { name: '철광석', icon: '⛏️', color: 0xea580c },
  coal: { name: '석탄', icon: '⚫', color: 0x1e293b },
  copper_silica: { name: '구리·규사', icon: '🔶', color: 0xf97316 },
  silicon: { name: '실리콘 웨이퍼', icon: '💠', color: 0x3b82f6 },
};

const TECH_TREE = [
  {
    id: 'stone_axe',
    era: '1단계 · 구석기/간석기',
    name: '간석기 돌도끼 제작',
    toolUnlock: 'stone_axe',
    toolLabel: '간석기 돌도끼',
    cost: { stone: 2, wood: 2 },
    recipeSlots: [
      { idx: 0, item: 'stone' },
      { idx: 1, item: 'stone' },
      { idx: 4, item: 'wood' },
      { idx: 7, item: 'wood' },
    ],
    buildPos: null,
    summary: '돌을 갈아 날을 세우고 나무 자루에 묶어 단단한 참나무와 노천 철광석을 채취할 수 있게 됩니다.',
    principle: '압력의 집중 (P = F / A) & 지렛대 회전 반경',
    principleDesc: '같은 힘(F)을 가해도 돌날을 갈아 접촉 면적(A)을 좁히면 단위 면적당 압력(P)이 급증해 단단한 목재 섬유를 끊어낼 수 있습니다.',
    requirements: ['날카롭게 연마된 돌날 (면적 최소화)', '회전 반경을 늘리는 긴 나무 자루', '충격을 견디는 칡덩굴 결속'],
    dailyLife: '오늘날 주방용 칼날, 도끼, 건설 현장의 쐐기 원리와 같습니다.'
  },
  {
    id: 'agriculture',
    era: '2단계 · 신석기/농경사회',
    name: '간석기 괭이 & 농경지 개간',
    toolUnlock: 'farming',
    toolLabel: '신석기 돌괭이',
    cost: { stone: 2, log: 1, seed: 2 },
    recipeSlots: [
      { idx: 0, item: 'stone' },
      { idx: 1, item: 'stone' },
      { idx: 3, item: 'seed' },
      { idx: 4, item: 'log' },
      { idx: 5, item: 'seed' },
    ],
    buildPos: { zone: 0, x: 10, y: 2, type: 'farm', label: '신석기 밀밭' },
    summary: '강가 비옥한 땅을 갈아 씨앗을 심어, 채집을 넘어 식량(밀)을 주기적으로 자동 생산합니다.',
    principle: '광합성 에너지 전환 & 토양 양분·수분 순환',
    principleDesc: '식물이 태양 빛에너지와 물, 이산화탄소를 이용해 포도당(녹말)을 합성하며, 경작을 통해 토양 속 산소와 수분 공급을 최적화합니다.',
    requirements: ['강가의 비옥한 충적토', '땅을 일구는 돌괭이', '선별된 곡물 씨앗과 관개 수분'],
    dailyLife: '현대 농업의 경운기, 스마트팜 재배의 기초가 된 인류 최초의 식량 생산 혁명입니다.'
  },
  {
    id: 'iron_age',
    era: '3단계 · 청동기/철기시대',
    name: '용광로 건설 & 철기 곡괭이',
    toolUnlock: 'iron_pick',
    toolLabel: '철기 곡괭이',
    cost: { stone: 2, log: 2, iron_ore: 2 },
    recipeSlots: [
      { idx: 0, item: 'iron_ore' },
      { idx: 2, item: 'iron_ore' },
      { idx: 3, item: 'stone' },
      { idx: 4, item: 'log' },
      { idx: 5, item: 'stone' },
      { idx: 7, item: 'log' },
    ],
    buildPos: { zone: 0, x: 5, y: 3, type: 'furnace', label: '철기 용광로' },
    summary: '고온 화덕에서 철광석을 제련해 단단한 철기 곡괭이를 만듭니다. 이제 깊은 광맥의 석탄·구리·실리콘을 캘 수 있습니다.',
    principle: '산화철의 탄소 환원 반응 & 지레·쐐기 역학',
    principleDesc: '1,200℃ 이상의 고온에서 숯(탄소)이 철광석의 산소를 떼어내 순수한 철을 얻으며, 높은 경도의 금속 날로 암석을 파쇄합니다.',
    requirements: ['고온을 버티는 석조 용광로', '환원제 역할을 하는 목탄(나무)', '단조 담금질된 철제 날'],
    dailyLife: '현대 제철소의 용광로, 건설용 굴착기 버킷과 강철 공구의 시초입니다.'
  },
  {
    id: 'waterwheel',
    era: '4단계 · 고대/중세 수력공학',
    name: '강가 목재 다리 & 물레방아 건설',
    toolUnlock: 'waterwheel',
    toolLabel: '수력 자동화 도구',
    cost: { log: 3, stone: 2, iron_ore: 1 },
    recipeSlots: [
      { idx: 1, item: 'log' },
      { idx: 3, item: 'log' },
      { idx: 4, item: 'iron_ore' },
      { idx: 5, item: 'log' },
      { idx: 6, item: 'stone' },
      { idx: 8, item: 'stone' },
    ],
    buildPos: { zone: 0, x: 6, y: 4, type: 'waterwheel', label: '동력 물레방아' },
    summary: '강을 안전하게 건너는 목재 다리를 놓고, 흐르는 강물의 힘으로 거대한 수차를 돌려 자원을 자동 생산합니다.',
    principle: '물의 위치·운동에너지 → 회전 역학적 에너지 변환',
    principleDesc: '상류에서 떨어지는 물의 중력 위치에너지가 물레방아 날개를 밀어 회전 토크를 만들고, 기어와 축을 통해 방아와 풀무로 동력을 전달합니다.',
    requirements: ['일정한 유속의 하천 수로', '물살을 받는 방사형 나무 날개', '동력을 전달하는 회전 축과 기어'],
    dailyLife: '오늘날 수력 발전소 터빈과 조력 발전기의 직접적인 원형입니다.'
  },
  {
    id: 'telescope',
    era: '5단계 · 16~17세기 과학혁명',
    name: '광학 유리 연마 & 굴절 망원경',
    toolUnlock: 'telescope',
    toolLabel: '천체 관측기',
    cost: { copper_silica: 2, log: 2, iron_ore: 1 },
    recipeSlots: [
      { idx: 1, item: 'copper_silica' },
      { idx: 3, item: 'log' },
      { idx: 4, item: 'iron_ore' },
      { idx: 5, item: 'log' },
      { idx: 7, item: 'copper_silica' },
    ],
    buildPos: { zone: 0, x: 4, y: 1, type: 'observatory', label: '갈릴레이 천문대' },
    summary: '제3지대의 규사(석영)를 연마한 볼록렌즈 두 개로 천체 망원경을 세워 광학 과학과 우주 관측을 엽니다.',
    principle: '빛의 굴절 법칙(스넬의 법칙) & 초점 거리 합치',
    principleDesc: '먼 별에서 온 평행 광선이 대물 볼록렌즈에서 굴절해 초점에 모이고, 접안렌즈가 이를 확대하여 육안보다 수십 배 밝고 선명한 상을 만듭니다.',
    requirements: ['구면 연마된 대물 볼록렌즈', '고배율 접안렌즈', '초점 거리(L = f₁ + f₂)를 맞추는 황동 경통'],
    dailyLife: '스마트폰 카메라 렌즈, 안경, 천체 망원경과 현미경에 모두 적용됩니다.'
  },
  {
    id: 'steam_engine',
    era: '6단계 · 18세기 산업혁명',
    name: '와트의 증기기관 & 석탄 발전',
    toolUnlock: 'steam',
    toolLabel: '증기 동력 드릴',
    cost: { iron_ore: 3, coal: 2, log: 1 },
    recipeSlots: [
      { idx: 0, item: 'iron_ore' },
      { idx: 1, item: 'iron_ore' },
      { idx: 2, item: 'iron_ore' },
      { idx: 3, item: 'coal' },
      { idx: 4, item: 'log' },
      { idx: 5, item: 'coal' },
    ],
    buildPos: { zone: 1, x: 5, y: 4, type: 'steam', label: '증기기관 동력소' },
    summary: '제2지대의 석탄으로 물을 끓여 만든 고압 수증기로 피스톤을 왕복시켜 강력한 산업 동력을 얻습니다.',
    principle: '열에너지 → 운동에너지 변환 (기체 부피 팽창)',
    principleDesc: '밀폐 보일러에서 액체 물이 기체 수증기로 기화할 때 부피가 약 1,700배 팽창하는 압력으로 실린더 피스톤을 밀어 크랭크축을 회전시킵니다.',
    requirements: ['고압을 견디는 강철 보일러', '열원(석탄)과 냉각 응축기', '왕복 운동을 회전으로 바꾸는 피스톤·크랭크'],
    dailyLife: '화력·원자력 발전소의 증기 터빈과 내연기관 자동차 엔진의 기초가 되었습니다.'
  },
  {
    id: 'electricity_pc',
    era: '7단계 · 19~20세기 전기·정보화',
    name: '발전기 & 반도체 컴퓨터 센터',
    toolUnlock: 'computer',
    toolLabel: '전자기 플라즈마 커터',
    cost: { copper_silica: 2, silicon: 2, coal: 2 },
    recipeSlots: [
      { idx: 0, item: 'copper_silica' },
      { idx: 1, item: 'silicon' },
      { idx: 2, item: 'copper_silica' },
      { idx: 4, item: 'silicon' },
      { idx: 6, item: 'coal' },
      { idx: 8, item: 'coal' },
    ],
    buildPos: { zone: 2, x: 5, y: 4, type: 'computer', label: '발전소 & 반도체 센터' },
    summary: '구리 코일 발전기로 전기를 생산하고, 실리콘 웨이퍼의 논리 게이트(0과 1)로 초고속 연산 시스템을 구축합니다.',
    principle: '전자기 유도 법칙 & 반도체 이진 논리 게이트',
    principleDesc: '자석 속에서 구리 코일을 회전시키면 자기선속 변화로 유도 전류가 흐르며, 실리콘 트랜지스터 수십억 개가 AND/OR 이진 연산을 수행합니다.',
    requirements: ['구리 권선과 영구자석 발전기', '포토리소그래피로 식각된 실리콘 칩', '전력을 공급하는 닫힌 송전 회로'],
    dailyLife: '우리 집 콘센트의 전력망, 스마트폰 AP 칩, 노트북 CPU의 핵심 원리입니다.'
  },
  {
    id: 'ai_civilization',
    era: '8단계 · 21세기 현대·AI 문명',
    name: '인공지능(AI) 자율 스마트 타워',
    toolUnlock: 'ai',
    toolLabel: 'AI 나노 분자 채집기',
    cost: { silicon: 3, copper_silica: 2, wheat: 2 },
    recipeSlots: [
      { idx: 0, item: 'silicon' },
      { idx: 1, item: 'silicon' },
      { idx: 2, item: 'silicon' },
      { idx: 3, item: 'copper_silica' },
      { idx: 4, item: 'wheat' },
      { idx: 5, item: 'copper_silica' },
      { idx: 7, item: 'wheat' },
    ],
    buildPos: { zone: 2, x: 8, y: 4, type: 'ai_tower', label: 'AI 코어 타워' },
    summary: '방대한 센서 데이터를 학습한 신경망 AI가 농업·에너지·자원 채집을 자율 최적화하는 초고도 현대 과학기술 문명을 완성합니다.',
    principle: '인공신경망 가중치 학습 & 결정 경계 최적화',
    principleDesc: '대규모 데이터에서 특징 벡터를 추출하고 오차 역전파 알고리즘으로 가중치를 반복 수정하여 최적의 예측과 자율 제어를 수행합니다.',
    requirements: ['고성능 반도체 연산 클러스터', '정제된 대규모 학습 데이터셋', '실시간 센서 피드백 제어 루프'],
    dailyLife: '자율주행 자동차, 의료 영상 판독 AI, 생성형 인공지능과 스마트 시티에 활용됩니다.'
  }
];

const TOOL_LEVELS = {
  hand: 0,
  stone_axe: 1,
  farming: 1,
  iron_pick: 2,
  waterwheel: 2,
  telescope: 2,
  steam: 3,
  computer: 4,
  ai: 5
};

function generateRandomizedZoneNodes(zone) {
  const validCoords = [];
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const t = zone.terrain[y][x];
      if (t !== 1 && t !== 7 && !(x === zone.spawn.x && y === zone.spawn.y)) {
        validCoords.push({ x, y, t });
      }
    }
  }
  for (let i = validCoords.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [validCoords[i], validCoords[j]] = [validCoords[j], validCoords[i]];
  }

  const used = new Set();
  return zone.nodePool.map((tpl, idx) => {
    let chosen = validCoords.find((c) => {
      const key = `${c.x},${c.y}`;
      if (used.has(key)) return false;
      if (tpl.type === 'iron_ore' || tpl.type === 'coal') return c.t === 5 || c.t === 3;
      if (tpl.type === 'copper_silica' || tpl.type === 'silicon') return c.t === 6;
      if (tpl.type === 'wild_wheat') return c.t === 4 || c.t === 0;
      if (tpl.type === 'tree') return c.t === 2 || c.t === 0;
      return c.t === 0 || c.t === 2 || c.t === 3;
    });
    if (!chosen) {
      chosen = validCoords.find((c) => !used.has(`${c.x},${c.y}`)) || { x: (idx + 2) % MAP_W, y: 2 };
    }
    used.add(`${chosen.x},${chosen.y}`);
    return {
      ...tpl,
      id: `z${zone.id}-n${idx}`,
      x: chosen.x,
      y: chosen.y,
      hp: tpl.maxHp
    };
  });
}

function initAllZonesNodes() {
  return {
    0: generateRandomizedZoneNodes(ZONES[0]),
    1: generateRandomizedZoneNodes(ZONES[1]),
    2: generateRandomizedZoneNodes(ZONES[2])
  };
}

export default function App() {
  const [zoneIdx, setZoneIdx] = useState(0);
  const [player, setPlayer] = useState({ x: 4, y: 4, dir: 'down', swing: false, splash: false });
  const [zoneNodes, setZoneNodes] = useState(() => initAllZonesNodes());
  const [inventory, setInventory] = useState({
    stone: 0,
    wood: 0,
    log: 0,
    seed: 0,
    wheat: 0,
    iron_ore: 0,
    coal: 0,
    copper_silica: 0,
    silicon: 0
  });

  const [unlockedTechs, setUnlockedTechs] = useState([]);
  const [learnedScienceIds, setLearnedScienceIds] = useState([]);
  const [masteredTechIds, setMasteredTechIds] = useState([]);
  const [currentTool, setCurrentTool] = useState('hand');

  const [cameraMode, setCameraMode] = useState('third'); // 'third' | 'first'
  const [activeModal, setActiveModal] = useState(null); // null | 'craft' | 'science'
  const [selectedTechId, setSelectedTechId] = useState('stone_axe');
  const [craftGrid, setCraftGrid] = useState(Array(9).fill(null));
  const [draggedItem, setDraggedItem] = useState(null);

  const [toastMsg, setToastMsg] = useState(null);
  const [logs, setLogs] = useState([
    '☀️ 3D 복셀 월드에 도착했습니다! WASD로 탐험하고 E(제작대) / T(과학원리) / V(1인칭·3인칭 시점)를 활용해 문명을 발전시키세요.'
  ]);

  const lastMoveTimeRef = useRef(0);
  const mountRef = useRef(null);

  const sceneStateRef = useRef({
    zoneIdx: 0,
    player: { x: 4, y: 4, dir: 'down', swing: false, splash: false },
    nodes: [],
    unlockedTechs: [],
    currentTool: 'hand',
    cameraMode: 'third'
  });

  const currentZone = ZONES[zoneIdx];
  const nodes = zoneNodes[zoneIdx] || [];
  const selectedTech = TECH_TREE.find((t) => t.id === selectedTechId) || TECH_TREE[0];

  useEffect(() => {
    sceneStateRef.current = {
      zoneIdx,
      player,
      nodes,
      unlockedTechs,
      currentTool,
      cameraMode
    };
  }, [zoneIdx, player, nodes, unlockedTechs, currentTool, cameraMode]);

  const addLog = useCallback((msg) => {
    setLogs((prev) => [msg, ...prev.slice(0, 5)]);
  }, []);

  const showToast = useCallback((text, tone = 'info') => {
    setToastMsg({ text, tone });
    setTimeout(() => {
      setToastMsg((prev) => (prev && prev.text === text ? null : prev));
    }, 1800);
  }, []);

  // Three.js 3D 복셀 월드 렌더링 엔진
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xbae6fd);
    scene.fog = new THREE.Fog(0xbae6fd, 14, 34);

    const camera = new THREE.PerspectiveCamera(
      52,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 낮 햇살 조명
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.1);
    dirLight.position.set(14, 22, 12);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 1인칭 시점 손/도구 오버레이 그룹 (카메라에 부착)
    const fpHandGroup = new THREE.Group();
    const fpArmMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.16, 0.55),
      new THREE.MeshStandardMaterial({ color: 0xfed7aa })
    );
    fpArmMesh.position.set(0.38, -0.32, -0.55);
    fpArmMesh.rotation.set(0.25, -0.2, 0);
    fpHandGroup.add(fpArmMesh);

    const fpToolStick = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.45, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x78350f })
    );
    fpToolStick.position.set(0.36, -0.15, -0.78);
    fpToolStick.rotation.set(-0.35, 0, 0.15);
    fpHandGroup.add(fpToolStick);

    const fpToolHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.11, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8 })
    );
    fpToolHead.position.set(0.36, 0.04, -0.84);
    fpToolHead.rotation.set(-0.35, 0, 0.15);
    fpHandGroup.add(fpToolHead);

    camera.add(fpHandGroup);
    scene.add(camera);

    // 3인칭 복셀 플레이어 캐릭터 모델
    const playerGroup = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xd97706 });
    const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 0.35), bodyMat);
    bodyMesh.position.y = 0.65;
    bodyMesh.castShadow = true;
    playerGroup.add(bodyMesh);

    const headMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.48, 0.48),
      new THREE.MeshStandardMaterial({ color: 0xfed7aa })
    );
    headMesh.position.y = 1.24;
    headMesh.castShadow = true;
    playerGroup.add(headMesh);

    const hairMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.14, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x451a03 })
    );
    hairMesh.position.y = 1.44;
    playerGroup.add(hairMesh);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.38, 0.9, 0);
    const armMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.52, 0.18),
      new THREE.MeshStandardMaterial({ color: 0xfed7aa })
    );
    armMesh.position.y = -0.22;
    rightArmPivot.add(armMesh);

    const tpToolHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.14, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8 })
    );
    tpToolHead.position.set(0, -0.45, 0.15);
    rightArmPivot.add(tpToolHead);
    playerGroup.add(rightArmPivot);

    scene.add(playerGroup);

    let lastRenderedSig = '';
    const animatedProps = [];

    const rebuildWorldMeshes = (state) => {
      while (worldGroup.children.length > 0) {
        worldGroup.remove(worldGroup.children[0]);
      }
      animatedProps.length = 0;

      const zData = ZONES[state.zoneIdx];
      const hasBridge = state.unlockedTechs.includes('waterwheel');
      const hasAgri = state.unlockedTechs.includes('agriculture');

      // 지형 복셀 블록 생성
      const blockGeo = new THREE.BoxGeometry(0.98, 0.5, 0.98);
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          const tile = zData.terrain[y][x];
          let color = 0x84cc16; // 초원
          let heightY = 0;

          if (tile === 1) {
            color = 0x38bdf8; // 강물
            heightY = -0.14;
          } else if (tile === 2) {
            color = 0x65a30d; // 숲 바닥
          } else if (tile === 3) {
            color = 0x94a3b8; // 바위산
            heightY = 0.12;
          } else if (tile === 4) {
            color = hasAgri ? 0xb45309 : 0xa3e635; // 경작지
          } else if (tile === 5) {
            color = 0x78716c; // 철광산
            heightY = 0.08;
          } else if (tile === 6) {
            color = 0x6366f1; // 규사·실리콘 지대
            heightY = 0.08;
          } else if (tile === 7) {
            color = 0xf59e0b; // 지대 이동 포탈
            heightY = 0.05;
          }

          const mat = new THREE.MeshStandardMaterial({
            color,
            roughness: tile === 1 ? 0.25 : 0.85
          });
          const mesh = new THREE.Mesh(blockGeo, mat);
          mesh.position.set(x - MAP_W / 2, heightY, y - MAP_H / 2);
          mesh.receiveShadow = true;
          worldGroup.add(mesh);

          // 나무 다리 (4단계 물레방아 해금 시)
          if (tile === 1 && y === 4 && hasBridge) {
            const bridge = new THREE.Mesh(
              new THREE.BoxGeometry(0.98, 0.16, 0.82),
              new THREE.MeshStandardMaterial({ color: 0x92400e })
            );
            bridge.position.set(x - MAP_W / 2, 0.22, y - MAP_H / 2);
            bridge.castShadow = true;
            bridge.receiveShadow = true;
            worldGroup.add(bridge);
          }

          // 포탈 기둥
          if (tile === 7) {
            const portalRing = new THREE.Mesh(
              new THREE.TorusGeometry(0.32, 0.06, 8, 20),
              new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xd97706, emissiveIntensity: 0.5 })
            );
            portalRing.position.set(x - MAP_W / 2, 0.7, y - MAP_H / 2);
            worldGroup.add(portalRing);
            animatedProps.push({ mesh: portalRing, type: 'spin' });
          }
        }
      }

      // 채집 가능한 3D 자원 블록 렌더링
      state.nodes.forEach((n) => {
        if (n.hp <= 0) return;
        const gx = n.x - MAP_W / 2;
        const gz = n.y - MAP_H / 2;

        if (n.type === 'tree') {
          const trunk = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 0.75, 0.28),
            new THREE.MeshStandardMaterial({ color: 0x78350f })
          );
          trunk.position.set(gx, 0.62, gz);
          trunk.castShadow = true;
          worldGroup.add(trunk);

          const leaves = new THREE.Mesh(
            new THREE.BoxGeometry(0.82, 0.75, 0.82),
            new THREE.MeshStandardMaterial({ color: 0x16a34a })
          );
          leaves.position.set(gx, 1.25, gz);
          leaves.castShadow = true;
          worldGroup.add(leaves);
        } else if (n.type === 'stick') {
          const bush = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 0.35, 0.55),
            new THREE.MeshStandardMaterial({ color: 0x4ade80 })
          );
          bush.position.set(gx, 0.42, gz);
          bush.castShadow = true;
          worldGroup.add(bush);
        } else if (n.type === 'wild_wheat') {
          const wheat = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.45, 0.5),
            new THREE.MeshStandardMaterial({ color: 0xfacc15 })
          );
          wheat.position.set(gx, 0.45, gz);
          worldGroup.add(wheat);
        } else {
          // 광석 및 돌 블록
          const oreColor =
            n.type === 'iron_ore'
              ? 0xea580c
              : n.type === 'coal'
              ? 0x1e293b
              : n.type === 'copper_silica'
              ? 0xf59e0b
              : n.type === 'silicon'
              ? 0x38bdf8
              : 0x94a3b8;
          const rock = new THREE.Mesh(
            new THREE.BoxGeometry(0.68, 0.58, 0.68),
            new THREE.MeshStandardMaterial({ color: oreColor, roughness: 0.4 })
          );
          rock.position.set(gx, 0.54, gz);
          rock.castShadow = true;
          worldGroup.add(rock);
        }
      });

      // 건설된 3D 문명 건축물 렌더링
      TECH_TREE.forEach((tech) => {
        if (!state.unlockedTechs.includes(tech.id) || !tech.buildPos) return;
        if (tech.buildPos.zone !== state.zoneIdx) return;

        const bx = tech.buildPos.x - MAP_W / 2;
        const bz = tech.buildPos.y - MAP_H / 2;

        if (tech.buildPos.type === 'farm') {
          const crop = new THREE.Mesh(
            new THREE.BoxGeometry(0.85, 0.25, 0.85),
            new THREE.MeshStandardMaterial({ color: 0xfde047 })
          );
          crop.position.set(bx, 0.38, bz);
          worldGroup.add(crop);
        } else if (tech.buildPos.type === 'furnace') {
          const furnace = new THREE.Mesh(
            new THREE.BoxGeometry(0.85, 0.95, 0.85),
            new THREE.MeshStandardMaterial({ color: 0x475569 })
          );
          furnace.position.set(bx, 0.72, bz);
          furnace.castShadow = true;
          worldGroup.add(furnace);

          const fire = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.35, 0.9),
            new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.8 })
          );
          fire.position.set(bx, 0.55, bz);
          worldGroup.add(fire);
        } else if (tech.buildPos.type === 'waterwheel') {
          const wheel = new THREE.Mesh(
            new THREE.TorusGeometry(0.55, 0.09, 8, 16),
            new THREE.MeshStandardMaterial({ color: 0x92400e })
          );
          wheel.position.set(bx, 0.85, bz);
          wheel.rotation.y = Math.PI / 2;
          worldGroup.add(wheel);
          animatedProps.push({ mesh: wheel, type: 'wheel' });
        } else if (tech.buildPos.type === 'observatory') {
          const tower = new THREE.Mesh(
            new THREE.CylinderGeometry(0.42, 0.48, 1.1, 12),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc })
          );
          tower.position.set(bx, 0.8, bz);
          worldGroup.add(tower);

          const dome = new THREE.Mesh(
            new THREE.SphereGeometry(0.44, 12, 8),
            new THREE.MeshStandardMaterial({ color: 0x3b82f6 })
          );
          dome.position.set(bx, 1.35, bz);
          worldGroup.add(dome);
        } else if (tech.buildPos.type === 'steam') {
          const boiler = new THREE.Mesh(
            new THREE.BoxGeometry(0.9, 0.85, 0.75),
            new THREE.MeshStandardMaterial({ color: 0xb91c1c })
          );
          boiler.position.set(bx, 0.68, bz);
          worldGroup.add(boiler);

          const chimney = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.16, 0.9, 10),
            new THREE.MeshStandardMaterial({ color: 0x1e293b })
          );
          chimney.position.set(bx, 1.35, bz);
          worldGroup.add(chimney);
        } else if (tech.buildPos.type === 'computer') {
          const server = new THREE.Mesh(
            new THREE.BoxGeometry(0.85, 1.2, 0.85),
            new THREE.MeshStandardMaterial({ color: 0x1e293b })
          );
          server.position.set(bx, 0.85, bz);
          worldGroup.add(server);

          const led = new THREE.Mesh(
            new THREE.BoxGeometry(0.88, 0.15, 0.88),
            new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.9 })
          );
          led.position.set(bx, 1.15, bz);
          worldGroup.add(led);
        } else if (tech.buildPos.type === 'ai_tower') {
          const base = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 1.6, 0.8),
            new THREE.MeshStandardMaterial({ color: 0xe0f2fe })
          );
          base.position.set(bx, 1.05, bz);
          worldGroup.add(base);

          const core = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.36),
            new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1 })
          );
          core.position.set(bx, 2.25, bz);
          worldGroup.add(core);
          animatedProps.push({ mesh: core, type: 'float' });
        }
      });
    };

    let animId;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const st = sceneStateRef.current;

      const sig = `${st.zoneIdx}|${st.unlockedTechs.join(',')}|${st.nodes.map((n) => n.hp).join(',')}`;
      if (sig !== lastRenderedSig) {
        rebuildWorldMeshes(st);
        lastRenderedSig = sig;
      }

      // 애니메이팅 오브젝트
      animatedProps.forEach((p) => {
        if (p.type === 'spin') p.mesh.rotation.y = elapsed * 2;
        if (p.type === 'wheel') p.mesh.rotation.x = elapsed * 2.5;
        if (p.type === 'float') {
          p.mesh.rotation.y = elapsed * 1.8;
          p.mesh.position.y = 2.25 + Math.sin(elapsed * 3) * 0.12;
        }
      });

      // 플레이어 위치 부드러운 보간
      const targetX = st.player.x - MAP_W / 2;
      const targetZ = st.player.y - MAP_H / 2;
      playerGroup.position.x += (targetX - playerGroup.position.x) * 0.25;
      playerGroup.position.z += (targetZ - playerGroup.position.z) * 0.25;

      // 캐릭터 방향 회전
      const dirAngles = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };
      playerGroup.rotation.y = dirAngles[st.player.dir] ?? 0;

      // 의상 및 도구 색상 진화
      bodyMat.color.setHex(
        st.unlockedTechs.includes('ai_civilization')
          ? 0x0284c7
          : st.unlockedTechs.includes('iron_age')
          ? 0x475569
          : 0xd97706
      );
      const toolColor =
        st.currentTool === 'ai'
          ? 0x38bdf8
          : st.currentTool === 'iron_pick' || st.currentTool === 'steam'
          ? 0xe2e8f0
          : st.currentTool === 'hand'
          ? 0xfed7aa
          : 0x94a3b8;
      tpToolHead.material.color.setHex(toolColor);
      fpToolHead.material.color.setHex(toolColor);
      fpToolHead.visible = st.currentTool !== 'hand';
      fpToolStick.visible = st.currentTool !== 'hand';

      // 채집 스윙 모션
      rightArmPivot.rotation.x = st.player.swing ? -1.3 : 0;
      fpHandGroup.rotation.x = st.player.swing ? -0.45 : Math.sin(elapsed * 2.5) * 0.02;

      // 카메라 시점 모드 (1인칭 vs 3인칭 쿼터뷰)
      if (st.cameraMode === 'first') {
        playerGroup.visible = false;
        fpHandGroup.visible = true;
        camera.position.set(playerGroup.position.x, 1.38, playerGroup.position.z);
        const lookOffsets = {
          down: [0, 1.15, 3],
          up: [0, 1.15, -3],
          left: [-3, 1.15, 0],
          right: [3, 1.15, 0]
        };
        const off = lookOffsets[st.player.dir] || [0, 1.15, 3];
        camera.lookAt(playerGroup.position.x + off[0], off[1], playerGroup.position.z + off[2]);
      } else {
        playerGroup.visible = true;
        fpHandGroup.visible = false;
        camera.position.set(playerGroup.position.x, 8.8, playerGroup.position.z + 7.2);
        camera.lookAt(playerGroup.position.x, 0.4, playerGroup.position.z);
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  // 주기적 자원 재생 및 자동 생산
  useEffect(() => {
    const timer = setInterval(() => {
      setZoneNodes((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((zKey) => {
          next[zKey] = next[zKey].map((n) =>
            n.hp < n.maxHp && Math.random() < 0.35 ? { ...n, hp: n.hp + 1 } : n
          );
        });
        return next;
      });

      setInventory((prev) => {
        const next = { ...prev };
        let changed = false;
        if (unlockedTechs.includes('agriculture')) {
          next.wheat = (next.wheat || 0) + (masteredTechIds.includes('agriculture') ? 2 : 1);
          changed = true;
        }
        if (unlockedTechs.includes('waterwheel')) {
          next.wheat = (next.wheat || 0) + 1;
          next.stone = (next.stone || 0) + 1;
          changed = true;
        }
        if (unlockedTechs.includes('steam')) {
          next.iron_ore = (next.iron_ore || 0) + (masteredTechIds.includes('steam_engine') ? 2 : 1);
          changed = true;
        }
        if (unlockedTechs.includes('ai_civilization')) {
          next.silicon = (next.silicon || 0) + 1;
          next.copper_silica = (next.copper_silica || 0) + 1;
          changed = true;
        }
        return changed ? next : prev;
      });
    }, 3000);
    return () => clearInterval(timer);
  }, [unlockedTechs, masteredTechIds]);

  // 도강 페널티
  const applyRiverPenalty = useCallback(() => {
    setInventory((prev) => {
      const ownedKeys = Object.keys(prev).filter((k) => prev[k] > 0);
      if (ownedKeys.length === 0) {
        showToast('🌊 거센 물살입니다! 목재 다리(4단계)를 건설하면 안전합니다.', 'warn');
        return prev;
      }
      const next = { ...prev };
      const victimKey = ownedKeys[Math.floor(Math.random() * ownedKeys.length)];
      const lostAmt = Math.min(next[victimKey], Math.random() < 0.5 ? 1 : 2);
      next[victimKey] -= lostAmt;
      const meta = ITEM_META[victimKey];
      showToast(`🌊 다리 없는 물살에 휩쓸려 [${meta.name} ${lostAmt}개] 유실!`, 'danger');
      addLog(`⚠️ 다리 없이 강을 건너다 물살에 ${meta.name} ${lostAmt}개를 잃었습니다!`);
      return next;
    });
  }, [addLog, showToast]);

  // 0.25초(250ms) 이동 속도 제한이 적용된 캐릭터 이동
  const movePlayer = useCallback(
    (dx, dy, dir) => {
      if (activeModal) return;

      const now = Date.now();
      if (now - lastMoveTimeRef.current < 250) {
        return;
      }
      lastMoveTimeRef.current = now;

      const nx = player.x + dx;
      const ny = player.y + dy;

      if (nx < 0 || nx >= MAP_W || ny < 0 || ny >= MAP_H) {
        setPlayer((p) => ({ ...p, dir }));
        return;
      }

      const tile = currentZone.terrain[ny][nx];

      // 지대 이동 포탈
      if (tile === 7) {
        const nextZone = (zoneIdx + 1) % ZONES.length;
        setZoneIdx(nextZone);
        const spawn = ZONES[nextZone].spawn;
        setPlayer({ x: spawn.x, y: spawn.y, dir: 'down', swing: false, splash: false });
        showToast(`🧭 [${ZONES[nextZone].name}] 지역으로 이동했습니다!`, 'info');
        addLog(`🌍 포탈을 통해 [${ZONES[nextZone].name}]에 도착했습니다.`);
        return;
      }

      const isRiverWithoutBridge =
        tile === 1 && !(ny === 4 && unlockedTechs.includes('waterwheel'));

      setPlayer({
        x: nx,
        y: ny,
        dir,
        swing: false,
        splash: isRiverWithoutBridge
      });

      if (isRiverWithoutBridge) {
        applyRiverPenalty();
      }
    },
    [activeModal, player.x, player.y, currentZone.terrain, zoneIdx, unlockedTechs, applyRiverPenalty, showToast, addLog]
  );

  // 자원 채집
  const handleGather = useCallback(() => {
    if (activeModal) return;
    setPlayer((p) => ({ ...p, swing: true }));
    setTimeout(() => setPlayer((p) => ({ ...p, swing: false })), 220);

    const targetNode = nodes.find(
      (n) => n.hp > 0 && Math.abs(n.x - player.x) <= 1 && Math.abs(n.y - player.y) <= 1
    );

    if (!targetNode) {
      showToast('주변 1칸 이내에 채집할 자원 블록이 없습니다.', 'info');
      return;
    }

    const myPower = TOOL_LEVELS[currentTool] || 0;
    const reqPower = TOOL_LEVELS[targetNode.reqTool] || 0;

    if (myPower < reqPower) {
      const reqName =
        targetNode.reqTool === 'stone_axe'
          ? '간석기 돌도끼'
          : targetNode.reqTool === 'iron_pick'
          ? '철기 곡괭이'
          : '상위 도구';
      showToast(`❌ [${reqName}]가 필요합니다! (E키로 제작)`, 'danger');
      addLog(`⚠️ ${targetNode.name}은(는) 맨손으로 캘 수 없습니다. [${reqName}]를 먼저 만드세요.`);
      return;
    }

    const activeTech = TECH_TREE.slice()
      .reverse()
      .find((t) => unlockedTechs.includes(t.id));
    const isMasterBonus = activeTech && masteredTechIds.includes(activeTech.id) ? 1 : 0;
    const tierBonus = myPower > reqPower ? 1 : 0;
    const gained = targetNode.yieldAmt + tierBonus + isMasterBonus;
    const meta = ITEM_META[targetNode.yieldItem];

    setZoneNodes((prev) => ({
      ...prev,
      [zoneIdx]: prev[zoneIdx].map((n) =>
        n.id === targetNode.id ? { ...n, hp: Math.max(0, n.hp - 1) } : n
      )
    }));

    setInventory((prev) => ({
      ...prev,
      [targetNode.yieldItem]: (prev[targetNode.yieldItem] || 0) + gained
    }));

    showToast(
      `+${gained} ${meta.icon}${meta.name}${isMasterBonus ? ' (★과학원리 보너스!)' : ''}`,
      'success'
    );
    addLog(`⛏️ ${targetNode.name}에서 ${meta.name} ${gained}개를 채집했습니다.`);
  }, [activeModal, nodes, player.x, player.y, currentTool, unlockedTechs, masteredTechIds, zoneIdx, showToast, addLog]);

  // 단축키 제어 (WASD, Space, E, T, V, ESC)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'Escape') {
        setActiveModal(null);
        return;
      }
      if (e.code === 'KeyE') {
        setActiveModal((prev) => (prev === 'craft' ? null : 'craft'));
        return;
      }
      if (e.code === 'KeyT') {
        setActiveModal((prev) => (prev === 'science' ? null : 'science'));
        return;
      }
      if (e.code === 'KeyV') {
        setCameraMode((prev) => (prev === 'third' ? 'first' : 'third'));
        return;
      }
      if (activeModal) return;

      if (e.code === 'KeyW' || e.code === 'ArrowUp') movePlayer(0, -1, 'up');
      else if (e.code === 'KeyS' || e.code === 'ArrowDown') movePlayer(0, 1, 'down');
      else if (e.code === 'KeyA' || e.code === 'ArrowLeft') movePlayer(-1, 0, 'left');
      else if (e.code === 'KeyD' || e.code === 'ArrowRight') movePlayer(1, 0, 'right');
      else if (e.code === 'Space' || e.code === 'Enter') handleGather();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, movePlayer, handleGather]);

  const handleResetWorld = () => {
    setZoneNodes(initAllZonesNodes());
    setZoneIdx(0);
    setPlayer({ x: 4, y: 4, dir: 'down', swing: false, splash: false });
    setCraftGrid(Array(9).fill(null));
    showToast('🔄 모든 지대의 자원 배치가 새롭게 무작위 생성되었습니다!', 'info');
    addLog('🎲 새로운 지형 자원 시드가 무작위로 생성되었습니다.');
  };

  const returnGridItemsToInventory = useCallback(() => {
    setCraftGrid((prevGrid) => {
      const refunded = {};
      prevGrid.forEach((item) => {
        if (item) refunded[item] = (refunded[item] || 0) + 1;
      });
      if (Object.keys(refunded).length > 0) {
        setInventory((inv) => {
          const next = { ...inv };
          Object.entries(refunded).forEach(([k, v]) => {
            next[k] = (next[k] || 0) + v;
          });
          return next;
        });
      }
      return Array(9).fill(null);
    });
  }, []);

  const handleSelectCraftTech = (techId) => {
    returnGridItemsToInventory();
    setSelectedTechId(techId);
  };

  const handleDropToSlot = (slotIdx, itemKey) => {
    if (!itemKey || (inventory[itemKey] || 0) <= 0) return;
    if (craftGrid[slotIdx]) {
      const oldItem = craftGrid[slotIdx];
      setInventory((inv) => ({ ...inv, [oldItem]: (inv[oldItem] || 0) + 1 }));
    }
    setInventory((inv) => ({ ...inv, [itemKey]: inv[itemKey] - 1 }));
    setCraftGrid((prev) => {
      const next = [...prev];
      next[slotIdx] = itemKey;
      return next;
    });
  };

  const handleClickSlot = (slotIdx) => {
    const item = craftGrid[slotIdx];
    if (!item) return;
    setInventory((inv) => ({ ...inv, [item]: (inv[item] || 0) + 1 }));
    setCraftGrid((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
  };

  const handleQuickPlaceItem = (itemKey) => {
    if ((inventory[itemKey] || 0) <= 0) return;
    const targetRecSlot = selectedTech.recipeSlots.find(
      (s) => s.item === itemKey && !craftGrid[s.idx]
    );
    const emptyIdx = targetRecSlot
      ? targetRecSlot.idx
      : craftGrid.findIndex((cell) => cell === null);
    if (emptyIdx === -1) return;
    handleDropToSlot(emptyIdx, itemKey);
  };

  const handleAutoFillRecipe = () => {
    if (!learnedScienceIds.includes(selectedTech.id)) return;
    returnGridItemsToInventory();
    setTimeout(() => {
      setInventory((inv) => {
        const nextInv = { ...inv };
        const nextGrid = Array(9).fill(null);
        selectedTech.recipeSlots.forEach(({ idx, item }) => {
          if ((nextInv[item] || 0) > 0) {
            nextInv[item] -= 1;
            nextGrid[idx] = item;
          }
        });
        setCraftGrid(nextGrid);
        return nextInv;
      });
    }, 10);
  };

  const isRecipeMatched = (() => {
    if (unlockedTechs.includes(selectedTech.id)) return false;
    const gridCounts = {};
    craftGrid.forEach((item) => {
      if (item) gridCounts[item] = (gridCounts[item] || 0) + 1;
    });
    const costEntries = Object.entries(selectedTech.cost);
    if (Object.keys(gridCounts).length !== costEntries.length) return false;
    return costEntries.every(([k, req]) => gridCounts[k] === req);
  })();

  const handleClaimCraftedResult = () => {
    if (!isRecipeMatched) return;
    const techIdx = TECH_TREE.findIndex((t) => t.id === selectedTech.id);
    const prevUnlocked = techIdx === 0 || unlockedTechs.includes(TECH_TREE[techIdx - 1].id);
    if (!prevUnlocked) {
      showToast('⚠️ 이전 시대 기술을 먼저 해금해야 합니다!', 'danger');
      return;
    }

    const isScienceLearned = learnedScienceIds.includes(selectedTech.id);
    setCraftGrid(Array(9).fill(null));
    setUnlockedTechs((prev) => [...prev, selectedTech.id]);
    setCurrentTool(selectedTech.toolUnlock);
    if (isScienceLearned) {
      setMasteredTechIds((prev) => [...prev, selectedTech.id]);
    }

    setActiveModal(null);
    showToast(
      isScienceLearned
        ? `🌟 [과학원리 마스터 ★] ${selectedTech.name} 완성! 채집 효율 +1 영구 보너스!`
        : `🎉 ${selectedTech.name} 제작 완료!`,
      'success'
    );
    addLog(
      isScienceLearned
        ? `🔬 과학 원리를 이해하고 [${selectedTech.name}]을(를) 마스터 등급(★)으로 완성했습니다!`
        : `✨ [${selectedTech.era}] ${selectedTech.name}을(를) 제작했습니다.`
    );

    if (techIdx + 1 < TECH_TREE.length) {
      setSelectedTechId(TECH_TREE[techIdx + 1].id);
    }
  };

  const handleLearnScience = (techId) => {
    if (learnedScienceIds.includes(techId)) return;
    setLearnedScienceIds((prev) => [...prev, techId]);
    showToast('📘 과학 원리 습득 완료! 제작대(E)에서 [원리 이해 자동 채우기]가 활성화됩니다.', 'success');
    addLog(`📖 [${TECH_TREE.find((t) => t.id === techId)?.era}] 과학 원리를 탐구하여 자동 제작법을 익혔습니다.`);
  };

  const currentEraObj =
    TECH_TREE.slice()
      .reverse()
      .find((t) => unlockedTechs.includes(t.id)) || {
      era: '0단계 · 원시 채집 시대',
      toolLabel: '맨손 (Bare Hands)'
    };

  const nearbyNode = nodes.find(
    (n) => n.hp > 0 && Math.abs(n.x - player.x) <= 1 && Math.abs(n.y - player.y) <= 1
  );

  const isCurrentTechLearned = learnedScienceIds.includes(selectedTech.id);

  return (
    <div className="h-screen w-screen overflow-hidden bg-sky-100 text-slate-800 flex flex-col font-sans select-none">
      {/* 상단 HUD 바 */}
      <header className="bg-white/95 backdrop-blur border-b border-sky-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-sm z-20">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-600 text-white px-2.5 py-1 rounded-lg font-extrabold text-xs">
            3D VOXEL CIVILIZATION
          </div>
          <div>
            <h1 className="text-base md:text-lg font-extrabold text-slate-900 leading-tight">
              문명 × 마인크래프트 3D 서바이벌 & 과학원리 탐구
            </h1>
            <div className="text-xs text-slate-500">
              현재 문명: <strong className="text-indigo-600">{currentEraObj.era}</strong> · 도구:{' '}
              <strong className="text-amber-700">{currentEraObj.toolLabel}</strong>
            </div>
          </div>
        </div>

        {/* 지대(Zone) 전환 버튼 */}
        <div className="flex items-center gap-1.5 bg-sky-50 p-1 rounded-xl border border-sky-200">
          {ZONES.map((z, idx) => (
            <button
              key={z.id}
              onClick={() => {
                setZoneIdx(idx);
                setPlayer({ x: z.spawn.x, y: z.spawn.y, dir: 'down', swing: false, splash: false });
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                zoneIdx === idx
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white'
              }`}
            >
              🗺️ {z.name.split(':')[0]}
            </button>
          ))}
        </div>

        {/* 주요 단축키 모달 버튼 */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCameraMode((prev) => (prev === 'third' ? 'first' : 'third'))}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs shadow cursor-pointer"
          >
            👁️ {cameraMode === 'third' ? '3인칭 쿼터뷰 (V)' : '1인칭 마크시점 (V)'}
          </button>
          <button
            onClick={() => setActiveModal((prev) => (prev === 'science' ? null : 'science'))}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow cursor-pointer"
          >
            🔬 과학원리 도감 (T)
          </button>
          <button
            onClick={() => setActiveModal((prev) => (prev === 'craft' ? null : 'craft'))}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow cursor-pointer"
          >
            🔨 3×3 제작대 (E)
          </button>
          <button
            onClick={handleResetWorld}
            className="px-2.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold text-xs cursor-pointer"
            title="자원 배치를 무작위로 다시 생성"
          >
            🔄 새 시드
          </button>
        </div>
      </header>

      {/* 중앙 3D 복셀 월드 뷰포트 */}
      <main className="relative flex-1 w-full h-full overflow-hidden">
        <div ref={mountRef} className="w-full h-full" />

        {/* 1인칭 시점 중앙 크로스헤어 */}
        {cameraMode === 'first' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="text-white/90 text-2xl font-bold drop-shadow">+</div>
          </div>
        )}

        {/* 상단 좌측 지대 안내 및 알림 배너 */}
        <div className="absolute top-3 left-3 max-w-md space-y-2 pointer-events-none">
          <div className="bg-white/90 backdrop-blur border border-sky-200 rounded-xl px-3.5 py-2 shadow-sm">
            <div className="text-xs font-extrabold text-sky-800">{currentZone.name}</div>
            <div className="text-[11px] text-slate-600 mt-0.5">{currentZone.desc}</div>
            <div className="text-[11px] text-amber-700 font-bold mt-1">
              {unlockedTechs.includes('waterwheel')
                ? '🌉 강 중앙(y=4) 목재 다리가 건설되어 안전하게 건널 수 있습니다!'
                : '⚠️ 다리 없이 강물 블록을 밟으면 물살에 보유 아이템 일부를 잃습니다.'}
            </div>
          </div>

          {toastMsg && (
            <div
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold shadow-md border ${
                toastMsg.tone === 'danger'
                  ? 'bg-rose-600 text-white border-rose-700'
                  : toastMsg.tone === 'success'
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-slate-900 text-amber-200 border-slate-700'
              }`}
            >
              {toastMsg.text}
            </div>
          )}
        </div>

        {/* 상단 우측 실시간 활동 로그 */}
        <div className="hidden md:block absolute top-3 right-3 w-80 bg-white/90 backdrop-blur border border-slate-200 rounded-xl p-2.5 shadow-sm pointer-events-none">
          <div className="text-[11px] font-extrabold text-slate-500 mb-1">📜 탐험 기록</div>
          <div className="space-y-1">
            {logs.map((l, i) => (
              <div
                key={i}
                className={`text-[11px] leading-snug ${
                  i === 0 ? 'text-slate-900 font-bold' : 'text-slate-500'
                }`}
              >
                {l}
              </div>
            ))}
          </div>
        </div>

        {/* 하단 HUD: 방향키 / 채집 버튼 / 마인크래프트 핫바 인벤토리 */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-col md:flex-row items-center justify-between gap-3 pointer-events-none">
          {/* 조작 패드 & 채집 버튼 */}
          <div className="flex items-center gap-2 bg-white/95 backdrop-blur p-2 rounded-2xl border border-slate-200 shadow-lg pointer-events-auto">
            <div className="grid grid-cols-3 gap-1">
              <div />
              <button
                onClick={() => movePlayer(0, -1, 'up')}
                className="w-8 h-8 bg-slate-100 hover:bg-sky-100 rounded-lg font-bold text-xs cursor-pointer"
              >
                W
              </button>
              <div />
              <button
                onClick={() => movePlayer(-1, 0, 'left')}
                className="w-8 h-8 bg-slate-100 hover:bg-sky-100 rounded-lg font-bold text-xs cursor-pointer"
              >
                A
              </button>
              <button
                onClick={() => movePlayer(0, 1, 'down')}
                className="w-8 h-8 bg-slate-100 hover:bg-sky-100 rounded-lg font-bold text-xs cursor-pointer"
              >
                S
              </button>
              <button
                onClick={() => movePlayer(1, 0, 'right')}
                className="w-8 h-8 bg-slate-100 hover:bg-sky-100 rounded-lg font-bold text-xs cursor-pointer"
              >
                D
              </button>
            </div>

            <button
              onClick={handleGather}
              className="px-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow cursor-pointer"
            >
              ⛏️ {nearbyNode ? `[${nearbyNode.name}] 채집 (Space)` : '자원 채집 (Space)'}
            </button>
          </div>

          {/* 보유 인벤토리 슬롯 바 */}
          <div className="flex flex-wrap justify-center gap-1.5 bg-white/95 backdrop-blur px-3 py-2 rounded-2xl border border-slate-200 shadow-lg pointer-events-auto">
            {Object.entries(ITEM_META).map(([key, meta]) => {
              const count = inventory[key] || 0;
              return (
                <div
                  key={key}
                  className={`px-2.5 py-1.5 rounded-xl border text-center min-w-[66px] ${
                    count > 0
                      ? 'bg-amber-50 border-amber-300 text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  <div className="text-base leading-none">{meta.icon}</div>
                  <div className="text-[10px] font-bold mt-1">{meta.name}</div>
                  <div className="text-xs font-extrabold text-indigo-600">{count}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ============================================================ */}
        {/* 모달 1: 마인크래프트 3×3 드래그 앤 드롭 제작대 (E 키) */}
        {/* ============================================================ */}
        {activeModal === 'craft' && (
          <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4 z-30">
            <div className="bg-white rounded-3xl border-2 border-amber-300 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <span className="text-xs font-extrabold text-amber-600 uppercase">
                    CRAFTING TABLE (단축키: E / ESC 닫기)
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    문명 발전 3×3 조합대
                  </h2>
                </div>
                <button
                  onClick={() => setActiveModal(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-extrabold text-xs cursor-pointer"
                >
                  ✕ 닫기 (ESC)
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* 좌측: 8단계 문명 테크 목록 */}
                <div className="md:col-span-5 space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {TECH_TREE.map((tech, idx) => {
                    const isUnlocked = unlockedTechs.includes(tech.id);
                    const isSelected = selectedTech.id === tech.id;
                    const isMaster = masteredTechIds.includes(tech.id);
                    return (
                      <button
                        key={tech.id}
                        onClick={() => handleSelectCraftTech(tech.id)}
                        className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200'
                            : isUnlocked
                            ? 'bg-emerald-50/70 border-emerald-300'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-indigo-600">{tech.era}</span>
                          {isUnlocked && (
                            <span className="text-emerald-700">
                              {isMaster ? '★ 마스터 완성' : '✅ 제작 완료'}
                            </span>
                          )}
                        </div>
                        <div className="font-extrabold text-sm text-slate-900 mt-0.5">
                          {idx + 1}. {tech.name}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 우측: 3×3 드래그 앤 드롭 조합 영역 */}
                <div className="md:col-span-7 bg-amber-50/60 border border-amber-200 rounded-2xl p-4 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-amber-800">{selectedTech.era}</span>
                      <h3 className="text-lg font-extrabold text-slate-900">{selectedTech.name}</h3>
                    </div>

                    {/* 과학 원리를 배웠을 때만 활성화되는 자동 채우기 버튼 */}
                    {!unlockedTechs.includes(selectedTech.id) && (
                      <div className="flex items-center gap-1.5">
                        {isCurrentTechLearned ? (
                          <button
                            onClick={handleAutoFillRecipe}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow cursor-pointer"
                          >
                            ✨ 원리 이해 보상: 레시피 자동 채우기
                          </button>
                        ) : (
                          <button
                            onClick={() => setActiveModal('science')}
                            className="px-3 py-1.5 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-800 font-extrabold text-xs cursor-pointer"
                          >
                            🔒 원리(T) 학습 시 자동 채우기 잠금 해제
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-slate-600">{selectedTech.summary}</p>

                  {/* 필요 재료 레시피 안내 */}
                  <div className="bg-white rounded-xl p-2.5 border border-amber-200 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">필요 재료:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(selectedTech.cost).map(([k, req]) => (
                        <span
                          key={k}
                          className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-extrabold"
                        >
                          {ITEM_META[k]?.icon} {ITEM_META[k]?.name} × {req}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 3×3 조합 그리드 + 화살표 + 결과물 슬롯 */}
                  <div className="flex flex-wrap items-center justify-center gap-5 py-2">
                    <div className="grid grid-cols-3 gap-2 bg-amber-900/15 p-3 rounded-2xl border-2 border-amber-700/30">
                      {craftGrid.map((slotItem, sIdx) => {
                        const hintSlot = selectedTech.recipeSlots.find((r) => r.idx === sIdx);
                        return (
                          <div
                            key={sIdx}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => handleDropToSlot(sIdx, draggedItem)}
                            onClick={() => handleClickSlot(sIdx)}
                            className="w-16 h-16 rounded-xl bg-white border-2 border-amber-400/70 flex flex-col items-center justify-center relative cursor-pointer hover:border-indigo-500 shadow-inner"
                            title={slotItem ? '클릭하여 인벤토리로 회수' : '재료를 드래그하여 놓으세요'}
                          >
                            {slotItem ? (
                              <>
                                <span className="text-2xl">{ITEM_META[slotItem]?.icon}</span>
                                <span className="text-[10px] font-bold text-slate-700">
                                  {ITEM_META[slotItem]?.name}
                                </span>
                              </>
                            ) : hintSlot ? (
                              <span className="text-xl opacity-25">
                                {ITEM_META[hintSlot.item]?.icon}
                              </span>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>

                    <div className="text-2xl font-extrabold text-amber-700">➔</div>

                    {/* 결과물 수령 슬롯 */}
                    <button
                      onClick={handleClaimCraftedResult}
                      disabled={!isRecipeMatched}
                      className={`w-24 h-24 rounded-2xl border-4 flex flex-col items-center justify-center p-2 transition-all ${
                        isRecipeMatched
                          ? 'bg-emerald-500 border-emerald-300 text-white shadow-xl scale-105 cursor-pointer animate-pulse'
                          : 'bg-slate-100 border-slate-300 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <span className="text-2xl">{isRecipeMatched ? '🛠️' : '🔒'}</span>
                      <span className="text-[11px] font-extrabold text-center mt-1 leading-tight">
                        {isRecipeMatched ? '클릭하여 완성!' : '조합 대기'}
                      </span>
                    </button>
                  </div>

                  {/* 드래그 가능한 보유 인벤토리 영역 */}
                  <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-700">
                        🎒 내 인벤토리 (재료를 위 3×3 칸으로 드래그하거나 클릭하세요)
                      </span>
                      <button
                        onClick={returnGridItemsToInventory}
                        className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                      >
                        조합대 비우기
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(ITEM_META).map(([key, meta]) => {
                        const qty = inventory[key] || 0;
                        return (
                          <div
                            key={key}
                            draggable={qty > 0}
                            onDragStart={() => setDraggedItem(key)}
                            onClick={() => handleQuickPlaceItem(key)}
                            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 text-xs font-bold ${
                              qty > 0
                                ? 'bg-amber-50 border-amber-300 text-slate-900 cursor-grab active:cursor-grabbing hover:bg-amber-100'
                                : 'bg-slate-50 border-slate-200 text-slate-400 opacity-50'
                            }`}
                          >
                            <span>{meta.icon}</span>
                            <span>{meta.name}</span>
                            <span className="text-indigo-600 font-extrabold">({qty})</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* 모달 2: 과학 원리 탐구 도감 (T 키) */}
        {/* ============================================================ */}
        {activeModal === 'science' && (
          <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4 z-30">
            <div className="bg-white rounded-3xl border-2 border-emerald-400 shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <span className="text-xs font-extrabold text-emerald-600 uppercase">
                    SCIENCE ENCYCLOPEDIA (단축키: T / ESC 닫기)
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    시대별 과학 원리 탐구 도감
                  </h2>
                </div>
                <button
                  onClick={() => setActiveModal(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-extrabold text-xs cursor-pointer"
                >
                  ✕ 닫기 (ESC)
                </button>
              </div>

              {/* 시대 탭 선택 */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {TECH_TREE.map((t, i) => {
                  const learned = learnedScienceIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTechId(t.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold shrink-0 border cursor-pointer ${
                        selectedTech.id === t.id
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : learned
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {learned ? '📘 ' : ''}
                      {i + 1}단계
                    </button>
                  );
                })}
              </div>

              {/* 과학 원리 상세 카드 */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-indigo-600">{selectedTech.era}</span>
                    <h3 className="text-lg font-extrabold text-slate-900">{selectedTech.name}</h3>
                  </div>

                  {isCurrentTechLearned ? (
                    <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 font-extrabold text-xs">
                      ✅ 원리 학습 완료 (제작 시 ★ 마스터 보너스 & 자동 채우기 적용)
                    </span>
                  ) : (
                    <button
                      onClick={() => handleLearnScience(selectedTech.id)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow cursor-pointer"
                    >
                      📘 이 과학 원리 이해 완료하기 (제작 보너스 획득)
                    </button>
                  )}
                </div>

                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3.5">
                  <div className="text-xs font-extrabold text-indigo-800 mb-1">
                    1. 핵심 과학 원리: {selectedTech.principle}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{selectedTech.principleDesc}</p>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5">
                  <div className="text-xs font-extrabold text-amber-800 mb-1.5">
                    2. 작동에 필요한 물리·재료 조건
                  </div>
                  <ul className="space-y-1">
                    {selectedTech.requirements.map((r, i) => (
                      <li key={i} className="text-xs text-slate-700">
                        • {r}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5">
                  <div className="text-xs font-extrabold text-emerald-800 mb-1">
                    3. 오늘날 우리 일상 속 과학기술 연결고리
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{selectedTech.dailyLife}</p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setActiveModal('craft')}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow cursor-pointer"
                >
                  🔨 이 원리로 제작대(E) 열기 →
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
