import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({
    storeName: 'TinyHome Luxury Living',
    storeTagline: 'Architect-Designed Sustainable Modular Homes & Luxury Retreats',
    brandPrimaryColor: '#0f766e',
    currencyCode: 'GBP',
    currencySymbol: '£',
    fullPaymentPercentage: 100,
    defaultDepositPercentage: 65,
    allowPartialPayment: true,
    requireFullPaymentOnly: false,
    standardDeliveryFee: 250,
    phoneNumber: '+44 20 7946 0912',
    whatsappNumber: '+447946091200',
    contactEmail: 'contact@tinyhome.co.uk',
    storeAddress: 'Mayfair Architecture Studio, 14 Hanover Square, London, W1S 1HP, United Kingdom',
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
