// All that an asking AI ever hears: whether the hoozit went out. How the job went is for the user.
export const replies = {
  sent: 'Sent. Nothing comes back to you, so carry on.',
  notSent: "It couldn't be sent. Your user can see why in the hoozits menu.",
  unknown: 'Not sent: no hoozit with that name is switched on for you.',
  paused: 'Not sent: the user has paused hoozits.',
  tooSoon: 'Not sent: that hoozit was sent very recently.',
  busy: 'Not sent: another hoozit is still working in that folder.',
} as const
