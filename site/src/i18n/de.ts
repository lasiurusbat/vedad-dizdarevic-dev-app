import type { Messages } from './en';

// Typed against `Messages`: a key missing here fails `astro check`.
export const de: Messages = {
  siteTitle: 'Vedad Dizdarevic',
  role: 'Cloud- & DevOps-Engineer',
  availability: 'Offen für Festanstellung und freiberufliche Projekte.',
  /** Home page title in search results; at most 60 characters, or it is cut off. */
  metaTitle: 'Vedad Dizdarevic | Cloud- & DevOps-Engineer in Frankfurt',
  metaDescription:
    'Cloud- und DevOps-Engineer im Raum Frankfurt: AWS, Terraform, Kubernetes, CI/CD. Offen für Festanstellung und freiberufliche Projekte. Mit Fallstudien.',
  heroPositioning:
    'Skalierbare, produktionsreife Cloud-Plattformen mit Infrastructure as Code, Plattformarchitektur, Containerisierung und Kubernetes-Orchestrierung.',
  ctaCv: 'Lebenslauf herunterladen',

  themeToDark: 'Zum dunklen Design wechseln',
  themeToLight: 'Zum hellen Design wechseln',
  skipToContent: 'Zum Inhalt springen',
  mainNav: 'Hauptnavigation',
  menu: 'Menü',
  language: 'Sprache',
  navWork: 'Projekte',
  navSkills: 'Kenntnisse',
  navAbout: 'Über mich',
  navHire: 'Zusammenarbeit',
  navContact: 'Kontakt',
  navCv: 'Lebenslauf',
  github: 'GitHub',
  linkedin: 'LinkedIn',

  workTitle: 'Ausgewählte Projekte',
  skillsTitle: 'Kenntnisse',
  aboutTitle: 'Über mich',
  aboutLead:
    'Über zehn Jahre habe ich in 3D/CGI gearbeitet, bevor ich ins Cloud- und DevOps-Engineering gewechselt bin.',
  aboutP1:
    'Dort hatte ich täglich mit Render-Pipelines und großen Datenmengen zu tun, und die Infrastruktur dahinter hat mir am meisten Spaß gemacht.',
  aboutP2:
    'Mein bisher größtes Projekt ist {sorted}, ein kommerzielles SaaS-Produkt, dessen AWS-Plattform ich allein aufgebaut habe und betreibe, vom ersten Terraform-Modul bis zur Produktion in sechs Wochen. Auch diese Website ist ein Projekt: Terraform für AWS und Cloudflare, CI/CD über OIDC, Security-Header bei jedem Deploy getestet.',
  aboutFactsTitle: 'Auf einen Blick',
  aboutFacts: [
    { label: 'Hintergrund', value: '3D/CGI, über zehn Jahre' },
    { label: 'Weiterbildung', value: 'DevOps Engineer, DataScientest (heute Liora), Juli 2024' },
    { label: 'In Vorbereitung', value: 'AWS Certified Solutions Architect – Associate' },
    { label: 'Offen für', value: 'Festanstellungen und freiberufliche Projekte' },
    {
      label: 'Sprachen',
      value: 'Bosnisch/Serbisch/Kroatisch (Muttersprache), Englisch und Deutsch (C1)',
    },
    { label: 'Abseits des Terminals', value: 'Spiele, Bücher, ein Fahrrad und zu viel Kaffee' },
  ],
  hireTitle: 'Zusammenarbeit',
  hireStatus: 'Ab sofort verfügbar',
  hirePlace:
    'Im Raum Frankfurt. Hybrid mit bis zu 3 Tagen vor Ort oder remote in der EU. Ich habe eine EU-Arbeitserlaubnis.',
  hireCta: 'E-Mail schreiben',
  hireOptions: [
    {
      title: 'Festanstellung',
      tag: 'Bevorzugt',
      text: 'Eine Vollzeitstelle im Cloud- und DevOps-Engineering.',
    },
    {
      title: 'Freiberuflich',
      text: 'Projekte mit festem Umfang, laufende Teilzeit oder Vollzeit-Verträge.',
    },
  ],
  hireServicesTitle: 'Was ich für Ihr Team tun kann',
  hireLegend: 'Jeder Punkt führt zu der Stelle in der Fallstudie, die es zeigt.',
  hireServiceColumn: 'Leistung',
  hireWhatColumn: 'Was dazugehört',
  hireShownIn: 'zu sehen bei',
  hireNotShown: 'Nicht in diesem Projekt',
  hireProjects: [
    { slug: 'sorted', name: 'Sorted' },
    { slug: 'rainalert', name: 'Rain Alert' },
    { slug: 'this-site', name: 'Diese Website' },
    { slug: 'whocalledback', name: 'WhoCalledBack' },
  ],
  hireServices: [
    {
      title: 'AWS-Architektur',
      text: 'Neue Plattformen und Reviews bestehender.',
      proof: { sorted: 'architektur', 'this-site': 'ein-privater-bucket-hinter-einem-worker' },
    },
    {
      title: 'Infrastructure as Code',
      text: 'Terraform, auch für von Hand gebaute Umgebungen.',
      proof: {
        sorted: 'ein-modul-für-jede-umgebung',
        'this-site': 'zwei-repositories-zwei-pipelines',
      },
    },
    {
      title: 'CI/CD-Pipelines',
      text: 'Deploys ohne gespeicherte Schlüssel über OIDC, vom Git-Push bis zum geprüften Release.',
      proof: {
        sorted: 'deployment-ohne-schlüssel',
        rainalert: 'ein-release-ist-ein-git-tag',
        'this-site': 'keine-gespeicherten-schlüssel-in-der-ci',
        whocalledback: 'vom-branch-push-auf-den-pi',
      },
    },
    {
      title: 'Container auf ECS und Fargate',
      text: 'Fargate-Services, mit Spot, wo ein Neustart vertretbar ist.',
      proof: { sorted: 'kosten-pro-umgebung' },
    },
    {
      title: 'Monitoring und Alerting',
      text: 'Dashboards, Alerts und Runbooks mit Grafana und CloudWatch.',
      proof: {
        sorted: 'monitoring',
        rainalert: 'kostenlose-tarife-die-gut-ausfallen',
        'this-site': 'kosten-und-alarme-auf-einem-geteilten-konto',
      },
    },
    {
      title: 'Security-Härtung',
      text: 'Zugriffe nach Least Privilege, private Netze und Security-Header.',
      proof: {
        sorted: 'perimeter-durch-konstruktion',
        rainalert: 'im-zweifel-geschlossen',
        'this-site': 'security-header-an-einer-stelle',
        whocalledback: 'isolation-durch-die-datenbank',
      },
    },
    {
      title: 'AWS-Kostenoptimierung',
      text: 'Budgets und Tags, die zeigen, wohin das Geld fließt, dann günstigere Rechenleistung und Netzwerke pro Umgebung.',
      proof: {
        sorted: 'kosten-pro-umgebung',
        'this-site': 'kosten-und-alarme-auf-einem-geteilten-konto',
      },
    },
    {
      title: 'Kubernetes auf AWS EKS',
      text: 'Eine Multi-Service-Plattform auf Amazon EKS mit ArgoCD:',
      proof: {},
      source: { url: 'https://github.com/lasiurusbat/sre-project', label: 'SRE-Project' },
    },
  ],
  contactTitle: 'Kontakt',
  contactIntro: 'Erzählen Sie mir von der Stelle oder dem Projekt, ich antworte per E-Mail.',
  contactDirect: 'Lieber aus dem eigenen Mailprogramm? Schreiben Sie an',
  contactNoScript: 'Das Formular braucht JavaScript, bitte nutzen Sie daher diese Adresse.',
  contactTypeLabel: 'Worum geht es?',
  contactTypes: [
    { value: 'job', label: 'Eine Festanstellung' },
    { value: 'freelance', label: 'Ein freiberufliches Projekt' },
    { value: 'other', label: 'Etwas anderes' },
  ],
  contactName: 'Name',
  contactEmail: 'E-Mail',
  contactMessage: 'Nachricht',
  contactSend: 'Nachricht senden',
  contactSending: 'Wird gesendet...',
  contactSuccess: 'Danke, Ihre Nachricht ist unterwegs.',
  contactErrorName: 'Bitte geben Sie Ihren Namen ein.',
  contactErrorEmail: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
  contactErrorMessage: 'Bitte schreiben Sie mindestens 10 Zeichen.',
  contactErrorVerification: 'Die Spam-Prüfung ist fehlgeschlagen. Bitte versuchen Sie es erneut.',
  contactErrorInvalid: 'Bitte prüfen Sie Ihre Eingaben und versuchen Sie es erneut.',
  contactErrorFailed:
    'Ihre Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder schreiben Sie an hello@vedad-dizdarevic.dev.',
  contactPrivacyLink: 'Zur Datenschutzerklärung.',
  contactPrivacy:
    'Ihre Nachricht erreicht mich per E-Mail, und ich nutze sie nur für die Antwort. Cloudflare Turnstile prüft auf Spam, sobald Sie mit dem Formular beginnen, und erhält dabei technische Daten wie Ihre IP-Adresse.',

  certsTitle: 'Zertifizierungen',
  certInProgress: 'In Vorbereitung',
  certIssuerNow: 'heute',
  certVerify: 'Prüfen',

  readCaseStudy: 'Fallstudie lesen',
  backToWork: 'Zurück zu den ausgewählten Projekten',
  galleryPrev: 'Vorheriger Screenshot',
  galleryNext: 'Nächster Screenshot',
  galleryOpen: '(in voller Größe ansehen)',
  galleryClose: 'Schließen',
  galleryActualSize: 'Originalgröße',
  diagramSimplified: 'Vereinfachtes Diagramm.',
  diagramPaths: 'Einen Pfad verfolgen',
  diagramPathAll: 'Alles',
  diagramTextAlternative: 'Textbeschreibung des Diagramms',
  diagramNeedsJs: 'Das interaktive Diagramm benötigt JavaScript. Seine Beschreibung:',

  caseProblem: 'Das Problem',
  tradeOff: 'Abwägung',
  tradeGained: 'Gewonnen',
  tradePrice: 'Preis',
  limitGap: 'Lücke',
  limitNext: 'Nächster Schritt',
  // StatusTrack: the state word above each stage's title.
  trackDone: 'Läuft',
  trackOpen: 'Noch nicht geprüft',
  trackPlanned: 'Geplant',
  caseOutcome: 'Ergebnis',
  caseCtaText: 'Sie brauchen eine Plattform wie diese für Ihr Produkt?',
  caseCtaButton: 'Kontakt aufnehmen',
  caseCtaMore: 'Weitere Projekte ansehen',
  caseNext: 'Nächste Fallstudie',
  casePrivateRepo: 'Privates Repository',
  caseStatus: 'Status',
  caseLive: 'Live',
  caseInProgress: 'In Arbeit',
  caseRepo: 'Quellcode',
  opensNewTab: '(öffnet in einem neuen Tab)',
  costTotal: 'Summe',
  problemArea: 'Bereich',
  problemSymptom: 'Was nicht ging',
  problemFix: 'Lösung',

  footerRights: 'Alle Rechte vorbehalten.',
  footerHowBuilt: 'Wie diese Website gebaut ist',
  footerPrivacy: 'Datenschutz',
  footerNav: 'Fußzeile',
  footerTrademarks:
    'Die Namen und Logos von AWS, GitHub und Cloudflare sind Marken ihrer jeweiligen Inhaber. Sie dienen nur dazu, die Dienste zu benennen; eine Empfehlung durch die Inhaber ist damit nicht verbunden.',

  notFoundTitle: 'Seite nicht gefunden',
  notFoundText: 'Die gesuchte Seite existiert nicht.',
  backHome: 'Zurück zur Startseite',
};
