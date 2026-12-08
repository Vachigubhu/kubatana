import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import {
  ArrowRight, CalendarDays, CheckCircle2, ChevronRight, Clock3, ExternalLink,
  GraduationCap, HeartHandshake, LockKeyhole, Mail, MapPin, Menu, Phone,
  Search, ShieldCheck, X,
} from "lucide-react";
import { schoolConfig } from "./config/schoolConfig";
import { type Notice } from "./data/notices";
import { academicStages, termDates } from "./data/academics";
import { demoFees, documentLists, enrolmentSteps } from "./data/admissions";
import { administration, sdc } from "./data/leadership";
import { clubs, sports } from "./data/studentLife";
import { supportProjects } from "./data/supportProjects";
import { formatNoticeDate, NoticesProvider, useNotices } from "./hooks/useNotices";
import { PageTitle } from "./ui/PageTitle";
import Admin from "./pages/Admin";

function Header() {
  const [open, setOpen] = useState(false);
  const [noticeVisible, setNoticeVisible] = useState(true);
  const location = useLocation();
  const { notices: noticeItems } = useNotices();
  const announcement = noticeItems.find((notice) => notice.featured);
  useEffect(() => setOpen(false), [location.pathname]);
  const links = [
    ["/", "Home"], ["/about", "About"], ["/academics", "Academics"],
    ["/admissions", "Admissions"], ["/student-life", "Student Life"],
    ["/news", "News"], ["/support", "Support"], ["/contact", "Contact"],
    ["/admin", "Staff Login"],
  ];
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <div className="utility-bar">
        <div className="container utility-inner">
          <span><MapPin size={15} aria-hidden="true" /> {schoolConfig.address}</span>
          <span className="utility-hours"><Clock3 size={15} aria-hidden="true" /> {schoolConfig.officeHours}</span>
          {schoolConfig.whatsappUrl
            ? <a href={schoolConfig.whatsappUrl} target="_blank" rel="noreferrer">WhatsApp the school</a>
            : <span>School contact details to be confirmed</span>}
        </div>
      </div>
      {noticeVisible && announcement && (
        <div className="notice-bar" role="status">
          <div className="container notice-inner">
            <span><strong>{announcement.isDemo ? "Demo notice:" : "Notice:"}</strong> {announcement.title}</span>
            <button type="button" aria-label="Dismiss notice" onClick={() => setNoticeVisible(false)}><X size={18} /></button>
          </div>
        </div>
      )}
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" to="/" aria-label="Kubatana Primary School home">
            <img src={schoolConfig.crestImage} width="52" height="52" alt="" />
            <span><strong>Kubatana</strong><small>Primary School</small></span>
          </Link>
          <button className="menu-button" type="button" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}<span className="sr-only">Toggle menu</span>
          </button>
          <nav id="main-nav" className={open ? "main-nav open" : "main-nav"} aria-label="Primary navigation">
            {links.map(([to, label]) => <NavLink key={to} to={to} end={to === "/"}>{label}</NavLink>)}
          </nav>
        </div>
      </header>
    </>
  );
}

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return <div className="section-heading"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2>{text && <p>{text}</p>}</div>;
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand"><img src={schoolConfig.crestImage} width="64" height="64" alt="" /><div><strong>{schoolConfig.name}</strong><span>{schoolConfig.address}</span></div></div>
          <p>Unity, learning and service in the heart of Epworth.</p>
        </div>
        <div><h2>Explore</h2><Link to="/admissions">Admissions</Link><Link to="/academics">Academics</Link><Link to="/news">News & gallery</Link><Link to="/support">Support the school</Link><Link to="/admin"><LockKeyhole size={16} /> Staff notice editor</Link></div>
        <div><h2>Contact</h2>{schoolConfig.phone ? <a href={`tel:${schoolConfig.phone}`}><Phone size={16} /> {schoolConfig.phone}</a> : <span><Phone size={16} /> Phone details to be confirmed</span>}{schoolConfig.email ? <a href={`mailto:${schoolConfig.email}`}><Mail size={16} /> {schoolConfig.email}</a> : <span><Mail size={16} /> Email details to be confirmed</span>}<span>{schoolConfig.officeHours}</span></div>
      </div>
      <div className="container safeguarding"><ShieldCheck size={18} aria-hidden="true" /><p><strong>Safeguarding:</strong> Learners' identities and dignity are protected. Images are published only with appropriate consent. Please do not identify learners in public comments.</p></div>
      <div className="footer-bottom"><div className="container"><span>© {new Date().getFullYear()} {schoolConfig.name}</span><span>Official School Information</span></div></div>
    </footer>
  );
}

function Home() {
  const [tab, setTab] = useState("ecd");
  const stage = academicStages.find((item) => item.id === tab)!;
  const { notices: noticeItems, isDemo, error } = useNotices();
  return (
    <>
      <section className="hero">
        <img className="hero-image" src={schoolConfig.heroImage} alt="Illustration of the school campus and a proud learner" width="1200" height="750" />
        <div className="hero-overlay" />
        <div className="container hero-content">
          <p className="hero-kicker">Epworth, Harare · Zimbabwe</p>
          <h1>Learning together. Growing with purpose.</h1>
          <p className="hero-motto">{schoolConfig.motto}</p>
          <p className="hero-copy">A welcoming primary school community preparing every learner for the future through unity, strong values and the Heritage-Based Curriculum.</p>
          <div className="button-row">
            <Link className="button button-accent" to="/admissions">Admissions & Enrolment <ArrowRight size={18} /></Link>
            <Link className="button button-outline-light" to="/support">Support Our School</Link>
          </div>
        </div>
      </section>
      <section className="quick-strip" aria-label="Quick actions">
        <div className="container quick-grid">
          <Link to="/admissions"><GraduationCap /><span><strong>Admissions & Enrolment</strong><small>Start the process</small></span><ChevronRight /></Link>
          <Link to="/news"><CalendarDays /><span><strong>Term Dates & Notices</strong><small>View latest updates</small></span><ChevronRight /></Link>
          <Link to="/admissions"><CheckCircle2 /><span><strong>Uniforms & Fees</strong><small>Official information</small></span><ChevronRight /></Link>
          {schoolConfig.whatsappUrl
            ? <a href={schoolConfig.whatsappUrl} target="_blank" rel="noreferrer"><Phone /><span><strong>WhatsApp School Desk</strong><small>Send an enquiry</small></span><ChevronRight /></a>
            : <Link to="/contact"><Phone /><span><strong>School Office Desk</strong><small>Contact details to be confirmed</small></span><ChevronRight /></Link>}
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="at-glance">
            <div><strong>ECD A – Grade 7</strong><span>Complete primary journey</span></div>
            <div><strong>Heritage-Based</strong><span>MoPSE curriculum</span></div>
            <div><strong>3-Term Year</strong><span>Zimbabwe academic calendar</span></div>
            <div><strong>SDC Driven</strong><span>Community & school partnership</span></div>
          </div>
        </div>
      </section>
      <section className="section welcome-section">
        <div className="container welcome-grid">
          <div className="welcome-crest"><img src={schoolConfig.crestImage} width="220" height="220" alt="Kubatana Primary School crest" /><div><strong>KUBATANA</strong><span>Unity · Togetherness</span></div></div>
          <div><p className="eyebrow">Welcome to Kubatana</p><h2>A place where every child belongs</h2><p>At Kubatana, "together" is more than our name. It describes how teachers, parents, learners and the wider Epworth community work toward strong foundations, responsible citizenship and joyful learning.</p><p className="signature">{administration[0].name}<span>Head, Kubatana Primary School</span></p><Link className="text-link" to="/about">Discover our story <ArrowRight size={17} /></Link></div>
        </div>
      </section>
      <section className="section soft-section">
        <div className="container">
          <SectionHeading eyebrow="School notices" title="Latest news & dates" />
          <NoticeSourceMessage isDemo={isDemo} error={error} />
          <div className="notice-grid">{noticeItems.slice(0, 4).map((notice) => <NoticeCard key={notice.id} notice={notice} />)}</div>
        </div>
      </section>
      <section className="section">
        <div className="container academics-snapshot">
          <SectionHeading eyebrow="Our learning" title="Academics, from ECD to Grade 7" />
          <div className="tab-list" role="tablist" aria-label="Academic stages">
            {academicStages.map((item) => <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)}>{item.title}<small>{item.subtitle}</small></button>)}
          </div>
          <div className="tab-panel" role="tabpanel"><div><p className="eyebrow">{stage.subtitle}</p><h3>{stage.title}</h3><p>{stage.description}</p></div><ul>{stage.areas.map((area) => <li key={area}><CheckCircle2 size={16} />{area}</li>)}</ul></div>
          <Link className="text-link" to="/academics">Explore the full curriculum <ArrowRight size={17} /></Link>
        </div>
      </section>
      <section className="support-band">
        <div className="container support-band-inner"><div><p className="eyebrow light">Build with us</p><h2>Practical support. Lasting impact.</h2><p>Help strengthen classrooms, books, ICT and learner welfare through transparent community partnership.</p></div><Link className="button button-accent" to="/support">Explore Priority Projects <ArrowRight size={18} /></Link></div>
      </section>
    </>
  );
}

function About() {
  return (
    <>
      <PageTitle eyebrow="Our school" title="About Kubatana" text="A community-rooted primary school in Epworth, Harare." />
      <section className="section"><div className="container two-column"><div><p className="eyebrow">Our story</p><h2>United by purpose</h2><p>Kubatana Primary School serves families in Epworth through the Ministry of Primary and Secondary Education framework. Our story is shaped by dedicated educators, committed parents and a community that believes in every child's potential.</p><p>We nurture knowledge, character and practical skills so learners can contribute confidently to school life and the wider Zimbabwean community.</p></div><aside className="values-card"><p className="eyebrow">Our values</p><ul>{["Unhu / Ubuntu", "Academic excellence", "Unity — Kubatana", "Integrity", "Child safety"].map((value) => <li key={value}><CheckCircle2 />{value}</li>)}</ul></aside></div></section>
      <section className="section soft-section"><div className="container"><SectionHeading eyebrow="DEMO — sample names, not actual staff" title="Leadership & community stewardship" /><div className="leadership-grid"><div><h3>School Administration</h3>{administration.map((person) => <article className="person-card" key={person.role}><div className="person-avatar">{person.name.charAt(0)}</div><div><strong>{person.name}</strong><span>{person.role} · demo name</span></div></article>)}</div><div><h3>School Development Committee</h3>{sdc.map((person) => <article className="person-card" key={person.role}><div className="person-avatar">{person.name.charAt(0)}</div><div><strong>{person.name}</strong><span>{person.role} · demo name</span></div></article>)}</div></div></div></section>
      <section className="section"><div className="container"><SectionHeading eyebrow="DEMO — confirm before publication" title="A growing learning environment" /><div className="info-cards"><article><h3>Current facilities</h3><p>Sample: classrooms, an assembly area and shared learning spaces. Confirm the current facilities with the school.</p></article><article><h3>Planned growth</h3><p>Sample proposal: additional classrooms, desks and learning resources, subject to school and SDC approval.</p></article><article><h3>Safety & welfare</h3><p>We promote a safe, inclusive, respectful environment where concerns can be raised through clear school channels.</p></article></div></div></section>
    </>
  );
}

function Academics() {
  return (
    <>
      <PageTitle eyebrow="Learning" title="Academics" text="Heritage-Based learning from ECD through Grade 7." />
      <section className="section"><div className="container"><div className="stage-grid">{academicStages.map((stage) => <article className="stage-card" key={stage.id}><p className="eyebrow">{stage.subtitle}</p><h2>{stage.title}</h2><p>{stage.description}</p><ul>{stage.areas.map((area) => <li key={area}>{area}</li>)}</ul></article>)}</div></div></section>
      <section className="section soft-section"><div className="container two-column"><div><p className="eyebrow">Grade 7</p><h2>ZIMSEC Grade 7 readiness</h2><p>The Grade 7 programme combines content mastery, regular assessment, confidence and positive study routines. The school office will publish official examination information and preparation guidance when confirmed.</p></div><aside className="tip-card"><h3>How parents can help</h3><ul><li>Maintain a calm daily reading and homework routine.</li><li>Use the school calendar and approved learning resources.</li><li>Speak with teachers early if a learner needs support.</li></ul></aside></div></section>
      <section className="section"><div className="container"><SectionHeading eyebrow="DEMO dates — not the official school calendar" title="Three-term academic year" /><div className="table-wrap"><table><thead><tr><th>Term</th><th>Opening date</th><th>Closing date</th><th>Key focus</th></tr></thead><tbody>{termDates.map((term) => <tr key={term.term}><td>{term.term}</td><td>{term.opening}</td><td>{term.closing}</td><td>{term.focus}</td></tr>)}</tbody></table></div><p className="demo-explainer">These 2027 dates are sample values for the school presentation only. Confirm all dates with the official school calendar before families rely on them.</p><button className="button button-primary" type="button" onClick={() => window.print()}><CalendarDays size={18} /> Print stationery / booklist</button></div></section>
    </>
  );
}

function Admissions() {
  const [enquiry, setEnquiry] = useState({ name: "", phone: "", learner: "", stage: "ECD A/B", message: "" });
  const [sent, setSent] = useState(false);
  const whatsappText = useMemo(() => `Hello Kubatana Primary School. My name is ${enquiry.name}. I am enquiring about ${enquiry.stage} for ${enquiry.learner}. My contact number is ${enquiry.phone}. ${enquiry.message}`, [enquiry]);
  const submit = (event: FormEvent) => { event.preventDefault(); setSent(true); };
  return (
    <>
      <PageTitle eyebrow="Join our community" title="Admissions, Uniforms & Fees" text="Clear, transparent steps through the official school office." />
      <section className="section"><div className="container"><SectionHeading eyebrow="Enrolment" title="Four simple steps" /><div className="steps-grid">{enrolmentSteps.map((step, index) => <article key={step.title}><span>{index + 1}</span><h3>{step.title}</h3><p>{step.text}</p></article>)}</div><p className="office-note"><ShieldCheck /> All enrolments are handled strictly and transparently through the official school office.</p></div></section>
      <section className="section soft-section"><div className="container"><SectionHeading eyebrow="Required documents" title="Prepare the right documents" /><div className="document-grid"><article><h3>ECD A & B</h3><ul>{documentLists.ecd.map((item) => <li key={item}><CheckCircle2 />{item}</li>)}</ul></article><article><h3>Grades 1–7 transfers</h3><ul>{documentLists.transfers.map((item) => <li key={item}><CheckCircle2 />{item}</li>)}</ul></article></div></div></section>
      <section className="section"><div className="container"><SectionHeading eyebrow="DEMO — confirm before publication" title="Uniform guide" /><div className="uniform-grid"><article><span className="uniform-swatch tracksuit" /><h3>Tracksuit</h3><p>Sample design: bottle-green tracksuit with gold/yellow sleeve stripes and a gold school-name back print.</p></article><article><span className="uniform-swatch daily" /><h3>Everyday uniform</h3><p>Sample design: khaki shirts; bottle-green dresses/skirts and jerseys. Confirm the approved uniform with the school.</p></article><article><span className="uniform-swatch sports" /><h3>Sports kit</h3><p>Sample colours: bottle green and gold. House colours and approved PE kit are to be confirmed.</p></article></div></div></section>
      <section className="section soft-section"><div className="container two-column"><div><SectionHeading eyebrow="DEMO estimates — not approved fees" title="Sample fee information" /><div className="table-wrap"><table><thead><tr><th>Item</th><th>USD (demo)</th><th>ZIG (demo)</th></tr></thead><tbody>{demoFees.map((fee) => <tr key={fee.item}><td>{fee.item}</td><td>{fee.usd}</td><td>{fee.zig}</td></tr>)}</tbody></table></div><p className="demo-explainer">Illustrative amounts only. They are not Kubatana Primary School’s approved fees and must not be used for payment.</p><ul className="payment-list"><li>School bank account: Not provided for this demo</li><li>EcoCash merchant code: Not provided for this demo</li><li>Always confirm payment details directly with the school and obtain an official bursar receipt.</li></ul></div><aside className="form-card"><h3>Enrolment enquiry</h3>{sent ? <div className="success-state"><CheckCircle2 /><h4>Enquiry form completed</h4><p>This presentation form does not send or store your information. Contact details for the school office are to be confirmed.</p></div> : null}<form onSubmit={submit}><label>Parent / guardian name<input required value={enquiry.name} onChange={(e) => setEnquiry({...enquiry, name: e.target.value})} /></label><label>Phone number<input required type="tel" value={enquiry.phone} onChange={(e) => setEnquiry({...enquiry, phone: e.target.value})} /></label><label>Learner name<input required value={enquiry.learner} onChange={(e) => setEnquiry({...enquiry, learner: e.target.value})} /></label><label>Stage / grade<select value={enquiry.stage} onChange={(e) => setEnquiry({...enquiry, stage: e.target.value})}><option>ECD A/B</option><option>Grade 1–2</option><option>Grade 3–7</option></select></label><label>Message<textarea rows={4} value={enquiry.message} onChange={(e) => setEnquiry({...enquiry, message: e.target.value})} /></label><button className="button button-primary" type="submit">Prepare Enquiry</button>{sent && schoolConfig.whatsappNumber && <a className="button button-accent" href={`https://wa.me/${schoolConfig.whatsappNumber}?text=${encodeURIComponent(whatsappText)}`} target="_blank" rel="noreferrer">Send via WhatsApp <ExternalLink size={16} /></a>}</form></aside></div></section>
    </>
  );
}

function StudentLife() {
  return (
    <>
      <PageTitle eyebrow="Beyond the classroom" title="Student Life" text="Sport, culture, clubs and a safe place to belong." />
      <section className="section"><div className="container two-column"><div><SectionHeading eyebrow="Sport" title="Active & confident" /><ul className="pill-list">{sports.map((item) => <li key={item}>{item}</li>)}</ul></div><div><SectionHeading eyebrow="Clubs & culture" title="Discover talents" /><ul className="pill-list">{clubs.map((item) => <li key={item}>{item}</li>)}</ul></div></div></section>
      <section className="section soft-section"><div className="container safeguarding-feature"><ShieldCheck /><div><p className="eyebrow">Safeguarding & welfare</p><h2>A safe, inclusive and bully-free campus</h2><p>Our school community promotes respectful behaviour, child dignity and appropriate adult support. Concerns should be raised through the official school office or designated safeguarding channels.</p><p><strong>Demo guidance: speak to the Head or a trusted teacher. Confirm the school’s official safeguarding process and contact person.</strong></p></div></div></section>
    </>
  );
}

function NoticeSourceMessage({ isDemo, error }: { isDemo: boolean; error: string | null }) {
  if (error) return <p className="notice-alert" role="alert">{error} Showing demo notices instead.</p>;
  if (isDemo) return <p className="demo-explainer">Demo notices are shown for presentation. Replace them with verified school announcements.</p>;
  return null;
}

function NoticeCard({ notice }: { notice: Notice }) {
  return (
    <article className="notice-card">
      <div className="notice-meta">
        <span className={`badge badge-${notice.category.toLowerCase()}`}>{notice.category}</span>
        {notice.isDemo && <span className="badge badge-demo">Demo</span>}
        <time>{formatNoticeDate(notice.date, notice.isDemo)}</time>
      </div>
      <h3>{notice.title}</h3><p>{notice.summary}</p>
      <Link to="/news" aria-label={`Read ${notice.title}`}>Read update <ArrowRight size={16} /></Link>
    </article>
  );
}

function News() {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const { notices: noticeItems, isDemo, error } = useNotices();
  const categories = ["All", "Admissions", "Academic", "SDC", "Sports", "General"];
  const filtered = noticeItems.filter((notice) => (filter === "All" || notice.category === filter) && `${notice.title} ${notice.summary}`.toLowerCase().includes(query.toLowerCase()));
  const photos = [
    { title: "Learning at school", category: "Campus & Learning", image: "/assets/hero.svg" },
    { title: "School assembly", category: "Assemblies & Events", image: "/assets/hero.svg" },
    { title: "Sports and wellness", category: "Sports", image: "/assets/hero.svg" },
    { title: "Community partnership", category: "Community", image: "/assets/hero.svg" },
  ];
  return (
    <>
      <PageTitle eyebrow="Latest information" title="News & Gallery" text="Official notices and moments from school and community life." />
      <section className="section"><div className="container"><NoticeSourceMessage isDemo={isDemo} error={error} /><div className="news-tools"><div className="filter-pills" aria-label="Filter notices">{categories.map((category) => <button key={category} type="button" className={filter === category ? "active" : ""} onClick={() => setFilter(category)}>{category}</button>)}</div><label className="search-box"><span className="sr-only">Search notices</span><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notices" /></label></div><div className="notice-grid">{filtered.map((notice) => <NoticeCard key={notice.id} notice={notice} />)}</div>{filtered.length === 0 && <p className="empty-state">No notices match this search.</p>}</div></section>
      <section className="section soft-section"><div className="container"><SectionHeading eyebrow="Photo gallery" title="Campus life" /><div className="gallery-grid">{photos.map((photo, index) => <button type="button" key={photo.title} onClick={() => setLightbox(index)}><img src={photo.image} width="600" height="375" loading="lazy" alt={`${photo.title} placeholder`} /><span>{photo.category}</span></button>)}</div><p className="gallery-safeguarding"><ShieldCheck /> Gallery images are published with appropriate consent. No learner should be identified by full name alongside a photograph.</p></div></section>
      {lightbox !== null && <div className="lightbox" role="dialog" aria-modal="true" aria-label={photos[lightbox].title}><button type="button" aria-label="Close image" onClick={() => setLightbox(null)}><X /></button><img src={photos[lightbox].image} alt={photos[lightbox].title} /><h2>{photos[lightbox].title}</h2></div>}
    </>
  );
}

function Support() {
  const [submitted, setSubmitted] = useState(false);
  return (
    <>
      <PageTitle eyebrow="Partner with us" title="Build with the Kubatana community" text="Transparent, practical ways alumni, diaspora and organisations can strengthen the school." />
      <section className="section"><div className="container"><SectionHeading eyebrow="DEMO progress indicators" title="Sample community projects" /><div className="project-grid">{supportProjects.map((project) => <article className="project-card" key={project.id}><span className="badge">{project.status} · Demo</span><h2>{project.title}</h2><p>{project.summary}</p><div className="progress-label"><span>Illustrative progress</span><strong>{project.progress}% · Demo</strong></div><div className="progress"><span style={{width: `${project.progress}%`}} /></div></article>)}</div><p className="demo-explainer">Project progress figures are illustrative presentation values, not verified project measurements.</p></div></section>
      <section className="section soft-section"><div className="container partnership-grid"><div><p className="eyebrow">How to partner</p><h2>Start a transparent conversation</h2><p>We welcome enquiries from alumni, families abroad, NGOs and responsible corporate partners. Confirm project scope, receipts and implementation through the official School Head or SDC Treasurer.</p><div className="partner-contacts"><div><Mail /> School Head / office<br/><small>{schoolConfig.email || "Email contact not configured for this demo"}</small></div><div><HeartHandshake /> SDC Treasurer<br/><small>Contact details not provided for this demo</small></div></div></div><form className="form-card" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}><h3>Partner enquiry</h3>{submitted && <p className="notice-alert" role="status">This presentation form does not send or store enquiries. Configure an official school contact to enable submissions.</p>}<label>Organisation or name<input required /></label><label>Email or phone<input required /></label><label>Area of interest<select><option>Classroom & furniture</option><option>Books & library</option><option>ICT & solar</option><option>Sports & welfare</option><option>Other</option></select></label><label>Message<textarea required rows={5} /></label><button className="button button-primary" type="submit">Submit enquiry</button></form></div></section>
    </>
  );
}

function Contact() {
  const [honeypot, setHoneypot] = useState("");
  const [sent, setSent] = useState(false);
  const submit = (event: FormEvent) => { event.preventDefault(); if (honeypot) return; setSent(true); };
  return (
    <>
      <PageTitle eyebrow="Get in touch" title="Contact the School" text="Our official desk is available during office hours." />
      <section className="section"><div className="container contact-grid"><div><SectionHeading eyebrow="Visit or call" title="School office" /><address className="contact-list"><div><MapPin /><span><strong>Address</strong>{schoolConfig.address}</span></div><div><Phone /><span><strong>Phone</strong>{schoolConfig.phone ? <a href={`tel:${schoolConfig.phone}`}>{schoolConfig.phone}</a> : "Phone details not provided for this demo"}</span></div><div><Phone /><span><strong>WhatsApp</strong>{schoolConfig.whatsappUrl ? <a href={schoolConfig.whatsappUrl} target="_blank" rel="noreferrer">Send a WhatsApp message</a> : "WhatsApp details not provided for this demo"}</span></div><div><Mail /><span><strong>Email</strong>{schoolConfig.email ? <a href={`mailto:${schoolConfig.email}`}>{schoolConfig.email}</a> : "Email details not provided for this demo"}</span></div><div><Clock3 /><span><strong>Office hours</strong>{schoolConfig.officeHours}</span></div></address></div><div className="map-placeholder" role="img" aria-label="Map location for Kubatana Primary School"><MapPin /><strong>School location</strong><span>{schoolConfig.address}</span></div></div></section>
      <section className="section soft-section"><div className="container two-column"><div><SectionHeading eyebrow="Write to us" title="Send an enquiry" /><p>Use this form for general enquiries. It does not replace confidential conversations with the school office.</p></div><form className="form-card" onSubmit={submit}>{sent && <div className="notice-alert" role="status">This presentation form does not send or store messages. School contact details are not provided for this demo.</div>}<label className="honeypot">Website<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} /></label><label>Name<input required /></label><label>Email or phone<input required /></label><label>Subject<input required /></label><label>Message<textarea required rows={5} /></label><button className="button button-primary" type="submit">Submit demo enquiry</button></form></div></section>
    </>
  );
}

function NotFound() {
  return <section className="section"><div className="container empty-state"><h1>Page not found</h1><p>The page you requested does not exist.</p><Link className="button button-primary" to="/">Return home</Link></div></section>;
}

export default function App() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const routeNames: Record<string, string> = {
      "/": "Home",
      "/about": "About",
      "/academics": "Academics",
      "/admissions": "Admissions",
      "/student-life": "Student Life",
      "/news": "News & Gallery",
      "/support": "Partner & Support",
      "/contact": "Contact",
      "/admin": "Staff Notice Editor",
    };
    const routeName = routeNames[location.pathname] ?? "Page";
    document.title = `${routeName} | ${schoolConfig.name}`;
  }, [location.pathname]);
  return (
    <NoticesProvider>
      <Header />
      <main id="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/academics" element={<Academics />} />
          <Route path="/admissions" element={<Admissions />} />
          <Route path="/student-life" element={<StudentLife />} />
          <Route path="/news" element={<News />} />
          <Route path="/support" element={<Support />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      {schoolConfig.whatsappUrl && <a className="whatsapp-float" href={schoolConfig.whatsappUrl} target="_blank" rel="noreferrer" aria-label="Chat with Kubatana Primary School on WhatsApp"><Phone /><span>WhatsApp</span></a>}
    </NoticesProvider>
  );
}
