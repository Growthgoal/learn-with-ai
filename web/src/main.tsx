import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import './index.css'
import Home from './pages/Home'
import SkillPage from './pages/SkillPage'
import Start from './pages/Start'
import WorkbookPage from './pages/WorkbookPage'
import BadgePage from './pages/BadgePage'
import NewSkill from './pages/NewSkill'
import Leaderboard from './pages/Leaderboard'
import Testimonials from './pages/Testimonials'

const TITLES: Record<string, string> = {
  '/': 'Learn with AI: a workbook for any skill | GrowthGoal',
  '/testimonials': 'What learners say about Learn with AI | GrowthGoal',
  '/leaderboard': 'Leaderboard | Learn with AI',
}

/** A new page opens at its top, like any website; Back still returns to where you were. */
function ScrollToTop() {
  const { pathname } = useLocation()
  const how = useNavigationType()
  useEffect(() => {
    if (how !== 'POP') window.scrollTo(0, 0)
    // The server titles the first page (api/src/seo.ts); a skill's page names itself.
    if (!pathname.startsWith('/skill/')) document.title = TITLES[pathname] ?? 'Learn with AI | GrowthGoal'
  }, [pathname, how])
  return null
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-ink/5 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="font-display text-xl font-extrabold text-ink">Learn with AI</span>
            <span className="hidden text-xs font-bold text-lime-700 sm:inline">by GrowthGoal</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link to="/testimonials" className="whitespace-nowrap text-sm font-bold text-lime-700 hover:text-ink">💬<span className="hidden sm:inline"> Reviews</span></Link>
            <Link to="/leaderboard" className="whitespace-nowrap text-sm font-bold text-lime-700 hover:text-ink">🏆<span className="hidden sm:inline"> Leaderboard</span></Link>
            <a href="/" className="whitespace-nowrap text-sm font-bold text-ink-soft hover:text-ink">
              ← GrowthGoal<span className="hidden sm:inline"> shop</span>
            </a>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-6">{children}</main>
      <footer className="border-t border-ink/5 py-6 text-center text-xs text-ink-faint">
        Learn with AI by GrowthGoal · Built on the Meta Model API: Muse Spark, Muse Image, SAM 3.1 and Muse Voice Transcribe
      </footer>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename="/learn">
      <ScrollToTop />
      <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/skill/:id" element={<SkillPage />} />
          <Route path="/start/:id" element={<Start />} />
          <Route path="/new" element={<NewSkill />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/testimonials" element={<Testimonials />} />
          <Route path="/w/:code" element={<WorkbookPage />} />
          <Route path="/badge/:id" element={<BadgePage />} />
        </Routes>
      </Shell>
    </BrowserRouter>
  </React.StrictMode>,
)
