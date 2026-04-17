import React, { useState } from 'react';
import { Plus, Clock, Paperclip, Edit3, Timer, CheckCircle2, ChevronLeft, Search, Trash2, X, Check, Calendar, CalendarDays, MoreHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Task } from '../types';
import TaskModal from './TaskModal';

interface KanbanViewProps {
  tasks: Task[];
  onTasksChange: React.Dispatch<React.SetStateAction<Task[]>>;
}

export default function KanbanView({ tasks, onTasksChange }: KanbanViewProps) {
  const [viewMode, setViewMode] = useState<'board' | 'detail'>('board');
  const [selectedColumn, setSelectedColumn] = useState<'todo' | 'in-progress' | 'done' | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const [categories, setCategories] = useState(['设计', '开发', '研究', '管理', '招聘']);
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);

  const columns = [
    { id: 'todo', name: '待处理', color: 'bg-primary-container' },
    { id: 'in-progress', name: '进行中', color: 'bg-secondary' },
    { id: 'done', name: '已完成', color: 'bg-outline' },
  ] as const;

  const countTasks = (status: string) => tasks.filter(t => t.status === status).length;

  const getCategoryColor = (cat: string) => {
    if (cat.includes('设计')) return 'text-primary bg-primary-container/30';
    if (cat.includes('开发')) return 'text-secondary bg-secondary-container/30';
    if (cat.includes('研究')) return 'text-secondary bg-secondary-container/30';
    if (cat.includes('招聘')) return 'text-secondary bg-secondary-container/30';
    return 'text-on-surface-variant bg-surface-container-high/50';
  };

  const deleteTask = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    onTasksChange(prev => prev.filter(t => t.id !== id));
    if (editingTask?.id === id) setEditingTask(null);
  };

  const saveTask = (task: Task) => {
    onTasksChange(prev => {
      const exists = prev.find(t => t.id === task.id);
      if (exists) {
        return prev.map(t => t.id === task.id ? task : t);
      }
      return [task, ...prev];
    });
    
    // Add new category to suggestions if it doesn't exist
    if (task.category && !categories.includes(task.category)) {
      setCategories(prev => [...prev, task.category]);
    }

    setEditingTask(null);
  };

  const handleAddTask = (status: Task['status'] = 'todo') => {
    const newTask: Task = {
      id: Date.now().toString(),
      title: '',
      description: '',
      category: '设计',
      status: status,
      dueDate: new Date().toISOString().split('T')[0],
    };
    setEditingTask(newTask);
  };

  const renderTaskCard = (task: Task) => (
    <motion.div
      layout
      key={task.id}
      onClick={() => setEditingTask(task)}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ 
        scale: 1.02, 
        boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
        borderColor: "rgba(var(--color-secondary), 0.3)"
      }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={`bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-transparent cursor-pointer group relative overflow-hidden ${task.status === 'done' ? 'opacity-60' : ''}`}
    >
      {/* Quick Delete Overlay */}
      <button 
        onClick={(e) => deleteTask(task.id, e)}
        className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-red-50 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white z-10"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>

      <div className="flex justify-between items-start mb-2">
        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${getCategoryColor(task.category)}`}>
          {task.category}
        </span>
        <div className="flex items-center gap-1">
          {task.status === 'in-progress' && <Timer className="w-3.5 h-3.5 text-secondary overflow-visible" />}
          {task.status === 'done' && <CheckCircle2 className="w-3.5 h-3.5 text-secondary fill-secondary" />}
        </div>
      </div>

      <h4 className={`font-bold text-base mb-1 text-on-surface leading-tight transition-colors group-hover:text-primary ${task.archived ? 'line-through opacity-50' : ''}`}>
        {task.title || "未命名任务"}
      </h4>
      
      {task.description && (
        <p className="text-on-surface-variant text-xs mb-3 leading-relaxed line-clamp-2 opacity-80 font-medium">
          {task.description}
        </p>
      )}

      {task.progress !== undefined && (
        <div className="w-full bg-surface-container h-1 rounded-full mb-3 overflow-hidden">
          <div 
            className="bg-secondary h-full transition-all duration-500" 
            style={{ width: `${task.progress}%` }}
          ></div>
        </div>
      )}

      <div className="flex justify-between items-center mt-auto">
        <div className="flex items-center gap-1.5">
          {task.assignee ? (
            <div className="w-7 h-7 rounded-full bg-secondary-container text-secondary border border-secondary/10 flex items-center justify-center text-[9px] font-black shadow-sm">
              {task.assignee}
            </div>
          ) : (
            <div className="flex -space-x-2">
              <div className="w-6 h-6 rounded-full bg-blue-100 border-2 border-surface-container-lowest shadow-sm"></div>
              <div className="w-6 h-6 rounded-full bg-green-100 border-2 border-surface-container-lowest shadow-sm"></div>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-3 text-on-surface-variant/70">
          {task.dueDate && (
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span className="text-[10px] font-black tracking-tight">{task.dueDate}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );

  const filteredTasks = tasks.filter(t => 
    (selectedColumn ? t.status === selectedColumn : true) &&
    (t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
     (t.description?.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  let mainContent;

  if (viewMode === 'detail' && selectedColumn) {
    mainContent = (
      <div className="pt-24 pb-32 px-6 max-w-4xl mx-auto min-h-screen">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => { setViewMode('board'); setSelectedColumn(null); setSearchQuery(''); }}
              className="p-3 -ml-3 rounded-full hover:bg-surface-container-high transition-all active:scale-95"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3">
              <div className={`w-3.5 h-3.5 rounded-full ${columns.find(c => c.id === selectedColumn)?.color} shadow-[0_0_10px_rgba(0,0,0,0.1)]`}></div>
              <h2 className="text-3xl font-black tracking-tight text-on-surface">
                {columns.find(c => c.id === selectedColumn)?.name}
              </h2>
              <span className="text-sm bg-secondary/10 px-3.5 py-1 rounded-full text-secondary font-black">
                {countTasks(selectedColumn)}
              </span>
            </div>
          </div>
        </header>

        <div className="relative mb-12">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant opacity-30" />
          <input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="在栏目中搜索任务..."
            className="w-full bg-surface-container-low border-none rounded-[1.5rem] py-5 pl-14 pr-6 text-on-surface font-medium focus:ring-4 focus:ring-secondary/10 shadow-sm placeholder:text-on-surface-variant/40 transition-all"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredTasks.length > 0 ? (
              filteredTasks.map(renderTaskCard)
            ) : (
              <div className="col-span-full py-20 text-center space-y-4 opacity-50">
                <Search className="w-12 h-12 mx-auto text-on-surface-variant" />
                <p className="font-bold">没有找到匹配的任务</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  } else {
    mainContent = (
      <div className="pt-24 pb-32 px-6 max-w-7xl mx-auto relative min-h-screen">
        <header className="mb-14 flex flex-col md:flex-row md:justify-between md:items-end gap-6">
          <div>
            <h2 className="text-5xl font-black tracking-tighter text-on-surface mb-3">任务看板</h2>
            <p className="text-on-surface-variant text-lg font-medium max-w-lg leading-relaxed">
              规划生活，掌控进度。让每一份努力都被清晰看见。
            </p>
          </div>
          <button 
            onClick={() => handleAddTask()}
            className="hidden md:flex items-center gap-3 bg-gradient-to-br from-primary to-primary-dim text-on-primary px-10 py-5 rounded-[2rem] shadow-xl hover:shadow-primary/30 hover:scale-[1.02] active:scale-98 transition-all"
          >
            <Plus className="w-6 h-6" />
            <span className="font-black text-lg">新增任务</span>
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
          {columns.map((col) => (
            <section key={col.id} className="flex flex-col gap-6">
              <div className="flex items-center justify-between px-4 mb-2">
                <button 
                  onClick={() => { setSelectedColumn(col.id); setViewMode('detail'); }}
                  className="flex items-center gap-3 group text-left"
                >
                  <span className={`w-3.5 h-3.5 rounded-full ${col.color} ring-8 ring-transparent group-hover:ring-secondary/10 transition-all`}></span>
                  <div className="flex flex-col">
                    <h3 className="font-black text-2xl text-on-surface group-hover:text-primary transition-colors flex items-center gap-2">
                      {col.name}
                      <span className="text-xs font-black bg-surface-container-high px-2.5 py-0.5 rounded-full text-on-surface-variant/50">
                        {countTasks(col.id)}
                      </span>
                    </h3>
                    <span className="text-[10px] font-black uppercase tracking-widest text-secondary opacity-0 group-hover:opacity-100 transition-all -translate-y-1 group-hover:translate-y-0">点击展开全部</span>
                  </div>
                </button>
                
                <div className="relative">
                  <button 
                    onClick={() => setActiveMenuId(activeMenuId === col.id ? null : col.id)}
                    className={`p-2 rounded-full transition-all ${activeMenuId === col.id ? 'bg-secondary text-white' : 'text-on-surface-variant hover:bg-surface-container-high'}`}
                  >
                    <MoreHorizontal className="w-6 h-6" />
                  </button>
                  <AnimatePresence>
                    {activeMenuId === col.id && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)}></div>
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, y: 10 }}
                          className="absolute right-0 top-12 w-48 bg-white rounded-2xl shadow-2xl border border-secondary/10 overflow-hidden z-20 p-2"
                        >
                          <button 
                            onClick={() => { setSelectedColumn(col.id); setViewMode('detail'); setActiveMenuId(null); }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-on-surface hover:bg-secondary/5 rounded-xl transition-colors"
                          >
                            <Search className="w-4 h-4" />
                            查看全部任务
                          </button>
                          <button 
                            onClick={() => handleAddTask(col.id)}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-on-surface hover:bg-secondary/5 rounded-xl transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                            在此栏新建任务
                          </button>
                          <div className="h-px bg-outline-variant/10 my-1 mx-2"></div>
                          <button className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                            <Trash2 className="w-4 h-4" />
                            清空已完成
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex flex-col gap-6">
                <AnimatePresence mode="popLayout">
                  {tasks.filter(t => t.status === col.id).slice(0, 4).map(renderTaskCard)}
                </AnimatePresence>

                {countTasks(col.id) > 4 && (
                  <button 
                    onClick={() => { setSelectedColumn(col.id); setViewMode('detail'); }}
                    className="mx-4 text-sm font-black text-secondary/60 hover:text-secondary hover:underline flex items-center gap-2 group transition-all"
                  >
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                    查看更多任务 ({countTasks(col.id) - 4}+)
                  </button>
                )}

                {col.id === 'todo' && (
                  <button 
                    onClick={() => handleAddTask('todo')}
                    className="w-full py-6 border-2 border-dashed border-outline-variant/15 rounded-[2rem] text-on-surface-variant/40 hover:bg-surface-container-low hover:border-secondary/40 hover:text-secondary group transition-all flex items-center justify-center gap-3"
                  >
                    <Plus className="w-6 h-6 group-hover:scale-125 transition-transform" />
                    <span className="font-black text-sm tracking-widest uppercase">添加新任务</span>
                  </button>
                )}
              </div>
            </section>
          ))}
        </div>

        <button 
          onClick={() => handleAddTask()}
          className="md:hidden fixed bottom-28 right-6 w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary-dim text-on-primary shadow-2xl z-50 flex items-center justify-center hover:scale-110 active:scale-90 transition-all"
        >
          <Plus className="w-8 h-8" />
        </button>
      </div>
    );
  }

  return (
    <>
      {mainContent}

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

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.05); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.1); }
      `}} />
    </>
  );
}
