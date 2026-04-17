import React, { useState, useEffect, useRef } from 'react';
import { Camera, Image as ImageIcon, Mic, Edit3, Trash2, FileText, Check, X, ChevronLeft, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Memo } from '../types';

interface MemoViewProps {
  memos: Memo[];
  onMemosChange: React.Dispatch<React.SetStateAction<Memo[]>>;
}

export default function MemoView({ memos, onMemosChange }: MemoViewProps) {
  const [recordingText, setRecordingText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{ title: string; content: string; isoDate: string }>({ title: '', content: '', isoDate: '' });
  
  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const [isListView, setIsListView] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const formatRecordTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startEditing = (memo: Memo) => {
    setEditingId(memo.id);
    setEditForm({ 
      title: memo.title, 
      content: memo.content || '', 
      isoDate: memo.isoDate || new Date().toISOString().split('T')[0] 
    });
  };

  const saveEdit = () => {
    if (!editingId) return;
    onMemosChange(prev => prev.map(m => {
      if (m.id === editingId) {
        const d = new Date(editForm.isoDate);
        return { 
          ...m, 
          title: editForm.title, 
          content: editForm.content, 
          isoDate: editForm.isoDate,
          date: `${d.getMonth() + 1}月${d.getDate()}日`
        };
      }
      return m;
    }));
    setEditingId(null);
  };

  const deleteMemo = (id: string) => {
    onMemosChange(prev => prev.filter(m => m.id !== id));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, title: string) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const now = new Date();
        const newMemo: Memo = {
          id: Date.now().toString(),
          title: title,
          content: '拍摄于 ' + now.toLocaleString(),
          date: `${now.getMonth() + 1}月${now.getDate()}日`,
          isoDate: now.toISOString().split('T')[0],
          time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          imageUrl: reader.result as string,
          type: 'text'
        };
        onMemosChange([newMemo, ...memos]);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveRecordingAsMemo = () => {
    const now = new Date();
    const newMemo: Memo = {
      id: Date.now().toString(),
      title: '新语音备忘录',
      content: recordingText,
      date: `${now.getMonth() + 1}月${now.getDate()}日`,
      isoDate: now.toISOString().split('T')[0],
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'voice'
    };
    onMemosChange([newMemo, ...memos]);
    setRecordingText("");
    setIsRecording(false);
    setRecordTime(0);
  };

  const toggleRecording = () => {
    if (!isRecording && !recordingText) {
      setRecordTime(0);
    }
    setIsRecording(!isRecording);
  };

  const filteredMemos = memos.filter(m => 
    m.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (m.content && m.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const renderMemoItem = (memo: Memo) => (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      key={memo.id} 
      className={`bg-surface-container-low rounded-2xl p-6 transition-all border border-transparent hover:border-secondary/10 group ${editingId === memo.id ? 'ring-2 ring-secondary/20 bg-surface-container-high' : ''}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 flex-1">
          <div className="w-14 h-14 rounded-xl bg-surface-variant flex-shrink-0 overflow-hidden flex items-center justify-center shadow-sm">
            {memo.imageUrl ? (
              <img alt={memo.title} className="w-full h-full object-cover opacity-90" src={memo.imageUrl} referrerPolicy="no-referrer" />
            ) : memo.type === 'voice' ? (
              <div className="w-full h-full bg-secondary-fixed flex items-center justify-center text-secondary">
                <Mic className="w-6 h-6" />
              </div>
            ) : (
              <div className="w-full h-full bg-secondary-fixed flex items-center justify-center text-secondary">
                <FileText className="w-6 h-6" />
              </div>
            )}
          </div>
          
          <div className="flex-1">
            {editingId === memo.id ? (
              <div className="space-y-2">
                <input 
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full bg-transparent border-none p-0 text-lg font-bold text-on-surface focus:ring-0"
                  placeholder="标题"
                  autoFocus
                />
                <textarea 
                  value={editForm.content}
                  onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                  className="w-full bg-transparent border-none p-0 text-sm text-on-surface-variant focus:ring-0 resize-none min-h-[60px]"
                  placeholder="内容..."
                />
                <input 
                  type="date"
                  value={editForm.isoDate}
                  onChange={(e) => setEditForm({ ...editForm, isoDate: e.target.value })}
                  className="text-[10px] bg-surface-container-high rounded px-2 py-0.5 border-none font-bold text-secondary focus:ring-0"
                />
              </div>
            ) : (
              <>
                <h3 className="font-bold text-on-surface text-lg">{memo.title}</h3>
                <p className="text-sm text-on-surface-variant mt-1 line-clamp-2 leading-relaxed">
                  {memo.content || "点击编辑添加内容..."}
                </p>
                <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider mt-3 opacity-40">
                  {memo.date} • {memo.time}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center gap-1">
          {editingId === memo.id ? (
            <>
              <button 
                onClick={saveEdit}
                className="p-2.5 rounded-full bg-secondary text-white hover:opacity-90 transition-all shadow-md active:scale-95"
              >
                <Check className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setEditingId(null)}
                className="p-2.5 rounded-full hover:bg-surface-container-highest text-on-surface-variant transition-all hover:text-on-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => startEditing(memo)}
                className="p-2.5 rounded-full hover:bg-surface-container-highest text-on-surface-variant transition-all hover:text-secondary opacity-0 group-hover:opacity-100"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button 
                onClick={() => deleteMemo(memo.id)}
                className="p-2.5 rounded-full hover:bg-red-50 text-on-surface-variant transition-all hover:text-red-500 opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );

  if (isListView) {
    return (
      <div className="pt-24 pb-32 px-6 max-w-2xl mx-auto">
        <header className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => setIsListView(false)}
            className="p-2 -ml-2 rounded-full hover:bg-surface-container-high transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-2xl font-bold text-on-surface tracking-tight">全部备忘录</h2>
        </header>

        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant opacity-40" />
          <input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索备忘录..."
            className="w-full bg-surface-container-low border-none rounded-2xl py-4 pl-12 pr-4 text-on-surface focus:ring-2 focus:ring-secondary/20 shadow-sm"
          />
        </div>

        <div className="space-y-4">
          <AnimatePresence>
            {filteredMemos.length > 0 ? (
              filteredMemos.map(renderMemoItem)
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-20 text-center"
              >
                <p className="text-on-surface-variant opacity-40 font-medium italic">未找到匹配的备忘录</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-32 px-6 max-w-2xl mx-auto">
      <section className="mb-10">
        <h2 className="text-3xl font-bold text-on-surface tracking-tight leading-tight">语音备忘录</h2>
        <p className="text-on-surface-variant mt-2">以纯净的清晰度实时捕捉并编辑你的想法。</p>
      </section>

      <div className="bg-surface-container-lowest rounded-[2rem] p-10 mb-8 shadow-sm min-h-[340px] relative overflow-hidden group border border-black/5">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isRecording ? 'bg-secondary animate-pulse' : 'bg-on-surface-variant/20'}`}></div>
            <span className={`text-xs font-bold uppercase tracking-widest ${isRecording ? 'text-secondary' : 'text-on-surface-variant'}`}>
              {isRecording ? '正在录音' : '待机中'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-on-surface-variant font-mono font-bold">{formatRecordTime(recordTime)}</span>
            {(recordingText || isRecording) && (
              <button 
                onClick={saveRecordingAsMemo}
                className="bg-secondary text-white text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
              >
                保存为备忘录
              </button>
            )}
          </div>
        </div>
        
        <div className="relative">
          <textarea 
            value={recordingText}
            onChange={(e) => setRecordingText(e.target.value)}
            onFocus={() => { if (!isRecording && !recordingText) setIsRecording(true); }}
            placeholder="点击此处开始记录你的灵感..."
            className="w-full bg-transparent border-none outline-none text-on-surface leading-loose text-lg font-medium resize-none min-h-[180px] focus:ring-0 placeholder:text-on-surface-variant/30"
            spellCheck={false}
          />
          {isRecording && (
            <motion.div 
              animate={{ opacity: [1, 0.4] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="inline-block w-[2px] h-6 bg-secondary align-middle ml-1"
            />
          )}
        </div>

        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-secondary/5 rounded-full blur-3xl group-hover:bg-secondary/10 transition-all duration-700"></div>
      </div>

      <div className="flex flex-col items-center justify-center gap-8 mb-16">
        <div className="flex items-center gap-12">
          <button 
            onClick={() => cameraInputRef.current?.click()}
            className="flex flex-col items-center gap-2 text-on-surface-variant hover:text-secondary transition-colors group"
          >
            <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
              <Camera className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium">拍照</span>
          </button>
          <input 
            type="file" 
            accept="image/*" 
            capture="environment" 
            ref={cameraInputRef} 
            className="hidden" 
            onChange={(e) => handleFileUpload(e, '拍摄的照片')} 
          />

          <div className="relative">
            <AnimatePresence>
              {isRecording && (
                <motion.div 
                  initial={{ scale: 1, opacity: 0.5 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                  className="absolute inset-0 bg-secondary rounded-full blur-xl"
                />
              )}
            </AnimatePresence>
            <div className={`absolute inset-0 bg-secondary/20 rounded-full scale-150 blur-xl transition-opacity duration-300 ${isRecording ? 'opacity-100' : 'opacity-0'}`}></div>
            <button 
              onClick={toggleRecording}
              className={`relative w-24 h-24 rounded-full flex items-center justify-center text-white shadow-lg active:scale-95 transition-all duration-300 ${isRecording ? 'bg-secondary scale-110' : 'bg-recording-gradient'}`}
            >
              <Mic className={`w-10 h-10 transition-all ${isRecording ? 'scale-110 fill-white' : 'fill-white/20'}`} />
            </button>
          </div>

          <button 
            onClick={() => galleryInputRef.current?.click()}
            className="flex flex-col items-center gap-2 text-on-surface-variant hover:text-secondary transition-colors group"
          >
            <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
              <ImageIcon className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium">相册</span>
          </button>
          <input 
            type="file" 
            accept="image/*" 
            ref={galleryInputRef} 
            className="hidden" 
            onChange={(e) => handleFileUpload(e, '从相册导入')} 
          />
        </div>
        <button 
          onClick={toggleRecording}
          className="text-xs font-bold text-secondary uppercase tracking-widest cursor-pointer hover:opacity-80 transition-opacity"
        >
          {isRecording ? '点击暂停' : '点击开始'}
        </button>
      </div>

      <section className="mb-12">
        <div className="flex items-center justify-between mb-6 px-2">
          <h2 className="text-xl font-semibold text-on-surface">最近备忘录</h2>
          <button 
            onClick={() => setIsListView(true)}
            className="text-secondary font-medium text-sm hover:underline"
          >
            查看全部
          </button>
        </div>

        <div className="space-y-4">
          <AnimatePresence>
            {memos.slice(0, 3).map(renderMemoItem)}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
