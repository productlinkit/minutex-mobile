// Legal copy for Minutex. Terms & Conditions and the Privacy Policy are two
// separate documents; both are reachable from the login screen footer and from
// the AI consent dialog.

export type LegalDocId = 'terms' | 'privacy';

export interface LegalSection {
  title: string;
  body?: string;
  bullets?: string[];
}

export interface LegalDoc {
  id: LegalDocId;
  title: string;
  subtitle: string;
  updated: string;
  highlight: string;
  sections: LegalSection[];
}

export const LEGAL_UPDATED = '15 October 2026';

// Short, plain-language summary of third-party AI processing. Shown in the
// consent dialog before the first AI-powered action.
export const AI_PRIVACY_POINTS = [
  {
    icon: 'Upload' as const,
    title: 'What leaves the app',
    text: 'Meeting audio, transcripts, and the notes you ask us to process are sent to our AI providers so we can generate summaries, action items, and analytics.',
  },
  {
    icon: 'Bot' as const,
    title: 'Who processes it',
    text: 'Processing runs on third-party AI services under a data processing agreement. They may only act on Minutex instructions.',
  },
  {
    icon: 'ShieldCheck' as const,
    title: 'Not used for model training',
    text: 'Your content is never used to train third-party AI models and is deleted from the provider once processing is finished.',
  },
  {
    icon: 'Settings' as const,
    title: 'You stay in control',
    text: 'You can switch AI features off in AI Configuration, delete a meeting at any time, or delete your account together with all of its data.',
  },
];

export const TERMS_DOC: LegalDoc = {
  id: 'terms',
  title: 'Terms & Conditions',
  subtitle: 'The agreement between you and Minutex AI',
  updated: LEGAL_UPDATED,
  highlight:
    'By creating an account or using Minutex, you agree to these terms. Please read section 8 carefully: you are responsible for obtaining consent from everyone in a meeting you record.',
  sections: [
    {
      title: 'Agreement to these terms',
      body: 'These Terms & Conditions form a binding agreement between you (and the organisation you represent) and Minutex AI. They apply to the web app, mobile apps, APIs, and any integration we provide. If you do not agree, do not use the service. If you accept these terms on behalf of a company, you confirm that you are authorised to bind that company.',
    },
    {
      title: 'The service',
      body: 'Minutex records, transcribes, and summarises meetings, extracts action items, and reports on how your team meets. Features vary by plan and may change as the product evolves. We may add, modify, or retire features, but we will not materially reduce the core functionality of a paid plan during a billing period you have already paid for.',
    },
    {
      title: 'Accounts and eligibility',
      body: 'You must be at least 18 years old and able to enter into a contract. You are responsible for the accuracy of your account details, for keeping your credentials secure, and for all activity under your account. Tell us immediately at security@minutex.ai if you suspect unauthorised access.',
    },
    {
      title: 'Workspaces, roles, and administrators',
      body: 'Accounts can belong to a shared workspace. Workspace administrators can invite and remove members, assign roles, change plans, and access meetings shared within the workspace, including the recordings and summaries you create there.',
      bullets: [
        'Admins may view, export, or delete workspace content, including content you created.',
        'If your account is provisioned by your employer, your employer controls that account and its data.',
        'Removing a member revokes their access but does not delete meetings they shared with the workspace.',
      ],
    },
    {
      title: 'Plans, billing, and renewal',
      body: 'Free, Pro, and Business plans are described in the app. Pro is billed per account; Business is billed per user, based on the number of users you select at checkout. Subscriptions renew automatically at the end of each billing period at the then-current rate until you cancel.',
      bullets: [
        'Prices are shown in US dollars and exclude taxes unless stated otherwise.',
        'Yearly plans are billed in full at the start of the period.',
        'Adding users mid-period is charged pro rata; removing users takes effect at the next renewal.',
        'Coupons apply to the periods stated at checkout, cannot be exchanged for cash, and may be withdrawn at any time.',
        'Failed payments may lead to suspension of paid features after we have notified you.',
      ],
    },
    {
      title: 'Cancellation and refunds',
      body: 'You can cancel at any time from Subscription & Usage. Cancellation stops the next renewal; your plan stays active until the end of the period you have paid for, after which the account moves to the Free plan. Payments already made are non-refundable except where required by law or where we have failed to provide the service.',
    },
    {
      title: 'Acceptable use',
      body: 'You agree not to misuse the service. In particular, you may not:',
      bullets: [
        'Record people without the consent required by the law that applies to them.',
        'Upload unlawful, harassing, or infringing content, or malware.',
        'Attempt to access another workspace, reverse engineer the service, or bypass usage limits.',
        'Resell, sublicense, or run the service as a competing product.',
        'Use the service to make automated decisions about people, such as hiring or discipline, without human review.',
      ],
    },
    {
      title: 'Recording consent is your responsibility',
      body: 'Laws on recording conversations differ by country and by state, and many require that every participant is informed or gives consent. You are responsible for meeting those obligations for every meeting you record with Minutex, including notifying participants before recording starts and honouring any request to stop. We provide notice tools, but we cannot give legal advice and we are not responsible for how you use the recordings.',
    },
    {
      title: 'Your content and the licence you give us',
      body: 'You keep all rights to the recordings, transcripts, notes, and other content you bring to Minutex. You grant us a limited, worldwide, non-exclusive licence to host, process, transmit, and display that content solely to operate and support the service for you, including sending it to the AI processors described in the Privacy Policy. This licence ends when you delete the content or your account.',
    },
    {
      title: 'AI-generated output',
      body: 'Summaries, action items, and analytics are generated by AI and can be incomplete or wrong. They are an aid, not a record of fact and not professional advice. You are responsible for reviewing output before you rely on it, share it, or act on it. Output generated for you is yours to use; similar output may be generated for other customers.',
    },
    {
      title: 'Third-party integrations',
      body: 'Minutex connects to services such as Zoom, Google Meet, Microsoft Teams, Slack, and Notion. Those services are controlled by their providers under their own terms, and we are not responsible for their availability or behaviour. Disconnecting an integration stops future data exchange but does not retrieve data already shared with that provider.',
    },
    {
      title: 'Availability, support, and changes',
      body: 'We aim for high availability but do not guarantee uninterrupted service. Maintenance, provider outages, and events beyond our control can cause downtime. Support is provided by email for all plans, with priority response on Pro and Business. We may update these terms; material changes will be announced in the app or by email at least 30 days in advance, and continuing to use the service after that means you accept the new terms.',
    },
    {
      title: 'Suspension, termination, and deletion',
      body: 'We may suspend or terminate an account that breaches these terms, creates a security or legal risk, or has not paid. You can delete your account at any time from Profile, Security. Deletion is permanent: it removes your meetings, recordings, transcripts, AI summaries, and analytics, and cancels any active subscription without a refund of the current period.',
    },
    {
      title: 'Disclaimers',
      body: 'Except where the law says otherwise, the service is provided "as is" and "as available", without warranties of any kind, including fitness for a particular purpose, accuracy of transcription or summaries, and uninterrupted operation.',
    },
    {
      title: 'Limitation of liability',
      body: 'To the extent permitted by law, neither party is liable for indirect, incidental, or consequential loss, or for lost profits, revenue, goodwill, or data. Our total liability for any claim relating to the service is limited to the amount you paid us in the 12 months before the event that gave rise to the claim. Nothing limits liability for fraud, death, or personal injury caused by negligence, or anything else that cannot be limited by law.',
    },
    {
      title: 'Indemnity',
      body: 'You agree to cover our reasonable losses and legal costs arising from your breach of these terms, your content, or your failure to obtain the recording consents required by law.',
    },
    {
      title: 'Governing law and disputes',
      body: 'These terms are governed by the laws of the Republic of Indonesia, without regard to conflict of law rules. We will try to resolve any dispute informally first; please write to legal@minutex.ai. If that fails, the courts of Jakarta have exclusive jurisdiction, unless mandatory consumer law in your country gives you the right to bring a claim locally.',
    },
    {
      title: 'Contact',
      body: 'Minutex AI, legal@minutex.ai. For security reports, security@minutex.ai. We answer written requests within 30 days.',
    },
  ],
};

export const PRIVACY_DOC: LegalDoc = {
  id: 'privacy',
  title: 'Privacy Policy',
  subtitle: 'What we collect, why, and who processes it',
  updated: LEGAL_UPDATED,
  highlight:
    'Minutex transcribes and summarises meetings with the help of third-party AI providers. Section 4 explains exactly what is sent to them, and section 10 explains how to turn it off or delete your data.',
  sections: [
    {
      title: 'Who we are and what this covers',
      body: 'This policy explains how Minutex AI handles personal data in the web app, mobile apps, and integrations. Where you sign up yourself, we are the data controller. Where your employer provides your account, your employer is the controller and we act as their processor under a data processing agreement; their internal privacy notice applies alongside this one.',
    },
    {
      title: 'Data we collect',
      bullets: [
        'Account data: name, email address, password hash, profile photo, company, role, and language.',
        'Meeting content: audio and video you record or upload, transcripts, speaker labels, AI summaries, action items, comments, and files you attach.',
        'Calendar and integration data: event titles, times, participants, and meeting links from the services you connect.',
        'Usage data: pages viewed, features used, minutes transcribed, storage consumed, and error logs.',
        'Device and connection data: IP address, browser and operating system, and approximate location derived from the IP address.',
        'Billing data: plan, number of users, billing cycle, coupons, and the last four digits of your card or the e-wallet used. Full card numbers are handled by our payment provider and never stored by us.',
        'Support data: messages you send us and the context you attach to them.',
      ],
    },
    {
      title: 'Why we use it, and our legal basis',
      bullets: [
        'To provide the service you asked for: recording, transcription, summaries, action items, and sharing. Basis: performance of a contract.',
        'To send meeting content to AI providers for processing. Basis: your consent, given before the first AI action and withdrawable at any time.',
        'To bill you and prevent payment fraud. Basis: contract and legal obligation.',
        'To secure the service, investigate abuse, and keep audit logs. Basis: our legitimate interest in a safe product.',
        'To improve the product using aggregated, de-identified usage statistics. Basis: legitimate interest.',
        'To send service announcements, and marketing only where you have opted in. Basis: legitimate interest and consent.',
      ],
    },
    {
      title: 'AI processing and third-party providers',
      body: 'AI features are what make Minutex useful, and they require sending your meeting content outside our own systems. We want this to be explicit:',
      bullets: [
        'What is sent: the audio or video of the meeting, its transcript, and any text you ask the AI to work on, together with minimal technical metadata.',
        'What is not sent: your password, payment details, or meetings you have not enabled AI for.',
        'Who receives it: specialist speech-to-text and large language model providers acting as our subprocessors. The current list is available at minutex.ai/subprocessors, and we announce changes 30 days before they take effect.',
        'Under what terms: a data processing agreement that forbids any use other than returning a result to us, requires deletion after processing, and prohibits using your content to train their models.',
        'How it travels: encrypted in transit with TLS 1.2 or higher, and encrypted at rest in our storage.',
        'Your choice: AI processing starts only after you accept the in-app consent dialog, and you can switch AI features off at any time in AI Configuration.',
        'Accuracy: AI output can be wrong or incomplete. Review it before relying on it.',
      ],
    },
    {
      title: 'Recordings and other participants',
      body: 'A meeting recording contains personal data about everyone present, not only you. We process that data on your instructions, and you are responsible for notifying participants and obtaining any consent the law requires. Participants can ask us to help with a request about their data; where your workspace is the controller, we will forward the request to your administrator.',
    },
    {
      title: 'Sharing and disclosure',
      bullets: [
        'Members and administrators of your workspace, according to the sharing and role settings you choose.',
        'Processors who run the service for us: cloud hosting, AI providers, email delivery, payment processing, error monitoring, and customer support tooling.',
        'Authorities, when we are legally required to disclose. We review every request, challenge the ones that are overbroad, and tell you unless we are legally prohibited.',
        'A buyer or successor, if Minutex is involved in a merger or acquisition. You will be notified before your data becomes subject to a different privacy policy.',
        'We never sell your personal data and never use meeting content for advertising.',
      ],
    },
    {
      title: 'International transfers',
      body: 'Our infrastructure and some of our processors operate outside your country, including in the United States and the European Union. Where data leaves its region, we rely on recognised safeguards such as the European Commission Standard Contractual Clauses together with additional technical measures like encryption and access limits.',
    },
    {
      title: 'How long we keep data',
      bullets: [
        'Meeting content: for as long as your plan provides storage, or until you delete it.',
        'Deleted meetings: removed from the live service immediately and purged from backups within 30 days.',
        'Deleted accounts: all content is erased within 30 days, except records we must keep for tax and accounting, which we retain for up to 7 years.',
        'Security and audit logs: up to 12 months.',
        'Aggregated statistics that can no longer identify you may be kept indefinitely.',
      ],
    },
    {
      title: 'How we protect data',
      bullets: [
        'Encryption in transit with TLS 1.2 or higher, and AES-256 encryption at rest.',
        'Role-based access control, with staff access limited to what their job requires and logged.',
        'Optional two-factor authentication, single sign-on and SAML on Business plans, and session management from your profile.',
        'Regular backups, vulnerability scanning, and independent penetration testing.',
        'A breach response process: if a breach is likely to affect your rights, we notify you and the relevant regulator without undue delay, and within 72 hours where required.',
      ],
    },
    {
      title: 'Your rights and controls',
      body: 'Depending on where you live, you can ask to access, correct, export, delete, or restrict your personal data, object to processing based on legitimate interest, and withdraw consent at any time. Most of this is available directly in the app:',
      bullets: [
        'Export or delete an individual meeting from the meeting menu.',
        'Turn AI processing off in AI Configuration; this withdraws your AI consent.',
        'Delete your whole account and its data from Profile, Security, Delete Account.',
        'For anything else, email privacy@minutex.ai. We respond within 30 days and never charge for a first request.',
        'You can also complain to your local data protection authority if you are not satisfied with our answer.',
      ],
    },
    {
      title: 'Cookies and similar technologies',
      body: 'We use strictly necessary cookies to keep you signed in and to protect the service, and limited analytics cookies to understand which features are used. We do not use advertising cookies or third-party trackers. You can manage non-essential cookies from the cookie banner or in your browser settings.',
    },
    {
      title: 'Children',
      body: 'Minutex is a workplace tool and is not directed at children. We do not knowingly collect data from anyone under 18. If you believe a child has given us personal data, contact privacy@minutex.ai and we will delete it.',
    },
    {
      title: 'Changes to this policy',
      body: 'We update this policy when the service or the law changes. The date at the top always reflects the latest version. For material changes, such as adding a new category of AI processing, we notify you in the app or by email at least 30 days before the change takes effect and, where the law requires it, ask for your consent again.',
    },
    {
      title: 'Contact us',
      body: 'Minutex AI, privacy@minutex.ai. Data protection enquiries and requests from participants of recorded meetings are handled by the same address, and we reply within 30 days.',
    },
  ],
};

export const LEGAL_DOCS: Record<LegalDocId, LegalDoc> = {
  terms: TERMS_DOC,
  privacy: PRIVACY_DOC,
};
