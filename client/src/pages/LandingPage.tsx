import { Link } from 'react-router-dom'
import { ArrowRight, BookOpenCheck, CalendarRange, MessageSquareText, NotebookTabs, ShieldCheck } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f9fafc]">
      <header className="border-b border-[#e8ecf3] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
          <Link to="/" className="flex items-center gap-2 font-bold text-[#1b2942]">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#3158c7] text-sm text-white">C</div>
            CampusMate <span className="text-[#3158c7]">AI</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/login" className="rounded-md px-4 py-2 text-sm font-semibold text-[#526078] hover:bg-[#f3f5f8]">Log in</Link>
            <Link to="/signup" className="rounded-md bg-[#3158c7] px-4 py-2 text-sm font-semibold text-white hover:bg-[#274ba9]">Get started</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-[1.05fr_.95fr] md:py-24">
          <div>
            <div className="mb-5 inline-flex rounded-full border border-[#dfe6f5] bg-[#f3f6fd] px-3 py-1 text-xs font-semibold text-[#3158c7]">Academic productivity, simplified</div>
            <h1 className="max-w-2xl text-4xl font-bold leading-[1.12] tracking-tight text-[#18243a] md:text-6xl">Your personal academic workspace.</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-[#66758b]">Study with AI, organize assignments, build revision plans, and track your progress in one focused platform.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup" className="inline-flex h-11 items-center gap-2 rounded-md bg-[#3158c7] px-5 text-sm font-semibold text-white hover:bg-[#274ba9]">Create free account <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/login" className="inline-flex h-11 items-center rounded-md border border-[#dfe5ef] bg-white px-5 text-sm font-semibold text-[#26324a] hover:bg-[#f7f9fc]">View demo workspace</Link>
            </div>
          </div>
          <div className="rounded-lg border border-[#dde4ef] bg-white p-3 shadow-[0_18px_50px_rgba(31,48,78,.08)]">
            <div className="rounded-md border border-[#edf0f5] bg-[#f8fafc] p-5">
              <div className="mb-5 flex items-center justify-between">
                <div><p className="text-xs font-semibold text-[#8a95a7]">TODAY</p><p className="mt-1 font-bold text-[#26324a]">Study overview</p></div>
                <div className="h-8 w-8 rounded-md bg-[#e8eefb]" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Link to="/planner" className="rounded-md border border-[#e5eaf2] bg-white p-4 transition hover:border-[#bbc8e5] hover:bg-[#fafbfe]">
                  <CalendarRange className="h-5 w-5 text-[#3158c7]" /><p className="mt-4 text-sm font-semibold text-[#26324a]">Study planner</p><p className="mt-1 text-xs text-[#8390a4]">Turn goals into a daily schedule</p>
                </Link>
                <Link to="/assistant" className="rounded-md border border-[#e5eaf2] bg-white p-4 transition hover:border-[#bbc8e5] hover:bg-[#fafbfe]">
                  <MessageSquareText className="h-5 w-5 text-[#3158c7]" /><p className="mt-4 text-sm font-semibold text-[#26324a]">AI assistant</p><p className="mt-1 text-xs text-[#8390a4]">Ask and understand faster</p>
                </Link>
                <Link to="/summarizer" className="rounded-md border border-[#e5eaf2] bg-white p-4 transition hover:border-[#bbc8e5] hover:bg-[#fafbfe]">
                  <NotebookTabs className="h-5 w-5 text-[#3158c7]" /><p className="mt-4 text-sm font-semibold text-[#26324a]">Smart notes</p><p className="mt-1 text-xs text-[#8390a4]">Summarize PDFs and documents</p>
                </Link>
                <Link to="/quizzes" className="rounded-md border border-[#e5eaf2] bg-white p-4 transition hover:border-[#bbc8e5] hover:bg-[#fafbfe]">
                  <BookOpenCheck className="h-5 w-5 text-[#3158c7]" /><p className="mt-4 text-sm font-semibold text-[#26324a]">Practice quizzes</p><p className="mt-1 text-xs text-[#8390a4]">Test your preparation</p>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#e8ecf3] bg-white">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 md:grid-cols-3">
            {[
              ['Real academic records', 'Assignments, plans, quizzes, and notes stay organized in your account.'],
              ['AI with context', 'Get explanations and summaries grounded in your subjects and uploaded materials.'],
              ['Private by design', 'Student-owned data, protected routes, and secure server-side integrations.'],
            ].map(([title, text]) => (
              <div key={title} className="flex gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#3158c7]" /><div><h3 className="font-semibold text-[#26324a]">{title}</h3><p className="mt-1 text-sm leading-6 text-[#718096]">{text}</p></div></div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
