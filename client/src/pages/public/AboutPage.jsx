import { Link } from 'react-router-dom';
import { Clapperboard, Award, Globe, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-12">
      <div className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-600">About Cast Hub</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
          Empowering Sri Lanka&apos;s Entertainment & Modeling Ecosystem
        </h1>
        <p className="text-slate-600 leading-relaxed text-base">
          Cast Hub was designed to bridge the gap between talented performers and Sri Lankan production houses. Whether you are a film director searching for a lead actor, an ad agency casting models, or an emerging performer showcasing your reels, Cast Hub puts your portfolio and opportunities in one accessible space.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-6">
        {[
          {
            icon: Clapperboard,
            title: 'Built for Film, TV & Ads',
            desc: 'Structured casting advertisements with clear age, skill, location, and deadline details.',
          },
          {
            icon: Users,
            title: 'Real Creative Community',
            desc: 'Combine everyday social updates and performance reels with LinkedIn-style industry connections.',
          },
          {
            icon: Globe,
            title: 'Island-Wide Discovery',
            desc: 'Search talent and casting opportunities across Colombo, Kandy, Galle, Jaffna, and beyond.',
          },
        ].map((item) => (
          <div key={item.title} className="bg-white rounded-2xl border border-slate-200 p-6">
            <item.icon className="w-6 h-6 text-amber-600 mb-3" />
            <h2 className="text-base font-bold text-navy-900">{item.title}</h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-navy-900 text-white rounded-3xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold uppercase tracking-wider">
            <Award className="w-4 h-4" />
            Ready to get started?
          </div>
          <h3 className="text-xl font-bold">Join Sri Lanka&apos;s growing casting network today.</h3>
        </div>
        <Link
          to="/register"
          className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 font-bold text-sm transition shrink-0"
        >
          Create Your Profile
        </Link>
      </div>
    </div>
  );
}
