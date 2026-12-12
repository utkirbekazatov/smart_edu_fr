import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
    Users, BookOpen, Trophy, ArrowRight, Book, GraduationCap, 
    Phone, Mail, MapPin, Send, Code2, Brain, Award, Briefcase, Clock, Video,
    MonitorPlay, CheckCircle2, Target, Rocket, MessageSquareQuote, Cpu, Menu, X
} from 'lucide-react';

const API = 'https://smart-edu-backend-vdcl.onrender.com/api';

/* =====================================================================
   O'ZINGIZNIKIGA MOSLANG: quyidagi ro'yxatlarni tahrirlash kifoya.
   ===================================================================== */

// "Nega aynan biz?" kartalari
const WHY = [
    { icon: Code2, title: 'Amaliy darslar', text: "Nazariyadan ko'ra amaliyotga ko'proq e'tibor: har darsda real vazifa va mini-loyiha." },
    { icon: Users, title: 'Kichik guruhlar', text: "Har bir o'quvchiga e'tibor yetishi uchun guruhlar kichik tutiladi." },
    { icon: Award, title: 'Tajribali ustozlar', text: "Darslarni o'z sohasida amaliy tajribaga ega mutaxassislar olib boradi." },
    { icon: Briefcase, title: "Kasbga yo'naltirish", text: "Portfolio tayyorlash va ish izlash bo'yicha maslahat beriladi." },
];

// Kurs mavzulari (yo'nalish -> mavzular ro'yxati)
const TOPICS = [
    { icon: Code2, color: '#00B4D8', title: 'Frontend dasturlash',
      items: ['HTML va CSS asoslari', 'JavaScript', 'React', 'Git va GitHub', 'Responsiv dizayn', 'Mini-loyiha va portfolio'] },
    { icon: Cpu, color: '#8b5cf6', title: 'Backend dasturlash',
      items: ["Dasturlash tili asoslari", "Ma'lumotlar bazasi (SQL)", 'REST API yaratish', 'Autentifikatsiya', 'Serverga joylash (deploy)', 'Haqiqiy loyiha'] },
    { icon: Brain, color: '#10b981', title: "Sun'iy intellekt asoslari",
      items: ['Python asoslari', "Ma'lumotlar bilan ishlash", "Mashinaviy o'qitish kirish", "AI vositalaridan unumli foydalanish", 'Prompt yozish', 'Amaliy mini-loyiha'] },
];

// Bitiruvchilar fikrlari. Haqiqiy fikrlarni shu yerga qo'shing:
// { name: 'Ism Familiya', role: 'Hozirgi kasbi', text: 'Fikri' }
// Ro'yxat bo'sh bo'lsa, bo'limda "tez orada" xabari ko'rinadi.
const STORIES = [];

/* ===================================================================== */

const money = (n) => new Intl.NumberFormat('uz-UZ').format(n || 0);
const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

function LandingPage() {
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [status, setStatus] = useState('loading'); // loading | ok | error
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        let alive = true;
        axios.get(`${API}/public/overview`, { timeout: 90000 })
            .then(r => { if (alive) { setData(r.data); setStatus('ok'); } })
            .catch(() => { if (alive) setStatus('error'); });
        return () => { alive = false; };
    }, []);

    const stats = data?.stats;
    const courses = data?.courses || [];
    const teachers = data?.teachers || [];

    const scrollToSection = (sectionId) => {
        const element = document.getElementById(sectionId);
        if (element) {
            const yOffset = -90; 
            const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <div style={{backgroundColor: '#050B14', color: '#FFFFFF', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
            
            <style>
                {`
                .nav-link { color: #A3AED0; font-size: 15.5px; font-weight: 500; cursor: pointer; position: relative; padding-bottom: 6px; transition: color 0.3s ease; white-space: nowrap; }
                .nav-link::after { content: ''; position: absolute; width: 100%; height: 2px; bottom: 0; left: 0; background-color: #00B4D8; transform: scaleX(0); transform-origin: bottom left; transition: transform 0.3s ease-out; }
                .nav-link:hover::after { transform: scaleX(1); }
                .nav-link:hover { color: #00B4D8; }
                .logo-text { white-space: nowrap; }
                
                .btn-blue { background: #0076B6; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 10px; white-space: nowrap; transition: all 0.3s ease; }
                .btn-blue:hover { background: #0088CC; box-shadow: 0 0 20px rgba(0, 136, 204, 0.4); transform: translateY(-2px); }
                .btn-gold { background: #CA9E2C; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 10px; white-space: nowrap; transition: all 0.3s ease; }
                .btn-gold:hover { background: #D4A336; box-shadow: 0 4px 15px rgba(202, 158, 44, 0.3); transform: translateY(-2px); }
                .btn-outline { background: #111A24; color: white; border: 1px solid #1F2E40; padding: 12px 24px; border-radius: 10px; font-size: 15px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: all 0.3s ease; }
                .btn-outline:hover { background: #182433; border-color: #304761; }

                .contact-input { width: 100%; background: #050B14; border: 1px solid rgba(255, 255, 255, 0.1); color: #FFFFFF; padding: 15px 20px; border-radius: 8px; font-size: 15px; outline: none; transition: all 0.3s ease; box-sizing: border-box; margin-bottom: 20px; }
                .contact-input:focus { border-color: #00B4D8; box-shadow: 0 0 10px rgba(0, 180, 216, 0.2); }
                .contact-input::placeholder { color: #4B5563; }


                .nav-main { display: flex; gap: 32px; align-items: center; }
                .menu-toggle { display: none; background: none; border: none; color: #fff; cursor: pointer; padding: 4px; }
                @media (max-width: 1380px) { .nav-main { gap: 20px; } .nav-link { font-size: 14.5px; } }
                @media (max-width: 1060px) {
                    .menu-toggle { display: flex; }
                    .nav-main { display: none; position: absolute; top: 100%; left: 0; right: 0; flex-direction: column; align-items: flex-start; gap: 0; padding: 10px 4% 18px; background: rgba(5,12,22,0.98); border-bottom: 1px solid rgba(255,255,255,0.06); }
                    .nav-main.open { display: flex; }
                    .nav-main .nav-link { width: 100%; text-align: left; padding: 14px 0; font-size: 16px; border-bottom: 1px solid rgba(255,255,255,0.04); }
                    .nav-main .nav-link::after { display: none; }
                }
                @media (max-width: 480px) {
                    .btn-outline { padding: 9px 12px; font-size: 13px; }
                    .logo-text span:last-child { font-size: 20px !important; }
                }
                .sec { padding: 80px 4%; }
                .sec.alt { background: #09101E; }
                .sec-head { text-align: center; margin-bottom: 48px; }
                .sec-head p { color: #00B4D8; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 1.5px; margin: 0 0 10px; }
                .sec-head h2 { font-size: clamp(26px, 3.2vw, 38px); font-weight: 800; margin: 0 0 12px; color: #fff; }
                .sec-head span { color: #8B95A5; font-size: 16px; }
                .card-grid { display: grid; gap: 22px; max-width: 1300px; margin: 0 auto; }
                .card-grid.four { grid-template-columns: repeat(4, 1fr); }
                .card-grid.three { grid-template-columns: repeat(3, 1fr); }
                .card-flex { display: flex; flex-wrap: wrap; justify-content: center; gap: 22px; max-width: 1300px; margin: 0 auto; }
                .card-flex > .dark-card { width: 270px; max-width: 100%; }
                .dark-card { background: #0B1424; border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; padding: 28px; text-align: left; transition: transform .25s, border-color .25s, box-shadow .25s; display: flex; flex-direction: column; gap: 6px; }
                .sec.alt .dark-card { background: #050B14; }
                .dark-card:hover { transform: translateY(-5px); border-color: rgba(0,180,216,0.4); box-shadow: 0 14px 34px rgba(0,0,0,0.35); }
                .dark-card.center { align-items: center; text-align: center; }
                .dark-card h4 { margin: 8px 0 0; font-size: 19px; color: #fff; }
                .dark-card p { margin: 0; color: #8B95A5; font-size: 14.5px; line-height: 1.6; flex: 1; }
                .dark-card .ic { width: 52px; height: 52px; border-radius: 14px; background: rgba(255,255,255,0.05); display: grid; place-items: center; color: #00B4D8; }
                .big-avatar { width: 84px; height: 84px; border-radius: 50%; display: grid; place-items: center; font-size: 28px; font-weight: 800; color: #fff; margin-bottom: 6px; }
                .mini-avatar { width: 40px; height: 40px; border-radius: 50%; background: #00B4D8; color: #fff; display: grid; place-items: center; font-weight: 700; flex-shrink: 0; }
                .who { display: flex; align-items: center; gap: 12px; } .who small { display: block; color: #8B95A5; }
                .course-foot { display: flex; justify-content: space-between; align-items: center; margin: 14px 0 10px; gap: 8px; flex-wrap: wrap; }
                .course-foot b { font-size: 20px; color: #fff; } .course-foot small { font-size: 12px; color: #8B95A5; font-weight: 400; }
                .pill { background: rgba(0,180,216,0.12); color: #00B4D8; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; }
                .btn-outline.wide { width: 100%; text-align: center; }
                .check { list-style: none; margin: 14px 0 0; padding: 0; display: grid; gap: 11px; }
                .check li { display: flex; align-items: center; gap: 10px; color: #C5CEDD; font-size: 14.5px; }
                .stat-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; max-width: 1100px; margin: 0 auto; background: #0B1424; border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 30px 20px; }
                .stat-box { text-align: center; } .stat-box b { display: block; font-size: 38px; font-weight: 800; line-height: 1.1; } .stat-box span { color: #8B95A5; font-size: 14px; }
                .soft { max-width: 760px; margin: 0 auto; background: #0B1424; border: 1px dashed rgba(255,255,255,0.14); border-radius: 18px; padding: 40px 28px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; }
                .sec.alt .soft { background: #050B14; }
                .soft h4 { margin: 4px 0 0; font-size: 21px; } .soft p { margin: 0; color: #8B95A5; line-height: 1.6; max-width: 520px; }
                .wide-soft { max-width: 900px; }
                .feat-row { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin: 6px 0; }
                .feat-row span { display: flex; align-items: center; gap: 7px; background: rgba(255,255,255,0.05); padding: 8px 14px; border-radius: 20px; font-size: 13.5px; color: #C5CEDD; }
                .spin { width: 30px; height: 30px; border: 3px solid rgba(255,255,255,0.12); border-top-color: #00B4D8; border-radius: 50%; animation: spinL .8s linear infinite; }
                @keyframes spinL { to { transform: rotate(360deg); } }
                .footer { border-top: 1px solid rgba(255,255,255,0.06); padding: 36px 4% 30px; display: flex; flex-direction: column; align-items: center; gap: 18px; background: #050B14; }
                .foot-brand { display: flex; align-items: center; gap: 10px; font-size: 20px; }
                .foot-links { display: flex; flex-wrap: wrap; gap: 8px 26px; justify-content: center; }
                .foot-links span { color: #A3AED0; cursor: pointer; font-size: 14px; transition: color .2s; } .foot-links span:hover { color: #00B4D8; }
                .footer small { color: #6B7588; }
                @media (max-width: 1100px) { .card-grid.four { grid-template-columns: 1fr 1fr; } .card-grid.three { grid-template-columns: 1fr 1fr; } }
                @media (max-width: 700px) { .card-grid.four, .card-grid.three { grid-template-columns: 1fr; } .stat-strip { grid-template-columns: 1fr 1fr; } .sec { padding: 56px 5%; } }

                @keyframes float {
                    0% { transform: translateY(0px); }
                    50% { transform: translateY(-20px); }
                    100% { transform: translateY(0px); }
                }
                .hero-image-container {
                    animation: float 6s ease-in-out infinite;
                    position: relative;
                    z-index: 2;
                }
                .hero-glow {
                    position: absolute;
                    width: min(400px, 90vw);
                    height: min(400px, 90vw);
                    background: radial-gradient(circle, rgba(0,180,216,0.15) 0%, rgba(0,0,0,0) 70%);
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    z-index: -1;
                    pointer-events: none;
                }
                `}
            </style>

            {/* NAVBAR (Endi qat'iy fixed qilingan, pastga tushganda ham turaveradi) */}
            <header style={{ 
                position: 'fixed', top: 0, left: 0, width: '100%', boxSizing: 'border-box',
                zIndex: 1000, backgroundColor: 'rgba(5, 12, 22, 0.9)',
                backdropFilter: 'blur(12px)', display: 'flex', justifyContent: 'space-between', 
                alignItems: 'center', padding: '18px max(4%, calc((100% - 1320px) / 2))', borderBottom: '1px solid rgba(255,255,255,0.03)', gap: '20px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                    <div style={{ background: 'rgba(0, 180, 216, 0.1)', padding: '8px', borderRadius: '8px', color: '#00B4D8' }}>
                        <GraduationCap size={30} />
                    </div>
                    <div className="logo-text" style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.1' }}>
                        <span style={{ fontSize: '9px', letterSpacing: '2px', color: '#8B95A5', fontWeight: 'bold' }}>ZAMONAVIY</span>
                        <span style={{ fontSize: '25px', fontWeight: '900', color: '#FFFFFF', letterSpacing: '0.5px' }}>
                            SmartEdu<span style={{ color: '#00B4D8' }}>.</span>
                        </span>
                    </div>
                </div>

                <nav className={`nav-main ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(false)}>
                    <span className="nav-link" onClick={() => scrollToSection('about')}>Biz haqimizda</span>
                    <span className="nav-link" onClick={() => scrollToSection('instructors')}>Instruktorlar</span>
                    <span className="nav-link" onClick={() => scrollToSection('success-stories')}>Success Stories</span>
                    <span className="nav-link" onClick={() => scrollToSection('courses')}>Kurslar</span>
                    <span className="nav-link" onClick={() => scrollToSection('topics')}>Kurs Mavzulari</span>
                    <span className="nav-link" onClick={() => scrollToSection('video-courses')}>Video Kurs</span>
                    <span className="nav-link" onClick={() => scrollToSection('contact')}>Aloqa</span>
                </nav>

                <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button onClick={() => navigate('/login')} className="btn-outline">
                        Kabinetga kirish
                    </button>
                    <button className="menu-toggle" aria-label="Menyu" onClick={() => setMenuOpen(o => !o)}>
                        {menuOpen ? <X size={26} /> : <Menu size={26} />}
                    </button>
                </div>
            </header>

            {/* HERO SECTION */}
            {/* Header fixed bo'lgani uchun, bu blok tepaga kirib ketmasligi uchun paddingTop qo'shildi */}
            <div id="about" style={{position: 'relative', paddingTop: '100px' }}>
                <main style={{ 
                    padding: '40px max(4%, calc((100% - 1320px) / 2)) 80px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between', 
                    flexWrap: 'wrap', 
                    gap: '50px' 
                }}>
                    
                    <div style={{ flex: '1', minWidth: '350px', position: 'relative', zIndex: 2, textAlign: 'left' }}>
                        <p style={{ color: '#00B4D8', fontWeight: 'bold', letterSpacing: '1px', fontSize: '12px', textTransform: 'uppercase', marginBottom: '20px' }}>
                            • Kelajak kasblari akademiyasi
                        </p>
                        
                        {/* Sarlavha hajmi kichraytirildi */}
                        <h1 style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: '800', lineHeight: '1.2', margin: '0 0 24px 0', color: '#FFFFFF' }}>
                            Kelajak kasblarini <br/> <span style={{ color: '#00B4D8' }}>Biz bilan o'rganing!</span>
                        </h1>
                        
                        <p style={{ color: '#8B95A5', fontSize: '16px', maxWidth: '550px', lineHeight: '1.6', marginBottom: '40px' }}>
                            Bizning o'quv markazimizda zamonaviy dasturlash, sun'iy intellekt va eng so'nggi texnologiyalar xalqaro metodika asosida amaliy darslar orqali o'rgatiladi.
                        </p>
                        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                            <button className="btn-blue" onClick={() => scrollToSection('courses')}>Kursni boshlash <ArrowRight size={18} /></button>
                            <button className="btn-gold" onClick={() => scrollToSection('topics')}><Book size={18} /> Kurs Mavzulari</button>
                        </div>
                    </div>

                    <div style={{ flex: '1', minWidth: '350px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', position: 'relative' }}>
                        <div className="hero-image-container" style={{ width: '100%', maxWidth: '620px' }}>
                            <div className="hero-glow"></div>
                            <img 
                                src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1000&auto=format&fit=crop" 
                                alt="Dasturlash muhiti" 
                                style={{ 
                                    width: '100%', 
                                    height: 'auto', 
                                    borderRadius: '20px', 
                                    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                                    border: '1px solid rgba(255,255,255,0.05)'
                                }} 
                            />
                            {/* Rasm ostidagi 99% yozuvli kartocha butunlay olib tashlandi */}
                        </div>
                    </div>

                </main>
            </div>

            {/* RAQAMLAR */}
            <div style={{ padding: '10px 4% 70px' }}>
                <div className="stat-strip">
                    {[
                        { v: stats?.students, l: "O'quvchilar", c: '#00B4D8' },
                        { v: stats?.teachers, l: "O'qituvchilar", c: '#8b5cf6' },
                        { v: stats?.courses, l: 'Kurslar', c: '#10b981' },
                        { v: stats?.groups, l: 'Faol guruhlar', c: '#CA9E2C' },
                    ].map(x => (
                        <div key={x.l} className="stat-box">
                            <b style={{ color: x.c }}>{status === 'ok' ? x.v : '—'}</b>
                            <span>{x.l}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* NEGA BIZ */}
            <div id="why" className="sec">
                <SectionHead tag="Afzalliklar" title="Nega aynan SmartEdu?" sub="O'qitishda bizni ajratib turadigan asosiy jihatlar." />
                <div className="card-grid four">
                    {WHY.map(w => (
                        <div key={w.title} className="dark-card">
                            <div className="ic"><w.icon size={26} /></div>
                            <h4>{w.title}</h4>
                            <p>{w.text}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* INSTRUKTORLAR */}
            <div id="instructors" className="sec alt">
                <SectionHead tag="Jamoa" title="Tajribali Instruktorlar" sub="Sizni o'rgatadigan mutaxassislar bilan tanishing." />
                {teachers.length ? (
                    <div className="card-flex">
                        {teachers.map((t, i) => (
                            <div key={t.id} className="dark-card center">
                                <div className="big-avatar" style={{ background: `linear-gradient(135deg, ${AV[i % AV.length][0]}, ${AV[i % AV.length][1]})` }}>{initials(t.name)}</div>
                                <h4>{t.name}</h4>
                                <p>SmartEdu o'qituvchisi</p>
                            </div>
                        ))}
                    </div>
                ) : <Soft status={status} empty="Instruktorlar ro'yxati tez orada e'lon qilinadi." />}
            </div>

            {/* SUCCESS STORIES */}
            <div id="success-stories" className="sec">
                <SectionHead tag="Natijalar" title="Success Stories" sub="Bitiruvchilarimiz hikoyalari." />
                {STORIES.length ? (
                    <div className="card-grid three">
                        {STORIES.map((st, i) => (
                            <div key={i} className="dark-card">
                                <MessageSquareQuote size={26} color="#00B4D8" />
                                <p style={{ fontStyle: 'italic', margin: '14px 0 18px' }}>"{st.text}"</p>
                                <div className="who"><span className="mini-avatar">{initials(st.name)}</span><div><b>{st.name}</b><small>{st.role}</small></div></div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="soft">
                        <Trophy size={34} color="#CA9E2C" />
                        <h4>Birinchi bitiruvchilarimiz yo'lda</h4>
                        <p>Bitiruvchilarimizning muvaffaqiyat hikoyalari shu yerda e'lon qilinadi. Siz ham ulardan biri bo'lishingiz mumkin!</p>
                        <button className="btn-blue" onClick={() => scrollToSection('contact')}>Kursga yozilish <ArrowRight size={18} /></button>
                    </div>
                )}
            </div>

            {/* KURSLAR */}
            <div id="courses" className="sec alt">
                <SectionHead tag="Yo'nalishlar" title="Mavjud Kurslar" sub="O'zingizga mos yo'nalishni tanlang." />
                {courses.length ? (
                    <div className="card-grid three">
                        {courses.map((c, i) => (
                            <div key={c.id} className="dark-card course" style={{ borderTop: `3px solid ${AV[i % AV.length][0]}` }}>
                                <div className="ic" style={{ color: AV[i % AV.length][0] }}><BookOpen size={26} /></div>
                                <h4>{c.name}</h4>
                                <p>{c.description || "Kurs haqida batafsil ma'lumot olish uchun biz bilan bog'laning."}</p>
                                <div className="course-foot">
                                    <b>{money(c.price)} <small>so'm / oyiga</small></b>
                                    <span className="pill">{c.groups_count} ta guruh</span>
                                </div>
                                <button className="btn-outline wide" onClick={() => scrollToSection('contact')}>Batafsil so'rash</button>
                            </div>
                        ))}
                    </div>
                ) : <Soft status={status} empty="Kurslar tez orada e'lon qilinadi." />}
            </div>

            {/* KURS MAVZULARI */}
            <div id="topics" className="sec">
                <SectionHead tag="Dastur" title="Kurs Mavzulari" sub="Har bir yo'nalishda nimalarni o'rganasiz." />
                <div className="card-grid three">
                    {TOPICS.map(t => (
                        <div key={t.title} className="dark-card">
                            <div className="ic" style={{ color: t.color }}><t.icon size={26} /></div>
                            <h4>{t.title}</h4>
                            <ul className="check">
                                {t.items.map(it => <li key={it}><CheckCircle2 size={16} color={t.color} />{it}</li>)}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            {/* VIDEO KURSLAR */}
            <div id="video-courses" className="sec alt">
                <SectionHead tag="Masofaviy ta'lim" title="Masofaviy Video Kurslar" sub="Istalgan joyda, o'zingizga qulay vaqtda o'rganing." />
                <div className="soft wide-soft">
                    <MonitorPlay size={38} color="#00B4D8" />
                    <h4>Video kurslar tez orada ishga tushadi</h4>
                    <div className="feat-row">
                        <span><Video size={16} /> Yozib olingan darslar</span>
                        <span><Clock size={16} /> O'z tezligingizda</span>
                        <span><Target size={16} /> Amaliy vazifalar</span>
                        <span><Rocket size={16} /> Loyiha bilan yakun</span>
                    </div>
                    <p>E'lon qilinganda birinchilardan bo'lib xabar olish uchun biz bilan bog'laning.</p>
                    <button className="btn-blue" onClick={() => scrollToSection('contact')}>Xabardor bo'lish <ArrowRight size={18} /></button>
                </div>
            </div>

            {/* ALOQA BO'LIMI */}
            <div id="contact" style={{ padding: '100px 4%', background: '#09101E', borderTop: '1px solid rgba(255,255,255,0.02)' }}>
                <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                    <p style={{ color: '#00B4D8', fontWeight: 'bold', fontSize: '14px', textTransform: 'uppercase', marginBottom: '10px' }}>
                        Bog'lanish
                    </p>
                    <h2 style={{ fontSize: '40px', fontWeight: '800', margin: '0 0 15px 0' }}>Savollaringiz bormi?</h2>
                    <p style={{ color: '#8B95A5', fontSize: '16px', maxWidth: '500px', margin: '0 auto' }}>
                        Kurslarimiz haqida batafsil ma'lumot olish uchun quyidagi forma orqali bizga xabar qoldiring.
                    </p>
                </div>
                
                <div style={{ display: 'flex', gap: '50px', flexWrap: 'wrap', maxWidth: '1100px', margin: '0 auto' }}>
                    <div style={{ flex: '1', minWidth: '300px' }}>
                        <div style={{ background: '#050B14', padding: '40px', borderRadius: '15px', border: '1px solid rgba(255,255,255,0.05)', height: '100%' }}>
                            <h3 style={{ fontSize: '24px', marginBottom: '30px', marginTop: 0 }}>Kontakt ma'lumotlari</h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px' }}>
                                <div style={{ background: 'rgba(0, 180, 216, 0.1)', padding: '15px', borderRadius: '12px', color: '#00B4D8' }}><Phone size={24} /></div>
                                <div>
                                    <p style={{ color: '#8B95A5', fontSize: '14px', margin: '0 0 5px 0' }}>Telefon raqam</p>
                                    <p style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>+998 90 123 45 67</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px' }}>
                                <div style={{ background: 'rgba(0, 180, 216, 0.1)', padding: '15px', borderRadius: '12px', color: '#00B4D8' }}><Mail size={24} /></div>
                                <div>
                                    <p style={{ color: '#8B95A5', fontSize: '14px', margin: '0 0 5px 0' }}>Elektron pochta</p>
                                    <p style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>info@smartedu.uz</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                <div style={{ background: 'rgba(0, 180, 216, 0.1)', padding: '15px', borderRadius: '12px', color: '#00B4D8' }}><MapPin size={24} /></div>
                                <div>
                                    <p style={{ color: '#8B95A5', fontSize: '14px', margin: '0 0 5px 0' }}>Manzil</p>
                                    <p style={{ fontSize: '16px', fontWeight: '600', margin: 0, lineHeight: '1.4' }}>Toshkent shahar, Yunusobod tumani, 4-mavze</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div style={{ flex: '1.5', minWidth: '300px' }}>
                        <div style={{ background: 'rgba(255,255,255,0.01)', padding: '40px', borderRadius: '15px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <form onSubmit={(e) => e.preventDefault()}>
                                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                                    <div style={{ flex: '1', minWidth: '200px' }}><input type="text" placeholder="Ismingiz" className="contact-input" required /></div>
                                    <div style={{ flex: '1', minWidth: '200px' }}><input type="tel" placeholder="Telefon raqamingiz" className="contact-input" required /></div>
                                </div>
                                <input type="text" placeholder="Mavzu" className="contact-input" />
                                <textarea placeholder="Xabaringizni yozing..." className="contact-input" style={{ minHeight: '150px', resize: 'vertical' }} required></textarea>
                                <button type="submit" className="btn-blue" style={{ width: '100%', justifyContent: 'center', padding: '15px' }}><Send size={18} /> Xabarni yuborish</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {/* FOOTER */}
            <footer className="footer">
                <div className="foot-brand">
                    <GraduationCap size={22} color="#00B4D8" />
                    <b>SmartEdu<span style={{ color: '#00B4D8' }}>.</span></b>
                </div>
                <div className="foot-links">
                    <span onClick={() => scrollToSection('instructors')}>Instruktorlar</span>
                    <span onClick={() => scrollToSection('courses')}>Kurslar</span>
                    <span onClick={() => scrollToSection('topics')}>Mavzular</span>
                    <span onClick={() => scrollToSection('contact')}>Aloqa</span>
                    <span onClick={() => navigate('/login')}>Kabinetga kirish</span>
                </div>
                <small>© {new Date().getFullYear()} SmartEdu. Barcha huquqlar himoyalangan.</small>
            </footer>

        </div>
    );
}

const AV = [['#00B4D8', '#2563eb'], ['#8b5cf6', '#6d28d9'], ['#10b981', '#047857'], ['#CA9E2C', '#b45309']];

function SectionHead({ tag, title, sub }) {
    return (
        <div className="sec-head">
            <p>{tag}</p>
            <h2>{title}</h2>
            <span>{sub}</span>
        </div>
    );
}

function Soft({ status, empty }) {
    return (
        <div className="soft">
            {status === 'loading' && <><div className="spin" /><p>Yuklanmoqda... (server uyg'onishi 1 daqiqagacha olishi mumkin)</p></>}
            {status === 'error' && <p>Ma'lumotlarni yuklab bo'lmadi. Sahifani yangilab ko'ring.</p>}
            {status === 'ok' && <p>{empty}</p>}
        </div>
    );
}

export default LandingPage;
