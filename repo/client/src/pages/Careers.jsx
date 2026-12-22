import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { m as motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { ArrowUpRight, Mail } from 'lucide-react';
import SEO from '../components/ui/SEO';
import { Label } from '../components/site/Layout';
import { Button, ArrowLink } from '../components/site/Button';
import { PageField } from '../components/site/PageField';
import { CtaBand } from '../components/site/Shell';
import { ApplyDialog } from '../components/site/ApplyDialog';
import { perks as perksData, roles as rolesData } from '../data/careers';
import { SceneFilm } from '../components/site/SceneFilm';

// Prefer a match that actually carries a JD, so API roles (which may not store
// one) still fall back to the structured JD held in data/careers.js.
const getJdBySlug = (roles, role) => {
  const match = roles.find(r => (r.slug === role.slug || r.title === role.title) && r.jd);
  return match?.jd || null;
};

const JDBlock = ({ label, items }) => (
  <div>
    <p className="eyebrow text-ember-deep">{label}</p>
    <ul className="mt-3 space-y-2.5">
      {items.map((it) => (
        <li key={it} className="flex gap-3 text-[0.90625rem] leading-relaxed text-ink-soft">
          <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-ember" aria-hidden />
          {it}
        </li>
      ))}
    </ul>
  </div>
);

const Careers = () => {
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [applyJob, setApplyJob] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [expandedJD, setExpandedJD] = useState(null);

  const handleApplyClick = (job) => setApplyJob(job);
  const handleApplyDone = (jobTitle) => setAppliedJobs(prev => new Set([...prev, jobTitle]));

  useEffect(() => {
    axios.get('/api/v1/careers')
      // Roles live in Supabase, but until they are published there the site
      // falls back to the structured list in data/careers.js.
      .then(({ data }) => {
        const apiRoles = data.data || [];
        setCareers(apiRoles.length ? apiRoles : rolesData);
      })
      .catch(() => setCareers(rolesData))
      .finally(() => setLoading(false));
  }, []);

  const list = careers;
  const jdSources = [...list, ...rolesData];

  const deptCounts = list.reduce((acc, j) => {
    if (!j.department) return acc;
    acc[j.department] = (acc[j.department] || 0) + 1;
    return acc;
  }, {});
  const depts = ['All', ...Object.keys(deptCounts)];
  const filtered = list.filter(j => filter === 'All' || j.department === filter);
  const perks = perksData;

  return (
    <>
      <SEO
        title="Careers | Arinox AI"
        description="Join Arinox AI and build AI systems that run in enterprises and governments worldwide. Explore open roles in engineering, sales, research, and more."
        canonical="https://www.arinox.ai/careers"
      />
      <div className="hm-dark">

      <section className="relative overflow-hidden border-b border-line px-7 pb-12 pt-20 md:pt-28">
        <PageField shape="steps" />
        <div className="relative mx-auto max-w-[68.5rem]">
          <Label>Careers</Label>
          <h1 className="mt-5 max-w-3xl font-display text-[2.5rem] leading-[1.06] tracking-[-0.025em] md:text-[3.875rem]">
            Build systems that <span className="italic text-ember">have to work.</span>
          </h1>
          <p className="mt-6 max-w-[560px] text-lg leading-relaxed text-ink-soft">
            We are a small team of operators shipping sovereign AI into banks, hospitals, factories,
            and government networks. If production is the part you enjoy, talk to us.
          </p>
        </div>
      </section>

      {/* How we work */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-7">
          <Label>How we work</Label>
          <h2 className="mt-5 font-display text-3xl tracking-[-0.01em] md:text-[2.5rem]">What you get.</h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {perks.map(({ scene, title, desc }) => (
              <div key={title} className="hm-perk">
                <SceneFilm name={scene} />
                <h3 className="font-display text-[1.5rem] tracking-[-0.01em]">{title}</h3>
                <p className="mt-2 max-w-[46ch] text-[1rem] leading-relaxed text-ink-soft">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open roles */}
      <section id="roles" className="border-t border-line py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-7">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Label>Open roles</Label>
              <h2 className="mt-5 font-display text-3xl tracking-[-0.01em] md:text-[2.5rem]">Where you could land.</h2>
            </div>
            {!loading && filtered.length > 0 && (
              <p className="num font-mono text-[0.75rem] uppercase tracking-[0.08em] text-ink-faint">
                {filtered.length} open {filtered.length === 1 ? 'role' : 'roles'}
              </p>
            )}
          </div>

          {/* Department filters only earn their place once the list is long. */}
          {list.length >= 5 && depts.length > 1 && (
            <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter roles by department">
              {depts.map((d) => {
                const on = filter === d;
                const count = d === 'All' ? list.length : deptCounts[d];
                return (
                  <button
                    key={d}
                    role="tab"
                    aria-selected={on}
                    onClick={() => setFilter(d)}
                    className={`chip inline-flex items-center gap-2 rounded-full border px-3.5 py-2 transition-colors ${
                      on ? 'border-ember bg-ember text-void' : 'border-line text-ink-soft hover:border-ink/40 hover:text-ink'
                    }`}
                  >
                    {d}
                    <span className={`num text-[0.6875rem] ${on ? 'text-void/80' : 'text-ink-faint'}`}>{String(count).padStart(2, '0')}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-10 border-t border-ink/80">
            {loading ? (
              Array.from({ length: 2 }).map((_, i) => <div key={i} className="skeleton my-4 h-16 rounded-lg" />)
            ) : filtered.length === 0 ? (
              <div className="py-14">
                <h3 className="font-display text-xl">No open roles right now</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
                  We don&apos;t have active positions at the moment, but we&apos;re always looking for exceptional people.
                </p>
                <Link to="/get-started?start=message" className="mt-5 inline-flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ember-deep">
                  Get in touch <ArrowUpRight size={14} strokeWidth={2.2} />
                </Link>
              </div>
            ) : (
              filtered.map((job) => {
                const key = job.slug || job.title;
                const jd = getJdBySlug(jdSources, job);
                const open = expandedJD === key;
                const applied = appliedJobs.has(job.title);
                const meta = [job.department, job.location, job.type].filter(Boolean).join(', ');
                return (
                  <article key={key} className="border-b border-line">
                    <div className="flex flex-col gap-4 py-7 md:flex-row md:items-end md:justify-between md:gap-10">
                      <div className="min-w-0">
                        <h3 className="font-display text-[1.5rem] leading-tight tracking-[-0.01em] md:text-[1.875rem]">{job.title}</h3>
                        {meta && (
                          <p className="mt-2.5 font-mono text-[0.71875rem] uppercase tracking-[0.1em] text-ink-faint">{meta}</p>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-x-8">
                        {jd && (
                          <button
                            type="button"
                            onClick={() => setExpandedJD(open ? null : key)}
                            aria-expanded={open}
                            aria-controls={`jd-${key}`}
                            className="inline-flex min-h-[44px] items-center font-mono text-[0.75rem] uppercase tracking-[0.08em] text-ink-soft transition-colors hover:text-ink"
                          >
                            {open ? 'Hide role −' : 'View role +'}
                          </button>
                        )}
                        {applied ? (
                          <span className="inline-flex min-h-[44px] items-center font-mono text-[0.75rem] uppercase tracking-[0.08em] text-ink-faint">
                            Applied
                          </span>
                        ) : (
                          <ArrowLink onClick={() => handleApplyClick(job)}>Apply</ArrowLink>
                        )}
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {open && jd && (
                        <motion.div
                          id={`jd-${key}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pb-9 pt-1">
                            {jd.tagline && (
                              <p className="max-w-3xl text-[0.96875rem] leading-relaxed text-ink">{jd.tagline}</p>
                            )}

                            <div className="mt-8 grid gap-x-14 gap-y-8 md:grid-cols-2">
                              {jd.responsibilities?.length > 0 && (
                                <JDBlock label={jd.responsibilitiesLabel || "What you'll do"} items={jd.responsibilities} />
                              )}
                              {jd.fit?.length > 0 && (
                                <JDBlock label={jd.fitLabel || "You'd be a great fit if you…"} items={jd.fit} />
                              )}
                            </div>

                            {jd.bring?.length > 0 && (
                              <p className="mt-8 max-w-3xl text-[0.90625rem] leading-relaxed text-ink-soft">
                                {jd.bringLabel}{' '}
                                <b className="font-medium text-ink">{jd.bring.join(' · ')}</b>
                              </p>
                            )}

                            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                              {!applied && (
                                <Button onClick={() => handleApplyClick(job)} variant="ember" size="sm">
                                  Apply for this role <ArrowUpRight size={14} strokeWidth={2.2} />
                                </Button>
                              )}
                              {jd.closing && (
                                <p className="max-w-xl text-[0.8125rem] leading-relaxed text-ink-faint">{jd.closing}</p>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                );
              })
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button href="mailto:assist@arinox.ai" variant="ghost">
              <Mail size={17} strokeWidth={2.2} />
              assist@arinox.ai
            </Button>
            <span className="text-sm text-ink-faint">No matching role? Send your work anyway.</span>
          </div>
        </div>
      </section>
      </div>

      <CtaBand
        quiet
        title="Not looking for a job, but need the work done?"
        offer={
          <>
            We deploy sovereign AI for enterprises and governments.{' '}
            <b className="font-medium text-ink">Start with a discovery session.</b>
          </>
        }
      />

      {applyJob && (
        <ApplyDialog job={applyJob} onClose={() => setApplyJob(null)} onDone={handleApplyDone} />
      )}
    </>
  );
};

export default Careers;
