// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const REPO = 'parlr/ecriture-cursive'

interface Pull {
  number: number
  head: { ref: string; repo: { full_name: string } }
}

describe('preview-name.sh', () => {
  const previewName = (number: number, branch: string) =>
    execFileSync('scripts/preview-name.sh', [String(number), branch], { encoding: 'utf8' }).trim()

  it.each([
    [39, 'feat/joined-toggle-buttons', '39-feat-joined-toggle-buttons'],
    [40, 'Fix/Big_Font--v1.2', '40-fix-big-font-v1-2'],
    [41, 'feat/écriture/', '41-feat-criture'],
    [42, 'x$(id)&"y"', '42-x-id-y'],
    [43, '字体', '43'],
  ])('names the preview of #%i, branch %s: %s', (number, branch, name) => {
    expect(previewName(number, branch)).toBe(name)
  })
})

describe('assemble-site.sh', () => {
  let folder: string
  beforeEach(() => (folder = mkdtempSync(join(tmpdir(), 'site-'))))
  afterEach(() => rmSync(folder, { recursive: true }))

  /** Runs the script with a fake `gh` that knows these open pull requests and built artifacts. */
  function assemble({ pulls, artifacts }: { pulls: Pull[]; artifacts: string[] }) {
    const builds = artifacts.map((name, id) => ({
      name,
      expired: false,
      created_at: '2026-12-27',
      workflow_run: { id, head_sha: `sha-${name}`, head_branch: 'main', repository_id: 1, head_repository_id: 1 },
    }))
    writeFileSync(join(folder, 'pulls.json'), JSON.stringify(pulls))
    writeFileSync(join(folder, 'builds.json'), JSON.stringify(builds))
    writeFileSync(
      join(folder, 'gh'),
      `#!/usr/bin/env bash
here=$(dirname "$0")
case "$*" in
  *actions/artifacts*)
    [[ "$*" =~ name=([^ ]+) ]]
    jq --arg name "\${BASH_REMATCH[1]}" '{artifacts: map(select(.name == $name))}' "$here/builds.json" ;;
  *pulls*) cat "$here/pulls.json" ;;
  "run download"*)
    while [ $# -gt 0 ]; do case $1 in --name) name=$2 ;; --dir) dir=$2 ;; esac; shift; done
    mkdir -p "$dir" && echo "$name" > "$dir/index.html" ;;
esac
`,
    )
    chmodSync(join(folder, 'gh'), 0o755)
    const site = join(folder, 'site')
    const previews = join(folder, 'previews.tsv')
    execFileSync(resolve('scripts/assemble-site.sh'), [site, previews], {
      env: { ...process.env, PATH: `${folder}:${process.env.PATH}`, GITHUB_REPOSITORY: REPO },
    })
    const page = (path: string) => join(site, path, 'index.html')
    return {
      served: (path: string) => (existsSync(page(path)) ? readFileSync(page(path), 'utf8').trim() : null),
      previews: readFileSync(previews, 'utf8'),
    }
  }

  const pull = (number: number, ref: string, repo = REPO): Pull => ({ number, head: { ref, repo: { full_name: repo } } })

  it('serves main at the root and each open pull request under /preview/', () => {
    const site = assemble({
      pulls: [pull(39, 'feat/joined-buttons'), pull(41, 'fix/joined-buttons')],
      artifacts: ['site', 'site-39-feat-joined-buttons', 'site-41-fix-joined-buttons'],
    })
    expect(site.served('.')).toBe('site')
    expect(site.served('preview/39-feat-joined-buttons')).toBe('site-39-feat-joined-buttons')
    expect(site.served('preview/41-fix-joined-buttons')).toBe('site-41-fix-joined-buttons')
    expect(site.previews).toBe(
      'preview/39-feat-joined-buttons\tsha-site-39-feat-joined-buttons\n' +
        'preview/41-fix-joined-buttons\tsha-site-41-fix-joined-buttons\n',
    )
  })

  it('skips a pull request built for its old address, and forks', () => {
    const site = assemble({
      pulls: [pull(39, 'feat/a'), pull(40, 'feat/b', 'someone/fork')],
      artifacts: ['site', 'site-pr-39', 'site-40-feat-b'],
    })
    expect(site.previews).toBe('')
  })
})
