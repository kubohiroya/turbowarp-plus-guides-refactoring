// expect: 台詞が言う結果。違えば図を作らずに止まる。
const R='確認結果',run=[['key','t'],['wait',400]];
const loop=(t,times)=>{const hat=t.blocks.add.parent;t.remove(t.blocks.add.next);t.remove(t.blocks.add.next);t.unhook('add');const k=t.make('control_repeat',{TIMES:[1,[6,String(times)]],SUBSTACK:[2,'add']});t.after(hat,t.mark(k));return [{script:hat}]};
/** ブロック定義を作り、渡したブロックを中へ移す。 */
const define=(t,name,body)=>{const m={tagName:'mutation',children:[],proccode:t.say(name),argumentids:'[]',warp:'false'};
 const p=t.make('procedures_prototype');Object.assign(t.blocks[p],{shadow:true,mutation:{...m,argumentnames:'[]',argumentdefaults:'[]'}});
 const d=t.make('procedures_definition',{custom_block:[1,p]});Object.assign(t.blocks[d],{topLevel:true,x:900,y:40});
 let at=d;for(const k of body){t.unhook(k);t.after(at,k);at=k}
 return {d,call:()=>{const c=t.make('procedures_call');t.blocks[c].mutation={...m};return t.mark(c)}}};
export const settings={columns:1};
export const results={
 'refactoring-baseline':{'practice-2':{expect:{"得点":30,"確認結果":"成功"},caption:'まとめた後も、Tは成功',alt:'「3回繰り返す」の中に「得点を10ずつ変える」が一つ入り、赤い枠で囲まれている。得点は30、確認結果は成功。',show:['得点',R],edit:t=>loop(t,3),do:[...run,['snap','Tを実行した後']]},
  'practice-3':{expect:{"確認結果":"失敗"},caption:'2回にすると、Tは失敗を見つける',alt:'「2回繰り返す」が赤い枠で囲まれている。得点は20、確認結果は失敗。',show:['得点',R],edit:t=>loop(t,2),do:[...run,['snap','Tを実行した後']]}},
 'refactoring-rename':{'practice-3':{expect:{"得点":10,"確認結果":"成功"},caption:'名前を変えた後も、Tは成功',alt:'「星を取ったを受け取ったとき」「得点を星1個の点数ずつ変える」に変わっている。得点は10、確認結果は成功。',show:['得点','星1個の点数',R],
  edit(t,project){t.rename('variables','a','得点');t.rename('variables','n','星1個の点数');
   const from=t.blocks.receive.fields.BROADCAST_OPTION;const [,key]=from;project.targets[1].broadcasts[key]=t.say('星を取った');for(const b of Object.values(t.blocks)){for(const f of Object.values(b.fields))if(f[1]===key)f[0]=t.say('星を取った');for(const i of Object.values(b.inputs))if(Array.isArray(i[1])&&i[1][0]===11&&i[1][2]===key)i[1][1]=t.say('星を取った')}
   t.mark('receive');t.mark(t.blocks.receive.next);return [{script:'receive'}]},do:[...run,['snap','Tを実行した後']]}},
 'refactoring-extract':{'practice-3':{expect:{"確認結果":"成功"},caption:'取り出した後：2か所から呼び出し、Tは成功',alt:'「定義 星を1個取る」に「得点を10ずつ変える」と「残りを−1ずつ変える」が入り、受信処理では「星を1個取る」が二つ並んで赤い枠で囲まれている。得点は20、残りは1、確認結果は成功。',show:['得点','残り',R],
  edit(t){let hat='add';while(t.blocks[hat].parent)hat=t.blocks[hat].parent;const one=t.blocks[t.blocks.add.parent].parent,two=t.blocks.add.parent,last=t.blocks.add.next;t.remove(one);t.remove(two);const f=define(t,'星を1個取る',['add',last]);t.after(t.last(hat),f.call());t.after(t.last(hat),f.call());return [{script:f.d},{script:hat}]},do:[...run,['snap','Tを実行した後']]}},
 'refactoring-duplicate':{'practice-2':{expect:{"確認結果":"成功"},caption:'同じルールの二つだけを、一つの定義にまとめた後',alt:'「定義 星を1個数える」の中に得点と取った星の処理が入り、金と銀の受信処理は、赤い枠の呼び出し一つだけになっている。得点は20、残り時間は40、確認結果は成功。',show:['得点','取った星','残り時間',R],
  edit(t){const silver=t.find('event_whenbroadcastreceived','銀の星を取った'),a=t.blocks.gold.next,b=t.blocks[a].next;t.remove(t.blocks[silver].next);t.remove(t.blocks[silver].next);const f=define(t,'星を1個数える',[a,b]);t.after('gold',f.call());t.after(silver,f.call());return [{script:f.d},{script:'gold'},{script:silver}]},do:[...run,['snap','Tを実行した後']]}},
 'refactoring-move':{'practice-2':{expect:{"確認結果":"成功"},caption:'得点の加点を採点の処理へ移した後',alt:'採点の処理に「取った数を1ずつ変える」と「得点を10ずつ変える」が並び、移したブロックが赤い枠で囲まれている。演出は「やった！と言う」だけ。確認結果は成功。',show:['得点','取った数',R],
  edit(t){const n=t.find('data_changevariableby','取った数');let fx='add';while(t.blocks[fx].parent)fx=t.blocks[fx].parent;t.unhook('add');t.after(n,t.mark('add'));return [{script:t.blocks[n].parent},{script:fx}]},do:[...run,['snap','Tを実行した後']]}},
 'refactoring-steps':{'practice-3':{expect:{"得点":20,"確認結果":"成功"},caption:'加点と期待値を、どちらも20に変えた後',alt:'「得点を20ずつ変える」と、Tの「得点＝20」が赤い枠で囲まれている。得点は20、確認結果は成功。',show:['得点',R],
  edit(t){t.set('add','VALUE',20);t.set(t.find('operator_equals'),'OPERAND2',20);return [{script:t.blocks.add.parent},{script:'tkey'}]},do:[...run,['snap','Tを実行した後']]}},
};
