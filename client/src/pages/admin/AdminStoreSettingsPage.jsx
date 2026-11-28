import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Settings, Save, CheckCircle2, AlertCircle, Building, UploadCloud } from 'lucide-react';
import api from '../../lib/api';
import { useSettings } from '../../context/SettingsContext';

export function AdminStoreSettingsPage() {
  const queryClient = useQueryClient();
  const { refetchSettings } = useSettings();

  const [storeName, setStoreName] = useState('');
  const [storeTagline, setStoreTagline] = useState('');
  const [storeLogo, setStoreLogo] = useState('');
  const [storeFavicon, setStoreFavicon] = useState('');
  const [brandPrimaryColor, setBrandPrimaryColor] = useState('#0f766e');
  const [contactEmail, setContactEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [storeAddress, setStoreAddress] = useState('');
  const [aboutUs, setAboutUs] = useState('');
  const [terms, setTerms] = useState('');
  const [privacy, setPrivacy] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['general-settings'],
    queryFn: async () => {
      const res = await api.get('/settings');
      return res.data.data;
    },
  });

  useEffect(() => {
    if (data) {
      setStoreName(data.storeName || '');
      setStoreTagline(data.storeTagline || '');
      setStoreLogo(data.storeLogo || '');
      setStoreFavicon(data.storeFavicon || '');
      setBrandPrimaryColor(data.brandPrimaryColor || '#0f766e');
      setContactEmail(data.contactEmail || '');
      setPhoneNumber(data.phoneNumber || '');
      setWhatsappNumber(data.whatsappNumber || '');
      setStoreAddress(data.storeAddress || '');
      setAboutUs(data.aboutUs || '');
      setTerms(data.termsAndConditions || '');
      setPrivacy(data.privacyPolicy || '');
    }
  }, [data]);

  const handleFileUpload = async (e, target = 'logo') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      if (target === 'favicon') setUploadingFavicon(true);
      else setUploadingLogo(true);

      const res = await api.post('/uploads/single', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success && res.data.url) {
        if (target === 'favicon') setStoreFavicon(res.data.url);
        else setStoreLogo(res.data.url);
      }
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      if (target === 'favicon') setUploadingFavicon(false);
      else setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const updateMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.put('/settings/general', payload);
      return res.data;
    },
    onSuccess: () => {
      setSuccessMsg('General store settings and legal content successfully saved!');
      setErrorMsg('');
      queryClient.invalidateQueries({ queryKey: ['general-settings'] });
      refetchSettings();
      setTimeout(() => setSuccessMsg(''), 5000);
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to update settings');
    },
  });

  const handleSave = (e) => {
    e.preventDefault();
    updateMutation.mutate({
      storeName,
      storeTagline,
      storeLogo,
      storeFavicon,
      brandPrimaryColor,
      contactEmail,
      phoneNumber,
      whatsappNumber,
      storeAddress,
      aboutUs,
      termsAndConditions: terms,
      privacyPolicy: privacy,
    });
  };

  if (isLoading) {
    return <div className="p-8 text-slate-400">Loading store settings...</div>;
  }

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-slate-900 tracking-tight">
          General Store Identity & Policies
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Customize store branding, address, WhatsApp concierge hotline, and legal documentation.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center space-x-2 animate-in fade-in">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* Store Brand Identity */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <h3 className="font-serif text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
            Brand Identity & Logo
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Store Name</label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Brand Primary Color</label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={brandPrimaryColor}
                  onChange={(e) => setBrandPrimaryColor(e.target.value)}
                  className="w-10 h-10 rounded-xl border border-slate-200 p-1 cursor-pointer"
                />
                <input
                  type="text"
                  value={brandPrimaryColor}
                  onChange={(e) => setBrandPrimaryColor(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Store Tagline</label>
              <input
                type="text"
                value={storeTagline}
                onChange={(e) => setStoreTagline(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Navbar Store Logo</label>
              {storeLogo && (
                <div className="flex items-center space-x-3 mb-2">
                  <img
                    src={storeLogo}
                    alt="Store Logo Preview"
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 bg-slate-50"
                  />
                  <button
                    type="button"
                    onClick={() => setStoreLogo('')}
                    className="text-[11px] font-semibold text-rose-600 hover:underline"
                  >
                    Remove Logo
                  </button>
                </div>
              )}
              <div className="flex items-center space-x-2 mb-2">
                <label className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer border border-slate-200">
                  <UploadCloud className="w-3.5 h-3.5 inline mr-1 text-brand-700" />
                  <span>{uploadingLogo ? 'Uploading...' : 'Upload Logo'}</span>
                  <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'logo')} className="hidden" />
                </label>
              </div>
              <input
                type="url"
                value={storeLogo}
                onChange={(e) => setStoreLogo(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Site Favicon (Browser Tab Icon)
              </label>
              {(storeFavicon || storeLogo) && (
                <div className="flex items-center space-x-3 mb-2">
                  <img
                    src={storeFavicon || storeLogo}
                    alt="Favicon Preview"
                    className="w-10 h-10 rounded-lg object-cover border border-slate-200 bg-slate-50"
                  />
                  {storeFavicon ? (
                    <button
                      type="button"
                      onClick={() => setStoreFavicon('')}
                      className="text-[11px] font-semibold text-rose-600 hover:underline"
                    >
                      Remove Favicon
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400">Using Navbar Logo</span>
                  )}
                </div>
              )}
              <div className="flex items-center space-x-2 mb-2">
                <label className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer border border-slate-200">
                  <UploadCloud className="w-3.5 h-3.5 inline mr-1 text-brand-700" />
                  <span>{uploadingFavicon ? 'Uploading...' : 'Upload Favicon'}</span>
                  <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'favicon')} className="hidden" />
                </label>
              </div>
              <input
                type="url"
                value={storeFavicon}
                onChange={(e) => setStoreFavicon(e.target.value)}
                placeholder="Optional (defaults to Navbar Logo)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Contact and Concierge Info */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <h3 className="font-serif text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
            Contact & WhatsApp Concierge
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Public Contact Email</label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Telephone Number</label>
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                WhatsApp Number (with country code)
              </label>
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="e.g. +1 555 123 4567 or +237 6..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">United States Studio Address</label>
              <input
                type="text"
                value={storeAddress}
                onChange={(e) => setStoreAddress(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Content & Policies */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <h3 className="font-serif text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
            About Us, Terms & Conditions, and Privacy
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">About Us Editorial</label>
              <textarea
                rows={3}
                value={aboutUs}
                onChange={(e) => setAboutUs(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              ></textarea>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Terms and Conditions</label>
              <textarea
                rows={3}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              ></textarea>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Privacy Policy</label>
              <textarea
                rows={3}
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              ></textarea>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="px-8 py-3.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-sm shadow-xl shadow-brand-700/25 transition-all flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>{updateMutation.isPending ? 'Updating...' : 'Save General Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
