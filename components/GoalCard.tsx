import React, { useState, useEffect, useRef } from 'react';
import { Trash2, PlusCircle, Calculator, Calendar, Clock } from 'lucide-react';
import { SavingsGoal, CATEGORY_LABELS, CATEGORY_COLORS, ThemeColor } from '../types';

interface GoalCardProps {
  goal: SavingsGoal;
  onDelete: (id: string) => void;
  onAddFunds: (id: string) => void;
  themeColor: ThemeColor;
}

export const GoalCard: React.FC<GoalCardProps> = ({ goal, onDelete, onAddFunds, themeColor }) => {
  const [showPlan, setShowPlan] = useState(false);
  const [addedAmount, setAddedAmount] = useState<number | null>(null);
  const prevAmountRef = useRef(goal.currentAmount);

  const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
  
  const formatValue = (amount: number) => {
    if (goal.category === 'altin') {
      return `${amount.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} gr`;
    }
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(amount);
  };

  useEffect(() => {
    if (goal.currentAmount > prevAmountRef.current) {
      const diff = goal.currentAmount - prevAmountRef.current;
      setAddedAmount(diff);
      const timer = setTimeout(() => {
        setAddedAmount(null);
      }, 2000);
      prevAmountRef.current = goal.currentAmount;
      return () => clearTimeout(timer);
    }
    prevAmountRef.current = goal.currentAmount;
  }, [goal.currentAmount]);

  // Plan Calculations
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadlineDate = new Date(goal.deadline);
  
  const timeDiff = deadlineDate.getTime() - today.getTime();
  const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24));
  
  const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);
  
  const weeksLeft = daysLeft / 7;
  const monthsLeft = daysLeft / 30.44; 
  
  const weeklySaving = weeksLeft > 0 ? remainingAmount / weeksLeft : remainingAmount;
  const monthlySaving = monthsLeft > 0 ? remainingAmount / monthsLeft : remainingAmount;

  const isExpired = daysLeft < 0;
  const isCompleted = remainingAmount <= 0;

  return (
    <div className={`bg-white dark:bg-slate-900 rounded-3xl p-6 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.08)] transition-all duration-500 relative group border border-slate-100/80 dark:border-slate-800 ${addedAmount ? 'ring-4 ring-emerald-100 dark:ring-emerald-900 ring-offset-0' : ''}`}>
      
      {/* Animation Overlay */}
      {addedAmount && (
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none bg-white/60 dark:bg-slate-900/60 rounded-3xl backdrop-blur-[2px] transition-all">
             <div className="bg-emerald-600 text-white px-5 py-3 rounded-2xl font-bold shadow-xl animate-bounce flex items-center gap-2 text-lg transform -translate-y-2">
                <PlusCircle size={20} />
                {formatValue(addedAmount)}
            </div>
        </div>
      )}

      <div className="flex justify-between items-start mb-6">
        <div>
          <span 
            className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg mb-3 inline-block text-white shadow-sm"
            style={{ backgroundColor: CATEGORY_COLORS[goal.category] || '#94a3b8' }}
          >
            {CATEGORY_LABELS[goal.category]}
          </span>
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-xl tracking-tight">{goal.title}</h3>
        </div>
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
           <button 
            onClick={() => setShowPlan(!showPlan)}
            className={`transition-colors p-2 rounded-full 
              ${showPlan 
                ? `text-${themeColor}-600 bg-${themeColor}-50 dark:bg-${themeColor}-900/30 dark:text-${themeColor}-400` 
                : `text-slate-400 hover:text-${themeColor}-600 dark:hover:text-${themeColor}-400 hover:bg-${themeColor}-50 dark:hover:bg-${themeColor}-900/20`
              }`}
            title="Birikim Planı"
          >
            <Calculator size={20} />
          </button>
          <button 
            onClick={() => onDelete(goal.id)}
            className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20"
            title="Sil"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-400 font-medium">İlerleme</span>
            <span className="font-bold text-slate-700 dark:text-slate-300">%{progress.toFixed(1)}</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3.5 overflow-hidden p-0.5">
            <div 
              className="h-full rounded-full transition-all duration-1000 ease-out relative"
              style={{ width: `${progress}%`, backgroundColor: goal.color }}
            >
              <div className="absolute inset-0 bg-white/20 w-full h-full rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-end p-4 bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl border border-slate-50 dark:border-slate-700/50">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Biriken</p>
            <p className="font-extrabold text-slate-800 dark:text-slate-100 text-2xl leading-none tracking-tight">{formatValue(goal.currentAmount)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Hedef</p>
            <p className="font-semibold text-slate-500 dark:text-slate-400 text-base">{formatValue(goal.targetAmount)}</p>
          </div>
        </div>

        {/* Savings Plan Section */}
        {showPlan && (
          <div className={`bg-${themeColor}-50 dark:bg-${themeColor}-900/10 rounded-2xl p-5 text-sm animate-in slide-in-from-top-2 duration-300 border border-${themeColor}-100 dark:border-${themeColor}-900/30`}>
            <h4 className={`font-bold text-${themeColor}-900 dark:text-${themeColor}-300 mb-4 flex items-center gap-2`}>
              <Calendar size={16} className={`text-${themeColor}-600 dark:text-${themeColor}-400`}/> 
              Ödeme Planı
            </h4>
            
            {isCompleted ? (
              <div className="text-center py-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl text-emerald-700 dark:text-emerald-400 font-bold border border-emerald-200 dark:border-emerald-800">
                Hedef tamamlandı! 🎉
              </div>
            ) : isExpired ? (
              <div className="text-center py-3 bg-red-100 dark:bg-red-900/30 rounded-xl text-red-700 dark:text-red-400 font-bold border border-red-200 dark:border-red-800">
                Süre doldu ⚠️
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-sm">
                    <span className="text-slate-500 dark:text-slate-400 block mb-1 font-medium">Kalan Tutar</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">{formatValue(remainingAmount)}</span>
                  </div>
                   <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-sm">
                    <span className="text-slate-500 dark:text-slate-400 block mb-1 font-medium">Kalan Gün</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">{daysLeft} Gün</span>
                  </div>
                </div>
                
                <div className="pt-1 space-y-2">
                   <div className={`flex justify-between items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-${themeColor}-100 dark:border-${themeColor}-900/20 shadow-sm`}>
                    <span className="text-slate-600 dark:text-slate-400 font-medium">Aylık</span>
                    <span className={`font-bold text-${themeColor}-600 dark:text-${themeColor}-400 text-base`}>{formatValue(monthlySaving)}</span>
                  </div>
                  <div className={`flex justify-between items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-${themeColor}-100 dark:border-${themeColor}-900/20 shadow-sm`}>
                    <span className="text-slate-600 dark:text-slate-400 font-medium">Haftalık</span>
                    <span className={`font-bold text-${themeColor}-600 dark:text-${themeColor}-400 text-base`}>{formatValue(weeklySaving)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-1.5 text-slate-400 text-xs font-medium">
            <Clock size={14} />
            <span>Bitiş: {new Date(goal.deadline).toLocaleDateString('tr-TR')}</span>
          </div>
          <button 
            onClick={() => onAddFunds(goal.id)}
            className={`text-sm font-bold text-white bg-${themeColor}-600 hover:bg-${themeColor}-700 dark:bg-${themeColor}-600 dark:hover:bg-${themeColor}-500 py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all shadow-md shadow-${themeColor}-200 dark:shadow-none hover:-translate-y-0.5`}
          >
            <PlusCircle size={16} />
            Ekle
          </button>
        </div>
      </div>
    </div>
  );
};