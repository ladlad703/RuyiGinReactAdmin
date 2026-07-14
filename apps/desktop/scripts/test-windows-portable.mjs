import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import PACKAGE_JSON from '../package.json' with { type: 'json' }

const DESKTOP_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const RELEASE_ROOT = path.join(DESKTOP_ROOT, 'release')
const EXPECTED_MACHINE = process.arch === 'arm64' ? 0xaa64 : 0x8664
const PE_MACHINE_NAMES = new Map([
  [0x014c, 'ia32'],
  [0x8664, 'x64'],
  [0xaa64, 'arm64']
])

function die(message) {
  console.error(`\n${message}`)
  process.exit(1)
}

function exists(target) {
  return fs.existsSync(target)
}

function readPeMachine(exePath) {
  const buffer = fs.readFileSync(exePath)
  if (buffer.length < 0x40 || buffer.toString('ascii', 0, 2) !== 'MZ') {
    die(`Not a PE executable: ${exePath}`)
  }

  const peOffset = buffer.readUInt32LE(0x3c)
  if (buffer.length < peOffset + 6 || buffer.toString('ascii', peOffset, peOffset + 4) !== 'PE\0\0') {
    die(`Missing PE header: ${exePath}`)
  }

  return buffer.readUInt16LE(peOffset + 4)
}

function formatMachine(machine) {
  const name = PE_MACHINE_NAMES.get(machine) || 'unknown'
  return `0x${machine.toString(16).padStart(4, '0')} (${name})`
}

function resolvePortablePath() {
  if (!exists(RELEASE_ROOT)) {
    die(`Missing release directory: ${RELEASE_ROOT}`)
  }

  const prefix = `Hermes-${PACKAGE_JSON.version}`
  const candidates = fs
    .readdirSync(RELEASE_ROOT)
    .filter(name => /\.exe$/i.test(name))
    .filter(name => name.startsWith(prefix))
    .filter(name => /portable|win/i.test(name))
    .filter(name => !/^Hermes\.exe$/i.test(name))
    .map(name => path.join(RELEASE_ROOT, name))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)

  return candidates[0] || null
}

function validateWindowsPortable() {
  if (process.platform !== 'win32') {
    die('Windows portable validation only runs on win32.')
  }

  const appBinary = path.join(RELEASE_ROOT, 'win-unpacked', 'Hermes.exe')
  if (!exists(appBinary)) {
    die(`Missing unpacked app executable: ${appBinary}`)
  }

  const appMachine = readPeMachine(appBinary)
  if (appMachine !== EXPECTED_MACHINE) {
    die(
      `Unexpected unpacked app architecture: ${formatMachine(appMachine)}; ` +
        `expected ${formatMachine(EXPECTED_MACHINE)} for Node.js ${process.arch}.`
    )
  }

  const portablePath = resolvePortablePath()
  if (!portablePath) {
    die(`Missing Windows portable executable in: ${RELEASE_ROOT}`)
  }

  const portableMachine = readPeMachine(portablePath)
  if (portableMachine !== 0x014c && portableMachine !== EXPECTED_MACHINE) {
    die(
      `Unexpected portable launcher architecture: ${formatMachine(portableMachine)}; ` +
        `expected ia32 launcher or ${formatMachine(EXPECTED_MACHINE)} app architecture.`
    )
  }

  console.log('\nWindows portable validation:')
  console.log(`  portable launcher: ${portablePath}`)
  console.log(`  portable launcher architecture: ${formatMachine(portableMachine)}`)
  console.log(`  unpacked app: ${appBinary}`)
  console.log(`  unpacked app architecture: ${formatMachine(appMachine)}`)
}

validateWindowsPortable()
