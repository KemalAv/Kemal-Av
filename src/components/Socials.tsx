/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { socials } from '../data';
import { SocialLink } from '../types';
import { Youtube, Music, Music2, Instagram, Github, Heart } from 'lucide-react';

const IconMap: Record<string, any> = {
  Youtube,
  Music,
  Music2,
  Instagram,
  Github,
  Heart
};

export default function Socials() {
  const [selectedSocial, setSelectedSocial] = useState<SocialLink | null>(null);

  return (
    <section id="socials" className="py-24 px-4 bg-white/[0.2]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20 space-y-6">
          <h2 className="font-display text-4xl font-black text-slate-900 uppercase tracking-[0.3em]">Media Sosial</h2>
          <p className="text-slate-500 max-w-2xl mx-auto font-sans font-normal text-lg">Ikuti saya di berbagai platform media sosial.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {socials.map((social, index) => {
            const Icon = IconMap[social.icon] || Youtube;
            return (
              <motion.a
                key={social.platform}
                href={social.link}
                target="_blank"
                rel="no-referrer"
                whileHover={{ scale: 1.02 }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                onClick={(event) => {
                  if (social.alternatives) {
                    event.preventDefault();
                    setSelectedSocial(social);
                  }
                }}
                className="flex items-center gap-8 p-10 glass-white tech-border rounded-sm hover:-translate-y-1 transition-all group shadow-sm border-blue-100/50"
              >
                <div className="p-5 glass-blue text-blue-600 rounded-sm tech-border border-blue-100 group-hover:shadow-glow-blue transition-all">
                  <Icon size={28} />
                </div>
                <div className="space-y-1 text-left">
                  <h4 className="font-bold text-slate-900 uppercase tracking-widest text-lg font-display group-hover:text-blue-600 transition-colors">{social.platform}</h4>
                  <p className="text-sm text-blue-600/60 font-tech font-bold uppercase tracking-widest">
                    {social.handle}{social.alternatives ? ' · pilih akun' : ''}
                  </p>
                </div>
              </motion.a>
            );
          })}
        </div>

        {selectedSocial?.alternatives && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4"
            role="presentation"
            onClick={() => setSelectedSocial(null)}
          >
            <div
              className="w-full max-w-md space-y-5 rounded-xl bg-white p-6 shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-labelledby="social-link-dialog-title"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4">
                <h3 id="social-link-dialog-title" className="text-lg font-bold text-slate-900">
                  Pilih akun {selectedSocial.platform}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedSocial(null)}
                  className="rounded px-3 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100"
                >
                  Tutup
                </button>
              </div>
              <div className="grid gap-3">
                {selectedSocial.alternatives.map((alternative) => (
                  <a
                    key={alternative.link}
                    href={alternative.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-slate-200 px-4 py-3 font-semibold text-blue-700 hover:border-blue-400 hover:bg-blue-50"
                  >
                    {alternative.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
