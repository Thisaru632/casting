import { useState } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-12 gap-10">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Contact Us</p>
          <h1 className="text-3xl font-extrabold text-navy-900 mt-1">Get in touch with Cast Hub</h1>
          <p className="text-sm text-slate-600 mt-3 leading-relaxed">
            Have questions about casting calls, production accounts, or partnerships in Sri Lanka? Reach out to our support team.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-3 bg-white p-4 rounded-2xl border border-slate-200">
            <MapPin className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-navy-900">Colombo Office</p>
              <p className="text-xs text-slate-500">Colombo 07, Western Province, Sri Lanka</p>
            </div>
          </div>
          <div className="flex items-start gap-3 bg-white p-4 rounded-2xl border border-slate-200">
            <Mail className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-navy-900">Email</p>
              <p className="text-xs text-slate-500">support@casthub.lk</p>
            </div>
          </div>
          <div className="flex items-start gap-3 bg-white p-4 rounded-2xl border border-slate-200">
            <Phone className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-navy-900">Phone</p>
              <p className="text-xs text-slate-500">+94 11 234 5678</p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h2 className="text-xl font-bold text-navy-900">Message Received</h2>
              <p className="text-sm text-slate-600 max-w-sm mx-auto">
                Thank you for contacting Cast Hub, {form.name}. Our team will get back to you at {form.email}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setForm({ name: '', email: '', subject: '', message: '' });
                  setSubmitted(false);
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-lg font-bold text-navy-900">Send us a message</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Your Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Kasun Perera"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="kasun@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject</label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Casting inquiry / Feedback"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Message</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How can we help?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/20 focus:border-navy-900 resize-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition"
              >
                <Send className="w-4 h-4" />
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
