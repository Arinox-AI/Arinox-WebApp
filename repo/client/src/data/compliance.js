/* Compliance & certifications, as confirmed by the team (2026-12-11).
   - Platform (software): the security and data-protection marks.
     Shown on the home page.
   - CommandCore (hardware): FCC, CE and UL cover the electronics; ISO 9001
     covers how it is built. Shown on the CommandCore page.
   Each mark carries the designation the team gave it - keep them exact.
   ISO 27001 is "Compliant", not certified: never upgrade the label without
   the certificate. HIPAA lost its "(on-prem)" note at the team's request (2026-12-22). */

export const softwareCompliance = [
  { k: 'CERT-In',   v: 'Certified' },
  { k: 'GDPR',      v: 'Ready' },
  { k: 'HIPAA',     v: 'Compliant' },
  { k: 'ISO 27001', v: 'Compliant' },
]

export const hardwareCompliance = [
  { k: 'FCC',       v: 'Certified' },
  { k: 'CE',        v: 'Certified' },
  { k: 'UL',        v: 'Certified' },
  { k: 'ISO 9001',  v: 'Certified' },
]

export const softwareGroup = {
  key: 'software',
  label: 'Platform',
  sub: 'Software',
  items: softwareCompliance,
}

export const hardwareGroup = {
  key: 'hardware',
  label: 'CommandCore',
  sub: 'Hardware',
  items: hardwareCompliance,
}

export const complianceGroups = [softwareGroup, hardwareGroup]
