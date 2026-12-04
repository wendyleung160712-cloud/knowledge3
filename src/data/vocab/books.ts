import type { StageId, VocabWord } from '../../types';

type RawG3 = {
  word: string;
  ipa: string;
  zh: string;
  chunks?: string[];
  emoji?: string;
  pos?: string;
};

type RawG7 = {
  word: string;
  ipa: string;
  pos: string;
  zh: string;
};

/** 人教版 PEP 三年级上册核心词 */
const G3_UNITS: Record<number, RawG3[]> = {
  1: [
    { word: 'ruler', ipa: '/ˈruːlə/', zh: '尺子', pos: 'n.' },
    { word: 'pencil', ipa: '/ˈpensl/', zh: '铅笔', pos: 'n.' },
    { word: 'eraser', ipa: '/ɪˈreɪzə/', zh: '橡皮', pos: 'n.' },
    { word: 'crayon', ipa: '/ˈkreɪən/', zh: '蜡笔', pos: 'n.' },
    { word: 'bag', ipa: '/bæɡ/', zh: '袋子；书包', pos: 'n.' },
    { word: 'pen', ipa: '/pen/', zh: '钢笔', pos: 'n.' },
    { word: 'book', ipa: '/bʊk/', zh: '书', pos: 'n.' },
    { word: 'schoolbag', ipa: '/ˈskuːlbæɡ/', zh: '书包', pos: 'n.' },
    { word: 'pencil box', ipa: '/ˈpensl bɒks/', zh: '铅笔盒', pos: 'n.' },
    { word: 'apple', ipa: '/ˈæpl/', zh: '苹果', pos: 'n.' },
  ],
  2: [
    { word: 'red', ipa: '/red/', zh: '红色', pos: 'adj.' },
    { word: 'yellow', ipa: '/ˈjeləʊ/', zh: '黄色', pos: 'adj.' },
    { word: 'green', ipa: '/ɡriːn/', zh: '绿色', pos: 'adj.' },
    { word: 'blue', ipa: '/bluː/', zh: '蓝色', pos: 'adj.' },
    { word: 'black', ipa: '/blæk/', zh: '黑色', pos: 'adj.' },
    { word: 'white', ipa: '/waɪt/', zh: '白色', pos: 'adj.' },
    { word: 'orange', ipa: '/ˈɒrɪndʒ/', zh: '橙色', pos: 'adj.' },
    { word: 'brown', ipa: '/braʊn/', zh: '棕色', pos: 'adj.' },
    { word: 'colour', ipa: '/ˈkʌlə/', zh: '颜色', pos: 'n.' },
  ],
  3: [
    { word: 'face', ipa: '/feɪs/', zh: '脸', pos: 'n.' },
    { word: 'ear', ipa: '/ɪə/', zh: '耳朵', pos: 'n.' },
    { word: 'eye', ipa: '/aɪ/', zh: '眼睛', pos: 'n.' },
    { word: 'nose', ipa: '/nəʊz/', zh: '鼻子', pos: 'n.' },
    { word: 'mouth', ipa: '/maʊθ/', zh: '嘴巴', pos: 'n.' },
    { word: 'arm', ipa: '/ɑːm/', zh: '胳膊', pos: 'n.' },
    { word: 'hand', ipa: '/hænd/', zh: '手', pos: 'n.' },
    { word: 'head', ipa: '/hed/', zh: '头', pos: 'n.' },
    { word: 'body', ipa: '/ˈbɒdi/', zh: '身体', pos: 'n.' },
    { word: 'leg', ipa: '/leɡ/', zh: '腿', pos: 'n.' },
    { word: 'foot', ipa: '/fʊt/', zh: '脚', pos: 'n.' },
  ],
  4: [
    { word: 'pig', ipa: '/pɪɡ/', zh: '猪', pos: 'n.' },
    { word: 'bear', ipa: '/beə/', zh: '熊', pos: 'n.' },
    { word: 'cat', ipa: '/kæt/', zh: '猫', pos: 'n.' },
    { word: 'duck', ipa: '/dʌk/', zh: '鸭子', pos: 'n.' },
    { word: 'dog', ipa: '/dɒɡ/', zh: '狗', pos: 'n.' },
    { word: 'elephant', ipa: '/ˈelɪfənt/', zh: '大象', pos: 'n.' },
    { word: 'monkey', ipa: '/ˈmʌŋki/', zh: '猴子', pos: 'n.' },
    { word: 'bird', ipa: '/bɜːd/', zh: '鸟', pos: 'n.' },
    { word: 'tiger', ipa: '/ˈtaɪɡə/', zh: '老虎', pos: 'n.' },
    { word: 'panda', ipa: '/ˈpændə/', zh: '熊猫', pos: 'n.' },
  ],
  5: [
    { word: 'bread', ipa: '/bred/', zh: '面包', pos: 'n.' },
    { word: 'juice', ipa: '/dʒuːs/', zh: '果汁', pos: 'n.' },
    { word: 'egg', ipa: '/eɡ/', zh: '鸡蛋', pos: 'n.' },
    { word: 'milk', ipa: '/mɪlk/', zh: '牛奶', pos: 'n.' },
    { word: 'water', ipa: '/ˈwɔːtə/', zh: '水', pos: 'n.' },
    { word: 'cake', ipa: '/keɪk/', zh: '蛋糕', pos: 'n.' },
    { word: 'fish', ipa: '/fɪʃ/', zh: '鱼；鱼肉', pos: 'n.' },
    { word: 'rice', ipa: '/raɪs/', zh: '米饭', pos: 'n.' },
    { word: 'lunch', ipa: '/lʌntʃ/', zh: '午餐', pos: 'n.' },
  ],
  6: [
    { word: 'one', ipa: '/wʌn/', zh: '一', pos: 'num.' },
    { word: 'two', ipa: '/tuː/', zh: '二', pos: 'num.' },
    { word: 'three', ipa: '/θriː/', zh: '三', pos: 'num.' },
    { word: 'four', ipa: '/fɔː/', zh: '四', pos: 'num.' },
    { word: 'five', ipa: '/faɪv/', zh: '五', pos: 'num.' },
    { word: 'six', ipa: '/sɪks/', zh: '六', pos: 'num.' },
    { word: 'seven', ipa: '/ˈsevn/', zh: '七', pos: 'num.' },
    { word: 'eight', ipa: '/eɪt/', zh: '八', pos: 'num.' },
    { word: 'nine', ipa: '/naɪn/', zh: '九', pos: 'num.' },
    { word: 'ten', ipa: '/ten/', zh: '十', pos: 'num.' },
    { word: 'birthday', ipa: '/ˈbɜːθdeɪ/', zh: '生日', pos: 'n.' },
    { word: 'plate', ipa: '/pleɪt/', zh: '盘子', pos: 'n.' },
  ],
};

function flatten(
  stageId: StageId,
  units: Record<number, { word: string; zh: string; ipa?: string; pos?: string }[]>,
): VocabWord[] {
  const list: VocabWord[] = [];
  for (const [unitStr, words] of Object.entries(units)) {
    const unit = Number(unitStr);
    words.forEach((w, idx) => {
      list.push({
        id: `${stageId}-u${unit}-${idx}-${w.word}`,
        word: w.word,
        meaning: w.zh,
        ipa: w.ipa,
        pos: w.pos,
        unit,
        stageId,
      });
    });
  }
  return list;
}

export const G3_WORDS = flatten('g3', G3_UNITS);

export function loadG7WordsFromRaw(raw: Record<number, RawG7[]>): VocabWord[] {
  return flatten(
    'g7',
    Object.fromEntries(
      Object.entries(raw).map(([u, arr]) => [
        Number(u),
        arr.map((x) => ({ word: x.word, zh: x.zh, ipa: x.ipa, pos: x.pos })),
      ]),
    ),
  );
}

export function wordsForStage(stageId: StageId, g7Words: VocabWord[]): VocabWord[] {
  return stageId === 'g3' ? G3_WORDS : g7Words;
}
