// SPDX-License-Identifier: MPL-2.0
// Practice sprites for the refactoring course. Every unit starts from code that already works:
// T checks the visible result, and the learner restructures the code while T keeps passing.
import {SpriteBuilder, block, equals, named, when} from '@kubohiroya/turbowarp-plus-guides-template/src/talk-sprite-builder.mjs';

const and = (a: unknown, b: unknown) => block('operator_and', {OPERAND1: a, OPERAND2: b});

/** T resets, plays once, compares the visible result and says it on the stage. Lines point at it as {block: tkey}. */
function checkStack(b: SpriteBuilder, setup: any[], condition: unknown, y = 300) {
    b.stack([named('tkey', b.key('t')), ...setup, when(condition, [b.set('確認結果', '成功')], [b.set('確認結果', '失敗')]),
        b.say(b.read('確認結果'))], 30, y);
}

const units: Record<string, (b: SpriteBuilder) => Record<string, number | string>> = {
    baseline(b) {
        b.variable('得点'); b.variable('確認結果', '未実行');
        const play = b.message('星を3個取る');
        b.stack([b.key('g'), b.set('得点', 0), b.send(play, true), b.say(b.read('得点'))]);
        b.stack([b.receive(play), named('add', b.change('得点', 10)), b.change('得点', 10), b.change('得点', 10)], 420, 40);
        checkStack(b, [b.set('得点', 0), b.send(play, true)], equals(b.read('得点'), 30));
        b.note('Tが確かめ方です。まずTで成功を確かめます。右上に3つ並んだ「得点を10ずつ変える」を「3回繰り返す」1つにまとめ、もう一度Tで成功を確かめます。',
            {x: 413, y: 260, width: 350, height: 190});
        return {'得点': 30};
    },
    rename(b) {
        b.variable('a'); b.variable('n', 10); b.variable('確認結果', '未実行');
        const hit = b.message('m1');
        b.stack([b.key('g'), b.set('a', 0), b.send(hit, true), b.say(b.read('a'))]);
        b.stack([named('receive', b.receive(hit)), b.change('a', b.read('n'))], 420, 40);
        checkStack(b, [b.set('a', 0), b.send(hit, true)], equals(b.read('a'), 10));
        b.note('aは得点、nは星1個の点数、m1は星を取った合図です。新しく作り直さず、名前の変更機能で直します。直した後もTが成功なら、つながりは保たれています。',
            {x: 413, y: 220, width: 350, height: 190});
        return {a: 10, n: 10};
    },
    extract(b) {
        b.variable('得点'); b.variable('残り', 3); b.variable('確認結果', '未実行');
        const play = b.message('遊ぶ');
        b.stack([b.key('g'), b.send(play, true), b.say(b.read('得点'))]);
        b.stack([b.receive(play), b.set('得点', 0), b.set('残り', 3),
            b.change('得点', 10), b.change('残り', -1), named('add', b.change('得点', 10)), b.change('残り', -1)], 420, 40);
        checkStack(b, [b.send(play, true)], and(equals(b.read('得点'), 20), equals(b.read('残り'), 1)), 330);
        b.note('「得点を10ずつ変える」と「残りを-1ずつ変える」の組が星1個ぶんの仕事です。ブロック定義「星を1個取る」に取り出し、2か所を呼び出しに置き換えてから、Tで成功を確かめます。',
            {x: 413, y: 510, width: 350, height: 200});
        return {'得点': 20, '残り': 1};
    },
    duplicate(b) {
        b.variable('得点'); b.variable('取った星'); b.variable('残り時間', 30); b.variable('取った時計');
        b.variable('確認結果', '未実行');
        const gold = b.message('金の星を取った'), silver = b.message('銀の星を取った'), clock = b.message('時計を取った');
        const reset = () => [b.set('得点', 0), b.set('取った星', 0), b.set('残り時間', 30), b.set('取った時計', 0)];
        const sends = () => [b.send(gold, true), b.send(silver, true), b.send(clock, true)];
        b.stack([b.key('g'), ...reset(), ...sends(), b.say(b.read('得点'))]);
        b.stack([named('gold', b.receive(gold)), b.change('得点', 10), b.change('取った星', 1)], 420, 40);
        b.stack([b.receive(silver), b.change('得点', 10), b.change('取った星', 1)], 420, 190);
        b.stack([b.receive(clock), b.change('残り時間', 10), b.change('取った時計', 1)], 420, 340);
        checkStack(b, [...reset(), ...sends()], and(equals(b.read('得点'), 20),
            and(equals(b.read('取った星'), 2), equals(b.read('残り時間'), 40))), 540);
        b.note('金と銀の星は「1個で10点」という同じルールです。時計は残り時間を増やす別のルールです。形が似ていても、変わる理由が同じ重複だけをまとめます。',
            {x: 413, y: 500, width: 350, height: 190});
        return {'得点': 20, '取った星': 2, '残り時間': 40, '取った時計': 1};
    },
    move(b) {
        b.variable('得点'); b.variable('取った数'); b.variable('確認結果', '未実行');
        const hit = b.message('星を取った');
        b.stack([b.key('g'), b.set('得点', 0), b.set('取った数', 0), b.send(hit, true), b.say(b.read('得点'))]);
        b.stack([b.receive(hit), b.change('取った数', 1)], 420, 40);
        b.stack([b.receive(hit), b.say('やった！'), named('add', b.change('得点', 10))], 420, 200);
        checkStack(b, [b.set('得点', 0), b.set('取った数', 0), b.send(hit, true)],
            and(equals(b.read('得点'), 10), equals(b.read('取った数'), 1)), 345);
        b.note('右上が採点、右下が演出の処理です。得点を足すブロックが演出の中にあります。採点の処理へ移してから、Tで成功を確かめます。',
            {x: 413, y: 620, width: 350, height: 170});
        return {'得点': 10, '取った数': 1};
    },
    steps(b) {
        b.variable('得点'); b.variable('確認結果', '未実行');
        const hit = b.message('星を取った'), old = b.message('古いボーナス');
        b.stack([b.key('g'), b.set('得点', 0), b.send(hit, true), b.say(b.read('得点'))]);
        b.stack([b.receive(hit), named('add', b.change('得点', 10))], 420, 40);
        b.stack([named('old', b.receive(old)), b.change('得点', 100)], 420, 200);
        checkStack(b, [b.set('得点', 0), b.send(hit, true)], equals(b.read('得点'), 10));
        b.note('右下の「古いボーナス」を送るブロックは、この作品にありません。消してTで確かめ、保存します。星を20点にする変更は、その後で別に行います。',
            {x: 413, y: 340, width: 350, height: 180});
        return {'得点': 10};
    },
};

export function createPractice(unit: string, title: string) {
    const build = units[unit];
    if (!build) throw new Error('Missing practice: ' + unit);
    const b = new SpriteBuilder('refactoring-' + unit, title);
    const variables = build(b);
    // The fixture already works: pressing T before any change must report success.
    return {target: b.target, check: {key: 't', variables: {...variables, '確認結果': '成功'}}};
}
