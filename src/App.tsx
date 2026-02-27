import { motion, useScroll, useTransform, useInView, AnimatePresence } from "motion/react";
import { ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Play, Star, Menu, X, Search } from "lucide-react";
import { useState, useRef, useEffect, useDeferredValue, useMemo } from "react";
import Fuse from "fuse.js";

// --- Reusable Components ---

const Section = ({ children, className = "", id = "" }: { children: React.ReactNode, className?: string, id?: string }) => (
  <section id={id} className={`py-20 md:py-32 ${className}`}>
    <div className="section-container">
      {children}
    </div>
  </section>
);

const Reveal = ({ children, delay = 0, className = "" }: { children: React.ReactNode, delay?: number, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.7, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
    className={className}
  >
    {children}
  </motion.div>
);

const SectionHeader = ({ title, subtitle, align = "center" }: { title: string, subtitle?: string, align?: "left" | "center" }) => (
  <div className={`mb-16 ${align === "center" ? "text-center mx-auto max-w-3xl" : "max-w-2xl"}`}>
    {subtitle && <p className="text-xs font-bold tracking-widest uppercase text-zinc-500 mb-4">{subtitle}</p>}
    <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif leading-tight text-zinc-900 tracking-tight">
      {title}
    </h2>
  </div>
);

const AnimatedNumber = ({ value, decimals = 0, duration = 2, prefix = "", suffix = "" }: { value: number, decimals?: number, duration?: number, prefix?: string, suffix?: string }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (isInView) {
      let startTimestamp: number;
      const step = (timestamp: number) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / (duration * 1000), 1);
        const easeProgress = 1 - Math.pow(1 - progress, 4);
        setDisplayValue(easeProgress * value);
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          setDisplayValue(value);
        }
      };
      window.requestAnimationFrame(step);
    }
  }, [isInView, value, duration]);

  return <span ref={ref}>{prefix}{displayValue.toFixed(decimals)}{suffix}</span>;
};

// --- Page Sections ---

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 py-4 pointer-events-none">
      <div className="max-w-5xl mx-auto pointer-events-auto">
        <nav className="glass-nav rounded-full px-6 py-3 flex items-center justify-between transition-all duration-300">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-zinc-900 rounded-sm flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-full" />
            </div>
            <span className="font-bold text-lg tracking-tight">Unikorns <span className="font-normal text-zinc-500">Work</span></span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-600">
            <a href="#case-studies" className="hover:text-zinc-900 transition-colors">Case studies</a>
            <a href="#how-to-start" className="hover:text-zinc-900 transition-colors">How to start</a>
            <a href="#reviews" className="hover:text-zinc-900 transition-colors">Reviews</a>
            <a href="#benefits" className="hover:text-zinc-900 transition-colors">Benefits</a>
            <a href="#comparison" className="hover:text-zinc-900 transition-colors">Market comparison</a>
            <a href="#faq" className="hover:text-zinc-900 transition-colors">FAQ</a>
          </div>

          <div className="hidden md:block">
            <button className="btn-modern !py-2 !px-5 !text-xs">Contact</button>
          </div>

          {/* Mobile Toggle */}
          <button className="md:hidden p-2" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden absolute top-full left-4 right-4 mt-2 glass-nav rounded-2xl p-4 flex flex-col gap-4 pointer-events-auto">
            <a href="#case-studies" className="text-sm font-medium p-2" onClick={() => setIsOpen(false)}>Case studies</a>
            <a href="#how-to-start" className="text-sm font-medium p-2" onClick={() => setIsOpen(false)}>How to start</a>
            <a href="#reviews" className="text-sm font-medium p-2" onClick={() => setIsOpen(false)}>Reviews</a>
            <a href="#benefits" className="text-sm font-medium p-2" onClick={() => setIsOpen(false)}>Benefits</a>
            <a href="#comparison" className="text-sm font-medium p-2" onClick={() => setIsOpen(false)}>Market comparison</a>
            <a href="#faq" className="text-sm font-medium p-2" onClick={() => setIsOpen(false)}>FAQ</a>
            <button className="btn-modern w-full mt-2">Contact</button>
          </div>
        )}
      </div>
    </header>
  );
};

const Hero = () => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, 200]);
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);

  return (
    <section className="relative min-h-[90vh] flex flex-col items-center justify-center pt-32 pb-20 overflow-hidden">
   {/* Background Video with Parallax */}
<motion.div 
  style={{ y, opacity }}
  className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
>
   <iframe
    src="https://player.cloudinary.com/embed/?cloud_name=dmizd6eps&public_id=grok-video-57198911-cbe8-4271-8b68-b737564a5b1b_ichfec&autoplay=true&loop=true&muted=true&controls=false"
    className="w-full h-full object-cover opacity-40 mix-blend-multiply scale-[1.2]" // scale pomaga uniknąć czarnych pasów przy paralaksie
    style={{ 
      aspectRatio: "16 / 9",
      pointerEvents: "none" // Upewnia się, że kliknięcia przechodzą przez wideo
    }}
    allow="autoplay; fullscreen; encrypted-media"
    frameBorder="0"
  />
</motion.div>

      <div className="section-container relative z-10 flex flex-col items-center text-center">
        <Reveal>
          <div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full shadow-sm border border-zinc-100 mb-8">
            <div className="w-4 h-4 bg-zinc-900 rounded-sm flex items-center justify-center text-white text-[8px] font-bold">C</div>
            <div className="flex gap-0.5 text-[#FFC107]">
              {[...Array(5)].map((_, i) => <Star key={i} size={12} fill="currentColor" />)}
            </div>
            <span className="text-xs font-bold ml-1"><AnimatedNumber value={5} decimals={1} /></span>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <h1 className="text-5xl md:text-7xl lg:text-[80px] font-serif leading-[0.95] tracking-tight text-zinc-900 max-w-5xl mx-auto mb-8">
            Creative department for brands without in-house capacity
          </h1>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="text-lg md:text-xl text-zinc-600 max-w-2xl mx-auto">
            Scale your creative capacity: flexible, high-quality, and cost-effective.
          </p>
        </Reveal>
      </div>
    </section>
  );
};

const TrustedBy = () => {
  const logos = [
    { name: "Testportal", icon: <div className="w-6 h-6 rounded-full border-[3px] border-current" /> },
    { name: "Shopbox AI", icon: <div className="w-5 h-5 bg-current rounded-sm rotate-45" /> },
    { name: "Lyssna", icon: <div className="w-6 h-6 border-t-[3px] border-r-[3px] border-current rounded-tr-lg" /> },
    { name: "AlohaCamp", icon: <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-b-[16px] border-l-transparent border-r-transparent border-b-current" /> },
    { name: "Puzzle", icon: <div className="w-5 h-5 grid grid-cols-2 gap-0.5"><div className="bg-current rounded-tl-sm"/><div className="bg-current rounded-tr-sm"/><div className="bg-current rounded-bl-sm"/></div> },
    { name: "Chroma", icon: <div className="w-6 h-6 rounded-full bg-current" /> },
    { name: "bigblue", icon: <div className="w-6 h-6 border-[3px] border-current rounded-lg" /> },
  ];

  return (
    <section className="relative py-10 bg-[#F5F5F0] border-y border-zinc-200 z-10 overflow-hidden">
      {/* Crosshairs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 text-zinc-400 text-sm font-light leading-none select-none bg-[#F5F5F0] px-1">+</div>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 text-zinc-400 text-sm font-light leading-none select-none bg-[#F5F5F0] px-1">+</div>

      {/* Gradient Masks for fading edges */}
      <div className="absolute inset-y-0 left-0 w-24 md:w-48 bg-gradient-to-r from-[#F5F5F0] to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 md:w-48 bg-gradient-to-l from-[#F5F5F0] to-transparent z-10 pointer-events-none" />

      {/* Marquee Container */}
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {[...Array(2)].map((_, groupIndex) => (
          <div key={groupIndex} className="flex gap-16 md:gap-24 px-8 md:px-12 items-center">
            {logos.map((logo, i) => (
              <div key={i} className="flex items-center gap-3 text-zinc-900 opacity-40 hover:opacity-100 transition-opacity duration-300 cursor-pointer">
                {logo.icon}
                <span className="text-xl md:text-2xl font-bold tracking-tighter">{logo.name}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
};

const WhoWeWorkWith = () => (
  <Section id="who-we-work-with">
    <div className="grid lg:grid-cols-[1fr_380px] gap-16 items-start">
      <div>
        <Reveal>
          <SectionHeader title="We plug in where design gaps slow teams down" subtitle="Who we work with" align="left" />
        </Reveal>
        
        <div className="grid sm:grid-cols-2 gap-x-12 gap-y-16 mt-12">
          <Reveal delay={0.1}>
            <h3 className="text-xl font-bold mb-4">Marketing teams</h3>
            <p className="text-zinc-600 leading-relaxed">You need to launch campaigns and landing pages fast. We handle all visual assets while you focus on strategy and growth.</p>
          </Reveal>
          <Reveal delay={0.2}>
            <h3 className="text-xl font-bold mb-4">Product design teams</h3>
            <p className="text-zinc-600 leading-relaxed">Your team is busy with core product features. We take over the marketing design and brand support tasks to free up their time.</p>
          </Reveal>
          <Reveal delay={0.3}>
            <h3 className="text-xl font-bold mb-4">Managers & founders</h3>
            <p className="text-zinc-600 leading-relaxed">You want high quality design without the stress of hiring. Get a reliable partner that integrates into your process and delivers results daily.</p>
          </Reveal>
        </div>
      </div>

      <Reveal delay={0.4} className="lg:mt-24">
        <div className="bg-gradient-to-br from-amber-100 to-amber-300 rounded-[2rem] p-10 flex flex-col items-center text-center relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 blur-2xl rounded-full -mr-10 -mt-10" />
          
          <h3 className="text-3xl font-bold mb-2">Clutch</h3>
          <div className="flex gap-1 text-[#FFC107] mb-8">
            {[...Array(5)].map((_, i) => <Star key={i} size={20} fill="currentColor" />)}
          </div>
          
          <button className="btn-modern mb-6">Check us</button>
          
          <div className="flex items-center gap-2 text-sm font-medium">
            <div className="w-5 h-5 bg-zinc-900 rounded-sm flex items-center justify-center text-white text-[10px] font-bold">C</div>
            <AnimatedNumber value={17} /> reviews
          </div>
        </div>
      </Reveal>
    </div>
  </Section>
);

const Portfolio = () => (
  <Section id="case-studies" className="bg-white rounded-[3rem] my-4 shadow-sm">
    <div className="grid lg:grid-cols-2 gap-8 items-start">
      {/* Left Column - Images */}
      <div className="grid gap-4">
        <Reveal>
          <motion.div 
            whileHover={{ y: -5, boxShadow: "0 20px 40px -10px rgba(0,0,0,0.1)" }}
            className="bg-[#F5F5F0] rounded-3xl p-8 aspect-square flex flex-col items-center justify-center relative overflow-hidden group cursor-pointer"
          >
            <h3 className="text-4xl font-serif font-bold text-center z-10">CHROMA<br/>MARKETPLACE</h3>
            <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
            <img src="https://picsum.photos/seed/chroma1/600/600" alt="Chroma UI" className="absolute bottom-[-20%] right-[-10%] w-3/4 rounded-xl shadow-2xl group-hover:-translate-y-4 transition-transform duration-500" referrerPolicy="no-referrer" />
          </motion.div>
        </Reveal>
        <div className="grid grid-cols-2 gap-4">
          <Reveal delay={0.1}>
            <motion.div 
              whileHover={{ y: -5, boxShadow: "0 20px 40px -10px rgba(0,0,0,0.1)" }}
              className="bg-zinc-900 rounded-3xl aspect-square overflow-hidden relative group cursor-pointer"
            >
              <img src="https://picsum.photos/seed/chroma2/400/400" alt="Chroma Detail" className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 p-6 flex flex-col justify-between text-white">
                <span className="text-xs font-bold tracking-widest">CHROMA GREEN</span>
              </div>
            </motion.div>
          </Reveal>
          <Reveal delay={0.2}>
            <motion.div 
              whileHover={{ y: -5, boxShadow: "0 20px 40px -10px rgba(0,0,0,0.1)" }}
              className="bg-[#E5E0D8] rounded-3xl aspect-square overflow-hidden relative group p-6 flex flex-col cursor-pointer"
            >
              <span className="text-xs font-bold tracking-widest text-zinc-800 mb-auto">CHROMA CLUB</span>
              <img src="https://picsum.photos/seed/chroma3/400/400" alt="Chroma Book" className="w-full object-contain mt-4 group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
            </motion.div>
          </Reveal>
        </div>
      </div>

      {/* Right Column - Content */}
      <div className="lg:pl-12 lg:py-12 flex flex-col h-full">
        <Reveal delay={0.3}>
          <div className="flex items-center justify-between mb-8">
            <span className="text-xs font-bold tracking-widest uppercase text-zinc-500">Chroma</span>
            <div className="flex gap-2">
              <button className="w-10 h-10 rounded-full border border-zinc-200 flex items-center justify-center hover:bg-zinc-50 transition-colors">
                <ChevronLeft size={16} />
              </button>
              <button className="w-10 h-10 rounded-full border border-zinc-200 flex items-center justify-center hover:bg-zinc-50 transition-colors">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
          
          <h2 className="text-4xl md:text-5xl font-serif leading-tight mb-12">
            From a new website to packaging and motion, we've brought new energy and clarity to how Chroma presents itself.
          </h2>
        </Reveal>

        <Reveal delay={0.4} className="mt-auto">
          <div className="bg-[#F5F5F0] rounded-3xl p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-8 h-8 bg-zinc-900 rounded-sm flex items-center justify-center text-white text-xs font-bold">C</div>
              <div className="flex gap-1 text-[#FFC107]">
                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
              </div>
            </div>
            <p className="text-zinc-700 leading-relaxed mb-6">
              "The team has successfully delivered a brand book, videos, images, and a high-fidelity web design. The team is highly responsive from a workflow standpoint, and internal stakeholders are impressed with the service provider's work culture."
            </p>
            <div>
              <p className="font-bold text-sm">Łukasz Naklicki</p>
              <p className="text-xs text-zinc-500">Business Analyst at Chroma</p>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  </Section>
);

const HowToStart = () => {
  const steps = [
    {
      title: "Meet us on intro call",
      desc: "Schedule a quick call to discuss your goals and choose the best setup for your business.",
      visual: (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-zinc-100 w-full max-w-[240px] mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full bg-zinc-200 border-2 border-white overflow-hidden"><img src="https://picsum.photos/seed/av1/100" alt="avatar" /></div>
              <div className="w-8 h-8 rounded-full bg-zinc-200 border-2 border-white overflow-hidden"><img src="https://picsum.photos/seed/av2/100" alt="avatar" /></div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold leading-none">19</div>
              <div className="text-[10px] text-zinc-500 uppercase">March</div>
            </div>
          </div>
          <div className="font-bold text-sm mb-1">Monday</div>
          <div className="text-xs text-zinc-500 mb-4">15:00 - 15:45</div>
          <div className="text-[10px] text-zinc-400 mb-4">Unikorns Work - Intro Meeting</div>
          <button className="w-full py-2 rounded-full border border-zinc-200 text-xs font-medium flex items-center justify-center gap-2 hover:bg-zinc-50">
            <div className="w-3 h-3 bg-blue-500 rounded-sm" /> Join Google Meet
          </button>
        </div>
      )
    },
    {
      title: "Get a dedicated team",
      desc: "We assign professional designers who understand your brand and become part of your team immediately.",
      visual: (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-100 w-full max-w-[240px] mx-auto flex flex-col items-center">
          <div className="flex items-center gap-2 mb-6 bg-zinc-50 px-3 py-1.5 rounded-full border border-zinc-100">
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            <span className="text-xs font-medium">Team</span>
            <div className="flex -space-x-2 ml-2">
              <div className="w-6 h-6 rounded-full bg-zinc-200 border border-white overflow-hidden"><img src="https://picsum.photos/seed/av3/100" alt="avatar" /></div>
              <div className="w-6 h-6 rounded-full bg-zinc-200 border border-white overflow-hidden"><img src="https://picsum.photos/seed/av4/100" alt="avatar" /></div>
              <div className="w-6 h-6 rounded-full bg-zinc-200 border border-white overflow-hidden"><img src="https://picsum.photos/seed/av5/100" alt="avatar" /></div>
            </div>
            <span className="text-[10px] text-zinc-500 ml-1">+2</span>
          </div>
          <div className="w-full space-y-2">
            <div className="bg-zinc-100 h-8 rounded-full flex items-center justify-center text-[10px] text-zinc-500">Setting up completed</div>
            <div className="bg-zinc-50 h-8 rounded-full flex items-center justify-center text-[10px] text-zinc-400 border border-zinc-100">Waiting for your brief</div>
          </div>
        </div>
      )
    },
    {
      title: "Fill your first brief",
      desc: "Submit your first task using our simple template and our team will start working right away.",
      visual: (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-100 w-full max-w-[240px] mx-auto flex flex-col">
          <div className="text-xs font-medium mb-4 flex items-center gap-1">New task brief <span className="text-blue-500">|</span></div>
          <div className="space-y-2 mb-6">
            <div className="h-2 bg-zinc-100 rounded-full w-full" />
            <div className="h-2 bg-zinc-100 rounded-full w-5/6" />
            <div className="h-2 bg-zinc-100 rounded-full w-4/6" />
          </div>
          <button className="w-full py-2 bg-zinc-900 text-white rounded-full text-xs font-medium mt-auto">Send request</button>
        </div>
      )
    },
    {
      title: "Get the first results",
      desc: "Receive high quality designs and launch your project without any delays or stress.",
      visual: (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-zinc-100 w-full max-w-[240px] mx-auto">
          <div className="flex justify-between text-[10px] text-zinc-400 mb-4 px-2">
            <span>As Name</span>
            <span>Status</span>
          </div>
          <div className="space-y-3 mb-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-zinc-100 overflow-hidden"><img src={`https://picsum.photos/seed/av${i+5}/100`} alt="avatar" /></div>
                  <div className="h-2 w-16 bg-zinc-100 rounded-full" />
                </div>
                <div className="flex items-center gap-1 bg-green-50 text-green-600 px-2 py-0.5 rounded-full text-[10px] font-medium border border-green-100">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full" /> Done
                </div>
              </div>
            ))}
          </div>
          <button className="w-full py-2 bg-green-500 text-white rounded-full text-xs font-medium">Approved</button>
        </div>
      )
    }
  ];

  return (
    <Section id="how-to-start">
      <Reveal>
        <SectionHeader title="Clear, fast, and simple" subtitle="How to start" />
      </Reveal>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {steps.map((step, i) => (
          <Reveal key={i} delay={i * 0.1}>
            <div className="bg-white rounded-3xl p-6 h-full flex flex-col border border-zinc-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="h-48 flex items-center justify-center bg-[#F5F5F0]/50 rounded-2xl mb-8 p-4">
                {step.visual}
              </div>
              <h3 className="text-lg font-bold mb-3 text-center">{step.title}</h3>
              <p className="text-sm text-zinc-500 text-center leading-relaxed">{step.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-8 md:gap-16 border-t border-zinc-200 pt-12">
        {[
          { title: "Total transparency", desc: "You always know what you pay for with clear pricing and no hidden costs or fees." },
          { title: "No micro-management", desc: "We provide a project manager who handles all the design operations and team coordination for you." },
          { title: "Long-run partnership", desc: "We grow with your business and provide steady design support to keep your brand looking great always." }
        ].map((item, i) => (
          <Reveal key={i} delay={0.2 + (i * 0.1)} className="max-w-[280px] text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Check size={16} className="text-zinc-900" />
              <h4 className="font-bold text-sm">{item.title}</h4>
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed">{item.desc}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  );
};

const Testimonials = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 400;
      scrollRef.current.scrollBy({ left: dir === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <Section id="reviews" className="overflow-hidden">
      <Reveal>
        <SectionHeader title="What our clients say" subtitle="Clients' reviews" />
      </Reveal>

      <div className="relative">
        <div 
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto hide-scrollbar snap-x snap-mandatory pb-8 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {/* Clutch Summary Card */}
          <div className="snap-start shrink-0 w-[300px] md:w-[380px]">
            <div className="bg-gradient-to-br from-amber-100 to-amber-300 rounded-[2rem] p-10 h-full flex flex-col items-center justify-center text-center relative overflow-hidden shadow-sm">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 blur-2xl rounded-full -mr-10 -mt-10" />
              <h3 className="text-4xl font-bold mb-4">Clutch</h3>
              <div className="flex gap-1 text-[#FFC107] mb-8">
                {[...Array(5)].map((_, i) => <Star key={i} size={24} fill="currentColor" />)}
              </div>
              <button className="btn-modern mb-8">Check us</button>
              <div className="flex items-center gap-2 text-sm font-medium">
                <div className="w-5 h-5 bg-zinc-900 rounded-sm flex items-center justify-center text-white text-[10px] font-bold">C</div>
                <AnimatedNumber value={17} /> reviews
              </div>
            </div>
          </div>

          {/* Review Cards */}
          {[
            {
              text: "We were very happy seeing how well the designs came out. Their designer did a fantastic job incorporating our feedback and delivering the right output.",
              author: "Gopi Sukhavasi",
              role: "Founder of MyCheckins"
            },
            {
              text: "Because of Unikorns' work, our brand now has the image we were looking for - playful yet professional. We have received positive responses from partners, the team, and our community to the new look of our brand!",
              author: "Bram van Gent",
              role: "Chief Creative Officer of Shapescape"
            },
            {
              text: "The team was incredibly responsive and delivered high-quality assets that perfectly matched our vision. Their ability to understand our complex product and translate it into clear, engaging visuals was impressive.",
              author: "Sarah Jenkins",
              role: "Marketing Director at TechFlow"
            }
          ].map((review, i) => (
            <div key={i} className="snap-start shrink-0 w-[300px] md:w-[380px]">
              <div className="bg-white rounded-[2rem] p-10 h-full flex flex-col border border-zinc-100 shadow-sm">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-8 h-8 bg-zinc-900 rounded-sm flex items-center justify-center text-white text-xs font-bold">C</div>
                  <div className="flex gap-1 text-[#FFC107]">
                    {[...Array(5)].map((_, j) => <Star key={j} size={16} fill="currentColor" />)}
                  </div>
                  <span className="text-sm font-bold ml-auto"><AnimatedNumber value={5} decimals={1} /></span>
                </div>
                <p className="text-lg md:text-xl font-medium leading-relaxed mb-12 flex-grow">
                  {review.text}
                </p>
                <div className="mt-auto">
                  <p className="font-bold text-sm">{review.author}</p>
                  <p className="text-xs text-zinc-500">{review.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center gap-4 mt-8">
          <button onClick={() => scroll('left')} className="w-12 h-12 rounded-full border border-zinc-200 flex items-center justify-center hover:bg-white transition-colors bg-transparent">
            <ChevronLeft size={20} />
          </button>
          <button onClick={() => scroll('right')} className="w-12 h-12 rounded-full border border-zinc-200 flex items-center justify-center hover:bg-white transition-colors bg-transparent">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </Section>
  );
};

const WhyChooseUs = () => (
  <Section id="benefits">
    <Reveal>
      <SectionHeader title="Stop struggling with design and start growing your brand" subtitle="Why brands choose us" />
    </Reveal>

    <div className="grid md:grid-cols-3 gap-6">
      {/* Top Left */}
      <Reveal delay={0.1} className="md:col-span-1">
        <motion.div 
          whileHover={{ y: -5, boxShadow: "0 20px 40px -10px rgba(0,0,0,0.05)" }}
          className="bg-white rounded-[2rem] p-8 h-full border border-zinc-100 shadow-sm flex flex-col group cursor-pointer"
        >
          <div className="flex-grow flex items-center justify-center py-12">
            {/* Abstract visual */}
            <div className="relative w-32 h-32">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="absolute inset-0 border border-zinc-200 rounded-full group-hover:border-zinc-300 transition-colors duration-500" style={{ transform: `scale(${1 + i * 0.2})`, opacity: 1 - i * 0.08 }} />
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-serif mb-3">Top European talents</h3>
            <p className="text-sm text-zinc-500 leading-relaxed">We hire only the best designers from EU. Our strict selection process accepts only <AnimatedNumber value={3} suffix="%" /> to <AnimatedNumber value={5} suffix="%" /> of all candidates to ensure high quality.</p>
          </div>
        </motion.div>
      </Reveal>

      {/* Top Right (Large Image) */}
      <Reveal delay={0.2} className="md:col-span-2 md:row-span-2">
        <motion.div 
          whileHover={{ y: -5, boxShadow: "0 20px 40px -10px rgba(0,0,0,0.2)" }}
          className="bg-zinc-900 rounded-[2rem] h-full relative overflow-hidden group cursor-pointer"
        >
          <img src="https://picsum.photos/seed/phone/800/1000" alt="App UI" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" referrerPolicy="no-referrer" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 p-10 text-white">
            <h3 className="text-3xl font-serif mb-3">Top-notch result</h3>
            <p className="text-sm text-zinc-300 max-w-md leading-relaxed">We deliver professional designs based on years of experience. The Unikorns name guarantees a premium result that helps your brand stand out from competitors.</p>
          </div>
        </motion.div>
      </Reveal>

      {/* Bottom Left 1 */}
      <Reveal delay={0.3} className="md:col-span-1">
        <motion.div 
          whileHover={{ y: -5, boxShadow: "0 20px 40px -10px rgba(0,0,0,0.05)" }}
          className="bg-white rounded-[2rem] p-8 h-full border border-zinc-100 shadow-sm flex flex-col group cursor-pointer"
        >
          <div className="flex-grow flex items-center justify-center py-8">
            <div className="bg-zinc-50 rounded-full px-4 py-2 flex items-center gap-2 border border-zinc-100 group-hover:border-green-200 transition-colors duration-300">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm font-bold">Unikorns <span className="font-normal text-zinc-500">Work</span></span>
            </div>
            <div className="absolute mt-16 bg-green-100 text-green-700 text-[10px] font-bold px-3 py-1 rounded-full group-hover:bg-green-500 group-hover:text-white transition-colors duration-300">Available now</div>
          </div>
          <div className="mt-auto">
            <h3 className="text-2xl font-serif mb-3">No hiring dead end</h3>
            <p className="text-sm text-zinc-500 leading-relaxed">Stop wasting months on searching for the right designer. You can start your project immediately with our ready team and avoid any hiring delays.</p>
          </div>
        </motion.div>
      </Reveal>

      {/* Bottom Left 2 */}
      <Reveal delay={0.4} className="md:col-span-1">
        <motion.div 
          whileHover={{ y: -5, boxShadow: "0 20px 40px -10px rgba(0,0,0,0.05)" }}
          className="bg-white rounded-[2rem] p-8 h-full border border-zinc-100 shadow-sm flex flex-col group cursor-pointer"
        >
          <div className="flex-grow flex flex-col justify-center gap-4 py-8">
            <div className="bg-blue-500 text-white text-xs p-3 rounded-2xl rounded-tr-sm self-end max-w-[80%] group-hover:scale-105 transition-transform duration-300 origin-bottom-right">
              Hey guys,<br/>We'd need to increase your allocation starting next week.
            </div>
            <div className="flex gap-2 items-end group-hover:scale-105 transition-transform duration-300 origin-bottom-left delay-75">
              <div className="w-6 h-6 rounded-full bg-zinc-200 overflow-hidden shrink-0"><img src="https://picsum.photos/seed/av7/100" alt="avatar" /></div>
              <div className="bg-zinc-100 text-zinc-800 text-xs p-3 rounded-2xl rounded-tl-sm max-w-[80%]">
                Hey,<br/>Sure no problem.<br/>Let me know what allocation you'll need.
              </div>
            </div>
          </div>
          <div className="mt-auto">
            <h3 className="text-2xl font-serif mb-3">Scale as you need</h3>
            <p className="text-sm text-zinc-500 leading-relaxed">Your business needs can change quickly. We allow you to adjust your team allocation and design resources whenever your project requires more or less power.</p>
          </div>
        </motion.div>
      </Reveal>
    </div>
  </Section>
);

const Comparison = () => {
  const features = ["Flexibility", "Quality", "Scalability", "Cost-effectiveness"];
  const competitors = [
    {
      name: "Unikorns Work",
      desc: "We provide a dedicated team with high quality and flexible pricing for your daily tasks.",
      icon: <div className="w-4 h-4 bg-zinc-900 rounded-sm" />,
      scores: [true, true, true, true]
    },
    {
      name: "In-house team",
      desc: "Hiring a full team is very expensive and slow because of recruitment and management costs.",
      icon: null,
      scores: [false, true, true, false]
    },
    {
      name: "Agencies",
      desc: "Traditional agencies focus on big creative projects and often treat daily support as a side task.",
      icon: null,
      scores: [false, true, true, false]
    },
    {
      name: "Freelancers",
      desc: "Individual freelancers are hard to manage and often lack consistency or fail to meet deadlines.",
      icon: null,
      scores: [true, false, false, true]
    }
  ];

  return (
    <Section id="comparison">
      <Reveal>
        <SectionHeader title="See how Unikorns Work fits your business needs" subtitle="Market comparison" />
      </Reveal>

      <div className="overflow-x-auto pb-8">
        <div className="min-w-[800px]">
          {/* Header Row */}
          <div className="grid grid-cols-5 gap-4 mb-8 text-xs font-bold tracking-widest uppercase text-zinc-500">
            <div className="col-span-1"></div>
            {features.map((f, i) => (
              <div key={i} className="text-center">{f}</div>
            ))}
          </div>

          {/* Rows */}
          <div className="space-y-4">
            {competitors.map((comp, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className={`grid grid-cols-5 gap-4 items-center p-6 rounded-2xl border ${i === 0 ? 'border-zinc-200 bg-white shadow-sm' : 'border-transparent hover:bg-white/50'}`}>
                  <div className="col-span-1 pr-8">
                    <div className="flex items-center gap-2 mb-2">
                      {comp.icon}
                      <h4 className={`font-bold ${i === 0 ? 'text-lg' : 'text-base'}`}>{comp.name}</h4>
                    </div>
                    <p className="text-xs text-zinc-500 leading-relaxed">{comp.desc}</p>
                  </div>
                  
                  {comp.scores.map((score, j) => (
                    <div key={j} className="flex justify-center">
                      {score ? (
                        <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                          <Check size={16} strokeWidth={3} />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-zinc-100 text-zinc-400 flex items-center justify-center">
                          <X size={16} strokeWidth={3} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
};

const FAQ = () => {
  const allFaqs = [
    { id: "pricing", category: "Pricing", q: "How does the pricing work?", a: "We offer a flexible model based on the team capacity you need. You can increase or decrease your allocation as your project grows or changes." },
    { id: "brand", category: "Process", q: "Can I start if I don't have a brand identity yet?", a: "Yes, we can help you build your brand identity from scratch before moving on to other design tasks." },
    { id: "other-agency", category: "Process", q: "What if my brand was created by another agency?", a: "No problem. We are used to adapting to existing brand guidelines and maintaining consistency across all new assets." },
    { id: "management", category: "Team", q: "Who will manage the design process?", a: "You will be assigned a dedicated project manager who will handle all communication, task allocation, and quality control." },
    { id: "capacity", category: "Pricing", q: "Can I change my team capacity later?", a: "Absolutely. Our model is built for flexibility. You can scale up or down with a short notice period." },
    { id: "communication", category: "Team", q: "How do we stay in touch during the process?", a: "We use Slack for daily communication and regular video calls for deeper syncs and feedback sessions." }
  ];

  const categories = ["All", ...Array.from(new Set(allFaqs.map(f => f.category)))];

  const [openId, setOpenId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const fuse = useMemo(() => new Fuse(allFaqs, {
    keys: ["q", "a"],
    threshold: 0.3,
    includeMatches: true
  }), []);

  const filteredFaqs = useMemo(() => {
    let result = allFaqs;
    
    if (deferredSearchQuery) {
      const searchResults = fuse.search(deferredSearchQuery);
      result = searchResults.map(res => res.item);
    }
    
    if (activeCategory !== "All") {
      result = result.filter(faq => faq.category === activeCategory);
    }
    
    return result;
  }, [deferredSearchQuery, activeCategory, fuse]);

  // Highlight matching text
  const highlightText = (text: string, query: string) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, i) => 
      part.toLowerCase() === query.toLowerCase() ? <mark key={i} className="bg-yellow-200 text-zinc-900 rounded-sm px-1">{part}</mark> : part
    );
  };

  return (
    <Section id="faq">
      <div className="grid lg:grid-cols-[1fr_1.5fr] gap-16 items-start">
        <div>
          <Reveal>
            <SectionHeader title="Everything you need to know about our service" subtitle="Common questions" align="left" />
          </Reveal>
          
          <Reveal delay={0.1}>
            <div className="relative mb-8">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search size={18} className="text-zinc-400" />
              </div>
              <input
                type="text"
                role="searchbox"
                aria-label="Search FAQ"
                placeholder="Search questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-4 bg-white border border-zinc-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-900 transition-all shadow-sm"
              />
            </div>

            <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="FAQ Categories">
              {categories.map((cat) => (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeCategory === cat 
                      ? "bg-zinc-900 text-white shadow-md" 
                      : "bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </Reveal>
          
          <Reveal delay={0.2} className="hidden lg:block mt-12">
            <div className="bg-[#F5F5F0] rounded-[2rem] p-10 flex flex-col items-center text-center">
              <h3 className="text-2xl font-bold mb-2">Clutch</h3>
              <div className="flex gap-1 text-[#FFC107] mb-6">
                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
              </div>
              <button className="btn-modern mb-4">Check us</button>
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
                <div className="w-4 h-4 bg-zinc-900 rounded-sm flex items-center justify-center text-white text-[8px] font-bold">C</div>
                <AnimatedNumber value={17} /> reviews
              </div>
            </div>
          </Reveal>
        </div>

        <div className="space-y-4" role="list" aria-live="polite">
          <AnimatePresence mode="wait">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, i) => (
                <Reveal key={faq.id} delay={i * 0.05}>
                  <div className="border-b border-zinc-200" role="listitem">
                    <h3>
                      <button 
                        aria-expanded={openId === faq.id}
                        aria-controls={`faq-panel-${faq.id}`}
                        id={`faq-button-${faq.id}`}
                        className="w-full py-6 flex items-center justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 rounded-lg group"
                        onClick={() => setOpenId(openId === faq.id ? null : faq.id)}
                      >
                        <span className="text-lg font-medium group-hover:text-zinc-600 transition-colors">
                          {highlightText(faq.q, deferredSearchQuery)}
                        </span>
                        <ChevronDown 
                          size={20} 
                          aria-hidden="true"
                          className={`text-zinc-400 transition-transform duration-300 shrink-0 ml-4 ${openId === faq.id ? 'rotate-180' : ''}`} 
                        />
                      </button>
                    </h3>
                    <AnimatePresence>
                      {openId === faq.id && (
                        <motion.div 
                          id={`faq-panel-${faq.id}`}
                          role="region"
                          aria-labelledby={`faq-button-${faq.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <p className="pb-6 text-zinc-600 leading-relaxed pr-12">
                            {highlightText(faq.a, deferredSearchQuery)}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Reveal>
              ))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="text-center py-12 bg-white rounded-3xl border border-zinc-100"
              >
                <p className="text-zinc-500 mb-4">No results found for "{deferredSearchQuery}".</p>
                <button className="btn-modern">Contact Support</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Section>
  );
};

const FooterCTA = () => (
  <section className="py-24 relative overflow-hidden">
    <div className="absolute inset-0 z-0">
      <img 
        src="https://images.unsplash.com/photo-1472214103451-9374bd1c798e?q=80&w=2070&auto=format&fit=crop" 
        alt="Nature Background" 
        className="w-full h-full object-cover"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-black/20" />
    </div>
    
    <div className="section-container relative z-10 flex justify-center">
      <Reveal>
        <div className="bg-white/95 backdrop-blur-xl rounded-[3rem] p-12 md:p-16 max-w-2xl w-full text-center shadow-2xl">
          <h2 className="text-4xl md:text-5xl font-serif mb-4">Let's collaborate together</h2>
          <p className="text-zinc-600 mb-10 max-w-md mx-auto">Scale your creative capacity: flexible, high-quality, and cost-effective.</p>
          
          <form className="space-y-4 text-left">
            <input type="text" placeholder="Your name*" className="w-full bg-[#F5F5F0] border-none rounded-xl px-6 py-4 focus:ring-2 focus:ring-zinc-900 outline-none transition-all" />
            <input type="text" placeholder="Your company name*" className="w-full bg-[#F5F5F0] border-none rounded-xl px-6 py-4 focus:ring-2 focus:ring-zinc-900 outline-none transition-all" />
            <input type="email" placeholder="Your business email*" className="w-full bg-[#F5F5F0] border-none rounded-xl px-6 py-4 focus:ring-2 focus:ring-zinc-900 outline-none transition-all" />
            <textarea placeholder="Share project details*" rows={4} className="w-full bg-[#F5F5F0] border-none rounded-xl px-6 py-4 focus:ring-2 focus:ring-zinc-900 outline-none transition-all resize-none" />
            
            <div className="pt-4 flex justify-center">
              <button type="button" className="btn-modern !px-12">Send request</button>
            </div>
          </form>
        </div>
      </Reveal>
    </div>
  </section>
);

const Footer = () => (
  <footer className="bg-white pt-20 pb-10 border-t border-zinc-100">
    <div className="section-container">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-12 mb-20">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-5 h-5 bg-zinc-900 rounded-sm flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-white rounded-full" />
            </div>
            <span className="font-bold tracking-tight">Unikorns <span className="font-normal text-zinc-500">Work</span></span>
          </div>
          <p className="text-xs text-zinc-500 mb-6 max-w-[200px]">Creative department for brands without in-house capacity</p>
          <a href="mailto:hello@unikorns.work" className="text-sm font-medium hover:text-zinc-600 transition-colors">hello@unikorns.work</a>
          
          <div className="mt-12 flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white">
              <Star size={14} fill="currentColor" />
            </div>
            <div className="text-xs text-zinc-500">
              European Union<br/>Warsaw, Poland
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-bold mb-6">Services</h4>
          <ul className="space-y-4 text-sm text-zinc-500">
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Social media design</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Pitch deck design</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Corporate website design</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Landing page design</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Product illustration design</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Motion design</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">UI/UX design</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Advertising design</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Framer website development</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Webflow website development</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-6">Industries</h4>
          <ul className="space-y-4 text-sm text-zinc-500">
            <li><a href="#" className="hover:text-zinc-900 transition-colors">E-commerce</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Real estate</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Proptech</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Fintech</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">SaaS</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Hospitality</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Edtech</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-6">Navigation</h4>
          <ul className="space-y-4 text-sm text-zinc-500">
            <li><a href="#case-studies" className="hover:text-zinc-900 transition-colors">Case studies</a></li>
            <li><a href="#reviews" className="hover:text-zinc-900 transition-colors">Testimonials</a></li>
            <li><a href="#how-to-start" className="hover:text-zinc-900 transition-colors">Approach</a></li>
            <li><a href="#benefits" className="hover:text-zinc-900 transition-colors">Benefits</a></li>
            <li><a href="#comparison" className="hover:text-zinc-900 transition-colors">Comparison</a></li>
            <li><a href="#faq" className="hover:text-zinc-900 transition-colors">FAQ</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Sign in</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-6">Meet us</h4>
          <ul className="space-y-4 text-sm text-zinc-500">
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Agency</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">LinkedIn</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Instagram</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Clutch</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Framer</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Webflow</a></li>
            <li><a href="#" className="hover:text-zinc-900 transition-colors">Behance</a></li>
          </ul>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-zinc-100 text-xs text-zinc-400">
        <p>Unikorns® All rights reserved • <a href="#" className="hover:text-zinc-600 transition-colors">Privacy Policy</a></p>
        <p>© 2026</p>
      </div>
    </div>
  </footer>
);

export default function App() {
  return (
    <div className="min-h-screen bg-[#F5F5F0] font-sans selection:bg-zinc-900 selection:text-white">
      <Navbar />
      <main>
        <Hero />
        <TrustedBy />
        <WhoWeWorkWith />
        <Portfolio />
        <HowToStart />
        <Testimonials />
        <WhyChooseUs />
        <Comparison />
        <FAQ />
        <FooterCTA />
      </main>
      <Footer />
    </div>
  );
}
