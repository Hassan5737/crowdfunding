import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const artifactPath = resolve(projectRoot, '../out/CrowdFund.sol/CrowdFund.json')
const targetPath = resolve(projectRoot, 'src/lib/abi/crowdfund.ts')

const artifact = JSON.parse(await readFile(artifactPath, 'utf8'))

if (!artifact.abi || !Array.isArray(artifact.abi)) {
  throw new Error(`No ABI found in ${artifactPath}. Run forge build first.`)
}

const output = `// Generated from out/CrowdFund.sol/CrowdFund.json by scripts/generate-abi.mjs.
// Run \`npm run abi\` after rebuilding the contract.

export const crowdFundAbi = ${JSON.stringify(artifact.abi, null, 2)} as const
`

await mkdir(dirname(targetPath), { recursive: true })
await writeFile(targetPath, output, 'utf8')

console.log(`Wrote ${artifact.abi.length} ABI entries to src/lib/abi/crowdfund.ts`)
