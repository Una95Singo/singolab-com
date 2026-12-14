import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
const tmp=mkdtempSync(join(tmpdir(),'singolab-tests-'));
try {
  const compile=spawnSync(process.execPath,['node_modules/typescript/bin/tsc','lib/house/content.ts','lib/house/lighting.ts','lib/house/model.ts',
    '--target','ES2022','--module','CommonJS','--resolveJsonModule','--esModuleInterop','--strict','--skipLibCheck','--outDir',tmp],{stdio:'inherit'});
  if(compile.status!==0)process.exitCode=1;
  else {
    const test=spawnSync(process.execPath,['--test','tests/house.test.mjs'],{stdio:'inherit',env:{...process.env,HOUSE_TEST_TARGET:tmp}});
    process.exitCode=test.status??1;
  }
} finally {rmSync(tmp,{force:true,recursive:true});}
