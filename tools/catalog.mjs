// 기획 문서의 원본 수량 확인용. 목록과 능력은 src/data.js에 있다.
import fs from 'node:fs';
import vm from 'node:vm';
const c=vm.createContext({});
vm.runInContext(fs.readFileSync('src/data.js','utf8')+'\nconsole.log=()=>{}',c);
const summary=vm.runInContext('({parts:parts.length,items:items.length,statuses:statusNames.length,reactions:reactions.length,stages:chapters.length,bosses:bosses.length})',c);
console.log(summary);
