import { m as motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import SEO from '../components/ui/SEO';

const Section = ({ title, children }) => (
  <div className="mb-12">
    <h2 className="mb-4 border-b border-line pb-2.5 font-display text-[1.25rem] tracking-[-0.015em] text-ink">{title}</h2>
    <div className="space-y-3 text-[0.90625rem] leading-relaxed text-ink-soft">{children}</div>
  </div>
);

const Privacy = () => (
  <>
    <SEO
      title="Privacy Policy | Arinox AI"
      description="How Arinox AI collects, uses, and protects your personal information."
      canonical="https://www.arinox.ai/privacy"
      noindex
    />
    <div className="hm-dark hm-read">

    <section className="relative overflow-hidden border-b border-line px-7 pb-20 pt-20 md:pt-28">
      <div className="relative mx-auto max-w-3xl">

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="eyebrow mb-3 text-ember-deep">Legal</p>
          <h1 className="mb-3 font-display text-[2.5rem] leading-[1.06] tracking-[-0.025em] text-ink md:text-[3.875rem]">Privacy Policy</h1>
          <p className="mb-4 font-mono text-[0.71875rem] uppercase tracking-[0.1em] text-ink-faint">Effective 1 January 2025 &nbsp;·&nbsp; Last updated 22 December 2026</p>
          <p className="mb-10 text-[0.96875rem] leading-relaxed text-ink-soft">
            This Privacy Policy describes how Adisen Tech Private Limited ("Arinox AI", "we", "our", or "us"),
            registered in Bengaluru, India, collects, uses, and protects information when you visit
            <strong className="text-ink"> www.arinox.ai</strong> or engage with our services.
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>

          <Section title="1. Information We Collect">
            <p><strong className="text-ink">A. Information you provide directly</strong></p>
            <ul className="list-disc list-outside space-y-1 pl-5">
              <li><strong className="text-ink">Contact &amp; enquiry forms:</strong> Name, email address, company name, phone number (optional), the subject you select, and the message you write to us</li>
              <li><strong className="text-ink">AI roadmap answers:</strong> If you complete our roadmap questions, your answers about your business, such as company size, type and sector, the AI tools you use, your use cases and your timeline</li>
              <li><strong className="text-ink">Call bookings:</strong> Name, email address, company and phone number (optional), topic, notes, time zone, the time you choose, and the email addresses of any guests you add. Please add guests only if they are happy for you to share their address</li>
              <li><strong className="text-ink">Where your enquiry came from:</strong> When you send an enquiry, we store with it the page you sent it from, the site that referred you, and any campaign tags or Google ad click ID in the link you followed</li>
              <li><strong className="text-ink">Career applications:</strong> Name, email address, phone number, LinkedIn profile, the role you apply for, your cover note, and the CV or résumé you upload</li>
            </ul>

            <p className="pt-1"><strong className="text-ink">B. Data collected automatically when you visit our website</strong></p>
            <ul className="list-disc list-outside space-y-1 pl-5">
              <li><strong className="text-ink">Device and browser information:</strong> Browser, operating system and device type, derived from the request our analytics provider receives</li>
              <li><strong className="text-ink">Network information:</strong> Your IP address, held briefly in memory to rate-limit abuse and used to derive aggregate country or region. We do not write the address itself to our databases. Where a form uses the Cloudflare Turnstile spam check, Cloudflare also receives it</li>
              <li><strong className="text-ink">Page views:</strong> Which pages are visited, and the referring page or search query that brought you here</li>
            </ul>

            <p className="pt-1"><strong className="text-ink">C. Cookies and tracking technologies</strong></p>
            <p>Before you make a choice, we set only one necessary first-party cookie (<code>arinox_consent</code>, which records your choice) and use a few small session-storage items that are cleared when you close the tab. They remember where you came from, so that an enquiry carries its source, your roadmap answers and whether you have sent them, and whether a page had to reload after an update. Optional analytics and longer storage start only after you consent.</p>
            <p><strong className="text-ink">Analytics (optional, with your consent):</strong> we use Microsoft Clarity to record how visitors use our pages, as session recordings and heatmaps, so we can see where the site is confusing. Clarity gives your browser a random ID. Clarity is loaded only after you accept analytics. Microsoft acts as our processor, and the data may be processed outside India. Clarity masks form input by default.</p>
            <p><strong className="text-ink">Google Analytics (optional, with your consent):</strong> we use Google Analytics, provided by Google LLC and loaded through Google Tag Manager, to count visits and page views and see where visitors come from. It is loaded only after you accept analytics, and advertising storage, ad personalisation and ad user data are always set to denied. Google acts as our processor and handles IP addresses under its own policies (Google Analytics 4 does not log or store IP addresses); the data may be processed outside India. See <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-ember-deep underline underline-offset-2 hover:text-ink">Google’s privacy policy</a>; you can also opt out on every site with the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="text-ember-deep underline underline-offset-2 hover:text-ink">Google Analytics opt-out add-on</a>.</p>
            <p><strong className="text-ink">Functional (optional, with your consent):</strong> if you allow it, your in-progress roadmap answers are kept in this browser for 30 days. Otherwise they last only for the current tab session.</p>
            <p>We also use Vercel Web Analytics to count page views and steps such as opening or sending a form. It sets no cookies, and we do not send it your name, contact details or enquiry number.</p>
            <p><strong className="text-ink">Video:</strong> our product film is hosted on YouTube and loads only when you press play. Google then receives your IP address and may store data under its own policy.</p>
            <p><strong className="text-ink">Site health:</strong> when a page breaks, your browser tells our own server what went wrong, on which page and in which browser. It also reports when our security rules block a file from loading. When you leave a page it also sends how fast that page loaded and responded. This uses no cookies, and we store no IP address or identifier with it.</p>
            <p>You can change or withdraw your choices at any time with "Cookie settings" in the site footer. Withdrawing analytics stops Clarity and Google Analytics and removes their cookies from this site. If your browser sends a Global Privacy Control signal and you have not chosen, we treat it as "Reject all"; you can still opt in through Cookie settings. As proof of consent we keep a record of each choice (policy version, choices, time, user agent and a one-way hash of your IP address, never the address itself) and delete it after 13 months. The full list of cookies and storage is in our <Link to="/cookies" className="text-ember-deep underline underline-offset-2 hover:text-ink">Cookie Policy</Link>.</p>

            <p className="pt-1"><strong className="text-ink">D. What we do NOT collect</strong></p>
            <p>We do not collect, process, or store any data processed by CommandCore™ or other on-premises AI deployments. Our sovereign AI platform operates entirely within your own infrastructure. Your operational data, AI prompts, model outputs, and business data never reach our systems or servers.</p>
            <p>Apart from the consent-gated Microsoft Clarity recordings described above, we use no other session recording tools. Clarity masks what you type into forms by default.</p>
          </Section>

          <Section title="2. How We Use Your Information">
            <p>We use the information we collect to:</p>
            <ul className="list-disc list-outside space-y-1 pl-5">
              <li>Respond to your enquiries, prepare your roadmap, arrange the calls you book and provide the services you request</li>
              <li>Assess and manage the job applications you submit through our Careers page</li>
              <li>Improve our website and understand how visitors engage with our content</li>
              <li>Comply with legal obligations under Indian law, including the Information Technology Act 2000 and the Digital Personal Data Protection Act 2023 (DPDP Act)</li>
              <li>Detect and prevent fraud, abuse, and security incidents</li>
            </ul>
            <p>We do not sell, rent, or trade your personal data to third parties for marketing purposes.</p>
            <p>Where you submit a form on this site, the notice beside it records your consent to the processing described in this policy. You can withdraw that consent at any time by contacting our grievance officer.</p>
          </Section>

          <Section title="3. Legal Basis for Processing">
            <p>We process your personal data on the following bases under the DPDP Act 2023 and applicable Indian law:</p>
            <ul className="list-disc list-outside space-y-1 pl-5">
              <li><strong className="text-ink">Consent:</strong> Where you submit an enquiry or apply for a role</li>
              <li><strong className="text-ink">Legitimate uses:</strong> Recruitment, where the DPDP Act permits processing for employment purposes</li>
              <li><strong className="text-ink">Legal obligation:</strong> Where processing is required to comply with applicable Indian law</li>
            </ul>
          </Section>

          <Section title="4. Data Sharing and Third Parties">
            <p>We share your personal data only in the following limited circumstances:</p>
            <ul className="list-disc list-outside space-y-1 pl-5">
              <li><strong className="text-ink">Hosting and storage:</strong> Vercel Inc. hosts the website and its serverless functions. Supabase stores our database records and files, including enquiries, bookings, job applications and uploaded résumés</li>
              <li><strong className="text-ink">Email delivery:</strong> Our email provider transmits the messages you send us, our replies, and job applications with their attachments</li>
              <li><strong className="text-ink">Call bookings:</strong> Google Calendar holds the booking, including your contact details, your notes and any guests, and may send the invitation</li>
              <li><strong className="text-ink">Spam protection and video:</strong> Cloudflare, where a form uses its Turnstile check, and YouTube (Google), if you play our film</li>
              <li><strong className="text-ink">Analytics and fonts:</strong> Vercel Web Analytics provides cookieless traffic statistics. With your consent, Microsoft Clarity (Microsoft Corporation) provides session recordings and heatmaps, and Google Analytics (Google LLC, via Google Tag Manager) measures visits and page views. Typefaces are served from our own domain, so no font provider receives your IP address</li>
              <li><strong className="text-ink">Legal requirements:</strong> Where required by Indian law, court order, or government authority</li>
            </ul>
            <p>Some of these providers process data outside India.</p>
          </Section>

          <Section title="5. Data Retention">
            <p>We keep personal data only while it is needed for the purpose it was collected for, or for as long as the law requires.</p>
            <ul className="list-disc list-outside space-y-1 pl-5">
              <li>Enquiries, roadmap answers and call bookings: kept as a record of our conversation with you, until you ask us to delete them</li>
              <li>Job applications and résumés: kept while your application is being considered, then deleted</li>
              <li>Server and function logs: retained briefly by our hosting provider for operational purposes</li>
              <li>Cookie-consent records: 13 months, then deleted automatically</li>
              <li>Site health reports (errors and page speed): 90 days, then deleted automatically</li>
              <li>Analytics data: cookieless traffic statistics are held by Vercel; Clarity recordings and Google Analytics data (only with consent) are retained by Microsoft and Google under their own retention settings</li>
            </ul>
            <p>You can ask us to delete your data at any time, and we will, unless we are required by law to keep it.</p>
          </Section>

          <Section title="6. Your Rights">
            <p>Under the DPDP Act 2023 and applicable Indian law, you have the right to:</p>
            <ul className="list-disc list-outside space-y-1 pl-5">
              <li><strong className="text-ink">Access:</strong> Request a copy of the personal data we hold about you</li>
              <li><strong className="text-ink">Correction:</strong> Request that inaccurate or incomplete data be corrected</li>
              <li><strong className="text-ink">Erasure:</strong> Request deletion of your personal data where there is no legitimate reason for continued processing</li>
              <li><strong className="text-ink">Withdraw consent:</strong> Where processing is based on consent, withdraw it at any time without affecting the lawfulness of prior processing</li>
              <li><strong className="text-ink">Grievance redressal:</strong> Lodge a complaint with our grievance officer or the Data Protection Board of India</li>
            </ul>
            <p>To exercise any of these rights, contact our grievance officer at <a href="mailto:assist@arinox.ai" className="text-ember-deep underline underline-offset-2 hover:text-ink">assist@arinox.ai</a>. We will respond within 30 days.</p>
          </Section>

          <Section title="7. Security">
            <p>We protect your personal data with TLS encryption in transit and access controls on the systems that hold it.</p>
            <p>No method of transmission over the internet is 100% secure. If you believe your data has been compromised, contact us immediately at <a href="mailto:assist@arinox.ai" className="text-ember-deep underline underline-offset-2 hover:text-ink">assist@arinox.ai</a>.</p>
          </Section>

          <Section title="8. Children's Privacy">
            <p>Our website and services are not directed at individuals under the age of 18. We do not knowingly collect personal data from minors. If you become aware that a minor has provided us with personal data, please contact us so we can delete it.</p>
          </Section>

          <Section title="9. Changes to This Policy">
            <p>We may update this Privacy Policy from time to time. When we make material changes, we will update the "Last updated" date at the top of this page. We encourage you to review this policy periodically. Where a change needs your consent, we will ask for it.</p>
          </Section>

          <Section title="10. Contact Us">
            <p>For privacy-related enquiries, requests, or complaints:</p>
            <div className="card-light mt-2 space-y-1 p-5">
              <p><strong className="text-ink">Data protection / grievance officer</strong></p>
              <p>Adisen Tech Private Limited (Arinox AI)</p>
              <p>Bengaluru, Karnataka, India</p>
              <p>Email: <a href="mailto:assist@arinox.ai" className="text-ember-deep underline underline-offset-2 hover:text-ink">assist@arinox.ai</a></p>
            </div>
          </Section>

        </motion.div>
      </div>
    </section>
    </div>
  </>
);

export default Privacy;
