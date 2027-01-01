import { describe, expect, test } from 'vitest';
import { questionsParse, type QuestionDefaults } from '@/features/documents/question-parser';

const DEFAULTS: QuestionDefaults = {
  marks: { multipleChoice: 1, trueFalse: 1, fillBlank: 1, matching: 1, ordering: 1, essay: 1 },
  essayLineCount: 4,
};

const contentsOf = (text: string) => questionsParse(text, DEFAULTS).map(({ content }) => content);
const typesOf = (text: string) => contentsOf(text).map(({ type }) => type);

const CAPITAL = {
  type: 'multipleChoice',
  prompt: 'ما عاصمة مصر؟',
  options: ['الرباط', 'القاهرة', 'بغداد'],
  correctOptionIndex: 1,
  marks: 1,
};

describe('multiple choice', () => {
  test.each([
    ['one option per line', '1- ما عاصمة مصر؟\nأ) الرباط\nب) القاهرة\nج) بغداد\nالإجابة: ب'],
    [
      'blank lines between',
      '١. ما عاصمة مصر؟\n\nأ- الرباط\n\nب- القاهرة\n\nج- بغداد\n\nالاجابه: القاهره',
    ],
    ['options on one line', 'س1/ ما عاصمة مصر؟ أ) الرباط ب) القاهرة ج) بغداد الإجابة: ب) القاهرة'],
    ['two options per line', '(1) ما عاصمة مصر؟\n(أ) الرباط   (ب) القاهرة\n(ج) بغداد\nج: القاهرة'],
    ['a starred option', 'ما عاصمة مصر؟\nأ. الرباط\n*ب. القاهرة\nج. بغداد'],
    ['a sign after the option', 'ما عاصمة مصر؟\n- الرباط\n- القاهرة ✓\n- بغداد'],
    ['plain lines', 'ما عاصمة مصر؟\nالرباط\nالقاهرة (صح)\nبغداد'],
    ['dictation', 'سؤال ما عاصمة مصر؟ خيار الرباط خيار القاهرة خيار بغداد الإجابة القاهرة'],
    [
      'an option named by order',
      'سؤال ما عاصمة مصر؟ الخيار الأول الرباط الخيار الثاني القاهرة الخيار الثالث بغداد الإجابة الخيار الثاني',
    ],
  ])('reads %s', (_, text) => {
    expect(questionsParse(text, DEFAULTS)).toEqual([{ content: CAPITAL, unusedAnswer: '' }]);
  });

  test('keeps an answer that is not among the options', () => {
    const [entry] = questionsParse(
      'ما عاصمة مصر؟\nأ) الرباط\nب) بغداد\nالإجابة: القاهرة',
      DEFAULTS,
    );
    expect(entry).toMatchObject({
      content: { correctOptionIndex: null },
      unusedAnswer: 'القاهرة',
    });
  });

  test('matches numbers in any digits, before reading them as an order', () => {
    expect(contentsOf('1- 2 + 2 = ؟\nأ) 3\nب) 4\nالإجابة: ٤')).toMatchObject([
      { prompt: '2 + 2 = ؟', correctOptionIndex: 1 },
    ]);
  });

  test('reads English questions', () => {
    expect(contentsOf('1. Which planet is red?\nA) Mars\nB) Venus\nAnswer: A')).toMatchObject([
      { type: 'multipleChoice', options: ['Mars', 'Venus'], correctOptionIndex: 0 },
    ]);
  });
});

describe('true or false', () => {
  test.each([
    'الشمس نجم.\nالإجابة: صواب',
    'الشمس نجم. (صح)',
    'الشمس نجم. ✓',
    'صواب أم خطأ: الشمس نجم.\nالجواب: صحيحة',
    'سؤال صح أو خطأ الشمس نجم. الإجابة صح',
  ])('reads %s', (text) => {
    expect(contentsOf(text)).toEqual([
      { type: 'trueFalse', statement: 'الشمس نجم.', isTrue: true, marks: 1 },
    ]);
  });

  test('follows the instructions above a list of statements', () => {
    const text = 'ضع علامة صح أو خطأ أمام العبارات الآتية:\nالشمس نجم (.....)\nالقمر نجم (    )';
    expect(contentsOf(text)).toEqual([
      { type: 'heading', text: 'ضع علامة صح أو خطأ أمام العبارات الآتية:', level: 1 },
      { type: 'trueFalse', statement: 'الشمس نجم', isTrue: null, marks: 1 },
      { type: 'trueFalse', statement: 'القمر نجم', isTrue: null, marks: 1 },
    ]);
  });
});

test('reads blanks with one or more answers', () => {
  expect(
    contentsOf(
      'عاصمة مصر ...\nالإجابة: القاهرة، مصر\nتدور ____ حول ____\nالإجابة: الأرض، الشمس\nسؤال عاصمة العراق فراغ الإجابة بغداد',
    ),
  ).toMatchObject([
    { type: 'fillBlank', text: 'عاصمة مصر ...', answers: ['القاهرة، مصر'] },
    { type: 'fillBlank', answers: ['الأرض', 'الشمس'] },
    { type: 'fillBlank', text: 'عاصمة العراق ...', answers: ['بغداد'] },
  ]);
});

test('reads matching pairs, typed or dictated', () => {
  const pairs = [
    { left: 'مصر', right: 'القاهرة' },
    { left: 'العراق', right: 'بغداد' },
  ];
  expect(contentsOf('1- صِل الدولة بعاصمتها:\n1- مصر = القاهرة\n2- العراق = بغداد')).toEqual([
    { type: 'matching', prompt: 'صِل الدولة بعاصمتها:', pairs, marks: 1 },
  ]);
  expect(
    contentsOf('سؤال صل الدولة بعاصمتها زوج مصر يقابلها القاهرة زوج العراق يقابله بغداد'),
  ).toMatchObject([{ type: 'matching', prompt: 'صل الدولة بعاصمتها', pairs }]);
});

test('reads items to put in order', () => {
  const items = ['الفجر', 'الظهر', 'العصر'];
  expect(contentsOf('رتّب الصلوات:\nالفجر\nالظهر\nالعصر')).toMatchObject([
    { type: 'ordering', prompt: 'رتّب الصلوات:', items },
  ]);
  expect(
    contentsOf('رتب الصلوات: العصر، الفجر، الظهر\nالإجابة: الفجر، الظهر، العصر'),
  ).toMatchObject([{ type: 'ordering', prompt: 'رتب الصلوات:', items }]);
  expect(contentsOf('سؤال رتب الصلوات عنصر الفجر عنصر الظهر عنصر العصر')).toMatchObject([
    { type: 'ordering', prompt: 'رتب الصلوات', items },
  ]);
});

test('reads essays with a model answer on the same line or the next', () => {
  const essay = { type: 'essay', prompt: 'لماذا تمطر السماء؟', lineCount: 4, marks: 1 };
  expect(contentsOf('لماذا تمطر السماء؟\nالإجابة: بسبب التكاثف')).toEqual([
    { ...essay, modelAnswer: 'بسبب التكاثف' },
  ]);
  expect(contentsOf('لماذا تمطر السماء؟\nالإجابة:\nبسبب التكاثف')).toEqual([
    { ...essay, modelAnswer: 'بسبب التكاثف' },
  ]);
});

test('reads marks in words, digits and brackets', () => {
  const marks = (text: string) =>
    contentsOf(text).map((content) => ('marks' in content ? content.marks : null));
  expect(
    marks(
      'اشرح (درجتان)\n\nاشرح (٣ درجات)\n\nاشرح\nالدرجة: ٢٫٥\n\nاشرح [2 marks]\n\nسؤال اشرح الدرجة خمسة\n\nاشرح',
    ),
  ).toEqual([2, 3, 2.5, 2, 5, 1]);
});

test('separates questions without numbers or empty lines', () => {
  expect(typesOf('ما عاصمة مصر؟\nما عاصمة العراق؟\nما عاصمة المغرب؟')).toEqual([
    'essay',
    'essay',
    'essay',
  ]);
  expect(typesOf('سؤال ما عاصمة مصر سؤال ما عاصمة العراق السؤال الثالث اشرح')).toHaveLength(3);
});

test('keeps the parts of an exam as headings', () => {
  const text = `السؤال الأول: اختر الإجابة الصحيحة:
1- ما عاصمة مصر؟
أ) الرباط
ب) القاهرة
السؤال الثاني:
1- علل: تمطر السماء.
ثالثًا: أجب عن الآتي:
أ- عرّف الذرة.
ب- عرّف النواة.
عنوان: أسئلة إضافية
السؤال الرابع: ما لون السماء؟`;
  expect(
    contentsOf(text).map((content) =>
      content.type === 'heading' ? content.text : 'prompt' in content ? content.prompt : '',
    ),
  ).toEqual([
    'السؤال الأول: اختر الإجابة الصحيحة:',
    'ما عاصمة مصر؟',
    'السؤال الثاني',
    'علل: تمطر السماء.',
    'ثالثًا: أجب عن الآتي:',
    'عرّف الذرة.',
    'عرّف النواة.',
    'أسئلة إضافية',
    'ما لون السماء؟',
  ]);
});

test('keeps the marks of a part in its heading', () => {
  const text = 'السؤال الأول: (٥ درجات)\nاختر الإجابة الصحيحة مما يلي:\n1- اشرح';
  expect(contentsOf(text)).toMatchObject([
    { type: 'heading', text: 'السؤال الأول: (٥ درجات) اختر الإجابة الصحيحة مما يلي:' },
    { type: 'essay', marks: 1 },
  ]);
});

test('reads spoken options after any word', () => {
  const text = 'سؤال اختر الإجابة الصحيحة عاصمة مصر هي خيار الرباط خيار القاهرة الإجابة الثاني';
  expect(contentsOf(text)).toMatchObject([
    {
      prompt: 'اختر الإجابة الصحيحة عاصمة مصر هي',
      options: ['الرباط', 'القاهرة'],
      correctOptionIndex: 1,
    },
  ]);
  expect(contentsOf('سؤال ما أفضل خيار لحفظ الماء')).toMatchObject([{ type: 'essay' }]);
});

test('leaves ordinary words and sums alone', () => {
  const prompts = [
    '12 - 5 = كم؟',
    'ما درجة حرارة غليان الماء؟',
    'ما هو عنصر الكربون؟',
    'المستقيم المار بالنقطتين (أ) و (ب) هو',
    'س - 3 = 5، أوجد س.',
    'اكتب فقرة عن المدرسة:',
  ];
  expect(contentsOf(prompts.join('\n\n'))).toMatchObject(
    prompts.map((prompt) => ({ type: 'essay', prompt })),
  );
  expect(contentsOf('سؤال ما هو عنصر الكربون سؤال ما الإجابة الأدق في رأيك')).toMatchObject([
    { prompt: 'ما هو عنصر الكربون' },
    { prompt: 'ما الإجابة الأدق في رأيك' },
  ]);
});

test('ignores text direction marks and empty text', () => {
  expect(contentsOf('\u200F1- ما عاصمة مصر؟\u200F')).toMatchObject([{ prompt: 'ما عاصمة مصر؟' }]);
  expect(contentsOf(' \n\n ')).toEqual([]);
});
