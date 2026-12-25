// @vitest-environment node
import type { PluginOption, UserConfig } from 'vite'
import { describe, expect, it } from 'vitest'
import viteConfigExport from '../vite.config'

// The config may be an object, a function of the env, or a promise of either.
async function resolveViteConfig(): Promise<UserConfig> {
  const exported: unknown = viteConfigExport
  const config =
    typeof exported === 'function'
      ? await (exported as (env: object) => unknown)({ command: 'build', mode: 'production' })
      : await exported
  return config as UserConfig
}

// Plugins may be nested arrays, promises or falsy entries.
async function collectPluginNames(options: PluginOption[]): Promise<string[]> {
  const names: string[] = []
  for (const option of options) {
    const resolved = await option
    if (Array.isArray(resolved)) names.push(...(await collectPluginNames(resolved)))
    else if (resolved && typeof resolved === 'object' && 'name' in resolved)
      names.push(resolved.name)
  }
  return names
}

describe('vite.config.ts', () => {
  it('test_AC_2_registers_the_public_files_build_guard', async () => {
    const config = await resolveViteConfig()
    const pluginNames = await collectPluginNames(config.plugins ?? [])

    expect(pluginNames).toContain('lanes:guard-public-files')
  })
})
