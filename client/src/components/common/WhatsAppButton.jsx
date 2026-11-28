import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export function WhatsAppButton() {
  const { settings } = useSettings();
  const rawNumber = settings?.whatsappNumber || '+1(707)350-9456';
  const cleanNumber = rawNumber.replace(/[^0-9]/g, '');

  if (!cleanNumber) return null;

  const storeName = settings?.storeName || 'TinyHome Luxury Living';
  const defaultMessage = encodeURIComponent(
    `Hello ${storeName}, I would like more information about your modular homes.`
  );

  return (
    <a
      href={`https://wa.me/${cleanNumber}?text=${defaultMessage}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center space-x-2.5 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl shadow-emerald-900/25 transition-all duration-200 hover:scale-105 group"
    >
      <MessageCircle className="w-6 h-6 flex-shrink-0" />
      <span className="text-xs sm:text-sm font-bold tracking-wide pr-0.5 hidden sm:inline">
        WhatsApp
      </span>
    </a>
  );
}
