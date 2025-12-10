import React, { useState } from 'react';
import { Camera, Sparkles, Shirt, ArrowRight, X } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

const STEPS = [
  {
    title: "Digitize Your Wardrobe",
    description: "Upload photos of your clothes. Group them by category to build your digital closet.",
    icon: <Camera size={48} className="text-white" />,
    color: "from-brand-500 to-brand-600"
  },
  {
    title: "Tell Us Your Plans",
    description: "Going to a wedding? A job interview? Or just a coffee run? Let us know the occasion and weather.",
    icon: <Sparkles size={48} className="text-white" />,
    color: "from-purple-500 to-indigo-600"
  },
  {
    title: "Get Styled Instantly",
    description: "Our AI stylist generates perfect outfit combinations from your own items, complete with accessories.",
    icon: <Shirt size={48} className="text-white" />,
    color: "from-rose-500 to-orange-500"
  }
];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative">
        <button 
          onClick={onComplete}
          className="absolute top-4 right-4 p-2 text-slate-300 hover:text-slate-600 transition-colors z-10"
        >
          <X size={20} />
        </button>

        <div className="p-8 pb-0">
            {/* Visual Slide Area */}
            <div className="relative h-64 mb-8 rounded-2xl overflow-hidden shadow-lg group">
               {STEPS.map((step, index) => (
                   <div 
                    key={index}
                    className={`absolute inset-0 bg-gradient-to-br ${step.color} flex items-center justify-center transition-all duration-500 transform ${
                        index === currentStep ? 'opacity-100 translate-x-0' : index < currentStep ? 'opacity-0 -translate-x-full' : 'opacity-0 translate-x-full'
                    }`}
                   >
                       {/* Decorative elements */}
                       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-white/20 rounded-full blur-3xl animate-pulse-slow"></div>
                       <div className="relative z-10 transform transition-transform duration-500 group-hover:scale-110">
                           {step.icon}
                       </div>
                   </div>
               ))}
            </div>

            {/* Content Area */}
            <div className="text-center mb-8 h-32">
                <h2 className="text-2xl font-extrabold text-slate-900 mb-3 tracking-tight transition-all duration-300">
                    {STEPS[currentStep].title}
                </h2>
                <p className="text-slate-500 leading-relaxed transition-all duration-300">
                    {STEPS[currentStep].description}
                </p>
            </div>
        </div>

        {/* Footer Navigation */}
        <div className="p-8 pt-0 flex flex-col gap-6">
            <div className="flex justify-center gap-2">
                {STEPS.map((_, idx) => (
                    <div 
                        key={idx} 
                        className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentStep ? 'w-8 bg-brand-600' : 'w-2 bg-slate-200'}`}
                    />
                ))}
            </div>

            <button
                onClick={handleNext}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-brand-600 hover:shadow-xl hover:shadow-brand-500/20 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
            >
                {currentStep === STEPS.length - 1 ? "Get Started" : "Next"}
                <ArrowRight size={18} />
            </button>
            
            {currentStep < STEPS.length - 1 && (
                <button 
                    onClick={onComplete}
                    className="text-sm font-semibold text-slate-400 hover:text-slate-600 transition-colors"
                >
                    Skip Intro
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;