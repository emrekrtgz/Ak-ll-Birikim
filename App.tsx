import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Wallet, Target, Plus, TrendingUp, Bell, Clock, AlertCircle, LayoutGrid, List as ListIcon, Trash2, PlusCircle, Settings, ChevronRight, Sparkles, Edit2, Moon, Sun, Palette } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { SavingsGoal, Transaction, CATEGORY_COLORS, CATEGORY_LABELS, ThemeColor, THEME_OPTIONS } from './types';
import { GoalCard } from './components/GoalCard';
import { StatCard } from './components/StatCard';
import { AIAdvisor } from './components/AIAdvisor';

// Mock Data
const INITIAL_GOALS: SavingsGoal[] = [
  {
    id: '1',
    title: 'Yaz Tatili',
    targetAmount: 50000,
    currentAmount: 12500,
    deadline: '2024-06-15',
    category: 'tatil',
    color: CATEGORY_COLORS.tatil
  },
  {
    id: '2',
    title: 'Yeni Bilgisayar',
    targetAmount: 45000,
    currentAmount: 38000,
    deadline: '2024-04-01',
    category: 'teknoloji',
    color: CATEGORY_COLORS.teknoloji
  },
  {
    id: '3',
    title: 'Altın Birikimi',
    targetAmount: 50,
    currentAmount: 10,
    deadline: '2024-12-31',
    category: 'altin',
    color: CATEGORY_COLORS.altin
  }
];

export default function App() {
  const [goals, setGoals] = useState<SavingsGoal[]>(INITIAL_GOALS);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'goals' | 'ai' | 'settings'>('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [themeColor, setThemeColor] = useState<ThemeColor>('indigo');
  
  // Notification Settings State
  const [notificationPreferences, setNotificationPreferences] = useState({
    enabled: true,
    frequency: 'weekly' as 'daily' | 'weekly'
  });
  
  // Gold Rate State - Manual Input
  const [goldRate, setGoldRate] = useState<number>(3150); 

  // Add Funds Modal State
  const [showAddFundsModal, setShowAddFundsModal] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [addAmountValue, setAddAmountValue] = useState('');

  // Delete Goal Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [goalToDeleteId, setGoalToDeleteId] = useState<string | null>(null);
  
  // New Goal Form State
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalAmount, setNewGoalAmount] = useState('');
  const [newGoalCategory, setNewGoalCategory] = useState<SavingsGoal['category']>('diger');
  const [newGoalDeadline, setNewGoalDeadline] = useState('');

  // Toggle Dark Mode
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Calculate Total Savings Value
  const totalSavings = goals.reduce((sum, g) => {
    if (g.category === 'altin') {
      return sum + (g.currentAmount * goldRate);
    }
    return sum + g.currentAmount;
  }, 0);

  const totalTarget = goals.reduce((sum, g) => {
    if (g.category === 'altin') {
      return sum + (g.targetAmount * goldRate);
    }
    return sum + g.targetAmount;
  }, 0);

  const savingsRate = totalTarget > 0 ? (totalSavings / totalTarget) * 100 : 0;

  // Notification Logic
  const notifications = goals.filter(g => {
    if (g.currentAmount >= g.targetAmount) return false;
    const daysLeft = Math.ceil((new Date(g.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysLeft >= 0 && daysLeft <= 30;
  }).map(g => ({
    ...g,
    daysLeft: Math.ceil((new Date(g.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
  })).sort((a, b) => a.daysLeft - b.daysLeft);

  const chartData = goals.map(g => ({
    name: g.title,
    value: g.category === 'altin' ? g.currentAmount * goldRate : g.currentAmount,
    color: g.color
  })).filter(d => d.value > 0);

  const handleAddFunds = (id: string) => {
    setSelectedGoalId(id);
    setAddAmountValue('');
    setShowAddFundsModal(true);
  };

  const confirmAddFunds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoalId) return;

    const amount = parseFloat(addAmountValue);
    if (!isNaN(amount) && amount > 0) {
       setGoals(prev => prev.map(g => {
        if (g.id === selectedGoalId) {
          return { ...g, currentAmount: g.currentAmount + amount };
        }
        return g;
      }));
      setTransactions(prev => [{
        id: Date.now().toString(),
        goalId: selectedGoalId,
        amount: amount,
        date: new Date().toISOString(),
        type: 'deposit'
      }, ...prev]);
      setShowAddFundsModal(false);
      setSelectedGoalId(null);
    }
  };

  const handleDeleteGoal = (id: string) => {
    setGoalToDeleteId(id);
    setShowDeleteModal(true);
  };

  const confirmDeleteGoal = () => {
    if (goalToDeleteId) {
      setGoals(prev => prev.filter(g => g.id !== goalToDeleteId));
      setShowDeleteModal(false);
      setGoalToDeleteId(null);
    }
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const newGoal: SavingsGoal = {
      id: Date.now().toString(),
      title: newGoalTitle,
      targetAmount: parseFloat(newGoalAmount),
      currentAmount: 0,
      deadline: newGoalDeadline,
      category: newGoalCategory,
      color: CATEGORY_COLORS[newGoalCategory]
    };
    setGoals([...goals, newGoal]);
    setShowAddModal(false);
    setNewGoalTitle('');
    setNewGoalAmount('');
    setNewGoalDeadline('');
    setNewGoalCategory('diger');
  };

  const formatValue = (amount: number, category: string) => {
     if (category === 'altin') {
        return `${amount.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} gr`;
     }
     return `₺${amount.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}`;
  };

  // Dummy container to ensure Tailwind JIT scans dynamic color classes
  const _TailwindSafelist = () => (
    <div className="hidden">
      <div className="bg-indigo-600 text-indigo-600 bg-indigo-50 text-indigo-400 border-indigo-100 hover:bg-indigo-700 shadow-indigo-200 focus:ring-indigo-100 focus:ring-indigo-500 focus:border-indigo-400 bg-indigo-900 border-indigo-900 hover:bg-indigo-500 bg-gradient-to-r from-indigo-600 to-indigo-700 from-indigo-100 to-indigo-200 border-indigo-200 shadow-indigo-300 border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50"></div>
      <div className="bg-blue-600 text-blue-600 bg-blue-50 text-blue-400 border-blue-100 hover:bg-blue-700 shadow-blue-200 focus:ring-blue-100 focus:ring-blue-500 focus:border-blue-400 bg-blue-900 border-blue-900 hover:bg-blue-500 bg-gradient-to-r from-blue-600 to-blue-700 from-blue-100 to-blue-200 border-blue-200 shadow-blue-300 border-blue-400 hover:text-blue-600 hover:bg-blue-50"></div>
      <div className="bg-emerald-600 text-emerald-600 bg-emerald-50 text-emerald-400 border-emerald-100 hover:bg-emerald-700 shadow-emerald-200 focus:ring-emerald-100 focus:ring-emerald-500 focus:border-emerald-400 bg-emerald-900 border-emerald-900 hover:bg-emerald-500 bg-gradient-to-r from-emerald-600 to-emerald-700 from-emerald-100 to-emerald-200 border-emerald-200 shadow-emerald-300 border-emerald-400 hover:text-emerald-600 hover:bg-emerald-50"></div>
      <div className="bg-rose-600 text-rose-600 bg-rose-50 text-rose-400 border-rose-100 hover:bg-rose-700 shadow-rose-200 focus:ring-rose-100 focus:ring-rose-500 focus:border-rose-400 bg-rose-900 border-rose-900 hover:bg-rose-500 bg-gradient-to-r from-rose-600 to-rose-700 from-rose-100 to-rose-200 border-rose-200 shadow-rose-300 border-rose-400 hover:text-rose-600 hover:bg-rose-50"></div>
      <div className="bg-amber-600 text-amber-600 bg-amber-50 text-amber-400 border-amber-100 hover:bg-amber-700 shadow-amber-200 focus:ring-amber-100 focus:ring-amber-500 focus:border-amber-400 bg-amber-900 border-amber-900 hover:bg-amber-500 bg-gradient-to-r from-amber-600 to-amber-700 from-amber-100 to-amber-200 border-amber-200 shadow-amber-300 border-amber-400 hover:text-amber-600 hover:bg-amber-50"></div>
    </div>
  );

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans pb-24 transition-colors duration-300`}>
      <_TailwindSafelist />
      {/* Top Header */}
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800 px-4 py-3 sticky top-0 z-30 flex justify-between items-center shadow-sm transition-colors">
          <div className="flex items-center gap-2">
            <div className={`bg-gradient-to-br from-${themeColor}-600 to-${themeColor}-700 p-2 rounded-lg shadow-md shadow-${themeColor}-200 dark:shadow-none`}>
              <Wallet className="text-white w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Akıllı Birikim</h1>
          </div>
          
          <div className="flex items-center gap-3">
             {/* Notification System */}
             <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`p-2.5 rounded-full transition-all duration-200 relative group ${
                    showNotifications || (notificationPreferences.enabled && notifications.length > 0)
                    ? `bg-${themeColor}-50 text-${themeColor}-600 dark:bg-${themeColor}-900/30 dark:text-${themeColor}-400` 
                    : 'text-slate-400 hover:text-slate-600 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Bell size={22} />
                  {notificationPreferences.enabled && notifications.length > 0 && (
                    <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
                  )}
                </button>

                {showNotifications && notificationPreferences.enabled && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
                    <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                      <div className="p-4 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Bildirimler</h3>
                        <span className={`bg-${themeColor}-100 text-${themeColor}-700 dark:bg-${themeColor}-900/50 dark:text-${themeColor}-300 text-xs font-bold px-2.5 py-1 rounded-full`}>
                          {notifications.length} Yeni
                        </span>
                      </div>
                      <div className="max-h-[300px] overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-8 text-center">
                            <Bell size={24} className="mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                            <p className="text-slate-500 dark:text-slate-400 text-xs">Şu an bildiriminiz yok.</p>
                          </div>
                        ) : (
                          notifications.map(notif => (
                            <div key={notif.id} className="p-3 border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex gap-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                notif.daysLeft <= 7 ? 'bg-red-50 text-red-500 dark:bg-red-900/30' : 'bg-amber-50 text-amber-500 dark:bg-amber-900/30'
                              }`}>
                                {notif.daysLeft <= 7 ? <AlertCircle size={16} /> : <Clock size={16} />}
                              </div>
                              <div>
                                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{notif.title}</p>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                                  Son <span className={`font-medium ${notif.daysLeft <= 7 ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`}>{notif.daysLeft} gün</span>.
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <button 
                onClick={() => setShowAddModal(true)}
                className="bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 p-2.5 rounded-full shadow-lg shadow-slate-200 dark:shadow-none transition-transform active:scale-95"
              >
                <Plus size={22} />
              </button>
          </div>
      </header>

      {/* Main Content */}
      <main className="p-4 max-w-3xl mx-auto w-full">
          
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
              
              {/* Total Wealth Card */}
              <div className="bg-slate-900 dark:bg-slate-800 rounded-3xl p-6 text-white shadow-xl shadow-slate-300/50 dark:shadow-none relative overflow-hidden group transition-colors">
                <div className="relative z-10 flex justify-between items-end">
                  <div>
                    <p className={`text-sm font-medium text-${themeColor}-200 mb-2 uppercase tracking-wide`}>Toplam Varlık</p>
                    <p className="text-4xl font-bold tracking-tight">₺{totalSavings.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}</p>
                  </div>
                  <div className="text-right">
                     <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm mb-1">
                        <span className={`text-xs text-${themeColor}-100`}>Kullanılan Kur</span>
                        <span className="font-bold text-sm">₺{goldRate.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                     </div>
                  </div>
                </div>
                
                {/* Decorational Elements */}
                <div className={`absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-${themeColor}-500/30 rounded-full blur-3xl`}></div>
                <div className="absolute bottom-0 left-0 -mb-6 -ml-6 w-32 h-32 bg-blue-500/30 rounded-full blur-3xl"></div>
              </div>

              {/* Gold Rate Manual Input Card */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 shadow-sm dark:shadow-none flex items-center justify-between relative overflow-hidden group focus-within:ring-2 focus-within:ring-amber-200 focus-within:border-amber-300 transition-all">
                  <div className="flex items-center gap-4 z-10 w-full">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-500 shadow-sm flex-shrink-0">
                       <TrendingUp size={24} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Altın Kuru (TL)</p>
                        <span className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-[10px] px-2 py-0.5 rounded font-bold">Manuel Giriş</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xl font-bold text-slate-400">₺</span>
                        <input 
                          type="number" 
                          value={goldRate}
                          onChange={(e) => setGoldRate(parseFloat(e.target.value) || 0)}
                          className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 bg-transparent border-none focus:ring-0 p-0 w-full placeholder-slate-300"
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="z-10 text-slate-300 dark:text-slate-600 group-hover:text-amber-500 transition-colors">
                     <Edit2 size={20} />
                  </div>
                  
                  {/* Background decoration */}
                  <div className="absolute right-0 top-0 w-24 h-full bg-gradient-to-l from-amber-50/20 dark:from-amber-900/10 to-transparent pointer-events-none"></div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                   <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-3 px-1">Özet İstatistikler</h3>
                </div>
                <StatCard 
                  title="Hedeflenen" 
                  value={`₺${totalTarget.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}`} 
                  icon={Target}
                  colorClass="bg-blue-500"
                />
                <StatCard 
                  title="İlerleme" 
                  value={`%${savingsRate.toFixed(1)}`} 
                  trendUp={true}
                  icon={TrendingUp}
                  colorClass="bg-violet-500"
                />
              </div>

              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm dark:shadow-none border border-slate-100 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-6">Varlık Dağılımı</h3>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        cornerRadius={5}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                        ))}
                      </Pie>
                      <RechartsTooltip 
                        contentStyle={{ 
                          borderRadius: '12px', 
                          border: 'none', 
                          boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
                          backgroundColor: isDarkMode ? '#1e293b' : '#fff',
                          color: isDarkMode ? '#fff' : '#1e293b'
                        }}
                        formatter={(value: number) => `₺${value.toLocaleString()}`} 
                        itemStyle={{ color: isDarkMode ? '#e2e8f0' : '#1e293b' }}
                      />
                      <Legend iconType="circle" verticalAlign="bottom" height={36} iconSize={8} wrapperStyle={{fontSize: '12px'}} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'goals' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
               {/* Toolbar */}
               <div className="flex justify-between items-center mb-2">
                  <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Hedeflerim</h2>
                  <div className="flex bg-slate-200/50 dark:bg-slate-800 p-1 rounded-xl">
                      <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? `bg-white dark:bg-slate-700 text-${themeColor}-600 dark:text-white shadow-sm` : 'text-slate-400'}`}><LayoutGrid size={18} /></button>
                      <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? `bg-white dark:bg-slate-700 text-${themeColor}-600 dark:text-white shadow-sm` : 'text-slate-400'}`}><ListIcon size={18} /></button>
                  </div>
               </div>

               {viewMode === 'grid' ? (
                 <div className="grid grid-cols-1 gap-6">
                    {goals.map(goal => (
                      <GoalCard 
                        key={goal.id} 
                        goal={goal} 
                        onDelete={handleDeleteGoal}
                        onAddFunds={handleAddFunds}
                        themeColor={themeColor}
                      />
                    ))}
                    
                    <button 
                      onClick={() => setShowAddModal(true)}
                      className={`border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center text-slate-400 hover:text-${themeColor}-600 hover:border-${themeColor}-300 hover:bg-${themeColor}-50/50 dark:hover:bg-${themeColor}-900/10 transition-all group`}
                    >
                      <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-full mb-2 group-hover:bg-white dark:group-hover:bg-slate-700 group-hover:shadow-md transition-all">
                        <Plus size={24} />
                      </div>
                      <span className="font-semibold text-sm">Yeni Hedef Ekle</span>
                    </button>
                 </div>
               ) : (
                 <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm dark:shadow-none border border-slate-100 dark:border-slate-800 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead className="bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800">
                          <tr>
                            <th className="p-4 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Hedef</th>
                            <th className="p-4 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase text-right">Durum</th>
                            <th className="p-4 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase text-right">İşlem</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                          {goals.map(goal => (
                            <tr key={goal.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                              <td className="p-4">
                                <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">{goal.title}</p>
                                <span className="text-[10px] px-2 py-0.5 rounded text-white inline-block mt-1 opacity-80" style={{backgroundColor: goal.color}}>
                                  {CATEGORY_LABELS[goal.category]}
                                </span>
                              </td>
                              <td className="p-4 text-right">
                                <div className="text-sm font-bold text-slate-700 dark:text-slate-300">{formatValue(goal.currentAmount, goal.category)}</div>
                                <div className="text-xs text-slate-400">/ {formatValue(goal.targetAmount, goal.category)}</div>
                                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 mt-2">
                                   <div className="h-full rounded-full" style={{width: `${Math.min((goal.currentAmount/goal.targetAmount)*100, 100)}%`, backgroundColor: goal.color}}></div>
                                </div>
                              </td>
                              <td className="p-4 text-right">
                                <div className="flex justify-end gap-1">
                                  <button onClick={() => handleAddFunds(goal.id)} className={`p-2 text-${themeColor}-600 bg-${themeColor}-50 dark:bg-${themeColor}-900/30 dark:text-${themeColor}-400 rounded-lg`}><PlusCircle size={16} /></button>
                                  <button onClick={() => handleDeleteGoal(goal.id)} className="p-2 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"><Trash2 size={16} /></button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                 </div>
               )}
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="animate-in slide-in-from-bottom-2 duration-500 h-full">
              <AIAdvisor goals={goals} transactions={transactions} goldRate={goldRate} themeColor={themeColor} />
            </div>
          )}

          {activeTab === 'settings' && (
             <div className="animate-in slide-in-from-bottom-2 duration-500">
                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm dark:shadow-none border border-slate-100 dark:border-slate-800 overflow-hidden">
                  <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <Settings className="w-5 h-5 text-slate-400" />
                      Ayarlar
                    </h3>
                  </div>
                  
                  <div className="p-6 space-y-8">
                     {/* Dark Mode Toggle */}
                     <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                           <div className={`p-2 rounded-xl ${isDarkMode ? 'bg-slate-800 text-purple-400' : 'bg-slate-100 text-slate-500'}`}>
                              {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
                           </div>
                           <div>
                             <p className="font-semibold text-slate-800 dark:text-slate-200">Karanlık Mod</p>
                             <p className="text-xs text-slate-500 dark:text-slate-400">Göz yormayan tema</p>
                           </div>
                        </div>
                        <button 
                          onClick={() => setIsDarkMode(!isDarkMode)}
                          className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 relative ${isDarkMode ? `bg-${themeColor}-600` : 'bg-slate-200'}`}
                        >
                          <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${isDarkMode ? 'translate-x-5' : 'translate-x-0'}`}></div>
                        </button>
                     </div>

                     <hr className="border-slate-100 dark:border-slate-800" />

                     {/* Theme Color Selector */}
                     <div>
                        <div className="flex items-center gap-3 mb-4">
                           <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                              <Palette size={20} />
                           </div>
                           <div>
                             <p className="font-semibold text-slate-800 dark:text-slate-200">Tema Rengi</p>
                             <p className="text-xs text-slate-500 dark:text-slate-400">Uygulama vurgu rengi</p>
                           </div>
                        </div>
                        
                        <div className="flex gap-3 flex-wrap">
                           {THEME_OPTIONS.map(theme => (
                             <button
                               key={theme.id}
                               onClick={() => setThemeColor(theme.id)}
                               className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all ${themeColor === theme.id ? `border-${theme.id}-500 bg-${theme.id}-50 dark:bg-${theme.id}-900/20` : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                             >
                                <div className={`w-4 h-4 rounded-full ${theme.class}`}></div>
                                <span className={`text-sm font-medium ${themeColor === theme.id ? `text-${theme.id}-700 dark:text-${theme.id}-400` : 'text-slate-600 dark:text-slate-400'}`}>
                                  {theme.label}
                                </span>
                             </button>
                           ))}
                        </div>
                     </div>

                     <hr className="border-slate-100 dark:border-slate-800" />

                     {/* Notifications */}
                     <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                              <Bell size={20} />
                           </div>
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-200">Bildirimler</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Uygulama içi uyarılar</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => setNotificationPreferences(prev => ({...prev, enabled: !prev.enabled}))}
                          className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 relative ${notificationPreferences.enabled ? `bg-${themeColor}-600` : 'bg-slate-200 dark:bg-slate-700'}`}
                        >
                          <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${notificationPreferences.enabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
                        </button>
                     </div>

                     <div className={`pl-12 ${notificationPreferences.enabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">Sıklık</h4>
                        <div className="space-y-3">
                          {['daily', 'weekly'].map((type) => (
                            <div 
                              key={type}
                              onClick={() => setNotificationPreferences(prev => ({...prev, frequency: type as any}))}
                              className={`cursor-pointer border rounded-xl p-3 flex items-center gap-3 transition-all ${notificationPreferences.frequency === type ? `border-${themeColor}-600 bg-${themeColor}-50/50 dark:bg-${themeColor}-900/20` : 'border-slate-100 dark:border-slate-800'}`}
                            >
                               <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${notificationPreferences.frequency === type ? `border-${themeColor}-600` : 'border-slate-300 dark:border-slate-600'}`}>
                                  {notificationPreferences.frequency === type && <div className={`w-2 h-2 rounded-full bg-${themeColor}-600`}></div>}
                               </div>
                               <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                 {type === 'daily' ? 'Günlük Hatırlatma' : 'Haftalık Özet'}
                               </span>
                            </div>
                          ))}
                        </div>
                     </div>
                  </div>
                </div>
                
                <div className="mt-6 text-center">
                  <p className="text-xs text-slate-400">Akıllı Birikim v1.1</p>
                </div>
             </div>
          )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 pt-2 pb-6 px-6 z-40 flex justify-between items-center shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.05)] transition-colors">
        {[
          { id: 'dashboard', icon: LayoutDashboard, label: 'Genel' },
          { id: 'goals', icon: Target, label: 'Hedefler' },
          { id: 'ai', icon: Sparkles, label: 'Asistan' },
          { id: 'settings', icon: Settings, label: 'Ayarlar' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as any)}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300 ${
              activeTab === item.id 
                ? `text-${themeColor}-600 dark:text-${themeColor}-400 -translate-y-1` 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
            }`}
          >
            <item.icon 
              size={24} 
              strokeWidth={activeTab === item.id ? 2.5 : 2}
              fill={activeTab === item.id ? "currentColor" : "none"} 
              className={activeTab === item.id ? `fill-${themeColor}-100 dark:fill-${themeColor}-900/50` : ""}
            />
            <span className={`text-[10px] font-medium ${activeTab === item.id ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>
              {item.label}
            </span>
          </button>
        ))}
      </nav>

      {/* Add Goal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm transition-all">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-300 scale-100">
            <div className="px-8 py-6 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900">
              <h3 className="font-bold text-xl text-slate-800 dark:text-slate-100">Yeni Hedef</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 bg-slate-50 dark:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all">
                <Plus size={20} className="rotate-45" />
              </button>
            </div>
            <form onSubmit={handleCreateGoal} className="p-8 space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Hedef Adı</label>
                <input 
                  required
                  type="text" 
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  placeholder="Örn: Yaz Tatili"
                  className={`w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-${themeColor}-500 focus:border-${themeColor}-500 outline-none transition-all placeholder-slate-400 text-slate-800 dark:text-slate-100`}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Kategori</label>
                <div className="relative">
                  <select 
                    value={newGoalCategory}
                    onChange={(e) => setNewGoalCategory(e.target.value as any)}
                    className={`w-full appearance-none border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-${themeColor}-500 focus:border-${themeColor}-500 outline-none transition-all text-slate-700 dark:text-slate-200`}
                  >
                    {Object.keys(CATEGORY_COLORS).map(cat => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <ChevronRight size={16} className="rotate-90" />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    {newGoalCategory === 'altin' ? 'Miktar (Gr)' : 'Tutar (TL)'}
                  </label>
                  <input 
                    required
                    type="number" 
                    step="any"
                    value={newGoalAmount}
                    onChange={(e) => setNewGoalAmount(e.target.value)}
                    placeholder={newGoalCategory === 'altin' ? "10" : "0.00"}
                    className={`w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-${themeColor}-500 focus:border-${themeColor}-500 outline-none transition-all text-slate-800 dark:text-slate-100`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Bitiş</label>
                  <input 
                    required
                    type="date" 
                    value={newGoalDeadline}
                    onChange={(e) => setNewGoalDeadline(e.target.value)}
                    className={`w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-${themeColor}-500 focus:border-${themeColor}-500 outline-none transition-all text-slate-600 dark:text-slate-300`}
                  />
                </div>
              </div>
              <div className="pt-2">
                <button 
                  type="submit"
                  className={`w-full bg-${themeColor}-600 hover:bg-${themeColor}-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-${themeColor}-200 dark:shadow-none active:scale-95`}
                >
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Funds Modal */}
      {showAddFundsModal && (
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm transition-all">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="px-8 py-6 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
              <div>
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">Ekleme Yap</p>
                <h3 className="font-bold text-xl text-slate-800 dark:text-slate-100">
                  {goals.find(g => g.id === selectedGoalId)?.title}
                </h3>
              </div>
              <button onClick={() => setShowAddFundsModal(false)} className="p-2 bg-slate-50 dark:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all">
                <Plus size={20} className="rotate-45" />
              </button>
            </div>
            <form onSubmit={confirmAddFunds} className="p-8 space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                    Miktar ({goals.find(g => g.id === selectedGoalId)?.category === 'altin' ? 'Gram' : 'TL'})
                </label>
                <div className="relative">
                   <input 
                    autoFocus
                    required
                    type="number" 
                    step="any"
                    value={addAmountValue}
                    onChange={(e) => setAddAmountValue(e.target.value)}
                    placeholder="0.00"
                    className="w-full border-2 border-emerald-100 dark:border-emerald-900/30 bg-emerald-50/30 dark:bg-emerald-900/10 rounded-2xl px-4 py-4 focus:ring-0 focus:border-emerald-500 outline-none transition-all text-2xl font-bold text-emerald-700 dark:text-emerald-400 placeholder-emerald-200"
                  />
                </div>
              </div>
              <button 
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-emerald-200 dark:shadow-none active:scale-95 flex items-center justify-center gap-2"
              >
                <PlusCircle size={20} />
                Onayla
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm transition-all">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-8 text-center">
              <div className="w-14 h-14 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                <Trash2 size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">Silmek İstiyor musun?</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs mb-6 leading-relaxed">
                "<span className="font-semibold text-slate-700 dark:text-slate-300">{goals.find(g => g.id === goalToDeleteId)?.title}</span>" hedefini silmek üzeresin.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 py-3 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-sm"
                >
                  Vazgeç
                </button>
                <button 
                  onClick={confirmDeleteGoal}
                  className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 shadow-lg shadow-red-200 dark:shadow-none transition-all text-sm"
                >
                  Sil
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}