import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { snapshot, compare, reference } from '../tools/reproduce.mjs'

test('two independent source trees detect changes, deletions, extras and links', t => {
  const tmp = () => {
    const path = mkdtempSync(join(tmpdir(),'factory-test-'))
    t.after(()=>rmSync(path,{recursive:true,force:true}))
    return path
  }
  const a=tmp(), b=tmp()
  assert.throws(()=>snapshot(a), /No generated/)
  for (const root of [a,b]) {
    writeFileSync(join(root,'a.mjs'),'export default 12\n')
    writeFileSync(join(root,'b.zig'),'const n = 1;\n')
  }
  const left = snapshot(a)
  assert.equal(compare(left,snapshot(b)).equal,true)
  assert.equal(left.get('a.mjs'),execFileSync('git',['hash-object',join(a,'a.mjs')],{encoding:'utf8'}).trim())
  writeFileSync(join(b,'a.mjs'),'export default 13\n')
  rmSync(join(b,'b.zig'))
  writeFileSync(join(b,'c.py'),'x=0')
  assert.deepEqual(compare(left,snapshot(b)),{identical:0,total:2,missing:['b.zig'],extra:['c.py'],changed:['a.mjs'],equal:false})
  symlinkSync(join(b,'c.py'),join(b,'link.py'))
  assert.throws(()=>snapshot(b),/Unexpected link/)
})

test('Docs: The comparison uses the fetched upstream revision and rejects a different repository.', t => {
  const d = mkdtempSync(join(tmpdir(),'factory-ref-'))
  t.after(()=>rmSync(d,{recursive:true,force:true}))
  const git = (...args) => execFileSync('git',['-C',d,'-c','core.hooksPath=/dev/null','-c','commit.gpgSign=false','-c','user.name=Tester','-c','user.email=test@example.invalid',...args],{encoding:'utf8'}).trim()
  git('init','-q','-b','main')
  git('remote','add','origin','https://github.com/evmts/zevm.git')
  writeFileSync(join(d,'one.ts'),'export const n=1')
  git('add','one.ts')
  git('commit','-qm','fixture')
  git('update-ref','refs/remotes/origin/main','HEAD')
  const out = snapshot(d)
  writeFileSync(join(d,'one.ts'),'wrong')
  assert.deepEqual(reference(d).files,out)
  assert.equal(compare(reference(d).files,snapshot(d)).equal,false)
  git('remote','set-url','origin','https://github.com/test/wrong.git')
  assert.throws(()=>reference(d),/Expected origin/)
})

test('snapshot skips source-like files beneath excluded directories', t => {
  const dir = mkdtempSync(join(tmpdir(),'factory-skip-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  writeFileSync(join(dir,'visible.mjs'),'export default true\n')
  for (const name of ['node_modules','.git','__pycache__','.zig-cache','.vibe']) {
    mkdirSync(join(dir,name))
    writeFileSync(join(dir,name,'hidden.mjs'),'export default false\n')
  }
  assert.deepEqual([...snapshot(dir).keys()],['visible.mjs'])
})

test('comparison reports empty source inventories as unequal', () => {
  assert.deepEqual(compare(new Map(), new Map()), {
    identical: 0,
    total: 0,
    missing: [],
    extra: [],
    changed: [],
    equal: false
  })
})

test('Docs: Editing only a generated test changes the comparison even when the implementation is identical.', t => {
  const dir = mkdtempSync(join(tmpdir(), 'factory-change-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  writeFileSync(join(dir, 'sum.mjs'), 'export const sum = (x, y) => x + y')
  const spec = join(dir, 'sum.test.mjs')
  writeFileSync(spec, 'assert.equal(sum(1, 2), 3)')
  const first = snapshot(dir)
  writeFileSync(spec, 'assert.equal(sum(1, 2), 4)')
  assert.deepEqual(compare(first, snapshot(dir)), {
    identical: 1, total: 2, changed: ['sum.test.mjs'], missing: [], extra: [], equal: false,
  })
})
