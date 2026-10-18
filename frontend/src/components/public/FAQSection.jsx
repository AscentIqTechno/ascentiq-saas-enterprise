import { useState } from 'react';
import { safeArray } from '../../utils/format.js';

export default function FAQSection({ faq = {} }) {
  const items = safeArray(faq?.items);
  const [openIndex, setOpenIndex] = useState(null);

  if (items.length === 0) return null;

  return (
    <section id="faq" className="py-20 md:py-28 bg-background-alt">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="text-sm font-semibold theme-primary-text uppercase tracking-wider mb-3">
            {faq?.tag || 'FAQ'}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-theme-text">
            {faq?.title || 'Frequently Asked Questions'}
          </h2>
        </div>

        <div className="space-y-3">
          {items.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={i}
                className="bg-background rounded-xl border border-theme-border overflow-hidden"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-5 text-left font-medium text-theme-text hover:bg-background-alt transition"
                >
                  <span>{item?.q || 'Question'}</span>
                  <span className={`text-2xl transition-transform theme-primary-text ${isOpen ? 'rotate-45' : ''}`}>
                    +
                  </span>
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-theme-muted leading-relaxed fade-in">
                    {item?.a || ''}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
