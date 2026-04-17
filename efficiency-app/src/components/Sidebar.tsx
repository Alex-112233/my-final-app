import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, Image, Quote, Save } from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateUser: (user: UserProfile) => void;
}

export default function Sidebar({ isOpen, onClose, user, onUpdateUser }: SidebarProps) {
  const [tempUser, setTempUser] = React.useState<UserProfile>(user);

  React.useEffect(() => {
    if (isOpen) {
      setTempUser(user);
    }
  }, [isOpen, user]);

  const handleSave = () => {
    onUpdateUser(tempUser);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 left-0 bottom-0 w-[320px] bg-surface z-[70] shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b border-surface-container-high flex items-center justify-between">
              <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center">
                  <User className="w-4 h-4 text-primary" />
                </div>
                个性化设置
              </h2>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-surface-container-high rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Avatar Preview */}
              <div className="flex flex-col items-center">
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-surface-container-high shadow-lg mb-4">
                  <img src={tempUser.avatar} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <p className="text-xs font-bold text-on-surface-variant/40 uppercase tracking-widest">预览头像</p>
              </div>

              {/* Form Fields */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-on-surface-variant uppercase tracking-[0.2em] px-1">
                    用户名称
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/40" />
                    <input
                      value={tempUser.name}
                      onChange={(e) => setTempUser({ ...tempUser, name: e.target.value })}
                      className="w-full bg-surface-container-low border border-surface-container-high rounded-2xl pl-10 pr-4 py-3 focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface"
                      placeholder="你的名字"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-xs font-black text-on-surface-variant uppercase tracking-[0.2em] px-1 block">
                    更换头像
                  </label>
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-surface-container-high rounded-3xl cursor-pointer hover:bg-primary/5 transition-all group">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Image className="w-6 h-6 text-on-surface-variant/40 group-hover:text-primary transition-colors mb-2" />
                      <p className="text-xs font-bold text-on-surface-variant/60 group-hover:text-primary transition-colors">
                        点击上传图片
                      </p>
                    </div>
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setTempUser({ ...tempUser, avatar: reader.result as string });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-on-surface-variant uppercase tracking-[0.2em] px-1">
                    开机励志语
                  </label>
                  <div className="relative">
                    <Quote className="absolute left-3 top-3 w-4 h-4 text-on-surface-variant/40" />
                    <textarea
                      value={tempUser.splashQuote}
                      onChange={(e) => setTempUser({ ...tempUser, splashQuote: e.target.value })}
                      className="w-full bg-surface-container-low border border-surface-container-high rounded-2xl pl-10 pr-4 py-3 focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface h-32 resize-none"
                      placeholder="在那一瞬间，你决定改变..."
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-surface-container-high">
              <button
                onClick={handleSave}
                className="w-full bg-primary text-on-primary py-4 rounded-2xl font-black tracking-widest uppercase text-xs flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20"
              >
                <Save className="w-4 h-4" />
                保存并应用
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
