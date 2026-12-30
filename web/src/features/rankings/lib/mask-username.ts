/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
const FIXED_MASK = '***'

function maskSegment(rawSegment: string): string {
  const chars = [...rawSegment.trim()]
  if (chars.length <= 1) {
    return `✦${FIXED_MASK}`
  }
  if (chars.length <= 3) {
    return `${chars[0]}${FIXED_MASK}`
  }
  return `${chars[0]}${FIXED_MASK}${chars.at(-1) ?? ''}`
}

/**
 * Irreversibly masks a username for public leaderboard display:
 * - Uses Unicode code-point spread (`[...str]`) so CJK and emoji never split.
 * - Fixed `***` mask hides the true character length of the account name.
 * - 1-char names hide all characters (`✦***`); 2-3 char names expose only the
 *   first character (`林***`); 4+ char names expose only first and last
 *   characters (`疑***猫`, `f***a`).
 * - Emails mask both local handle and domain host (`v***l@p***.me`).
 * - Phone-like numeric handles mask middle digits (`13****88`).
 */
export function maskLeaderboardUsername(
  rawName: string | null | undefined
): string {
  const trimmed = (rawName ?? '').trim()
  if (!trimmed) {
    return `隐${FIXED_MASK}客`
  }

  const atIndex = trimmed.indexOf('@')
  if (atIndex > 0 && atIndex < trimmed.length - 1) {
    const localPart = trimmed.slice(0, atIndex)
    const domainPart = trimmed.slice(atIndex + 1)
    const dotIndex = domainPart.lastIndexOf('.')
    const maskedLocal = maskSegment(localPart)
    if (dotIndex > 0 && dotIndex < domainPart.length - 1) {
      const hostName = domainPart.slice(0, dotIndex)
      const hostFirst = [...hostName][0] ?? '*'
      const tld = domainPart.slice(dotIndex)
      return `${maskedLocal}@${hostFirst}${FIXED_MASK}${tld}`
    }
    const domainFirst = [...domainPart][0] ?? '*'
    return `${maskedLocal}@${domainFirst}${FIXED_MASK}`
  }

  const compactDigits = trimmed.replaceAll(/[\s\-+]/g, '')
  if (/^\d{7,}$/.test(compactDigits)) {
    const digits = [...compactDigits]
    return `${digits[0]}${digits[1]}****${digits.at(-2) ?? '*'}${digits.at(-1) ?? '*'}`
  }

  return maskSegment(trimmed)
}

export function getMaskedAvatarGlyph(maskedName: string): string {
  const first = [...maskedName.trim()][0]
  if (!first || first === '*' || first === '✦') {
    return '墨'
  }
  return first.toUpperCase()
}
