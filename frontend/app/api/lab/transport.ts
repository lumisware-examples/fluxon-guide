// 로컬 Docker 전용. Fluxon 개발 가이드의 HTTP 업무 호출 예제.
import { type KeyObject, createPublicKey, constants, createCipheriv, createDecipheriv, publicEncrypt, randomBytes } from "node:crypto"
import { setTimeout as sleep } from "node:timers/promises"

const base = { case: "work", com_code: "demo", c_code: "KOR", wait_sec: 10, cache_sec: 0 }
const encode = (b: Buffer) => b.toString("base64url")
const decode = (s: string) => Buffer.from(s, "base64url")

async function exchange(first: object, signal: AbortSignal) {
  const url = new URL(api!)
  if (url.origin !== "http://127.0.0.1:9999" || url.pathname !== "/v10/api") throw Error()
  let packet = first
  let cid: string | undefined
  for (let i = 0; i < 5; i++) {
    const response = await fetch(url, {
      method: "POST", headers: { "Content-Type": "application/json" },
      cache: "no-store", redirect: "error", signal, body: JSON.stringify(packet)
    })
    if (!response.ok) throw Error()
    const value = await response.json()
    if (cid && value.cid !== cid) throw Error()
    if (value.status !== "accepted" && value.status !== "pending") return value
    if (typeof value.cid !== "string" || !value.cid) throw Error()
    cid = value.cid
    packet = { case: "result", com_code: base.com_code, cid, wait_sec: 5 }
    await sleep(500, undefined, { signal })
  }
  throw Error()
}

const namespace = "guide"
const api = "http://127.0.0.1:9999/v10/api"
const ttl = Number(process.env.FLUXON_KEY_TTL_SEC ?? "300")
const scope = JSON.stringify([api, namespace, base.com_code, 1])
type Entry = { key: KeyObject, expires: number }
const keys = new Map<string, Promise<Entry>>()

async function loadKey(): Promise<Entry> {
  const response = await exchange({ ...base, group: "security", service: "security",
    call: "security", request_data: {} }, AbortSignal.timeout(10000))
  const pem = response.response_data?.result?.public_key
  if (response.error_code !== 0 || response.response_data?.ret_code !== 0 ||
      response.com_code !== base.com_code || response.group !== "security" ||
      response.service !== "security" || response.call !== "security" ||
      typeof pem !== "string" || !pem.trim().startsWith("-----BEGIN PUBLIC KEY-----"))
    throw Error()
  const key = createPublicKey(pem)
  if (key.asymmetricKeyType !== "rsa" || (key.asymmetricKeyDetails?.modulusLength ?? 0) < 2048)
    throw Error()
  return { key, expires: Date.now() + ttl * 1000 }
}

function forget(task: Promise<Entry>) {
  if (keys.get(scope) === task) keys.delete(scope)
}

async function getPublicKey() {
  if (!namespace?.trim() || !Number.isSafeInteger(ttl) || ttl < 1 || ttl > 86400) throw Error()
  for (;;) {
    let task = keys.get(scope)
    if (!task) {
      task = loadKey()
      keys.set(scope, task)
    }
    try {
      const entry = await task
      if (entry.expires > Date.now()) return { key: entry.key, task }
      forget(task)
    } catch {
      forget(task)
      throw Error()
    }
  }
}

export async function work(call: "HelloFluxon" | "EchoTitle", input: object) {
  const signal = AbortSignal.timeout(30000)
  const { key, task } = await getPublicKey()
  signal.throwIfAborted()
  const aes = randomBytes(32), iv = randomBytes(12), nonce = encode(randomBytes(16))
  const alg = "RSA-OAEP-256", enc = "A256GCM"
  const header = encode(Buffer.from(JSON.stringify({ alg, enc, nonce,
    timestamp: Math.floor(Date.now() / 1000), typ: "request", v: 1 })))
  const cipher = createCipheriv("aes-256-gcm", aes, iv)
  cipher.setAAD(Buffer.from(header))
  const sealed = Buffer.concat([cipher.update(JSON.stringify(input)), cipher.final(), cipher.getAuthTag()])
  const wrapped = publicEncrypt({ key, oaepHash: "sha256",
    padding: constants.RSA_PKCS1_OAEP_PADDING }, aes)
  const result = await exchange({ ...base, group: "team", service: "tasks", call,
    request_data: { secure: true, protected: header, encrypted_key: encode(wrapped),
      iv: encode(iv), ciphertext: encode(sealed) } }, signal)
  if (!Number.isInteger(result.error_code)) throw Error()
  if (result.error_code === 3002 || result.error_code === 4000) forget(task)
  if (result.error_code !== 0) return { error_code: result.error_code }
  try {
    const box = result.response_data
    if (box?.secure !== true || typeof box.protected !== "string") throw Error()
    const h = JSON.parse(decode(box.protected).toString())
    const bytes = decode(box.ciphertext), responseIV = decode(box.iv)
    if (h.v !== 1 || h.typ !== "response" || h.nonce !== nonce || h.alg !== alg ||
        h.enc !== enc || responseIV.length !== 12 || bytes.length < 16) throw Error()
    const dec = createDecipheriv("aes-256-gcm", aes, responseIV)
    dec.setAAD(Buffer.from(box.protected))
    dec.setAuthTag(bytes.subarray(-16))
    const data = JSON.parse(Buffer.concat([dec.update(bytes.subarray(0, -16)), dec.final()]).toString())
    if (!Number.isInteger(data.ret_code) ||
        (result.auth_token != null && typeof result.auth_token !== "string")) throw Error()
    return { error_code: 0, response_data: data, cid: result.cid }
  } catch {
    forget(task)
    throw Error()
  }
}
