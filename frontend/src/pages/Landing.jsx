import { ArrowDownRight, ArrowRight, CalendarCheck2, ChartNoAxesCombined, Clock3, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import ThemeMenu from '../components/ThemeCustomizer.jsx';

const highlights = [
  { icon: ChartNoAxesCombined, title: 'Know where you stand', text: 'See your subject-wise attendance at a glance, without spreadsheet gymnastics.' },
  { icon: CalendarCheck2, title: 'Plan the whole week', text: 'Bring class slots, campus events, exams, and deadlines into one calm view.' },
  { icon: Clock3, title: 'Make your next move', text: 'Find how many classes you need to attend—or how many you can safely miss.' }
];

export default function Landing() {
  return <div className="landing">
    <header className="landing-nav">
      <Link to="/" className="brand"><span className="brand-icon"><Sparkles size={17} /></span><span className="brand-copy"><strong>Attendly</strong><small>College Attendance Tracker &amp; Academic Calendar</small></span></Link>
      <div className="landing-links"><a href="#why-attendly">Why Attendly</a><ThemeMenu /><Link to="/login">Log in</Link><Link className="button button-primary button-small" to="/register">Get started <ArrowRight size={15} /></Link></div>
    </header>
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-kicker"><span className="kicker-dot" /> A little more in control</span>
          <h1>Track Your College Attendance &amp; Never Miss a Target</h1>
          <p>College Attendance Tracker &amp; Academic Calendar. Keep attendance, class schedules, exams, and deadlines in one clear view.</p>
          <div className="hero-actions"><Link to="/register" className="button button-primary">Start planning free <ArrowRight size={17} /></Link><a className="text-link" href="#why-attendly">See how it works <ArrowDownRight size={16} /></a></div>
          <div className="hero-note"><span className="avatar-stack"><i>✓</i><i>✓</i><i>✓</i></span><span>Built for the everyday student life</span></div>
        </div>
        <div className="hero-art">
          <div className="hero-sticker sticker-top">one less thing to worry about <Sparkles size={14} /></div>
          <div className="hero-card">
            <div className="hero-card-head"><div><small>MONDAY, OCTOBER 14</small><h3>Your day, at a glance</h3></div><div className="tiny-avatar">S</div></div>
            <div className="hero-stat"><div className="ring-chart"><span>82<small>%</small></span></div><div><strong>Looking good!</strong><p>Overall attendance</p></div><span className="trend">↗ 4.2%</span></div>
            <div className="hero-class-label">UP NEXT <span>2 classes</span></div>
            <div className="hero-class"><i className="subject-dot dot-coral" /><span><b>Data Structures &amp; Algorithms</b><small>CS Block · 10:30 AM</small></span><span className="class-tag">in 20m</span></div>
            <div className="hero-class"><i className="subject-dot dot-violet" /><span><b>Database Management Systems</b><small>CS Lab 2 · 1:00 PM</small></span><span className="class-tag tag-muted">1:00 PM</span></div>
            <div className="hero-card-foot"><span>On track for your 75% goal</span><span>✦</span></div>
          </div>
          <div className="hero-sticker sticker-bottom"><span>✦</span> Keep showing up, it adds up.</div>
          <span className="hero-sparkle spark-a">✳</span><span className="hero-sparkle spark-b">✴</span>
        </div>
      </section>
      <section id="why-attendly" className="highlights-section">
        <div className="section-heading"><span className="eyebrow">A kinder way to keep up</span><h2>Less guessing.<br /><em>More good days.</em></h2></div>
        <div className="highlight-grid">{highlights.map(({ icon: Icon, title, text }) =>
          <article className="highlight-card" key={title}><span className="highlight-icon"><Icon size={20} /></span><h3>{title}</h3><p>{text}</p></article>
        )}</div>
      </section>
      <section className="bottom-cta"><span className="eyebrow">Your semester starts here</span><h2>Feel a little more<br />caught up.</h2><Link to="/register" className="button button-primary">Make your free account <ArrowRight size={16} /></Link></section>
    </main>
    <footer className="landing-footer"><Link to="/" className="brand"><span className="brand-icon"><Sparkles size={15} /></span><span className="brand-copy"><strong>Attendly</strong><small>College Attendance Tracker &amp; Academic Calendar</small></span></Link><span>Made for students ✦</span></footer>
  </div>;
}
