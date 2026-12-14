import React, { useState } from 'react';
import { Send, MapPin, Phone, Mail } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post('/community/contact', {
        name,
        email,
        subject,
        message,
      });
      showToast(data.message, 'success');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <div className="mx-auto max-w-6xl w-full px-4 py-12 sm:px-6 lg:px-8 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-block rounded-full bg-[#DCFCE7] px-3.5 py-1 text-xs font-bold text-[#14532D]">
              Get in Touch
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F2937]">
              Partner With EcoCycle Bengaluru
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Have questions about residential society (RWA) recycling drives,
              bulk industrial scrap pickups, or collector onboarding? Send us a
              message — every inquiry goes straight to our Community Admin team.
            </p>

            <div className="eco-card p-6 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#198754] mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#1F2937]">Office</p>
                  <p className="text-xs text-slate-600">
                    100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-[#198754] mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#1F2937]">Phone</p>
                  <p className="text-xs text-slate-600">+91 80 4123 9800</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[#198754] mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#1F2937]">Email</p>
                  <p className="text-xs text-slate-600">support@ecocycle.in</p>
                </div>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 eco-card p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-[#1F2937]">
              Send a Message
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="eco-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="eco-input"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. RWA Weekly Pickup Partnership"
                className="eco-input"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Message
              </label>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your apartment community, waste volume, or feedback..."
                className="eco-input"
                required
              />
            </div>
            <button type="submit" disabled={sending} className="btn-primary">
              <Send className="h-4 w-4" />
              {sending ? 'Sending...' : 'Submit Feedback'}
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
};
