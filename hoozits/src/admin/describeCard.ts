// Shows a card in full, so that nothing about it is approved unseen.
import type { ReadyCard } from '../cards/approvals.ts'

export function describeCard({ card, folder, answers }: ReadyCard): string {
  return [
    `Name:         ${card.name}`,
    `What for:     ${card.purpose}`,
    `Who can send: ${card.askers.join(', ')}`,
    `Who gets it:  ${card.receiver}, in ${folder}`,
    `Allowed to:   look at files, not change them`,
    `At most:      once every ${card.minutesBetween} minute(s)`,
    '',
    'The exact words:',
    ...card.words.split('\n').map(line => `  | ${line}`),
    '',
    'How it can end (only you see this):',
    ...Object.entries(answers).map(([name, words]) => `  ${name}: ${words}`),
  ].join('\n')
}
