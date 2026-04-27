/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Calendar, 
  History, 
  FileText, 
  TrendingUp, 
  ChevronRight,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Menu,
  X,
  Target,
  Award
} from 'lucide-react';
import { cn } from './lib/utils';
import { CAREERS, Career, Subject, APP_CONFIG } from './data';
import { UserProgress, StudySession } from './types';
import { format, differenceInDays, parseISO, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

export default function App() {
  const [view, setView] = useState<'dashboard' | 'subjects' | 'today' | 'history' | 'calendar' | 'notice'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showCareerSelect, setShowCareerSelect] = useState(false);
  
  const [progress, setProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem('detran_progress');
    return saved ? JSON.parse(saved) : {
      careerId: null,
      subjectProgress: {},
      sessions: [],
      completedTopics: {}
    };
  });

  useEffect(() => {
    localStorage.setItem('detran_progress', JSON.stringify(progress));
    if (!progress.careerId) setShowCareerSelect(true);
  }, [progress]);

  const selectedCareer = useMemo(() => 
    CAREERS.find(c => c.id === progress.careerId) || null
  , [progress.careerId]);

  const stats = useMemo(() => {
    if (!selectedCareer) return { totalHours: 0, totalQuestions: 0, avgAccuracy: 0, overallProgress: 0 };
    
    const totalHours = progress.sessions.reduce((acc, s) => acc + s.hours, 0);
    const totalQuestions = progress.sessions.reduce((acc, s) => acc + s.questions, 0);
    const totalCorrect = progress.sessions.reduce((acc, s) => acc + s.correct, 0);
    const avgAccuracy = totalQuestions > 0 ? (totalCorrect / totalQuestions) * 100 : 0;
    
    const totalWeight = selectedCareer.subjects.reduce((acc, s) => acc + s.weight, 0);
    const weightedProg = selectedCareer.subjects.reduce((acc, s) => {
      const p = progress.subjectProgress[s.id] || 0;
      return acc + (p * s.weight / 100);
    }, 0);
    const overallProgress = totalWeight > 0 ? (weightedProg / totalWeight) * 100 : 0;

    return { totalHours, totalQuestions, avgAccuracy, overallProgress };
  }, [selectedCareer, progress]);

  const daysToExam = differenceInDays(parseISO(APP_CONFIG.examDate), new Date());

  const addSession = (session: Omit<StudySession, 'id' | 'date'>) => {
    const newSession: StudySession = { ...session, id: Date.now(), date: new Date().toISOString() };
    setProgress(prev => ({ ...prev, sessions: [newSession, ...prev.sessions] }));
  };

  const toggleTopic = (subjectId: string, topicName: string) => {
    setProgress(prev => {
      const current = prev.completedTopics[subjectId] || [];
      const isCompleted = current.includes(topicName);
      const next = isCompleted ? current.filter(t => t !== topicName) : [...current, topicName];
      const subject = selectedCareer?.subjects.find(s => s.id === subjectId);
      const totalTopics = subject?.topics.length || 1;
      const newPerc = (next.length / totalTopics) * 100;

      return {
        ...prev,
        completedTopics: { ...prev.completedTopics, [subjectId]: next },
        subjectProgress: { ...prev.subjectProgress, [subjectId]: newPerc }
      };
    });
  };

  return (
    <div className="flex min-h-screen bg-bg text-text selection:bg-accent/30 overflow-hidden font-sans">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} view={view} setView={setView} selectedCareer={selectedCareer} onSelectCareer={() => setShowCareerSelect(true)} />
      <main className={cn("flex-1 flex flex-col min-w-0 transition-all duration-300", isSidebarOpen ? "ml-64" : "ml-20")}>
        <header className="h-16 border-b border-border flex items-center justify-between px-8 bg-bg2/50 backdrop-blur sticky top-0 z-10">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">{view === 'dashboard' ? 'Dashboard' : view === 'subjects' ? 'Matérias' : view === 'today' ? 'Estudo de Hoje' : view === 'history' ? 'Evolução' : view === 'calendar' ? 'Ciclo' : 'Edital'}</h1>
            <p className="text-[10px] font-mono text-text3 uppercase tracking-wider">{selectedCareer ? selectedCareer.name : 'Selecione um cargo'}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-xs font-medium text-warning block">{daysToExam} dias</span>
              <span className="text-[9px] font-mono text-text3 tracking-tighter uppercase">PROVA: {format(parseISO(APP_CONFIG.examDate), 'dd/MM/yy')}</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-accent-glow border border-accent/20 flex items-center justify-center text-accent text-xs font-bold">{selectedCareer?.name.charAt(0) || '?'}</div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
          <AnimatePresence mode="wait">
            {!selectedCareer ? (
              <EmptyState onAction={() => setShowCareerSelect(true)} />
            ) : (
              <motion.div key={view} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="max-w-6xl mx-auto space-y-6">
                {(view === 'dashboard') && <DashboardView stats={stats} selectedCareer={selectedCareer} progress={progress} />}
                {(view === 'subjects') && <SubjectListView selectedCareer={selectedCareer} progress={progress} onToggleTopic={toggleTopic} />}
                {(view === 'today') && <TodayView stats={stats} progress={progress} onAddSession={addSession} selectedCareer={selectedCareer} />}
                {(view === 'history') && <HistoryView progress={progress} />}
                {(view === 'calendar') && <StudyCalendar selectedCareer={selectedCareer} />}
                {(view === 'notice') && <NoticeInfo selectedCareer={selectedCareer} />}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
      <CareerModal isOpen={showCareerSelect} onClose={() => progress.careerId && setShowCareerSelect(false)} onSelect={(id) => { setProgress({ ...progress, careerId: id }); setShowCareerSelect(false); setView('dashboard'); }} currentId={progress.careerId} />
    </div>
  );
}

// Sub-components implemented within the same file for simplicity and to follow the requested architecture

function Sidebar({ isOpen, setIsOpen, view, setView, selectedCareer, onSelectCareer }: any) {
  const items = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'subjects', label: 'Matérias', icon: BookOpen },
    { id: 'today', label: 'Hoje', icon: Target },
    { id: 'history', label: 'Evolução', icon: TrendingUp },
    { id: 'calendar', label: 'Cronograma', icon: Calendar },
    { id: 'notice', label: 'Edital', icon: FileText },
  ];
  return (
    <aside className={cn("h-screen fixed left-0 top-0 z-50 bg-bg2 border-r border-border flex flex-col transition-all duration-300", isOpen ? "w-64" : "w-20")}>
      <div className="p-6 h-20 flex items-center justify-between border-b border-border/50">
        {isOpen ? <div className="flex flex-col"><span className="text-lg font-bold bg-gradient-to-br from-accent2 to-purple text-transparent bg-clip-text leading-tight">ConcursoFoco</span><span className="text-[9px] font-mono text-text3 tracking-wider uppercase">Detran / AL 2026</span></div> : <Target className="w-8 h-8 text-accent" />}
        <button onClick={() => setIsOpen(!isOpen)} className="text-text3 hover:text-text">{isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button>
      </div>
      <div className="p-4 flex-1 space-y-1">
        {items.map(item => (
          <button key={item.id} onClick={() => setView(item.id as any)} className={cn("w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm group", view === item.id ? "bg-accent-glow text-accent2 font-medium" : "text-text2 hover:bg-card hover:text-text")}>
            <item.icon className={cn("w-5 h-5 shrink-0", view === item.id ? "text-accent2" : "text-text3 group-hover:text-text2")} />
            {isOpen && <span className="truncate">{item.label}</span>}
          </button>
        ))}
      </div>
      {isOpen && selectedCareer && (
        <div className="px-4 mb-4">
          <button onClick={onSelectCareer} className="w-full p-4 bg-card border border-border rounded-xl text-left hover:border-accent/40 transition-all group">
            <span className="text-[8px] font-mono text-text3 uppercase block">Cargo</span>
            <span className="text-xs font-semibold text-accent2 truncate block">{selectedCareer.name}</span>
            <span className="text-[10px] text-text3 mt-1 block">Trocar especialidade</span>
          </button>
        </div>
      )}
    </aside>
  );
}

function MetricCard({ label, value, sub, color }: any) {
  const colors: any = { blue: 'after:bg-accent border-accent/20', green: 'after:bg-success border-success/20', amber: 'after:bg-warning border-warning/20', purple: 'after:bg-purple border-purple/20' };
  return (
    <div className={cn("bg-card border p-5 rounded-2xl relative overflow-hidden after:content-[''] after:absolute after:top-0 after:left-0 after:right-0 after:h-0.5", colors[color])}>
      <span className="text-[10px] uppercase font-mono text-text3 tracking-widest block mb-2">{label}</span>
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      {sub && <p className="text-[10px] text-text3 mt-1 font-medium">{sub}</p>}
    </div>
  );
}

function DashboardView({ stats, selectedCareer, progress }: any) {
  const data = selectedCareer.subjects.map((s: any) => ({ name: s.id.toUpperCase(), fullName: s.name, progresso: Math.round(progress.subjectProgress[s.id] || 0), peso: s.weight })).sort((a: any, b: any) => b.peso - a.peso);
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard label="Progresso Geral" value={`${Math.round(stats.overallProgress)}%`} sub="da nota estimada" color="blue" />
        <MetricCard label="Horas de Estudo" value={`${stats.totalHours.toFixed(1)}h`} sub="total acumulado" color="green" />
        <MetricCard label="Questões" value={stats.totalQuestions} sub={`${Math.round(stats.avgAccuracy)}% de acerto`} color="amber" />
        <MetricCard label="Matérias" value={selectedCareer.subjects.length} sub={`${selectedCareer.subjects.filter((s: any) => (progress.subjectProgress[s.id] || 0) >= 100).length} concluídas`} color="purple" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-6">
          <h3 className="text-sm font-semibold mb-8">Progresso por Matéria</h3>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#252d45" vertical={false} /><XAxis dataKey="name" stroke="#5a6478" fontSize={10} tickLine={false} axisLine={false} /><YAxis stroke="#5a6478" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} /><Tooltip contentStyle={{ background: '#111520', border: '1px solid #252d45', borderRadius: '8px' }} /><Bar dataKey="progresso" fill="#4f8ef7" radius={[4, 4, 0, 0]} barSize={32} /></BarChart></ResponsiveContainer></div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-6">
          <h3 className="text-sm font-semibold mb-6">Peso das Matérias</h3>
          <div className="h-48"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="peso">{data.map((entry: any, index: number) => <Cell key={`cell-${index}`} fill={selectedCareer.color} opacity={1 - (index * 0.1)} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
          <div className="space-y-2 mt-4">{data.slice(0, 4).map((d: any, i: number) => <div key={d.name} className="flex items-center justify-between text-[11px]"><span className="text-text2 truncate max-w-[120px]">{d.fullName}</span><span className="text-text3 font-mono">{d.peso}%</span></div>)}</div>
        </div>
      </div>
    </div>
  );
}

function SubjectListView({ selectedCareer, progress, onToggleTopic }: any) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {selectedCareer.subjects.map((subject: any) => {
        const prog = Math.round(progress.subjectProgress[subject.id] || 0);
        const isExpanded = expandedId === subject.id;
        return (
          <div key={subject.id} className="bg-card border border-border rounded-2xl overflow-hidden">
            <div onClick={() => setExpandedId(isExpanded ? null : subject.id)} className="p-6 cursor-pointer hover:bg-bg2/30 flex items-center justify-between">
              <div><h3 className="font-semibold text-base mb-1">{subject.name}</h3><div className="flex items-center gap-4 text-[10px] text-text3 font-mono uppercase"><span>{subject.weight}% Peso</span><span>{subject.questions} Questões</span></div></div>
              <div className="flex items-center gap-6"><div className="text-right"><div className="text-lg font-bold font-mono" style={{ color: prog >= 100 ? 'var(--success)' : prog > 0 ? 'var(--accent2)' : 'var(--text3)' }}>{prog}%</div></div><ChevronRight className={cn("w-5 h-5 text-text3 transition-transform", isExpanded && "rotate-90")} /></div>
            </div>
            {isExpanded && (
              <div className="px-6 pb-6 pt-2 border-t border-border/30 space-y-1">
                {subject.topics.map((topic: string, i: number) => (
                  <div key={i} onClick={() => onToggleTopic(subject.id, topic)} className={cn("flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all", (progress.completedTopics[subject.id] || []).includes(topic) ? "text-success bg-success/5" : "text-text2 hover:bg-bg3")}>
                    <CheckCircle2 className={cn("w-4 h-4", (progress.completedTopics[subject.id] || []).includes(topic) ? "text-success" : "text-text3 opacity-20")} />
                    <span className="text-sm font-medium">{topic}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function TodayView({ progress, onAddSession, selectedCareer }: any) {
  const [isOpen, setIsOpen] = useState(false);
  const todaySessions = progress.sessions.filter((s: any) => isSameDay(parseISO(s.date), new Date()));
  const totalHours = todaySessions.reduce((acc: number, s: any) => acc + s.hours, 0);
  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center justify-between">
        <div><h2 className="text-2xl font-bold tracking-tight">Hoje</h2><p className="text-text3 text-sm">{format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}</p></div>
        <button onClick={() => setIsOpen(true)} className="bg-accent text-white px-5 py-2.5 rounded-xl font-bold hover:bg-accent2 shadow-lg shadow-accent/20 flex items-center gap-2"><Plus className="w-5 h-5" /> Registrar</button>
      </div>
      <div className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center justify-center py-12">
        <Clock className="w-12 h-12 text-success mb-4 opacity-50" />
        <div className="text-4xl font-bold mb-2">{totalHours}h</div>
        <p className="text-text3 text-sm">Tempo total de estudo hoje</p>
      </div>
      <div className="space-y-3">
        {todaySessions.map((s: any) => (
          <div key={s.id} className="p-4 bg-card border border-border rounded-xl flex items-center justify-between">
            <div><span className="text-[10px] font-mono text-accent uppercase block mb-1">{s.subjectName}</span><h4 className="text-sm font-semibold">{s.topic}</h4></div>
            <div className="text-right font-mono font-bold text-sm text-accent2">{s.hours}h</div>
          </div>
        ))}
      </div>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg/80 backdrop-blur-sm p-4">
          <div className="bg-card border border-border p-8 rounded-3xl w-full max-w-lg shadow-2xl relative">
            <h3 className="text-xl font-bold mb-6">O que você estudou?</h3>
            <form onSubmit={(e: any) => { e.preventDefault(); const fd = new FormData(e.target); onAddSession({ subjectId: fd.get('subject') as string, subjectName: selectedCareer.subjects.find((s:any)=>s.id===fd.get('subject'))?.name || 'Geral', topic: fd.get('topic') as string, hours: parseFloat(fd.get('hours') as string), questions: 0, correct: 0 }); setIsOpen(false); }} className="space-y-4">
              <select name="subject" className="w-full bg-bg3 border border-border rounded-xl p-3 text-sm" required><option value="">Disciplina</option>{selectedCareer.subjects.map((s:any)=><option key={s.id} value={s.id}>{s.name}</option>)}</select>
              <input name="topic" placeholder="Assunto" className="w-full bg-bg3 border border-border rounded-xl p-3 text-sm" required />
              <input name="hours" type="number" step="0.5" defaultValue="1" className="w-full bg-bg3 border border-border rounded-xl p-3 text-sm" required />
              <div className="flex gap-3 pt-4"><button type="button" onClick={() => setIsOpen(false)} className="flex-1 bg-bg3 text-text rounded-xl h-12 font-bold transition-all">Cancelar</button><button type="submit" className="flex-1 bg-accent text-white rounded-xl h-12 font-bold shadow-lg shadow-accent/20">Salvar</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function HistoryView({ progress }: any) {
  const lineData = useMemo(() => {
    const groups: any = {};
    progress.sessions.forEach((s: any) => {
      const d = format(parseISO(s.date), 'dd/MM');
      groups[d] = (groups[d] || 0) + s.hours;
    });
    return Object.entries(groups).map(([date, hours]) => ({ date, hours })).slice(-10);
  }, [progress.sessions]);
  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6">
        <h3 className="text-sm font-semibold mb-6">Horas nos últimos dias</h3>
        <div className="h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={lineData}><CartesianGrid strokeDasharray="3 3" stroke="#252d45" vertical={false} /><XAxis dataKey="date" stroke="#5a6478" fontSize={10} /><YAxis stroke="#5a6478" fontSize={10} /><Tooltip /><Line type="monotone" dataKey="hours" stroke="#4f8ef7" strokeWidth={3} dot={{ fill: '#4f8ef7' }} /></LineChart></ResponsiveContainer></div>
      </div>
      <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border/50">
        {progress.sessions.map((s: any) => <div key={s.id} className="p-4 flex items-center justify-between text-xs"><div className="flex flex-col"><span className="text-[10px] text-text3 font-mono mb-0.5">{format(parseISO(s.date), 'dd/MM/yy HH:mm')}</span><div className="font-semibold">{s.topic} <span className="text-text3 font-normal opacity-50">({s.subjectName})</span></div></div><div className="font-bold text-accent2">{s.hours}h</div></div>)}
      </div>
    </div>
  );
}

function StudyCalendar({ selectedCareer }: any) {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-card to-card2 border border-border p-6 rounded-3xl flex items-start gap-4">
        <Calendar className="w-6 h-6 text-accent shrink-0 mt-1" />
        <div><h3 className="text-base font-bold mb-1">Ciclo Sugerido</h3><p className="text-xs text-text2 leading-relaxed">Foco em específicas (Legislação de Trânsito) durante os primeiros dias e básicas ao final do ciclo. Altere conforme sua necessidade.</p></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3 text-center">
        {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((d, i) => (
          <div key={d} className="space-y-3">
            <div className="bg-bg2 border border-border py-2 rounded-xl text-[10px] uppercase font-bold text-text3">{d}</div>
            <div className={cn("h-32 rounded-2xl border border-dashed border-border flex flex-col items-center justify-center p-2", i === 6 ? "opacity-20" : "")}>
              <span className="text-[10px] font-bold text-accent2 leading-tight">{(i < 4) ? 'Específicas' : 'Básicas'}</span>
              <span className="text-[8px] text-text3 mt-1 uppercase">3h/dia</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NoticeInfo({ selectedCareer }: any) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
      <div className="bg-card border border-border rounded-2xl p-6">
        <h3 className="text-sm font-semibold mb-6 flex items-center gap-2"><Target className="w-5 h-5 text-accent" /> Info Geral</h3>
        <div className="space-y-4 text-sm font-medium">
          <div className="flex flex-col gap-1"><span className="text-[10px] font-mono text-text3 uppercase">Órgão</span><span>Detran do Estado de Alagoas</span></div>
          <div className="flex flex-col gap-1"><span className="text-[10px] font-mono text-text3 uppercase">Inscrições</span><span>09/03 a 08/04/2026</span></div>
          <div className="flex flex-col gap-1"><span className="text-[10px] font-mono text-text3 uppercase">Vagas Total</span><span>{selectedCareer.vagas}</span></div>
          <div className="flex flex-col gap-1"><span className="text-[10px] font-mono text-text3 uppercase">Salário</span><span className="text-success">R$ {selectedCareer.salary.toLocaleString('pt-BR')}</span></div>
        </div>
      </div>
      <div className="bg-card border border-border rounded-2xl p-6">
        <h3 className="text-sm font-semibold mb-6 flex items-center gap-2"><Calendar className="w-5 h-5 text-warning" /> Cronograma</h3>
        <div className="space-y-3 text-xs">
          <div className="flex justify-between border-b border-border/30 pb-2"><span>Publicação</span><span className="font-mono">24/04/2026</span></div>
          <div className="flex justify-between border-b border-border/30 pb-2"><span>Aplicação Provas</span><span className="font-mono text-warning font-bold">31/05/2026</span></div>
          <div className="flex justify-between border-b border-border/30 pb-2"><span>Resultado Final</span><span className="font-mono">08/07/2026</span></div>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onAction }: any) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-20 h-20 rounded-3xl bg-accent-glow flex items-center justify-center text-accent mb-6 animate-pulse"><Target className="w-10 h-10" /></div>
      <h2 className="text-2xl font-bold mb-2">Seu cargo, seu foco.</h2>
      <p className="text-text3 text-center mb-8 max-w-sm">Escolha sua especialidade para desbloquear o guia de estudos personalizado do Detran/AL.</p>
      <button onClick={onAction} className="px-8 py-3 bg-accent text-white font-bold rounded-2xl shadow-xl shadow-accent/20">Selecionar Especialidade</button>
    </div>
  );
}

function CareerModal({ isOpen, onClose, onSelect, currentId }: any) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-bg/95 backdrop-blur-xl p-8 overflow-y-auto">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <span className="text-[10px] font-mono text-text3 uppercase tracking-[0.3em] font-bold">Detran Alagoas 2026</span>
          <h2 className="text-4xl font-extrabold mt-2 tracking-tighter sm:text-5xl">Especialidades</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CAREERS.map(c => (
            <button key={c.id} onClick={() => onSelect(c.id)} className={cn("group p-6 rounded-3xl border-2 text-left transition-all", c.id === currentId ? "bg-bg3" : "bg-card border-border hover:border-accent/40")} style={c.id === currentId ? { borderColor: c.color } : {}}>
              <span className="text-[10px] font-mono text-text3 font-bold uppercase mb-4 block">Cargo {c.id}</span>
              <h4 className="text-lg font-bold mb-2 group-hover:text-accent">{c.name}</h4>
              <p className="text-[10px] text-text3 mb-6 uppercase leading-tight">{c.req}</p>
              <div className="pt-6 border-t border-border/20 flex flex-col"><span className="text-[8px] font-mono text-text3 uppercase">Iniciais</span><span className="text-sm font-bold text-success">R$ {c.salary.toLocaleString('pt-BR')}</span></div>
            </button>
          ))}
        </div>
        {currentId && <div className="mt-12 text-center"><button onClick={onClose} className="text-text3 text-xs font-bold hover:text-text">Manter cargo atual</button></div>}
      </div>
    </div>
  );
}
