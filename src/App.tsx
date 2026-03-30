import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
// 🌟 新增引入 ChevronDown 图标
import { Circle, CheckCircle2, Plus, X, ChevronLeft, ChevronRight, Trash2, Sun, Moon, Settings, Bell, ChevronDown } from 'lucide-react';

const CATEGORIES = [
  { id: 'work', label: '工作', emoji: '💼' },
  { id: 'daily', label: '日常', emoji: '🏠' },
  { id: 'gaming', label: '游戏', emoji: '🎮' },
  { id: 'study', label: '学习', emoji: '📚' }
];

interface TodoItem {
  id: string;
  title: string;
  isCompleted: boolean;
  dueDate: Date;
  categoryId: string;
}

export default function App() {
  const [tasks, setTasks] = useState<TodoItem[]>(() => {
    const savedTasks = localStorage.getItem('apple-style-todos-v1');
    if (savedTasks) {
      try {
        const parsed = JSON.parse(savedTasks);
        return parsed.map((task: any) => ({ ...task, dueDate: new Date(task.dueDate) }));
      } catch (e) { console.error("读取本地数据失败", e); }
    }
    return [
      { id: '1', title: '撰写会议提案', isCompleted: false, dueDate: new Date(), categoryId: 'work' },
      { id: '2', title: '买咖啡豆', isCompleted: true, dueDate: new Date(), categoryId: 'daily' },
      { id: '3', title: '背 20 个日文单词', isCompleted: false, dueDate: new Date(new Date().setDate(new Date().getDate() + 1)), categoryId: 'study' },
    ];
  });

  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem('apple-todos-theme');
    if (savedTheme) return savedTheme === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [showingSettings, setShowingSettings] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(() => localStorage.getItem('mado-push') === 'true');
  const [reminderTime, setReminderTime] = useState(() => localStorage.getItem('mado-time') || '20:00');

  const [showingAddTask, setShowingAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [modalSelectedDate, setModalSelectedDate] = useState(new Date());
  const [calendarViewDate, setCalendarViewDate] = useState(new Date());
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0].id);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  
  // 🌟 新增状态：控制已完成列表是否展开，默认设为 false (折叠)
  const [showCompleted, setShowCompleted] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => localStorage.setItem('apple-style-todos-v1', JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem('apple-todos-theme', isDark ? 'dark' : 'light'), [isDark]);
  
  useEffect(() => {
    localStorage.setItem('mado-push', pushEnabled.toString());
    localStorage.setItem('mado-time', reminderTime);
  }, [pushEnabled, reminderTime]);

  useEffect(() => {
    const selectedElement = document.getElementById(`date-${selectedDate.toDateString()}`);
    if (selectedElement && scrollRef.current) {
      selectedElement.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    setActiveFilter('all');
    // 🌟 切换日期时，自动把已完成列表折叠起来，保持界面最干净的状态
    setShowCompleted(false);
  }, [selectedDate]);

  useEffect(() => {
    if (showingAddTask) {
      setModalSelectedDate(selectedDate);
      setCalendarViewDate(selectedDate);
    }
  }, [showingAddTask]);

  useEffect(() => {
    if (!pushEnabled) return;
    const interval = setInterval(() => {
      const now = new Date();
      const currentHM = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      if (currentHM === reminderTime && now.getSeconds() === 0) {
        const uncompleted = tasks.filter(t => isSameDay(t.dueDate, new Date()) && !t.isCompleted);
        if (uncompleted.length > 0 && Notification.permission === 'granted') {
          new Notification("mado 提醒", { body: `今天还有 ${uncompleted.length} 个任务未完成，去看看吧！`, icon: '/favicon.ico' });
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [pushEnabled, reminderTime, tasks]);

  const isSameDay = (d1: Date, d2: Date) => 
    d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();

  const calendarDates = Array.from({ length: 365 }).map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 30 + i); return d;
  });

  const toggleTask = (id: string) => setTasks(prev => prev.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
  const deleteTask = (id: string) => setTasks(prev => prev.filter(t => t.id !== id));
  
  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setTasks([...tasks, { id: Date.now().toString(), title: newTaskTitle, isCompleted: false, dueDate: modalSelectedDate, categoryId: selectedCategory }]);
    setNewTaskTitle('');
    setSelectedDate(modalSelectedDate);
    setShowingAddTask(false);
  };

  const handleTogglePush = async () => {
    if (!pushEnabled) {
      if (!('Notification' in window)) return alert("你的浏览器不支持系统通知");
      const permission = await Notification.requestPermission();
      if (permission === 'granted') setPushEnabled(true);
      else alert("请在系统设置中允许应用发送通知");
    } else {
      setPushEnabled(false);
    }
  };

  const colors = {
    outBg: isDark ? 'bg-[#000000]' : 'bg-[#EBE5D9]',
    appBg: isDark ? 'bg-[#1C1C1E]' : 'bg-[#FDFBF7]',
    textMain: isDark ? 'text-[#F2F2F7]' : 'text-[#2C2C2E]',
    textMut: isDark ? 'text-[#636366]' : 'text-[#A8A6A1]',
    textMutDarker: isDark ? 'text-[#8E8D8B]' : 'text-[#8E8D8A]',
    surf: isDark ? 'bg-[#2C2C2E]' : 'bg-[#F2ECE4]',
    surfHover: isDark ? 'hover:bg-[#3A3A3C]' : 'hover:bg-[#EAE4D8]',
    invBg: isDark ? 'bg-[#FDFBF7]' : 'bg-[#2C2C2E]',
    invText: isDark ? 'text-[#1C1C1E]' : 'text-[#FDFBF7]',
    bd: isDark ? 'border-[#3A3A3C]' : 'border-[#EAE4D8]',
    bdLight: isDark ? 'border-[#2C2C2E]' : 'border-[#F0EBE1]',
    hiBg: isDark ? 'bg-[#E5B582]' : 'bg-[#D4A373]',
    hiText: isDark ? 'text-[#E5B582]' : 'text-[#D4A373]',
    overlay: isDark ? 'bg-[#000000]/70' : 'bg-[#2C2C2E]/60',
    danger: isDark ? 'bg-[#FF453A]' : 'bg-[#FF3B30]',
    ph: isDark ? 'placeholder-[#636366]' : 'placeholder-[#A8A6A1]'
  };

  const todaysTasks = tasks.filter(task => isSameDay(task.dueDate, selectedDate));
  const filteredTasks = todaysTasks.filter(task => activeFilter === 'all' || task.categoryId === activeFilter);
  const pendingTasks = filteredTasks.filter(task => !task.isCompleted);
  const completedTasks = filteredTasks.filter(task => task.isCompleted);

  const currentYear = calendarViewDate.getFullYear();
  const currentMonth = calendarViewDate.getMonth();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const blanks = Array(firstDayOfMonth).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className={`min-h-screen sm:p-4 font-sans transition-colors duration-500 ${colors.outBg}`}>
      <div className={`max-w-md mx-auto min-h-screen sm:min-h-[800px] sm:rounded-[40px] shadow-2xl overflow-hidden relative flex flex-col border transition-colors duration-500 ${colors.appBg} ${colors.bdLight}`}>
        
        <div className="pt-14 pb-2 px-6 flex justify-between items-center">
          <h1 className={`text-4xl font-extrabold tracking-tight transition-colors ${colors.textMain}`}>mado</h1>
          <div className="flex space-x-2 items-center">
            {!isSameDay(selectedDate, new Date()) && (
              <motion.button initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => setSelectedDate(new Date())}
                className={`text-[13px] font-bold px-3 py-1.5 rounded-full shadow-sm transition-colors ${colors.hiText} ${colors.surf} ${colors.surfHover}`}
              >
                回到今天
              </motion.button>
            )}
            <button onClick={() => setShowingSettings(true)} className={`p-2 rounded-full transition-colors ${colors.surf} ${colors.surfHover}`}>
              <Settings className={`w-[18px] h-[18px] ${colors.textMain}`} />
            </button>
            <button onClick={() => setIsDark(!isDark)} className={`p-2 rounded-full transition-colors ${colors.surf} ${colors.surfHover}`}>
              {isDark ? <Sun className={`w-[18px] h-[18px] ${colors.hiText}`} /> : <Moon className={`w-[18px] h-[18px] ${colors.textMain}`} />}
            </button>
          </div>
        </div>

        <div ref={scrollRef} className={`flex overflow-x-auto hide-scrollbar px-6 pb-4 pt-4 space-x-2 border-b transition-colors ${colors.bd}`}>
          {calendarDates.map((date, i) => {
            const isToday = isSameDay(date, new Date());
            const isSelected = isSameDay(date, selectedDate);
            const hasTask = tasks.some(task => isSameDay(task.dueDate, date));
            const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
            const cardBg = isSelected ? (isToday ? `${colors.hiBg} shadow-md` : `${colors.invBg} shadow-md`) : colors.surfHover;
            return (
              <div key={i} id={`date-${date.toDateString()}`} onClick={() => setSelectedDate(date)}
                className={`flex flex-col items-center justify-center py-3 px-2 rounded-2xl cursor-pointer min-w-[44px] transition-all ${cardBg}`}
              >
                <span className={`text-[11px] font-medium mb-1 transition-colors ${isSelected ? colors.invText : (isToday ? colors.hiText : colors.textMutDarker)}`}>{dayNames[date.getDay()]}</span>
                <span className={`text-[22px] leading-none transition-colors ${isSelected ? `font-bold ${colors.invText}` : (isToday ? `font-bold ${colors.hiText}` : `font-semibold ${colors.textMain}`)}`}>{date.getDate()}</span>
                <div className={`mt-2 w-1.5 h-1.5 rounded-full transition-colors ${hasTask ? (isSelected ? colors.invText : colors.hiBg) : 'bg-transparent'}`} />
              </div>
            );
          })}
        </div>

        {todaysTasks.length > 0 && (
          <div className={`flex overflow-x-auto hide-scrollbar px-6 py-3 space-x-2 border-b z-10 transition-colors ${colors.bdLight} ${colors.appBg}`}>
            <button onClick={() => setActiveFilter('all')} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${activeFilter === 'all' ? `${colors.invBg} ${colors.invText} shadow-sm` : `${colors.surf} ${colors.textMutDarker} ${colors.surfHover}`}`}>全部</button>
            {CATEGORIES.map(cat => {
              if (!todaysTasks.some(t => t.categoryId === cat.id)) return null;
              return (
                <button key={`filter-${cat.id}`} onClick={() => setActiveFilter(cat.id)} className={`flex items-center space-x-1 px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${activeFilter === cat.id ? `${colors.invBg} ${colors.invText} shadow-sm` : `${colors.surf} ${colors.textMutDarker} ${colors.surfHover}`}`}>
                  <span>{cat.emoji}</span><span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4 pb-32">
          <AnimatePresence mode="popLayout">
            {filteredTasks.length === 0 ? (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`text-center mt-12 font-medium ${colors.textMut}`}>
                 {todaysTasks.length > 0 ? '该分类下没有安排事项' : (isSameDay(selectedDate, new Date()) ? '今天没有安排，好好休息吧 ☕️' : '这一天没有安排事项')}
               </motion.div>
            ) : (
              <div className="space-y-6 overflow-hidden">
                {/* 待办事项：唯一视觉中心 */}
                {pendingTasks.length > 0 && (
                  <div className="space-y-2">
                    <AnimatePresence>
                      {pendingTasks.map(task => (
                        <motion.div key={task.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, height: 0 }} className={`relative rounded-2xl ${colors.appBg}`}>
                          <div className={`absolute inset-y-0 right-0 w-[80px] rounded-xl flex items-center justify-center z-0 ${colors.danger}`}>
                            <button onClick={() => deleteTask(task.id)} className="w-full h-full flex items-center justify-center text-white focus:outline-none"><Trash2 className="w-5 h-5" /></button>
                          </div>
                          <motion.div drag="x" dragConstraints={{ left: -80, right: 0 }} dragElastic={0.1} className={`relative flex items-center justify-between py-3 z-10 border-b transition-colors ${colors.appBg} ${colors.bdLight}`}>
                            <div className="flex items-center space-x-4 flex-1">
                              <button onClick={() => toggleTask(task.id)} className="focus:outline-none transition-transform hover:scale-110"><Circle className={`w-6 h-6 transition-colors ${colors.textMut}`} /></button>
                              <span className={`text-[17px] font-medium truncate transition-colors ${colors.textMain}`}>{task.title}</span>
                            </div>
                            <span className={`text-[11px] px-2 py-1 rounded-md ml-3 whitespace-nowrap transition-colors ${colors.surf} ${colors.textMutDarker}`}>{CATEGORIES.find(c=>c.id===task.categoryId)?.emoji} {CATEGORIES.find(c=>c.id===task.categoryId)?.label}</span>
                          </motion.div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}

                {/* 🌟 全新折叠式已完成区域 */}
                {completedTasks.length > 0 && (
                  <div className="pt-2">
                    {/* 折叠开关按钮 */}
                    <button 
                      onClick={() => setShowCompleted(!showCompleted)}
                      className={`flex items-center space-x-1 text-xs font-bold uppercase tracking-wider mb-2 transition-colors ${colors.textMut} hover:opacity-80 focus:outline-none`}
                    >
                      <span>已完成 ({completedTasks.length})</span>
                      <motion.div animate={{ rotate: showCompleted ? 180 : 0 }} transition={{ duration: 0.3 }}>
                        <ChevronDown className="w-4 h-4" />
                      </motion.div>
                    </button>

                    {/* 收纳盒：展开与折叠动画 */}
                    <AnimatePresence initial={false}>
                      {showCompleted && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }} 
                          animate={{ height: 'auto', opacity: 1 }} 
                          exit={{ height: 0, opacity: 0 }} 
                          transition={{ duration: 0.3, ease: 'easeInOut' }}
                          className="space-y-1.5 overflow-hidden"
                        >
                          <AnimatePresence>
                            {completedTasks.map(task => (
                              <motion.div key={task.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.9, height: 0 }} className={`relative rounded-2xl opacity-60 transition-colors ${colors.appBg}`}>
                                <div className={`absolute inset-y-0 right-0 w-[80px] rounded-xl flex items-center justify-center z-0 ${colors.danger}`}>
                                  <button onClick={() => deleteTask(task.id)} className="w-full h-full flex items-center justify-center text-white focus:outline-none"><Trash2 className="w-5 h-5" /></button>
                                </div>
                                <motion.div drag="x" dragConstraints={{ left: -80, right: 0 }} dragElastic={0.1} className={`relative flex items-center justify-between py-1.5 z-10 ${colors.appBg}`}>
                                  <div className="flex items-center space-x-4 flex-1">
                                    <button onClick={() => toggleTask(task.id)} className="focus:outline-none"><CheckCircle2 className={`w-6 h-6 transition-colors ${colors.textMut}`} fill="currentColor" /></button>
                                    <span className={`text-[15px] line-through truncate transition-colors ${colors.textMut}`} style={{ textDecorationColor: isDark ? '#636366' : '#C2BDB5' }}>{task.title}</span>
                                  </div>
                                  <span className={`text-[11px] px-2 py-1 rounded-md ml-3 whitespace-nowrap transition-colors ${colors.surf} ${colors.textMut}`}>{CATEGORIES.find(c=>c.id===task.categoryId)?.emoji} {CATEGORIES.find(c=>c.id===task.categoryId)?.label}</span>
                                </motion.div>
                              </motion.div>
                            ))}
                          </AnimatePresence>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            )}
          </AnimatePresence>
        </div>

        <div className="absolute bottom-8 left-0 right-0 flex justify-center pointer-events-none z-0">
          <button onClick={() => setShowingAddTask(true)}
            className={`pointer-events-auto flex items-center space-x-2 px-8 py-4 rounded-full shadow-xl transition-all transform hover:-translate-y-1 hover:shadow-2xl hover:opacity-90 ${colors.invBg} ${colors.invText}`}
          >
            <Plus className="w-6 h-6" strokeWidth={3} />
            <span className="font-bold text-lg tracking-wide">新建事项</span>
          </button>
        </div>

        <AnimatePresence>
          {showingSettings && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowingSettings(false)} className={`absolute inset-0 z-10 transition-colors ${colors.overlay}`} />
              <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className={`absolute bottom-0 left-0 right-0 rounded-t-[32px] z-20 p-6 shadow-2xl flex flex-col transition-colors ${colors.appBg}`}
              >
                <div className="flex justify-between items-center mb-6">
                  <h2 className={`text-xl font-bold transition-colors ${colors.textMain}`}>偏好设置</h2>
                  <button onClick={() => setShowingSettings(false)} className={`p-2 rounded-full transition-colors ${colors.surf} ${colors.surfHover}`}>
                    <X className={`w-5 h-5 ${colors.textMain}`} />
                  </button>
                </div>
                
                <div className={`p-5 rounded-2xl mb-8 flex flex-col space-y-6 transition-colors ${colors.surf}`}>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-full ${isDark ? 'bg-[#3A3A3C]' : 'bg-[#EAE4D8]'}`}><Bell className={`w-5 h-5 ${colors.textMain}`} /></div>
                      <div>
                        <p className={`font-bold ${colors.textMain}`}>每日未完提醒</p>
                        <p className={`text-xs ${colors.textMutDarker}`}>请保持应用在后台运行</p>
                      </div>
                    </div>
                    <button onClick={handleTogglePush} className={`w-12 h-7 rounded-full relative transition-colors duration-300 ${pushEnabled ? 'bg-[#34C759]' : (isDark ? 'bg-[#3A3A3C]' : 'bg-[#D1D1D6]')}`}>
                      <motion.div layout transition={{ type: "spring", stiffness: 700, damping: 30 }}
                        className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow-sm`}
                        style={{ x: pushEnabled ? 20 : 0 }}
                      />
                    </button>
                  </div>
                  {pushEnabled && (
                    <div className="flex justify-between items-center pt-4 border-t border-gray-500/20">
                      <span className={`font-medium ${colors.textMain}`}>提醒时间</span>
                      <input type="time" value={reminderTime} onChange={(e) => setReminderTime(e.target.value)}
                        className={`bg-transparent font-bold text-lg focus:outline-none ${colors.textMain}`}
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showingAddTask && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowingAddTask(false)} className={`absolute inset-0 z-10 transition-colors ${colors.overlay}`} />
              <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className={`absolute bottom-0 left-0 right-0 rounded-t-[32px] z-20 p-6 pb-8 shadow-2xl flex flex-col h-[85%] transition-colors ${colors.appBg}`}
              >
                <div className="flex justify-between items-center mb-4">
                  <h2 className={`text-xl font-bold transition-colors ${colors.textMain}`}>添加记录</h2>
                  <button onClick={() => setShowingAddTask(false)} className={`p-2 rounded-full transition-colors ${colors.surf} ${colors.surfHover}`}>
                    <X className={`w-5 h-5 ${colors.textMain}`} />
                  </button>
                </div>
                <form onSubmit={addTask} className="flex flex-col flex-1 overflow-y-auto hide-scrollbar">
                  <input type="text" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="准备做什么？"
                    className={`w-full text-lg p-5 rounded-2xl mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${colors.surf} ${colors.textMain} ${colors.ph}`}
                  />
                  <div className="mb-6">
                    <h3 className={`text-sm font-bold mb-3 transition-colors ${colors.textMutDarker}`}>分类</h3>
                    <div className="flex space-x-3 overflow-x-auto hide-scrollbar pb-1">
                      {CATEGORIES.map(cat => (
                        <button key={cat.id} type="button" onClick={() => setSelectedCategory(cat.id)}
                          className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-xl whitespace-nowrap transition-colors ${selectedCategory === cat.id ? `${colors.invBg} ${colors.invText} shadow-md` : `${colors.surf} ${colors.textMutDarker} ${colors.surfHover}`}`}
                        >
                          <span>{cat.emoji}</span><span className="font-medium">{cat.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className={`mb-6 p-4 rounded-2xl transition-colors ${colors.surf}`}>
                    <div className="flex justify-between items-center mb-4 px-2">
                      <button type="button" onClick={() => setCalendarViewDate(new Date(currentYear, currentMonth - 1, 1))} className={`p-1 rounded-full ${colors.surfHover}`}><ChevronLeft className={`w-5 h-5 ${colors.textMain}`} /></button>
                      <span className={`font-bold transition-colors ${colors.textMain}`}>{currentYear}年 {currentMonth + 1}月</span>
                      <button type="button" onClick={() => setCalendarViewDate(new Date(currentYear, currentMonth + 1, 1))} className={`p-1 rounded-full ${colors.surfHover}`}><ChevronRight className={`w-5 h-5 ${colors.textMain}`} /></button>
                    </div>
                    <div className={`grid grid-cols-7 gap-1 text-center text-xs font-medium mb-2 transition-colors ${colors.textMutDarker}`}>
                      {['日', '一', '二', '三', '四', '五', '六'].map(d => <div key={d}>{d}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center">
                      {blanks.map((_, i) => <div key={`blank-${i}`} />)}
                      {days.map(d => {
                        const date = new Date(currentYear, currentMonth, d);
                        const isSelected = isSameDay(date, modalSelectedDate);
                        const isToday = isSameDay(date, new Date());
                        return (
                          <div key={d} onClick={() => setModalSelectedDate(date)} 
                            className={`py-2 rounded-full cursor-pointer text-sm font-medium transition-colors ${isSelected ? `${colors.invBg} ${colors.invText} shadow-sm` : isToday ? `${colors.hiText} font-bold ${colors.surfHover}` : `${colors.textMain} ${colors.surfHover}`}`}
                          >
                            {d}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                  <div className="flex-1" />
                  <button type="submit" disabled={!newTaskTitle.trim()}
                    className={`w-full py-4 rounded-2xl font-bold text-lg disabled:opacity-30 disabled:cursor-not-allowed transition-opacity mt-2 ${colors.invBg} ${colors.invText}`}
                  >
                    保存至 {modalSelectedDate.getMonth() + 1}月{modalSelectedDate.getDate()}日
                  </button>
                </form>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}