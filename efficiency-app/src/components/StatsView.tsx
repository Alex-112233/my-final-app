import React from 'react';
import { Timer, Wind, Lightbulb } from 'lucide-react';
import { motion } from 'motion/react';

import { Stats } from '../types';

interface StatsViewProps {
  stats: Stats;
}

export default function StatsView({ stats }: StatsViewProps) {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const data = stats.weeklyFocusData;
  const max = Math.max(...data, 1); // Avoid division by zero

  return (
    <div className="pt-24 pb-32 px-6 max-w-4xl mx-auto space-y-6">
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-[0_-8px_30px_rgb(0,0,0,0.02)] transition-transform duration-300 hover:scale-[1.01] border border-black/5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-primary-container/30 flex items-center justify-center rounded-full">
              <Timer className="w-6 h-6 text-primary" />
            </div>
            <span className="text-on-surface-variant font-bold text-sm tracking-tight">番茄钟统计</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tighter text-primary">{stats.pomodorosToday}</span>
            <span className="text-on-surface-variant text-sm font-medium">个已完成</span>
          </div>
          <p className="text-on-surface-variant text-[10px] mt-2 font-bold uppercase tracking-wider opacity-60">比昨天 +15%</p>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-[0_-8px_30px_rgb(0,0,0,0.02)] transition-transform duration-300 hover:scale-[1.01] border border-black/5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-secondary-container/30 flex items-center justify-center rounded-full">
              <Wind className="w-6 h-6 text-secondary" />
            </div>
            <span className="text-on-surface-variant font-bold text-sm tracking-tight">冥想时长</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tighter text-secondary">{stats.meditationMinutesToday}</span>
            <span className="text-on-surface-variant text-sm font-medium">分钟</span>
          </div>
          <p className="text-on-surface-variant text-[10px] mt-2 font-bold uppercase tracking-wider opacity-60">每周目标：120分钟</p>
        </div>
      </section>

      <section className="bg-surface-container-low p-8 rounded-3xl">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-2xl font-bold tracking-tighter">专注时长回顾</h2>
            <p className="text-on-surface-variant text-sm font-medium opacity-70">过去 7 天的数据分析</p>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-1.5 rounded-full bg-surface-container-lowest text-[10px] font-bold tracking-widest uppercase text-primary shadow-sm">周</button>
            <button className="px-4 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase text-on-surface-variant">月</button>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 h-64 px-2">
          {data.map((value, i) => (
            <div key={i} className="flex flex-col items-center gap-3 w-full group">
              <div 
                className={`w-full bg-surface-container-highest rounded-full relative overflow-hidden group-hover:bg-primary-container/50 transition-colors h-64`}
              >
                <div 
                  className={`absolute bottom-0 w-full rounded-full transition-all duration-700 delay-${i * 100} ${value === max ? 'bg-primary-dim h-full' : 'bg-primary/40'}`}
                  style={{ height: `${(value / max) * 100}%` }}
                ></div>
              </div>
              <span className="text-[10px] text-on-surface-variant font-bold opacity-60">{days[i]}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 md:col-span-8 bg-surface-container p-8 rounded-3xl flex items-center justify-between group overflow-hidden relative">
          <div className="max-w-[70%] relative z-10">
            <h3 className="text-xl font-bold mb-2">深度专注洞察</h3>
            <p className="text-on-surface-variant text-sm leading-relaxed font-medium opacity-80">你的效率最高时段通常在 <strong className="text-primary">上午 9:00 至 11:30</strong>。建议在此期间安排最困难的任务。</p>
          </div>
          <div className="w-24 h-24 bg-white/40 rounded-full flex items-center justify-center relative z-10 group-hover:scale-110 transition-transform">
            <Lightbulb className="w-10 h-10 text-primary stroke-[1.5px]" />
          </div>
          <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-primary/5 rounded-full blur-2xl"></div>
        </div>

        <div className="col-span-12 md:col-span-4 bg-[#e8ffe7] p-8 rounded-3xl flex flex-col justify-between group hover:shadow-lg transition-all duration-300">
          <span className="text-[10px] font-bold uppercase tracking-widest text-secondary/70">本周成就</span>
          <div>
            <p className="text-3xl font-extrabold text-secondary tracking-tighter">
              {stats.weeklyFocusData.reduce((a, b) => a + b, 0) >= 1200 ? '专注大师' : '专注行者'}
            </p>
            <p className="text-secondary/80 text-[10px] font-bold uppercase tracking-wider">
              累计专注 {Math.round(stats.weeklyFocusData.reduce((a, b) => a + b, 0) / 60 * 10) / 10} 小时
            </p>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h3 className="text-lg font-bold px-2 tracking-tight">近期专注热度</h3>
        <div className="bg-surface-container-lowest p-6 rounded-3xl overflow-hidden shadow-[0_-8px_30px_rgb(0,0,0,0.02)] border border-black/5">
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 28 }).map((_, i) => {
              const weights = ['bg-secondary-container/50', 'bg-secondary/40', 'bg-secondary-dim/60', 'bg-secondary', 'bg-surface-container-high'];
              
              // Make it slightly more real: if it's within the last 7 items, tie it to weekly data
              let weight;
              if (i >= 21) {
                const dayVal = stats.weeklyFocusData[i - 21] || 0;
                if (dayVal === 0) weight = 'bg-surface-container-high';
                else if (dayVal < 30) weight = 'bg-secondary-container/50';
                else if (dayVal < 60) weight = 'bg-secondary/40';
                else if (dayVal < 120) weight = 'bg-secondary-dim/60';
                else weight = 'bg-secondary';
              } else {
                weight = weights[Math.floor(Math.random() * weights.length)];
              }
              
              return (
                <div key={i} className={`w-4 h-4 rounded-sm transition-colors hover:scale-110 ${weight}`}></div>
              );
            })}
          </div>
          <div className="flex justify-between mt-4 text-[10px] text-on-surface-variant font-bold uppercase tracking-widest opacity-40">
            <span>较少</span>
            <span>更多</span>
          </div>
        </div>
      </section>
    </div>
  );
}
