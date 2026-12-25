import { readFileAsText } from '../../services/file-transfer'
import type { Result } from '../../services/results'
import {
  MAX_LANES_EXPORT_BYTES,
  type LanesExportFile,
  type LanesExportRules,
} from './lanes-export-format'
import { parseLanesExport } from './parse-lanes-export'

/**
 * Reads a picked file and checks it is a Lanes export. A file over the size limit, or one the
 * browser cannot read, counts as "not a Lanes export"; a too-big file is never read.
 */
export async function readPickedLanesExport(
  picked: Blob,
  rules: LanesExportRules,
): Promise<Result<LanesExportFile>> {
  const tooBig = picked.size > MAX_LANES_EXPORT_BYTES
  const text = tooBig ? '' : await readFileAsText(picked).catch(() => '')
  return parseLanesExport(text, rules)
}
