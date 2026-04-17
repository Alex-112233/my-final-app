import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Navigation from './components/Navigation';
import KanbanView from './components/KanbanView';
import MemoView from './components/MemoView';
import CalendarView from './components/CalendarView';
import StatsView from './components/StatsView';
import TimerView from './components/TimerView';
import MeditationView from './components/MeditationView';
import { ViewType, Task, Memo, UserProfile, Stats } from './types';
import { motion, AnimatePresence } from 'motion/react';
import SplashScreen from './components/SplashScreen';
import Sidebar from './components/Sidebar';
import ErrorBoundary from './components/ErrorBoundary';

const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: '更新设计规范文档',
    description: '完善色彩系统和组件交互逻辑，确保多端一致性。',
    category: '设计',
    status: 'todo',
    dueDate: '2026-04-17',
  },
  {
    id: '2',
    title: '用户调研访谈',
    description: '收集核心用户对新版本看板功能的反馈建议。',
    category: '研究',
    status: 'todo',
    attachments: 2,
    dueDate: '2026-04-18',
  },
  {
    id: '10',
    title: '重新审视产品架构',
    category: '设计',
    status: 'todo',
    dueDate: '2026-04-17',
  },
  {
    id: '3',
    title: '响应式布局重构',
    category: '开发',
    status: 'in-progress',
    progress: 65,
    assignee: 'JW',
  },
  {
    id: '4',
    title: '确定Q3项目路线图',
    description: '所有利益相关者均已签字确认。',
    category: '管理',
    status: 'done',
    archived: true,
  },
  {
    id: '5',
    title: '面试UI设计师候选人',
    category: '招聘',
    status: 'done',
  },
  { id: '6', title: '完成周报', category: '管理', status: 'done' },
  { id: '7', title: '更新团队文档', category: '管理', status: 'done' },
  { id: '8', title: '修复UI Bug', category: '开发', status: 'done' },
  { id: '9', title: '客户会议', category: '研究', status: 'done' },
  { id: '11', title: '图标重新设计', category: '设计', status: 'done' },
  { id: '12', title: '代码重构', category: '开发', status: 'done' },
];

const INITIAL_MEMOS: Memo[] = [
  {
    id: 'm1',
    title: '设计哲学笔记',
    content: '坚持少即是多的原则，减少过度装饰。',
    date: '4月17日',
    isoDate: '2026-04-17',
    time: '2:45',
    imageUrl: 'https://picsum.photos/seed/design/200/200',
    type: 'text',
  },
  {
    id: 'm2',
    title: '晨间反思',
    content: '早上的效率确实比晚上高，以后要把重要任务放在上午。',
    date: '4月16日',
    isoDate: '2026-04-16',
    time: '1:12',
    type: 'voice',
  },
  {
    id: 'm3',
    title: '每周站会脚本',
    content: '本周完成：Kanban重构；下周计划：备忘录功能升级。',
    date: '4月15日',
    isoDate: '2026-04-15',
    time: '4:30',
    type: 'voice',
  }
];

const DEFAULT_USER: UserProfile = {
  name: '专注者',
  avatar: 'https://picsum.photos/seed/user/100/100',
  splashQuote: '自律的自由，是灵魂最深处的平静。'
};

const DEFAULT_STATS: Stats = {
  pomodorosToday: 0,
  meditationMinutesToday: 0,
  weeklyFocusData: [0, 0, 0, 0, 0, 0, 0],
  lastUpdated: new Date().toISOString()
};

function getDayIndex() {
  const day = new Date().getDay(); // 0 is Sun
  return day === 0 ? 6 : day - 1; // Convert to 0 is Mon, 6 is Sun
}

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('timer');
  const [showSplash, setShowSplash] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = localStorage.getItem('user_profile');
        if (!saved) return DEFAULT_USER;
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_USER, ...parsed };
      }
    } catch (e) {
      console.error("Failed to load profile", e);
    }
    return DEFAULT_USER;
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem('user_profile', JSON.stringify(user));
      } catch (e) {
        console.error("Storage write failed", e);
      }
    }
  }, [user]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  const [stats, setStats] = useState<Stats>(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = localStorage.getItem('app_stats');
        if (!saved) return DEFAULT_STATS;
        const parsed = JSON.parse(saved);
        const today = new Date().toISOString().split('T')[0];
        const lastDate = parsed.lastUpdated?.split('T')[0];

        if (today !== lastDate) {
          // If a new day, reset today's specific counters but keep the weekly array
          return {
            ...parsed,
            pomodorosToday: 0,
            meditationMinutesToday: 0,
            lastUpdated: new Date().toISOString()
          };
        }
        return parsed;
      }
    } catch (e) {
      console.error("Failed to load stats", e);
    }
    return DEFAULT_STATS;
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem('app_stats', JSON.stringify(stats));
      } catch (e) {
        console.error("Stats write failed", e);
      }
    }
  }, [stats]);

  const handlePomodoroComplete = () => {
    setStats(prev => {
      const newWeekly = [...prev.weeklyFocusData];
      const idx = getDayIndex();
      newWeekly[idx] = (newWeekly[idx] || 0) + 25; // Add 25 mins of focus
      return {
        ...prev,
        pomodorosToday: prev.pomodorosToday + 1,
        weeklyFocusData: newWeekly,
        lastUpdated: new Date().toISOString()
      };
    });
  };

  const handleMeditationComplete = (minutes: number) => {
    setStats(prev => {
      const newWeekly = [...prev.weeklyFocusData];
      const idx = getDayIndex();
      newWeekly[idx] = (newWeekly[idx] || 0) + minutes;
      return {
        ...prev,
        meditationMinutesToday: prev.meditationMinutesToday + minutes,
        weeklyFocusData: newWeekly,
        lastUpdated: new Date().toISOString()
      };
    });
  };

  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [memos, setMemos] = useState<Memo[]>(INITIAL_MEMOS);

  const [settings, setSettings] = useState({
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
    meditation: 15
  });

  const getTitle = () => {
    switch (currentView) {
      case 'kanban': return '任务看板';
      case 'memo': return '效率空间';
      case 'calendar': return '效率日历';
      case 'stats': return '效率统计';
      case 'timer': return '效率助手';
      case 'meditation': return '冥想时分';
      default: return '效率助手';
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'kanban': return <KanbanView tasks={tasks} onTasksChange={setTasks} />;
      case 'memo': return <MemoView memos={memos} onMemosChange={setMemos} />;
      case 'calendar': return <CalendarView tasks={tasks} onTasksChange={setTasks} memos={memos} onMemosChange={setMemos} />;
      case 'stats': return <StatsView stats={stats} />;
      case 'timer': return <TimerView settings={settings} onUpdateSettings={setSettings} onPomodoroComplete={handlePomodoroComplete} />;
      case 'meditation': return <MeditationView settings={settings} onUpdateSettings={setSettings} onMeditationComplete={handleMeditationComplete} />;
      default: return <TimerView settings={settings} onUpdateSettings={setSettings} onPomodoroComplete={handlePomodoroComplete} />;
    }
  };


  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-surface overflow-x-hidden">
        <AnimatePresence>
          {showSplash && <SplashScreen quote={user.splashQuote} />}
        </AnimatePresence>

        <Header 
          title={getTitle()} 
          user={user} 
          onMenuClick={() => setIsSidebarOpen(true)} 
        />

        <Sidebar 
          isOpen={isSidebarOpen} 
          onClose={() => setIsSidebarOpen(false)} 
          user={user}
          onUpdateUser={setUser}
        />
        
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </main>

        <Navigation currentView={currentView} onViewChange={setCurrentView} />
      </div>
    </ErrorBoundary>
  );
}


