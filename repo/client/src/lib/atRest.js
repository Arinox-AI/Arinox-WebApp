/* Runs heavy little jobs (starting a film) one at a time, and only while the
   page is not being scrolled, so none of them can make a scroll stutter.
   Returns a function that cancels the job. */
const jobs = []
let timer = 0
let moved = -1e4
let listening = false

const next = () => {
  timer = 0
  if (!jobs.length) return
  const wait = moved + 160 - performance.now()
  if (wait > 0) { timer = setTimeout(next, wait); return }
  jobs.shift()()
  timer = setTimeout(next, 90)
}

export function atRest(job) {
  if (!listening) {
    listening = true
    window.addEventListener('scroll', () => { moved = performance.now() }, { passive: true })
  }
  jobs.push(job)
  if (!timer) timer = setTimeout(next, 0)
  return () => { const i = jobs.indexOf(job); if (i >= 0) jobs.splice(i, 1) }
}
