import { QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { isPreview } from '@/data/db'
import { BrowserRouter, MemoryRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { Forgot, Login, Reset } from './auth/screens'
import { SessionProvider, useSession } from './auth/session'
import { brand } from './config/brand'
import { queryClient } from './data/db'
import { SeriesChooser } from './data/tasks'
import { Onboarding } from './journal/Onboarding'
import { Privacy, Terms } from './legal/Legal'
import { Shell } from './shell/Shell'
import { Editor } from './ui/editor'
import { Asker, Btn, Empty } from './ui/kit'
import { Toasts } from './ui/toast'

const p = <K extends string>(f: () => Promise<Record<K, React.ComponentType>>, k: K) => lazy(async () => ({ default: (await f())[k] }))
const Home = p(() => import('./pages/Home'), 'Home'), Today = p(() => import('./pages/Today'), 'Today'), Calendar = p(() => import('./pages/Calendar'), 'Calendar'), Projects = p(() => import('./pages/Projects'), 'Projects'), Board = p(() => import('./pages/Projects'), 'Board')
const Habits = p(() => import('./pages/Habits'), 'Habits'), Routines = p(() => import('./pages/Habits'), 'Routines'), Focus = p(() => import('./pages/Focus'), 'Focus'), Dump = p(() => import('./pages/Ideas'), 'Dump'), Ideas = p(() => import('./pages/Ideas'), 'Ideas'), Review = p(() => import('./pages/Reset'), 'Review')
const Vision = p(() => import('./pages/Vision'), 'Vision'), Goals = p(() => import('./pages/Goals'), 'Goals'), Learning = p(() => import('./pages/Goals'), 'Learning'), Audit = p(() => import('./pages/Audit'), 'Audit'), Money = p(() => import('./pages/Money'), 'Money'), Evidence = p(() => import('./pages/Collections'), 'Evidence')
const Journal = p(() => import('./pages/Journal'), 'JournalPage'), Letters = p(() => import('./pages/Letters'), 'Letters'), Wellbeing = p(() => import('./pages/Wellbeing'), 'Wellbeing'), Library = p(() => import('./pages/Culture'), 'Library'), Cinema = p(() => import('./pages/Culture'), 'Cinema'), Quotes = p(() => import('./pages/Culture'), 'Quotes')
const Experiences = p(() => import('./pages/Collections'), 'Experiences'), Quests = p(() => import('./pages/Quests'), 'Quests'), Museum = p(() => import('./pages/Museum'), 'Museum'), Wrapped = p(() => import('./pages/Wrapped'), 'Wrapped'), Settings = p(() => import('./pages/Settings'), 'Settings')
const Chapters = p(() => import('./pages/Chapters'), 'Chapters'), Chapter = p(() => import('./pages/Chapters'), 'Chapter')
const BadDay = p(() => import('./pages/BadDay'), 'BadDay')
const Personalize = p(() => import('./pages/Personalize'), 'Personalize'), YourArchetype = p(() => import('./pages/Archetype'), 'YourArchetype'), Premium = p(() => import('./pages/Premium'), 'Premium')

const Splash = () => <div className="splash" role="status" aria-label="Loading"><span className="splash-dot" /></div>
function Gate({ children }: { children: ReactNode }) {
  const s = useSession(), loc = useLocation()
  if (s.status === 'loading') return <Splash />
  if (s.status === 'error') return <div className="splash"><Empty art="cursor" title="Your workspace could not load" text={`${s.error} Everything you saved is still there.`} action={<Btn kind="main" onClick={s.retry}>Try again</Btn>} /></div>
  if (s.recovering) return <Navigate to="/reset" replace />
  if (s.status === 'new') return <Navigate to="/start/cover" replace />
  if (s.status === 'out') return <Navigate to={isPreview || loc.pathname === '/' ? '/start/cover' : '/login'} replace />
  return <>{children}</>
}
/** Pages for signed-out people; anyone with a workspace is sent to it. */
function Open({ children }: { children: ReactNode }) { const s = useSession(); return s.status === 'loading' ? <Splash /> : s.status === 'in' && !s.recovering ? <Navigate to="/home" replace /> : <>{children}</> }
const Router = import.meta.env.VITE_SINGLE ? MemoryRouter : BrowserRouter

export function App() {
  useEffect(() => { document.title = brand.name }, [])
  return <QueryClientProvider client={queryClient}><MotionConfig reducedMotion="user"><SessionProvider><Router>
    <Routes>
      <Route path="/start/:step?" element={<Open><Onboarding /></Open>} />
      <Route path="/privacy" element={<Privacy />} /><Route path="/terms" element={<Terms />} />
      <Route path="/login" element={<Open><Login /></Open>} /><Route path="/signup" element={<Navigate to="/start/cover" replace />} /><Route path="/forgot" element={<Open><Forgot /></Open>} /><Route path="/reset" element={<Reset />} />
      <Route element={<Gate><Suspense fallback={<Splash />}><Shell /></Suspense></Gate>}>
        <Route path="/home" element={<Home />} />
        <Route path="/agenda/today" element={<Today />} /><Route path="/agenda/calendar" element={<Calendar />} /><Route path="/agenda/projects" element={<Projects />} /><Route path="/agenda/projects/:id" element={<Board />} /><Route path="/agenda/habits" element={<Habits />} /><Route path="/agenda/routines" element={<Routines />} /><Route path="/agenda/focus" element={<Focus />} /><Route path="/agenda/dump" element={<Dump />} /><Route path="/agenda/reset" element={<Review />} />
        <Route path="/blueprint/vision" element={<Vision />} /><Route path="/blueprint/goals" element={<Goals />} /><Route path="/blueprint/learning" element={<Learning />} /><Route path="/blueprint/ideas" element={<Ideas />} /><Route path="/blueprint/audit" element={<Audit />} /><Route path="/blueprint/money" element={<Money />} /><Route path="/blueprint/evidence" element={<Evidence />} />
        <Route path="/memoir/journal" element={<Journal />} /><Route path="/memoir/letters" element={<Letters />} /><Route path="/memoir/wellbeing" element={<Wellbeing />} /><Route path="/memoir/library" element={<Library />} /><Route path="/memoir/cinema" element={<Cinema />} /><Route path="/memoir/quotes" element={<Quotes />} /><Route path="/memoir/experiences" element={<Experiences />} /><Route path="/memoir/quests" element={<Quests />} /><Route path="/memoir/museum" element={<Museum />} /><Route path="/memoir/wrapped" element={<Wrapped />} />
        <Route path="/settings" element={<Settings />} /><Route path="/agenda/bad-day" element={<BadDay />} /><Route path="/memoir/chapters" element={<Chapters />} /><Route path="/memoir/chapters/:id" element={<Chapter />} /><Route path="/personalize" element={<Personalize />} /><Route path="/blueprint/archetype" element={<YourArchetype />} /><Route path="/premium" element={<Premium />} />
      </Route>
      <Route path="/" element={<Gate><Navigate to="/home" replace /></Gate>} /><Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <Editor /><SeriesChooser /><Asker /><Toasts />
  </Router></SessionProvider></MotionConfig></QueryClientProvider>
}
