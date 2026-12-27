// What hoozits itself can say to an asking AI. Everything else it says is a canned answer.
export const replies = {
  broken: 'That hoozit is broken. Your user has the details.',
  unknown: 'There is no hoozit with that name switched on for you.',
  paused: 'Hoozits is paused by the user.',
  tooSoon: 'That hoozit was used very recently. Try again later.',
  busy: 'Another hoozit is still working in that folder. Try again later.',
  running: 'Still working. Check again in a little while.',
  noTicket: 'There is no job with that ticket.',
} as const
