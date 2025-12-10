import React from 'react';
import { Shield, Lock, X, Eye, Trash2, Server } from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PrivacyModal: React.FC<PrivacyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
        >
          <X size={20} />
        </button>

        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-brand-100 text-brand-600 rounded-lg">
                <Shield size={24} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Privacy & Security</h2>
          </div>
          <p className="text-slate-500">How we handle your data, photos, and trust.</p>
        </div>

        <div className="overflow-y-auto p-8 space-y-8">
          
          <section>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800 mb-3">
                <Lock size={18} className="text-brand-600" /> Data Encryption & Storage
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
                We use industry-standard encryption (HTTPS/TLS) for all data transmission between your device and our servers. 
                Your passwords are never stored in plain text; we utilize secure hasing algorithms via our authentication providers.
            </p>
          </section>

          <section>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800 mb-3">
                <Eye size={18} className="text-brand-600" /> Wardrobe Data & AI Analysis
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
                Photos you upload are processed by Google Gemini AI solely for the purpose of analyzing clothing attributes (color, style, category).
                We do not use your personal photos to train public AI models without your explicit consent.
            </p>
          </section>

          <section>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800 mb-3">
                <Trash2 size={18} className="text-brand-600" /> Your Rights (GDPR / CCPA)
            </h3>
            <ul className="text-sm text-slate-600 space-y-2 list-disc pl-5">
                <li><strong>Right to Access:</strong> You can view all your stored items in the Wardrobe tab.</li>
                <li><strong>Right to Forget:</strong> You can delete your entire account and all associated wardrobe data instantly using the "Delete All Data" option in your profile menu.</li>
                <li><strong>Data Portability:</strong> We are working on a feature to export your outfits as a JSON file.</li>
            </ul>
          </section>

          <section>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800 mb-3">
                <Server size={18} className="text-brand-600" /> Infrastructure
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
                Our services are hosted on secure cloud infrastructure with strict access controls. 
                We perform regular security audits to ensure your fashion data stays private.
            </p>
          </section>

        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end">
            <button 
                onClick={onClose}
                className="px-6 py-2.5 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors"
            >
                Understood
            </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyModal;