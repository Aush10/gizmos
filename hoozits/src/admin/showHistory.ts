// The last ten hoozits sent and how each one went. Only the user sees this.
import { isRunning, recentJobs } from '../jostler/job.ts'

export function showHistory(): void {
  const jobs = recentJobs(10)
  if (!jobs.length) console.log('Nothing has been sent yet.')
  for (const job of jobs) {
    const answer = job.answer ?? (isRunning(job) ? 'still working' : 'stopped before it answered')
    console.log(`\n${new Date(job.startedAt).toLocaleString()}  ${job.asker} sent ${job.hoozit}`)
    console.log(`  ${answer}`)
    if (job.details) console.log(printable(job.details).split('\n').map(line => `  | ${line}`).join('\n'))
  }
}

/** Another AI wrote the details, so codes that could redraw the screen are taken out. */
export function printable(text: string): string {
  return text.replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ' ')
}
