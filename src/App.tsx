import React, { useState, useEffect } from 'react';
import SketchMode from './components/SketchMode';
import HistoryMode from './components/HistoryMode';
import ScientificCalculator from './components/ScientificCalculator';
import SettingsModal from './components/SettingsModal';
import { Settings, Edit, Clock, Calculator } from 'lucide-react';
import { initAuth } from './lib/firebase';
import { useAppContext } from './lib/context';

export default function App() {
  const [activeTab, setActiveTab] = useState<'calc' | 'sketch' | 'history'>('calc');
  const [modal, setModal] = useState<{ isOpen: boolean, title: string, message: string }>({ isOpen: false, title: '', message: '' });
  const [showSettings, setShowSettings] = useState(false);
  const { t } = useAppContext();

  useEffect(() => {
    initAuth();
  }, []);

  const showError = (title: string, message: string) => {
    setModal({ isOpen: true, title, message });
  };

  return (
    <div className="flex flex-col w-full h-[100dvh] bg-bg-primary overflow-hidden relative">
      
      {/* Sticky Tab Navigation Header */}
      <div className="sticky top-0 z-40 flex justify-center items-center p-2 bg-bg-tertiary shadow-md shrink-0 border-b border-border-subtle relative h-[60px]">
        <div className="flex space-x-2">
            <button 
                className={`tab-button p-3 rounded-full shrink-0 transition-all ${activeTab === 'calc' ? 'bg-green-500 text-black shadow-[0_0_10px_rgba(76,175,80,0.5)]' : 'text-text-primary hover:bg-bg-primary'}`}
                onClick={() => setActiveTab('calc')}
                title={t('calc')}
            >
            <Calculator className="w-5 h-5" />
            </button>
            <button 
                className={`tab-button p-3 rounded-full shrink-0 transition-all ${activeTab === 'sketch' ? 'bg-green-500 text-black shadow-[0_0_10px_rgba(76,175,80,0.5)]' : 'text-text-primary hover:bg-bg-primary'}`}
                onClick={() => setActiveTab('sketch')}
                title={t('sketch')}
            >
            <Edit className="w-5 h-5" />
            </button>
            <button 
                className={`tab-button p-3 rounded-full shrink-0 transition-all ${activeTab === 'history' ? 'bg-green-500 text-black shadow-[0_0_10px_rgba(76,175,80,0.5)]' : 'text-text-primary hover:bg-bg-primary'}`}
                onClick={() => setActiveTab('history')}
                title={t('history')}
            >
            <Clock className="w-5 h-5" />
            </button>
        </div>
        
        {/* Settings button in Header Now */}
        <button 
            className={`absolute right-2 tab-button p-3 rounded-full shrink-0 transition-all ${showSettings ? 'bg-green-500 text-black shadow-[0_0_10px_rgba(76,175,80,0.5)]' : 'text-text-primary hover:bg-bg-primary'}`}
            onClick={() => setShowSettings(true)}
            title={t('settings')}
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content Area */}
      <div id="content-area" className="flex-1 flex flex-col p-4 w-full h-full overflow-hidden">
        {activeTab === 'calc' && <ScientificCalculator onError={showError} />}
        {activeTab === 'sketch' && <SketchMode onError={showError} />}
        {activeTab === 'history' && <HistoryMode onError={showError} />}
      </div>

      {/* Custom Modal */}
      {modal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-bg-secondary p-6 rounded-xl shadow-2xl max-w-sm w-full space-y-4 border border-border-subtle">
            <h3 className={`text-xl font-bold ${modal.title.includes('ত্রুটি') || modal.title.includes('Error') ? 'text-red-400' : 'text-green-400'}`}>{modal.title}</h3>
            <p className="text-text-primary whitespace-pre-wrap">{modal.message}</p>
            <button 
              className="w-full py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 active:translate-y-px"
              onClick={() => setModal({ ...modal, isOpen: false })}
            >
              {t('close')}
            </button>
          </div>
        </div>
      )}

      {/* Settings Popup */}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  );
}
