import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const here = path => new URL(path, import.meta.url)
// Resolve the Vite development flag and extensionless import for Node.
const source = readFileSync(here('../src/services/api.js'), 'utf8')
  .replace('import.meta.env.DEV', 'true')
  .replace('../utils/blockchain', here('../src/utils/blockchain.js').href)
const { authApi, doctorsApi } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
const backend = spawn('python', [fileURLToPath(here('bridge.py'))], {
  cwd: process.env.MEDCHAIN_BACKEND || here('../../../MedChain/'),
  stdio: ['pipe', 'pipe', 'inherit'],
})
const replies = createInterface({ input: backend.stdout })[Symbol.asyncIterator]()
const store = new Map()
Object.defineProperty(globalThis, 'localStorage', {value: {
  getItem: key => store.get(key), removeItem: key => store.delete(key),
}})
globalThis.window = new EventTarget()
globalThis.fetch = async (url, {method = 'GET', headers, body}) => {
  backend.stdin.write(JSON.stringify({method, url, headers, content: body}) + '\n')
  const [status, text] = JSON.parse((await replies.next()).value)
  return new Response(text, {status})
}
try {
  const profile = {full_name:'Medica Teste', email:'doctor@example.com', password:'test-only-123', CRM:'123456', specialty:'CARDIOLOGY'}
  const registered = await authApi.registerDoctor(profile)
  const id = registered.user.public_id
  assert.ok(id)
  const session = await authApi.login(profile.email, profile.password)
  assert.equal(session.user.public_id, id)
  assert.equal(session.user.role, 'doctor')
  store.set('medchain_user', JSON.stringify(session))
  assert.equal((await doctorsApi.getDashboardStats(id)).patients, 0)
  console.log('OK cadastro, login e painel')
  store.clear()
  await assert.rejects(authApi.login(profile.email, 'wrong-password'), {status:401})
  await assert.rejects(doctorsApi.getDashboardStats(id), e => [401,403].includes(e.status))
  console.log('OK senha incorreta e acesso anônimo')
  await assert.rejects(authApi.registerDoctor({...profile,email:'other@example.com'}), {status:409, message:/CRM/})
  console.log('OK CRM duplicado')
} finally {
  backend.stdin.end()
}
