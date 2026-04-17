import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, MoreVertical, Mic, Paperclip, Timer, Calendar as CalendarIcon, CheckCircle2, Check, X, Trash2, Edit3, Plus, Settings2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Task, Memo } from '../types';
import TaskModal from './TaskModal';

interface CalendarViewProps {
  tasks: Task[];
  onTasksChange: React.Dispatch<React.SetStateAction<Task[]>>;
  memos: Memo[];
  onMemosChange: React.Dispatch<React.SetStateAction<Memo[]>>;
}

export default function CalendarView({ tasks, onTasksChange, memos, onMemosChange }: CalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [viewMonth, setViewMonth] = useState<Date>(new Date());
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingMemoId, setEditingMemoId] = useState<string | null>(null);
  const [memoEditForm, setMemoEditForm] = useState<{ title: string; content: string }>({ title: '', content: '' });

  // Categories helper state for TaskModal
  const [categories, setCategories] = useState(['设计', '开发', '研究', '管理', '招聘']);
  const columns = [
    { id: 'todo', name: '待处理', color: 'bg-primary-container' },
    { id: 'in-progress', name: '进行中', color: 'bg-secondary' },
    { id: 'done', name: '已完成', color: 'bg-outline' },
  ] as const;

  // Calendar logic
  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = (date: Date) => {
    const day = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    return day === 0 ? 6 : day - 1; // Adjust to start from Monday (0) to Sunday (6)
  };

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const totalDays = daysInMonth(viewMonth);
    const prevMonthDays = daysInMonth(new Date(year, month - 1));
    const firstDay = firstDayOfMonth(viewMonth);
    
    const days: { date: string; day: number; isCurrentMonth: boolean }[] = [];
    
    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const dateStr = new Date(year, month - 1, d).toISOString().split('T')[0];
      days.push({ date: dateStr, day: d, isCurrentMonth: false });
    }
    
    // Current month days
    for (let i = 1; i <= totalDays; i++) {
      const dateStr = new Date(year, month, i).toISOString().split('T')[0];
      days.push({ date: dateStr, day: i, isCurrentMonth: true });
    }
    
    // Next month days
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const dateStr = new Date(year, month + 1, i).toISOString().split('T')[0];
      days.push({ date: dateStr, day: i, isCurrentMonth: false });
    }
    
    return days;
  }, [viewMonth]);

  const changeMonth = (offset: number) => {
    setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + offset, 1));
  };

  // Sync data for selected date
  const todaysTasks = tasks.filter(t => t.dueDate === selectedDate);
  const todaysMemos = memos.filter(m => m.isoDate === selectedDate);
  const todaysItemsCount = todaysTasks.length + todaysMemos.length;

  const hasItemsOnDate = (date: string) => {
    return tasks.some(t => t.dueDate === date) || memos.some(m => m.isoDate === date);
  };

  // Event Handlers
  const deleteTask = (id: string) => {
    onTasksChange(prev => prev.filter(t => t.id !== id));
    setEditingTask(null);
  };

  const saveTask = (task: Task) => {
    onTasksChange(prev => prev.map(t => t.id === task.id ? task : t));
    setEditingTask(null);
  };

  const deleteMemo = (id: string) => {
    onMemosChange(prev => prev.filter(m => m.id !== id));
  };

  const startEditMemo = (memo: Memo) => {
    setEditingMemoId(memo.id);
    setMemoEditForm({ title: memo.title, content: memo.content || '' });
  };

  const saveMemoEdit = () => {
    if (!editingMemoId) return;
    onMemosChange(prev => prev.map(m => m.id === editingMemoId ? { ...m, ...memoEditForm } : m));
    setEditingMemoId(null);
  };

  const weekDays = ['一', '二', '三', '四', '五', '六', '日'];

  return (
    <div className="pt-24 pb-32 px-6 max-w-3xl mx-auto w-full">
      <section className="mt-8">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-on-surface font-black text-3xl tracking-tight">
              {viewMonth.getFullYear()}年 {viewMonth.getMonth() + 1}月
            </h2>
            <p className="text-on-surface-variant text-sm font-bold opacity-40 uppercase tracking-widest mt-1">
              {todaysItemsCount} 个日程焦点
            </p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => changeMonth(-1)}
              className="bg-surface-container-high p-3 rounded-2xl hover:bg-surface-container-highest transition-all active:scale-90 shadow-sm"
            >
              <ChevronLeft className="w-5 h-5 text-on-surface-variant" />
            </button>
            <button 
              onClick={() => changeMonth(1)}
              className="bg-surface-container-high p-3 rounded-2xl hover:bg-surface-container-highest transition-all active:scale-90 shadow-sm"
            >
              <ChevronRight className="w-5 h-5 text-on-surface-variant" />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-black/5 border border-black/5">
          <div className="grid grid-cols-7 mb-6">
            {weekDays.map(day => (
              <div key={day} className="text-center text-[10px] uppercase tracking-[0.2em] text-on-surface-variant font-black opacity-30">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-3 gap-x-1">
            {calendarDays.map((dateObj, idx) => {
              const isSelected = dateObj.date === selectedDate;
              const isToday = dateObj.date === new Date().toISOString().split('T')[0];
              const hasItems = hasItemsOnDate(dateObj.date);
              
              return (
                <div 
                  key={idx} 
                  onClick={() => setSelectedDate(dateObj.date)}
                  className={`aspect-square flex flex-col items-center justify-center relative cursor-pointer rounded-2xl transition-all duration-300 ${
                    isSelected ? 'bg-secondary text-white shadow-lg shadow-secondary/30 scale-105 z-10' : 
                    !dateObj.isCurrentMonth ? 'text-on-surface-variant/20 scale-90' : 'hover:bg-secondary/5 text-on-surface'
                  }`}
                >
                  <span className={`text-sm font-black ${isSelected ? 'scale-110' : ''}`}>{dateObj.day}</span>
                  {hasItems && !isSelected && (
                    <div className="absolute bottom-1.5 w-1 h-1 bg-secondary rounded-full animate-pulse"></div>
                  )}
                  {isToday && !isSelected && (
                    <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-primary rounded-full"></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="bg-surface-container-high/40 rounded-2xl p-6 flex items-center justify-between group cursor-pointer hover:bg-surface-container-high transition-all border border-black/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <p className="font-black text-on-surface text-sm uppercase tracking-wider">系统日历同步</p>
              <p className="text-xs text-on-surface-variant font-bold opacity-50">与所有云端服务合并视图</p>
            </div>
          </div>
          <div className="w-12 h-6 bg-primary/20 rounded-full relative flex items-center px-1">
            <motion.div 
              layout
              className="w-4 h-4 bg-primary rounded-full shadow-md"
              initial={false}
              animate={{ x: 20 }}
            />
          </div>
        </div>
      </section>

      {todaysItemsCount > 0 && (
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-black text-2xl text-on-surface tracking-tight">今日焦点</h3>
            <span className="bg-secondary/10 text-secondary text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest leading-none flex items-center h-6">
              {selectedDate}
            </span>
          </div>
          
          <div className="space-y-4">
            {/* Display Memos first, then Tasks */}
            {todaysMemos.map((memo) => (
              <motion.div 
                layout
                key={memo.id} 
                whileHover={{ scale: 1.02, boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="bg-white p-6 rounded-[2rem] flex items-start gap-5 group border border-black/5"
              >
                <div className="w-14 h-14 rounded-[1.25rem] bg-surface-variant flex-shrink-0 overflow-hidden flex items-center justify-center shadow-sm">
                  {memo.imageUrl ? (
                    <img alt={memo.title} className="w-full h-full object-cover" src={memo.imageUrl} referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full bg-secondary/10 flex items-center justify-center text-secondary">
                      {memo.type === 'voice' ? <Mic className="w-6 h-6" /> : <Edit3 className="w-6 h-6" />}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  {editingMemoId === memo.id ? (
                    <div className="space-y-3">
                      <input 
                        value={memoEditForm.title}
                        onChange={(e) => setMemoEditForm({ ...memoEditForm, title: e.target.value })}
                        className="w-full bg-surface-container-low border-none rounded-xl px-3 py-2 text-base font-bold text-on-surface focus:ring-2 focus:ring-secondary/20"
                      />
                      <textarea 
                        value={memoEditForm.content}
                        onChange={(e) => setMemoEditForm({ ...memoEditForm, content: e.target.value })}
                        className="w-full bg-surface-container-low border-none rounded-xl px-3 py-2 text-sm text-on-surface-variant focus:ring-2 focus:ring-secondary/20 resize-none"
                      />
                      <div className="flex gap-2">
                        <button onClick={saveMemoEdit} className="bg-secondary text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all">保存</button>
                        <button onClick={() => setEditingMemoId(null)} className="text-on-surface-variant/40 px-4 py-1.5 rounded-full text-xs font-bold hover:text-on-surface transition-all">取消</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-start">
                        <h4 className="font-black text-on-surface text-lg tracking-tight">{memo.title}</h4>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => startEditMemo(memo)} className="p-2 text-on-surface-variant hover:text-secondary rounded-lg hover:bg-secondary/5"><Edit3 className="w-4 h-4" /></button>
                          <button onClick={() => deleteMemo(memo.id)} className="p-2 text-on-surface-variant hover:text-red-500 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                      <p className="text-sm text-on-surface-variant mt-1 font-medium italic opacity-60 line-clamp-2">{memo.content}</p>
                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                           <div className="bg-black/5 px-3 py-1 rounded-full"><span className="text-[10px] font-black opacity-30 uppercase tracking-[0.15em]">{memo.time}</span></div>
                           <div className="bg-secondary/10 px-3 py-1 rounded-full"><span className="text-[10px] font-black text-secondary uppercase tracking-[0.15em]">备忘录</span></div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            ))}

            {todaysTasks.map((task) => (
              <motion.div 
                layout
                key={task.id} 
                whileHover={{ scale: 1.02, boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="bg-white p-6 rounded-[2rem] flex items-start gap-5 group border border-black/5"
              >
                <div className="flex flex-col items-center justify-center w-14 pt-2">
                  <div className={`w-3 h-3 rounded-full ${task.status === 'done' ? 'bg-outline' : task.status === 'in-progress' ? 'bg-secondary animate-pulse' : 'bg-primary-container'}`}></div>
                  <div className="w-[1px] flex-1 min-h-[40px] bg-outline-variant/20 my-2"></div>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h4 className="font-black text-on-surface text-lg tracking-tight">{task.title}</h4>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setEditingTask(task)} className="p-2 text-on-surface-variant hover:text-secondary rounded-lg hover:bg-secondary/5"><Settings2 className="w-4 h-4" /></button>
                      <button onClick={() => deleteTask(task.id)} className="p-2 text-on-surface-variant hover:text-red-500 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                  <p className="text-sm text-on-surface-variant mt-1 font-medium opacity-60 line-clamp-2">{task.description || "无描述"}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <div className="bg-black/5 px-2 py-1 rounded-lg flex items-center gap-1.5">
                      <Paperclip className="w-3 h-3 opacity-30" />
                      <span className="text-[10px] font-black opacity-40 uppercase tracking-widest">{task.category}</span>
                    </div>
                    {task.progress !== undefined && (
                      <div className="bg-secondary/10 px-2 py-1 rounded-lg flex items-center gap-1.5">
                        <Timer className="w-3 h-3 text-secondary" />
                        <span className="text-[10px] font-black text-secondary">{task.progress}%</span>
                      </div>
                    )}
                    <div className={`px-2 py-1 rounded-lg flex items-center gap-1.5 ${task.status === 'done' ? 'bg-green-50 text-green-600' : 'bg-secondary text-white'}`}>
                      <CheckCircle2 className="w-3 h-3" />
                      <span className="text-[10px] font-black uppercase tracking-widest">{task.status === 'done' ? '已完成' : task.status === 'in-progress' ? '进行中' : '待处理'}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}

      {/* Floating Add Task Button for selected date */}
      <div className="fixed bottom-28 right-6 z-50 flex flex-col gap-4">
        <button 
          onClick={() => {
             const newTask: Task = {
                id: Date.now().toString(),
                title: '',
                description: '',
                category: '待办',
                status: 'todo',
                dueDate: selectedDate,
             };
             setEditingTask(newTask);
          }}
          className="w-16 h-16 rounded-[2rem] bg-on-surface text-white shadow-2xl flex items-center justify-center hover:scale-110 active:scale-90 transition-all duration-300 group"
        >
          <Plus className="w-8 h-8 group-hover:rotate-90 transition-transform duration-500" />
        </button>
      </div>

      <AnimatePresence>
        {editingTask && (
          <TaskModal 
            task={editingTask} 
            onClose={() => setEditingTask(null)} 
            onSave={saveTask} 
            onDelete={deleteTask}
            categories={categories}
            setCategories={setCategories}
            columns={columns}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
