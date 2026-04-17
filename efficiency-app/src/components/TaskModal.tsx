import React, { useState } from 'react';
import { X, Edit3, Paperclip, Plus, ChevronLeft, Timer, Calendar, CalendarDays, CheckCircle2, Check, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Task } from '../types';

interface TaskModalProps {
  task: Task;
  onClose: () => void;
  onSave: (task: Task) => void;
  onDelete: (id: string) => void;
  categories: string[];
  setCategories: React.Dispatch<React.SetStateAction<string[]>>;
  columns: readonly { id: string; name: string; color: string }[];
}

export default function TaskModal({ task, onClose, onSave, onDelete, categories, setCategories, columns }: TaskModalProps) {
  const [editingTask, setEditingTask] = useState<Task>(task);
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  const deleteCategory = (cat: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCategories(prev => prev.filter(c => c !== cat));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 30 }}
        className="bg-white w-full max-w-lg rounded-[3rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col max-h-[85vh] border border-black/5"
      >
        {/* Modal Header */}
        <div className="p-10 pb-6 flex items-center justify-between">
          <div>
            <h3 className="text-3xl font-black text-on-surface tracking-tight">
              {editingTask.id.length > 10 ? '新任务' : '任务详情'}
            </h3>
            <p className="text-on-surface-variant text-sm font-semibold opacity-50 uppercase tracking-widest mt-1">FocusSpace Planner</p>
          </div>
          <button 
            onClick={onClose}
            className="p-3 rounded-2xl bg-surface-container-high hover:bg-red-50 hover:text-red-500 transition-all active:scale-90"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="px-10 py-4 space-y-10 overflow-y-auto custom-scrollbar">
          <div className="space-y-4">
            <input 
              value={editingTask.title}
              onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
              className="w-full bg-transparent border-none p-0 text-3xl font-black text-on-surface focus:ring-0 placeholder:text-on-surface-variant/15"
              placeholder="给任务起个名字吧..."
              autoFocus
            />
            <div className="h-px bg-outline-variant/10 w-full"></div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-secondary">
              <Edit3 className="w-3 h-3" />
              任务描述
            </div>
            <textarea 
              value={editingTask.description || ''}
              onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
              className="w-full bg-surface-container-low rounded-2xl p-5 text-base text-on-surface-variant leading-relaxed focus:ring-2 focus:ring-secondary/10 border-none resize-none min-h-[120px] placeholder:text-on-surface-variant/20 transition-all font-medium"
              placeholder="有什么需要特别注意的细节吗？"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {/* Category */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant opacity-40">
                <Paperclip className="w-3 h-3" />
                所属分类
              </label>
              <div className="relative group">
                <div className="flex bg-surface-container-low rounded-2xl items-center overflow-hidden pr-3 border border-transparent focus-within:border-secondary/30 transition-all">
                  <input 
                    value={editingTask.category}
                    onChange={(e) => setEditingTask({ ...editingTask, category: e.target.value })}
                    onFocus={() => setShowCategoryMenu(true)}
                    className="flex-1 bg-transparent border-none py-4 px-5 text-sm font-bold text-secondary focus:ring-0 placeholder:text-on-surface-variant/20 transition-all"
                    placeholder="输入或选择分类"
                  />
                  <button 
                    onClick={() => {
                      if (editingTask.category && !categories.includes(editingTask.category)) {
                        setCategories(prev => [...prev, editingTask.category!]);
                        setShowCategoryMenu(false);
                      } else {
                        setShowCategoryMenu(!showCategoryMenu);
                      }
                    }}
                    className={`p-1.5 rounded-lg transition-all ${editingTask.category && !categories.includes(editingTask.category) ? 'bg-secondary text-white shadow-md' : 'hover:bg-secondary/10 text-secondary'}`}
                  >
                    {editingTask.category && !categories.includes(editingTask.category) ? <Plus className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4 rotate-[-90deg]" />}
                  </button>
                </div>

                <AnimatePresence>
                  {showCategoryMenu && (
                    <>
                      <div className="fixed inset-0 z-[115]" onClick={() => setShowCategoryMenu(false)}></div>
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        className="absolute top-full left-0 right-0 mt-2 bg-white rounded-3xl shadow-2xl border border-black/5 z-[120] overflow-hidden p-3"
                      >
                        <div className="max-h-[200px] overflow-y-auto custom-scrollbar space-y-1">
                          {categories.map(cat => (
                            <div 
                              key={cat}
                              className="group flex items-center justify-between hover:bg-secondary/5 rounded-2xl transition-colors pr-2"
                            >
                              <button
                                onClick={() => {
                                  setEditingTask({ ...editingTask, category: cat });
                                  setShowCategoryMenu(false);
                                }}
                                className="flex-1 text-left px-4 py-3 text-sm font-bold text-on-surface flex items-center justify-between"
                              >
                                {cat}
                                {editingTask.category === cat && <Check className="w-4 h-4 text-secondary" />}
                              </button>
                              <button 
                                onClick={(e) => deleteCategory(cat, e)}
                                className="p-2 text-on-surface-variant/20 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all rounded-xl hover:bg-red-50"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Progress */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant opacity-40">
                <Timer className="w-3 h-3" />
                当前进度
              </label>
              <div className="relative flex items-center bg-surface-container-low rounded-2xl overflow-hidden pr-5 border border-transparent focus-within:border-secondary/30 transition-all">
                <input 
                  type="number"
                  min="0"
                  max="100"
                  value={editingTask.progress || 0}
                  onChange={(e) => setEditingTask({ ...editingTask, progress: parseInt(e.target.value) || 0 })}
                  className="flex-1 bg-transparent border-none py-4 px-5 text-sm font-bold text-on-surface focus:ring-0"
                />
                <span className="font-black text-secondary text-xs opacity-50">%</span>
              </div>
            </div>

            {/* Date */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant opacity-40">
                <Calendar className="w-3 h-3" />
                截止日期
              </label>
              <div className="relative">
                <button 
                  onClick={() => setShowCalendar(!showCalendar)}
                  className="w-full bg-surface-container-low border border-transparent rounded-2xl py-4 px-5 text-sm font-bold text-on-surface flex items-center justify-between hover:bg-surface-container-high hover:border-secondary/20 transition-all"
                >
                  <span className={editingTask.dueDate ? 'text-on-surface' : 'text-on-surface-variant/40'}>
                    {editingTask.dueDate || '选择日期'}
                  </span>
                  <CalendarDays className="w-5 h-5 text-secondary opacity-60" />
                </button>
                <AnimatePresence>
                  {showCalendar && (
                    <>
                      <div className="fixed inset-0 z-[105]" onClick={() => setShowCalendar(false)}></div>
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.9 }}
                        className="absolute bottom-full left-0 mb-4 w-[280px] bg-white rounded-3xl shadow-2xl p-6 border border-black/5 z-[110]"
                      >
                        <header className="flex items-center justify-between mb-4 pb-4 border-b border-black/5">
                          <span className="font-black text-sm">2026年 4月</span>
                          <div className="flex gap-2">
                            <button className="p-1.5 hover:bg-black/5 rounded-lg"><ChevronLeft className="w-4 h-4 opacity-30" /></button>
                            <button className="p-1.5 hover:bg-black/5 rounded-lg"><ChevronLeft className="w-4 h-4 rotate-180" /></button>
                          </div>
                        </header>
                        <div className="grid grid-cols-7 gap-1 text-center mb-2 text-[10px] font-black opacity-30 uppercase">
                          <span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span>
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                          {Array.from({ length: 30 }).map((_, i) => {
                            const day = i + 1;
                            const dateStr = `2026-04-${day.toString().padStart(2, '0')}`;
                            const isSelected = editingTask.dueDate === dateStr;
                            return (
                              <button
                                key={day}
                                onClick={() => {
                                  setEditingTask({ ...editingTask, dueDate: dateStr });
                                  setShowCalendar(false);
                                }}
                                className={`aspect-square rounded-xl text-xs font-bold transition-all flex items-center justify-center ${
                                  isSelected ? 'bg-secondary text-white shadow-lg shadow-secondary/20 scale-110' : 'hover:bg-secondary/10 hover:text-secondary'
                                }`}
                              >
                                {day}
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Status */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant opacity-40">
                <CheckCircle2 className="w-3 h-3" />
                任务状态
              </label>
              <div className="grid grid-cols-3 bg-surface-container-low p-1.5 rounded-2xl gap-1.5 border border-transparent">
                {columns.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setEditingTask({ ...editingTask, status: c.id as any })}
                    className={`py-3 text-[10px] font-black rounded-xl transition-all uppercase tracking-tighter ${
                      editingTask.status === c.id 
                        ? 'bg-white shadow-lg shadow-black/5 text-secondary scale-[1.03]' 
                        : 'text-on-surface-variant/40 hover:text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-10 py-5 flex items-center justify-between border-t border-black/5 mt-auto bg-surface-container-lowest/50">
          <button 
            onClick={() => onDelete(editingTask.id)}
            className="p-2.5 rounded-xl text-on-surface-variant/30 hover:text-red-500 hover:bg-red-50 transition-all active:scale-90"
            title="彻底删除"
          >
            <Trash2 className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-8">
            <button 
              onClick={onClose}
              className="text-sm font-bold text-on-surface-variant/40 hover:text-on-surface transition-colors whitespace-nowrap"
            >
              取消
            </button>
            <button 
              onClick={() => onSave(editingTask)}
              className="h-11 px-8 bg-on-surface text-surface rounded-[1.25rem] shadow-lg shadow-on-surface/5 hover:shadow-on-surface/10 hover:-translate-y-0.5 active:translate-y-0 transition-all font-bold text-sm flex items-center gap-2 whitespace-nowrap"
            >
              保存记录
              <Check className="w-4 h-4 opacity-70" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
