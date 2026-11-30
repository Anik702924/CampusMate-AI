import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { ArrowRight, CalendarDays, ClipboardCheck, FileText, MessageSquareText, StickyNote } from 'lucide-react'
import { Card, EmptyState, PageHeader } from '../components/UI'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return 'Good morning'
  if (hour >= 12 && hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function Dashboard() {
  const { currentUser } = useOutletContext<{ currentUser: { name: string } | null }>()
  const [greeting, setGreeting] = useState(getGreeting)

  useEffect(() => {
    const intervalId = window.setInterval(() => setGreeting(getGreeting()), 60_000)
    return () => window.clearInterval(intervalId)
  }, [])

  return (
    <div>
      <PageHeader title={`${greeting}, ${currentUser?.name || 'Student'}`} description="Here is the current state of your academic workspace." />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-bold text-[#26324a]">Today's study plan</h2><Link to="/planner" className="text-sm font-semibold text-[#3158c7]">Open planner</Link></div>
            <EmptyState title="No study tasks for today" description="Create a study plan to add daily tasks and prioritize your preparation." action={<Link to="/planner" className="text-sm font-semibold text-[#3158c7]">Create study plan</Link>} />
          </Card>
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-bold text-[#26324a]">Upcoming work</h2><Link to="/assignments" className="text-sm font-semibold text-[#3158c7]">View all</Link></div>
            <EmptyState title="Nothing upcoming" description="Assignments and examination deadlines will appear here once added." />
          </Card>
        </div>
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="mb-4 font-bold text-[#26324a]">Quick actions</h2>
            <div className="grid grid-cols-2 gap-2">
              {[
                { to: '/assistant', label: 'Ask AI', icon: MessageSquareText },
                { to: '/summarizer', label: 'Summarize', icon: FileText },
                { to: '/quizzes', label: 'Make quiz', icon: ClipboardCheck },
                { to: '/notes', label: 'Add note', icon: StickyNote },
              ].map(({ to, label, icon: Icon }) => (
                <Link key={to} to={to} className="flex min-h-24 flex-col justify-between rounded-md border border-[#e4e8ef] p-3 text-sm font-semibold text-[#526078] hover:border-[#bbc8e5] hover:bg-[#fafbfe]">
                  <Icon className="h-5 w-5 text-[#3158c7]" />{label}<ArrowRight className="h-3.5 w-3.5 self-end" />
                </Link>
              ))}
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="mb-4 font-bold text-[#26324a]">Weekly progress</h2>
            <div className="flex h-32 items-center justify-center rounded-md border border-dashed border-[#dfe5ef] bg-[#fafbfc] text-sm text-[#718096]">No activity recorded</div>
          </Card>
          <Card className="p-5">
            <Link to="/calendar" className="flex items-center gap-3"><CalendarDays className="h-5 w-5 text-[#3158c7]" /><div><p className="text-sm font-semibold text-[#26324a]">Calendar</p><p className="text-xs text-[#718096]">Review your study schedule</p></div></Link>
          </Card>
        </div>
      </div>
    </div>
  )
}
