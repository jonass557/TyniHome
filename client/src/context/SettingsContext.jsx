import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({
    storeName: 'TinyHome Luxury Living',
    storeTagline: 'Architect-Designed Sustainable Modular Homes & Luxury Retreats',
    brandPrimaryColor: '#0f766e',
    currencyCode: 'USD',
    currencySymbol: '$',
    option1Percentage: 10,
    option2Percentage: 15,
    defaultDepositPercentage: 65,
    fullPaymentPercentage: 100,
    allowPartialPayment: true,
    requireFullPaymentOnly: false,
    standardDeliveryFee: 250,
    phoneNumber: '+1 (707) 350-9456',
    whatsappNumber: '+1(707)350-9456',
    contactEmail: 'contact@tinyhome.co.uk',
    storeAddress: 'United States Architecture Studio, 350 Fifth Avenue, New York, NY 10118, United States',
  });
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.data.success && res.data.data) {
        setSettings(res.data.data);
      }
    } catch (err) {
      console.warn('Could not fetch store settings, using defaults');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Dynamically update browser tab favicon when storeFavicon or storeLogo changes
  useEffect(() => {
    const iconUrl = settings?.storeFavicon || settings?.storeLogo;
    if (!iconUrl) return;
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = iconUrl;
  }, [settings?.storeFavicon, settings?.storeLogo]);

  return (
    <SettingsContext.Provider value={{ settings, loading, refetchSettings: fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
