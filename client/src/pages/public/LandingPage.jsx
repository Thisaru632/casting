import { Link } from 'react-router-dom';
import { Clapperboard, Users, Sparkles, Video, Briefcase, ShieldCheck, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.18),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(51,65,85,0.35),transparent_50%)]" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 lg:py-28 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-amber-300 text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Sri Lanka&apos;s Entertainment & Casting Network
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Where Sri Lankan <span className="text-amber-400">Talent</span> Meets{' '}
              <span className="text-amber-400">Production</span>.
            </h1>
            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              Cast Hub brings together producers, directors, casting directors, actors, actresses, and models in one modern social and professional casting platform.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 font-bold text-sm transition shadow-lg shadow-amber-500/20"
              >
                Create Free Account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition"
              >
                Sign In
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-navy-900/90 border border-white/10 rounded-3xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
                    Built for 3 Core Roles
                  </p>
                  <h2 className="text-lg font-bold text-white mt-0.5">One Unified Industry Hub</h2>
                </div>
                <Clapperboard className="w-7 h-7 text-amber-400" />
              </div>

              {[
                {
                  title: 'Production Teams',
                  desc: 'Publish casting calls, search verified talent, review portfolios, and shortlist applicants.',
                },
                {
                  title: 'Actors & Actresses',
                  desc: 'Build acting portfolios, upload intro videos & reels, connect with directors, and apply directly.',
                },
                {
                  title: 'Male & Female Models',
                  desc: 'Showcase lookbooks, connect with agencies & brands, and discover commercial & runway calls.',
                },
              ].map((item) => (
                <div key={item.title} className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl font-extrabold text-navy-900 tracking-tight">
            Social Networking + Professional Casting
          </h2>
          <p className="text-slate-600 mt-3 text-sm sm:text-base">
            Everything you need to grow your creative career or cast your next film, teledrama, commercial, or fashion shoot.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Video,
              title: 'Social Feed & Reels',
              desc: 'Share updates, multi-image shoots, and short vertical performance reels with the community.',
            },
            {
              icon: Users,
              title: 'Industry Connections',
              desc: 'Build a trusted professional network across Colombo, Kandy, Galle, and island-wide.',
            },
            {
              icon: Briefcase,
              title: 'Direct Casting Calls',
              desc: 'Browse open acting and modeling roles, filter by requirements, and track every application.',
            },
            {
              icon: ShieldCheck,
              title: 'Role-Aware Portfolios',
              desc: 'Tailored profile fields for actors, models, and production houses with secure media storage.',
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md transition"
            >
              <div className="w-11 h-11 rounded-xl bg-navy-900 text-amber-400 flex items-center justify-center mb-4">
                <feat.icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-navy-900">{feat.title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
