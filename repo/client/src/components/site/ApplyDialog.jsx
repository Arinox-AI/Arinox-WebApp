import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { X } from 'lucide-react'
import { Button } from './Button'
import { ContactFields, errorCls, labelCls } from './ContactFields'
import HumanCheck from './HumanCheck'

const FIELDS = [
  { name: 'fullName', label: 'Full name', autoComplete: 'name', required: true, maxLength: 120 },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true },
  { name: 'phone', label: 'Phone (optional)', type: 'tel', autoComplete: 'tel', maxLength: 40 },
  { name: 'linkedIn', label: 'LinkedIn or portfolio link (optional)', autoComplete: 'url', inputMode: 'url', maxLength: 300 },
  { name: 'coverNote', label: 'Anything we should know? (optional)', type: 'textarea', rows: 3 },
]
const FILE_NAME = /\.(pdf|docx?)$/i // the same rule as the server's

const check = ({ fullName = '', email = '' }) => {
  const e = {}
  if (!fullName.trim()) e.fullName = 'Enter your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Enter an email address like name@example.com.'
  return e
}

/* The job application, in a native <dialog>: the browser keeps the keyboard inside,
   makes the page behind inert, closes on Escape and gives focus back to the Apply
   button. Messages sit inside it, because a toast would open behind it. */
export function ApplyDialog({ job, onClose, onDone }) {
  const ref = useRef(null)
  const inputs = useRef({})
  const file = useRef(null)
  const thanks = useRef(null)
  const id = useId()
  const [values, setValues] = useState({})
  const [errors, setErrors] = useState({})
  const [resume, setResume] = useState(null)
  const [token, setToken] = useState(null)
  const [state, setState] = useState('ready') // ready, sending, done

  useEffect(() => {
    const el = ref.current
    const opener = document.activeElement
    if (typeof el.showModal === 'function') { if (!el.open) el.showModal() } else el.setAttribute('open', '') // jsdom, very old browsers
    inputs.current.fullName?.focus()
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = before
      if (typeof el.close === 'function' && el.open) el.close()
      if (opener?.isConnected) opener.focus?.()
    }
  }, [])
  useEffect(() => { if (state === 'done') thanks.current?.focus() }, [state])

  const close = () => {
    if (state === 'done') onDone(job.title)
    onClose()
  }
  const change = (e) => {
    const { name, value } = e.target
    setValues((v) => ({ ...v, [name]: value }))
    if (errors[name]) setErrors((all) => ({ ...all, [name]: undefined }))
  }
  const pick = (e) => {
    const chosen = e.target.files[0]
    e.target.value = '' // so the same file can be chosen again
    if (!chosen) return
    const wrong = !FILE_NAME.test(chosen.name) ? 'Choose a PDF, DOC or DOCX file.' : chosen.size > 5 * 1024 * 1024 ? 'Choose a file smaller than 5 MB.' : undefined
    setErrors((all) => ({ ...all, resume: wrong }))
    if (!wrong) setResume(chosen)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (state === 'sending') return
    const wrong = check(values)
    setErrors(wrong)
    const firstWrong = FIELDS.find((f) => wrong[f.name])
    if (firstWrong) { inputs.current[firstWrong.name]?.focus(); return }
    setState('sending')
    try {
      const data = new FormData()
      FIELDS.forEach((f) => data.append(f.name, (values[f.name] || '').trim()))
      data.append('role', job.title)
      data.append('department', job.department || '')
      // Honeypot and human check (see utils/humans.js on the server)
      data.append('website', values.website || '')
      data.append('turnstileToken', token || '')
      if (resume) data.append('resume', resume)
      await axios.post('/api/v1/careers/apply', data, { headers: { 'Content-Type': 'multipart/form-data' } })
      setState('done')
    } catch (err) {
      setErrors({ form: err.response?.data?.message || 'Your application was not sent. Check your connection and try again.' })
      setState('ready')
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      onCancel={(e) => { if (e.target === ref.current) { e.preventDefault(); close() } }}
      onMouseDown={(e) => { if (e.target === ref.current) close() }}
      className="hm-dark apply"
    >
      <div className="apply__in">
        <button type="button" className="apply__close" aria-label="Close" onClick={close}><X size={20} strokeWidth={1.8} aria-hidden /></button>
        {state === 'done' ? (
          <div className="py-8 text-center" role="status">
            <h2 id={`${id}-title`} ref={thanks} tabIndex={-1} className="font-display text-2xl tracking-[-0.01em] outline-none">Application received</h2>
            <p className="mt-3 text-base text-ink-soft">We&apos;ll review your profile and be in touch within 5 business days.</p>
            <Button variant="ember" className="mt-8" onClick={close}>Close</Button>
          </div>
        ) : (
          <>
            <h2 id={`${id}-title`} className="pr-12 font-display text-2xl tracking-[-0.01em]">Apply for {job.title}</h2>
            {job.department && <p className="mt-2 text-ink-soft">{job.department}</p>}
            <form onSubmit={submit} noValidate className="mt-6">
              <ContactFields fields={FIELDS} values={values} onChange={change} errors={errors} inputRef={(name, el) => { inputs.current[name] = el }} />
              {/* Honeypot: bots fill every field, people never see this one. */}
              <input type="text" name="website" value={values.website || ''} onChange={change} autoComplete="off" tabIndex={-1} aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 opacity-0" />
              <div className="mt-6">
                <span className={labelCls} id={`${id}-file`}>Résumé (optional)</span>
                <input ref={file} type="file" accept=".pdf,.doc,.docx" onChange={pick} className="hidden" tabIndex={-1} aria-hidden="true" />
                <button type="button" className="apply__file" aria-describedby={`${id}-file ${id}-hint`} onClick={() => file.current.click()}>
                  {resume ? `${resume.name} (change)` : 'Choose a file'}
                </button>
                <span id={`${id}-hint`} className="mt-2 block text-sm text-ink-faint">PDF, DOC or DOCX, up to 5 MB</span>
                {errors.resume && <span role="alert" className={errorCls}>{errors.resume}</span>}
              </div>
              <HumanCheck onToken={setToken} />
              {errors.form && <p role="alert" className="mt-6 text-base text-ember-deep">{errors.form}</p>}
              <Button type="submit" variant="ember" disabled={state === 'sending'} className="mt-6 w-full">
                {state === 'sending' ? 'Sending…' : 'Submit application'}
              </Button>
              <p className="mt-4 text-sm leading-relaxed text-ink-faint">
                Your details and résumé are used only to assess this application, and are handled under our{' '}
                <Link to="/privacy" className="text-ember-deep underline underline-offset-2 hover:text-ink">Privacy Policy</Link>.
              </p>
            </form>
          </>
        )}
      </div>
    </dialog>
  )
}
