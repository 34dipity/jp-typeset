import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { createServer } from 'node:http'
import { test } from 'node:test'

const CONFIG = new URL('../playwright.config.ts', import.meta.url)
const CLI = ['node_modules/@playwright/test/cli.js', 'test', 'tests/gfm.spec.ts']

test('テスト用サーバー: 他のサーバーが応答するポートでは開始しない', async () => {
  const { default: config } = await import(CONFIG.href)
  const port = Number(new URL(config.webServer.url).port)
  const other = createServer((_request, response) => response.end())
  await new Promise<void>((resolve) => {
    other.once('error', () => resolve()).listen(port, resolve)
  })
  const output = await new Promise<string>((resolve) => {
    execFile(process.execPath, CLI, (_error, stdout, stderr) => resolve(stdout + stderr))
  })
  other.close()
  assert.match(output, /is already used/)
})

test('画像の比較: 基準画像があるLinuxでのみ行う', async () => {
  const { default: config } = await import(CONFIG.href)
  assert.equal(config.ignoreSnapshots, process.platform !== 'linux')
})
