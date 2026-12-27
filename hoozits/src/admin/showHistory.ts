// The last ten times a hoozit was asked for, with the details that the asking AI never saw.
import { isRunning, recentJobs } from '../jostler/job.ts'

export function showHistory(): void {
  const jobs = recentJobs(10)
  if (!jobs.length) console.log('Nothing has been asked for yet.')
  for (const job of jobs) {
    const reply = job.reply ?? (isRunning(job) ? 'still working' : 'stopped before it answered')
    console.log(`\n${new Date(job.startedAt).toLocaleString()}  ${job.asker} asked for ${job.hoozit}`)
    console.log(`  Told ${job.asker}: ${reply}`)
    if (job.details) console.log(printable(job.details).split('\n').map(line => `  | ${line}`).join('\n'))
  }
}

/** Another AI wrote the details, so codes that could redraw the screen are taken out. */
export function printable(text: string): string {
  return text.replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ' ')
}
