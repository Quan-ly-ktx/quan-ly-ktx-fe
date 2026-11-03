import { Wrench, Settings } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'jobs' | 'settings';
  onChangeTab: (tab: 'jobs' | 'settings') => void;
}

export default function BottomNav({ activeTab, onChangeTab }: BottomNavProps) {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200/90 z-40 flex items-center justify-around h-16 shadow-lg safe-area-bottom">
      <button
        type="button"
        onClick={() => onChangeTab('jobs')}
        className={`relative flex flex-col items-center justify-center flex-1 h-full transition-colors ${
          activeTab === 'jobs' ? 'text-brand-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        {activeTab === 'jobs' && (
          <span className="absolute top-0 inset-x-6 h-0.5 bg-brand-600 rounded-full" />
        )}
        <Wrench className="size-5 mb-1" />
        <span className="text-xs">Công việc</span>
      </button>

      <button
        type="button"
        onClick={() => onChangeTab('settings')}
        className={`relative flex flex-col items-center justify-center flex-1 h-full transition-colors ${
          activeTab === 'settings' ? 'text-brand-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        {activeTab === 'settings' && (
          <span className="absolute top-0 inset-x-6 h-0.5 bg-brand-600 rounded-full" />
        )}
        <Settings className="size-5 mb-1" />
        <span className="text-xs">Cài đặt</span>
      </button>
    </nav>
  );
}
