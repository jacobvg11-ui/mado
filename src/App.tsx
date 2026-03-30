import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Circle, CheckCircle2, Plus, X, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';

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
        return parsed.map((task: any) => ({
          ...task,
          dueDate: new Date(task.dueDate)
        }));
      } catch (e) {
        console.error("读取本地数据失败", e);
      }
    }
    return [
      { id: '1', title: '撰写会议提案', isCompleted: false, dueDate: new Date(), categoryId: 'work' },
      { id: '2', title: '买咖啡豆', isCompleted: true, dueDate: new Date(), categoryId: 'daily' },
      { id: '3', title: '背 20 个日文单词', isCompleted: false, dueDate: new Date(new Date().setDate(new Date().getDate() + 1)), categoryId: 'study' },
    ];
  });

  useEffect(() => {
    localStorage.setItem('apple-style-todos-v1', JSON.stringify(tasks));
  }, [tasks]);

  const [showingAddTask, setShowingAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  
  // 🌟 确保每次打开都初始化为今天
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [modalSelectedDate, setModalSelectedDate] = useState(new Date());
  const [calendarViewDate, setCalendarViewDate] = useState(new Date());
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0].id);
  
  const [activeFilter, setActiveFilter] = useState<string>('all');
  
  const scrollRef = useRef<HTMLDivElement>(null);

  const calendarDates = Array.from({ length: 365 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 30 + i); 
    return d;
  });

  const isSameDay = (d1: Date, d2: Date) => 
    d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();

  useEffect(() => {
    const selectedElement = document.getElementById(`date-${selectedDate.toDateString()}`);
    if (selectedElement && scrollRef.current) {
      selectedElement.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    setActiveFilter('all');
  }, [selectedDate]);

  useEffect(() => {
    if (showingAddTask) {
      setModalSelectedDate(selectedDate);
      setCalendarViewDate(selectedDate);
    }
  }, [showingAddTask]);

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(task => 
      task.id === id ? { ...task, isCompleted: !task.isCompleted } : task
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    setTasks([...tasks, {
      id: Date.now().toString(),
      title: newTaskTitle,
      isCompleted: false,
      dueDate: modalSelectedDate,
      categoryId: selectedCategory
    }]);
    
    setNewTaskTitle('');
    // 🌟 核心修改点：哪怕你是给下个月添加了任务，点击保存后，主界面也会自动切回“今天”
    setSelectedDate(new Date());
    setShowingAddTask(false);
  };

  const currentYear = calendarViewDate.getFullYear();
  const currentMonth = calendarViewDate.getMonth();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const blanks = Array(firstDayOfMonth).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const todaysTasks = tasks.filter(task => isSameDay(task.dueDate, selectedDate));
  const filteredTasks = todaysTasks.filter(task => activeFilter === 'all' || task.categoryId === activeFilter);
  
  const pendingTasks = filteredTasks.filter(task => !task.isCompleted);
  const completedTasks = filteredTasks.filter(task => task.isCompleted);

  const renderCategoryBadge = (categoryId: string, isCompleted: boolean) => {
    const cat = CATEGORIES.find(c => c.id === categoryId);
    if (!cat) return null;
    return (
      <span className={`text-[11px] px-2 py-1 rounded-md ml-3 whitespace-nowrap ${isCompleted ? 'bg-[#F2ECE4] text-[#A8A6A1]' : 'bg-[#EAE4D8] text-[#8E8D8A]'}`}>
        {cat.emoji} {cat.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#EBE5D9] sm:p-4 font-sans text-[#2C2C2E]">
      <div className="max-w-md mx-auto bg-[#FDFBF7] min-h-screen sm:min-h-[800px] sm:rounded-[40px] shadow-2xl overflow-hidden relative flex flex-col border border-[#E2DCD0]">
        
        {/* 🌟 修改点：增加了“回到今天”按钮 */}
        <div className="pt-14 pb-2 px-6 flex justify-between items-end">
          <h1 className="text-3xl font-bold tracking-tight text-[#2C2C2E]">日程记事</h1>
          {!isSameDay(selectedDate, new Date()) && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={() => setSelectedDate(new Date())}
              className="mb-1 text-[13px] font-bold text-[#D4A373] bg-[#F2ECE4] px-3 py-1.5 rounded-full hover:bg-[#EAE4D8] transition-colors shadow-sm"
            >
              回到今天
            </motion.button>
          )}
        </div>

        <div ref={scrollRef} className="flex overflow-x-auto hide-scrollbar px-6 pb-4 pt-4 space-x-2 border-b border-[#EAE4D8]">
          {calendarDates.map((date, i) => {
            const isToday = isSameDay(date, new Date());
            const isSelected = isSameDay(date, selectedDate);
            const hasTask = tasks.some(task => isSameDay(task.dueDate, date));
            const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
            
            const bgClass = isSelected 
              ? (isToday ? 'bg-[#D4A373] shadow-md' : 'bg-[#2C2C2E] shadow-md')
              : 'hover:bg-[#F2ECE4]';

            return (
              <div key={i} id={`date-${date.toDateString()}`} onClick={() => setSelectedDate(date)}
                className={`flex flex-col items-center justify-center py-3 px-2 rounded-2xl cursor-pointer min-w-[44px] transition-all ${bgClass}`}
              >
                <span className={`text-[11px] font-medium mb-1 ${
                  isSelected ? 'text-[#FDFBF7]' : (isToday ? 'text-[#D4A373]' : 'text-[#8E8D8A]')
                }`}>
                  {dayNames[date.getDay()]}
                </span>
                <span className={`text-[22px] leading-none ${
                  isSelected ? 'font-bold text-[#FDFBF7]' : (isToday ? 'font-bold text-[#D4A373]' : 'font-semibold text-[#2C2C2E]')
                }`}>
                  {date.getDate()}
                </span>
                
                <div className={`mt-2 w-1.5 h-1.5 rounded-full ${
                  hasTask ? (isSelected ? 'bg-[#FDFBF7]' : 'bg-[#D4A373]') : 'bg-transparent'
                }`} />
              </div>
            );
          })}
        </div>

        {todaysTasks.length > 0 && (
          <div className="flex overflow-x-auto hide-scrollbar px-6 py-3 space-x-2 border-b border-[#F0EBE1] bg-[#FDFBF7] z-10">
            <button 
              onClick={() => setActiveFilter('all')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                activeFilter === 'all' ? 'bg-[#2C2C2E] text-[#FDFBF7] shadow-sm' : 'bg-[#F2ECE4] text-[#8E8D8A] hover:bg-[#EAE4D8]'
              }`}
            >
              全部
            </button>
            {CATEGORIES.map(cat => {
              const hasCatTask = todaysTasks.some(t => t.categoryId === cat.id);
              if (!hasCatTask) return null;
              
              return (
                <button 
                  key={`filter-${cat.id}`}
                  onClick={() => setActiveFilter(cat.id)}
                  className={`flex items-center space-x-1 px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    activeFilter === cat.id ? 'bg-[#2C2C2E] text-[#FDFBF7] shadow-sm' : 'bg-[#F2ECE4] text-[#8E8D8A] hover:bg-[#EAE4D8]'
                  }`}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4 pb-32">
          <AnimatePresence mode="popLayout">
            {filteredTasks.length === 0 ? (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center text-[#A8A6A1] mt-12 font-medium">
                 {todaysTasks.length > 0 ? '该分类下没有安排事项' : (isSameDay(selectedDate, new Date()) ? '今天没有安排，好好休息吧 ☕️' : '这一天没有安排事项')}
               </motion.div>
            ) : (
              <div className="space-y-6 overflow-hidden">
                {pendingTasks.length > 0 && (
                  <div className="space-y-2">
                    <AnimatePresence>
                      {pendingTasks.map(task => (
                        <motion.div key={task.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, height: 0 }}
                          className="relative bg-[#FDFBF7] rounded-2xl"
                        >
                          <div className="absolute inset-y-0 right-0 w-[80px] bg-[#FF3B30] rounded-xl flex items-center justify-center z-0">
                            <button onClick={() => deleteTask(task.id)} className="w-full h-full flex items-center justify-center text-white focus:outline-none">
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                          
                          <motion.div 
                            drag="x" dragConstraints={{ left: -80, right: 0 }} dragElastic={0.1}
                            className="relative bg-[#FDFBF7] flex items-center justify-between py-3 z-10 border-b border-[#F0EBE1]"
                          >
                            <div className="flex items-center space-x-4 flex-1">
                              <button onClick={() => toggleTask(task.id)} className="focus:outline-none transition-transform hover:scale-110">
                                <Circle className="w-6 h-6 text-[#C2BDB5]" />
                              </button>
                              <span className="text-[17px] font-medium text-[#2C2C2E] truncate">{task.title}</span>
                            </div>
                            {renderCategoryBadge(task.categoryId, false)}
                          </motion.div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}

                {completedTasks.length > 0 && (
                  <div className="pt-4">
                    <h3 className="text-xs font-bold text-[#A8A6A1] uppercase tracking-wider mb-3">已完成</h3>
                    <div className="space-y-2">
                      <AnimatePresence>
                        {completedTasks.map(task => (
                          <motion.div key={task.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.9, height: 0 }}
                            className="relative bg-[#FDFBF7] rounded-2xl opacity-70"
                          >
                            <div className="absolute inset-y-0 right-0 w-[80px] bg-[#FF3B30] rounded-xl flex items-center justify-center z-0">
                              <button onClick={() => deleteTask(task.id)} className="w-full h-full flex items-center justify-center text-white focus:outline-none">
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>

                            <motion.div
                              drag="x" dragConstraints={{ left: -80, right: 0 }} dragElastic={0.1}
                              className="relative bg-[#FDFBF7] flex items-center justify-between py-2 z-10"
                            >
                              <div className="flex items-center space-x-4 flex-1">
                                <button onClick={() => toggleTask(task.id)} className="focus:outline-none">
                                  <CheckCircle2 className="w-6 h-6 text-[#2C2C2E]" fill="currentColor" />
                                </button>
                                <span className="text-[17px] line-through text-[#8E8D8A] truncate">{task.title}</span>
                              </div>
                              {renderCategoryBadge(task.categoryId, true)}
                            </motion.div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                )}
              </div>
            )}
          </AnimatePresence>
        </div>

        <div className="absolute bottom-8 left-0 right-0 flex justify-center pointer-events-none z-0">
          <button onClick={() => setShowingAddTask(true)}
            className="pointer-events-auto flex items-center space-x-2 bg-[#2C2C2E] text-[#FDFBF7] px-8 py-4 rounded-full shadow-xl hover:bg-[#1A1A1B] hover:shadow-2xl transition-all transform hover:-translate-y-1"
          >
            <Plus className="w-6 h-6" strokeWidth={3} />
            <span className="font-bold text-lg tracking-wide">新建事项</span>
          </button>
        </div>

        <AnimatePresence>
          {showingAddTask && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => setShowingAddTask(false)} className="absolute inset-0 bg-[#2C2C2E] z-10" />
              <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="absolute bottom-0 left-0 right-0 bg-[#FDFBF7] rounded-t-[32px] z-20 p-6 pb-8 shadow-2xl flex flex-col h-[85%]"
              >
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-[#2C2C2E]">添加记录</h2>
                  <button onClick={() => setShowingAddTask(false)} className="p-2 bg-[#F2ECE4] rounded-full hover:bg-[#EAE4D8] transition-colors">
                    <X className="w-5 h-5 text-[#2C2C2E]" />
                  </button>
                </div>
                
                <form onSubmit={addTask} className="flex flex-col flex-1 overflow-y-auto hide-scrollbar">
                  <input type="text" autoFocus value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="准备做什么？"
                    className="w-full text-lg p-5 bg-[#F2ECE4] text-[#2C2C2E] rounded-2xl mb-5 focus:outline-none focus:ring-2 focus:ring-[#2C2C2E] placeholder-[#A8A6A1]"
                  />
                  
                  <div className="mb-6">
                    <h3 className="text-sm font-bold text-[#A8A6A1] mb-3">分类</h3>
                    <div className="flex space-x-3 overflow-x-auto hide-scrollbar pb-1">
                      {CATEGORIES.map(cat => (
                        <button key={cat.id} type="button" onClick={() => setSelectedCategory(cat.id)}
                          className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-xl whitespace-nowrap transition-colors ${
                            selectedCategory === cat.id ? 'bg-[#2C2C2E] text-[#FDFBF7] shadow-md' : 'bg-[#F2ECE4] text-[#8E8D8A] hover:bg-[#EAE4D8]'
                          }`}
                        >
                          <span>{cat.emoji}</span>
                          <span className="font-medium">{cat.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-6 bg-[#F2ECE4] p-4 rounded-2xl">
                    <div className="flex justify-between items-center mb-4 px-2">
                      <button type="button" onClick={() => setCalendarViewDate(new Date(currentYear, currentMonth - 1, 1))} className="p-1 hover:bg-[#EAE4D8] rounded-full"><ChevronLeft className="w-5 h-5" /></button>
                      <span className="font-bold text-[#2C2C2E]">{currentYear}年 {currentMonth + 1}月</span>
                      <button type="button" onClick={() => setCalendarViewDate(new Date(currentYear, currentMonth + 1, 1))} className="p-1 hover:bg-[#EAE4D8] rounded-full"><ChevronRight className="w-5 h-5" /></button>
                    </div>
                    
                    <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#A8A6A1] mb-2">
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
                            className={`py-2 rounded-full cursor-pointer text-sm font-medium transition-colors ${
                              isSelected ? 'bg-[#2C2C2E] text-[#FDFBF7] shadow-sm' : 
                              isToday ? 'text-[#D4A373] font-bold hover:bg-[#EAE4D8]' : 'text-[#2C2C2E] hover:bg-[#EAE4D8]'
                            }`}
                          >
                            {d}
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="flex-1" />
                  
                  <button type="submit" disabled={!newTaskTitle.trim()}
                    className="w-full py-4 bg-[#2C2C2E] text-[#FDFBF7] rounded-2xl font-bold text-lg disabled:opacity-30 disabled:cursor-not-allowed transition-opacity mt-2"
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