import React from 'react';
import { motion } from 'motion/react';

interface SplashScreenProps {
  quote: string;
}

export default function SplashScreen({ quote }: SplashScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1, ease: 'easeInOut' }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-surface"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="text-center px-6"
      >
        <span className="block text-primary/40 font-black uppercase tracking-[0.3em] text-[10px] mb-6">
          效率助手 • 欢迎回来
        </span>
        <h2 className="text-3xl md:text-4xl font-black text-on-surface tracking-tighter leading-tight max-w-lg mx-auto">
          {quote}
        </h2>
        <motion.div 
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="h-1 w-24 bg-primary mx-auto mt-10 rounded-full origin-center"
        />
      </motion.div>
    </motion.div>
  );
}
