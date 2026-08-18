// Shared journal vocabulary for emotions and mood scale.

export const EMOTIONS = [
  'Disciplined',
  'Confident',
  'Neutral',
  'FOMO',
  'Fear',
  'Greed',
  'Revenge',
  'Overconfident',
]

export const MOODS = [
  { value: 1, emoji: '😖', label: 'Awful' },
  { value: 2, emoji: '😕', label: 'Poor' },
  { value: 3, emoji: '😐', label: 'Neutral' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😄', label: 'Great' },
]

export function moodEmoji(value) {
  const m = MOODS.find((x) => x.value === Number(value))
  return m ? m.emoji : ''
}
