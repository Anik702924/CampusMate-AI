import { useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Pin, Plus, Search, Send, Trash2, Upload, X } from 'lucide-react'
import { Button, Card, EmptyState, Input, LoadingState, PageHeader, Textarea } from '../components/UI'
import { api } from '../services/api'

type StoredDocument = { _id: string; name: string; createdAt?: string }
type SummaryResult = { summary?: string; keyTopics?: string[]; revisionNotes?: string; questions?: string[] }
type SummaryMode = 'short' | 'detailed' | 'topics' | 'revision' | 'questions'
type QuizData = { _id: string; topic: string; subject: string; questions: Array<{ question: string; options: string[] }> }
type QuizReview = { correctIndex: number; explanation: string; selectedIndex: number }[]
type QuizAttemptRecord = { _id: string; score: number; total: number; createdAt: string; quiz: { subject: string; topic: string; difficulty: string } | null }
type StudyTaskData = { _id: string; title: string; subject: string; date: string; durationMinutes: number; priority: string; completed: boolean }
type StudyPlanRecord = { _id: string; title: string }
type StoredNote = { _id: string; title: string; content: string; subject: string; tags: string[]; pinned: boolean; createdAt: string }
type AssignmentRecord = { _id: string; title: string; subject: string; description: string; deadline: string; priority: 'low' | 'medium' | 'high'; completed: boolean }
type AcademicProgressData = {
  weeklyStudyHours: number
  completedAssignments: number
  totalAssignments: number
  quizAveragePercent: number | null
  quizAttempts: number
  studyStreakDays: number
  completedStudyTasks: number
  totalStudyTasks: number
  subjects: Array<{ subject: string; completedTasks: number; totalTasks: number; completionPercent: number }>
}
type CalendarEvent = {
  id: string
  type: 'assignment' | 'study-task'
  title: string
  subject: string
  date: string
  completed: boolean
  priority: string
  durationMinutes?: number
}
type CareerPlan = {
  overview: string
  roles: Array<{ title: string; matchReason: string }>
  skillsToDevelop: Array<{ skill: string; reason: string }>
  roadmap: Array<{ phase: string; duration: string; actions: string[] }>
}
type ProfileData = { id: string; name: string; email: string; role: 'student' | 'admin' }
type AdminUsage = { users: number; assignments: number; quizAttempts: number; notices: number }
type AdminUser = { _id: string; name: string; email: string; role: 'student' | 'admin'; createdAt: string }
type AdminNotice = { _id: string; title: string; body: string; createdAt: string }

function Page({ title, description, action, children }: { title: string; description: string; action?: React.ReactNode; children: React.ReactNode }) {
  return <div><PageHeader title={title} description={description} action={action} />{children}</div>
}

function Assistant() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([])
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [subject, setSubject] = useState('Computer Science')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const send = async () => {
    const question = message.trim()
    if (!question || loading) return

    setMessage('')
    setError('')
    setLoading(true)
    setMessages(items => [...items, { role: 'user', content: question }])

    try {
      const result = await api<{ conversationId: string; reply: string }>('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ ...(conversationId ? { conversationId } : {}), subject, message: question }),
      })
      setConversationId(result.conversationId)
      setMessages(items => [...items, { role: 'assistant', content: result.reply }])
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not get an answer. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <PageHeader title="AI Study Assistant" description="Ask questions and explain difficult topics." />
      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        <Card className="h-fit p-3">
          <Button className="w-full" onClick={() => { setMessages([]); setConversationId(null); setError('') }}><Plus className="h-4 w-4" />New conversation</Button>
          {messages.length === 0 ? <p className="px-2 py-4 text-sm text-[#718096]">No conversations yet</p> : <p className="mt-3 px-2 text-sm font-semibold text-[#526078]">Current conversation</p>}
        </Card>
        <Card className="flex min-h-[520px] flex-col">
          <div className="flex-1 space-y-3 p-5">
            {messages.length === 0 ? <div className="mx-auto max-w-lg pt-24 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-[#edf2ff] text-lg font-bold text-[#3158c7]">AI</div><h2 className="mt-4 font-bold text-[#26324a]">What would you like to learn?</h2><p className="mt-2 text-sm text-[#718096]">Choose a subject and ask a specific academic question.</p></div> : messages.map((item, index) => (
              <div key={`${item.role}-${index}`} className={`max-w-[85%] whitespace-pre-wrap rounded-md px-4 py-3 text-sm text-[#26324a] ${item.role === 'user' ? 'ml-auto bg-[#edf2ff]' : 'mr-auto bg-[#f3f5f8]'}`}>
                {item.content}
              </div>
            ))}
            {loading && <div role="status" className="mr-auto rounded-md bg-[#f3f5f8] px-4 py-3 text-sm text-[#718096]">Thinking...</div>}
            {error && <div role="alert" className="rounded-md border border-[#f0caca] bg-[#fff7f7] px-4 py-3 text-sm text-[#a43636]">{error}</div>}
          </div>
          <div className="border-t border-[#edf0f5] p-4">
            <div className="mb-3 flex gap-2 overflow-x-auto"><select value={subject} onChange={event => setSubject(event.target.value)} className="h-9 rounded-md border border-[#dfe5ef] bg-white px-3 text-sm"><option>Computer Science</option><option>Mathematics</option><option>Physics</option><option>Chemistry</option><option>Electronics</option><option>Other</option></select></div>
            <div className="flex gap-2"><Textarea value={message} onChange={e => setMessage(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send() } }} placeholder="Ask a question..." className="h-11 resize-none" /><Button onClick={() => void send()} aria-label="Send message" disabled={loading || !message.trim()}><Send className="h-4 w-4" /></Button></div>
          </div>
        </Card>
      </div>
    </div>
  )
}

function Summarizer() {
  const [documents, setDocuments] = useState<StoredDocument[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [summary, setSummary] = useState<SummaryResult | null>(null)
  const [mode, setMode] = useState<SummaryMode>('detailed')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api<StoredDocument[]>('/documents')
      .then(items => setDocuments(items))
      .catch(error => setError(error instanceof Error ? error.message : 'Could not load documents'))
  }, [])

  const uploadDocument = async (file?: File) => {
    if (!file) return
    setError('')
    setNotice('')
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const uploaded = await api<{ id: string; name: string }>('/documents/upload', { method: 'POST', body: formData })
      const document = { _id: uploaded.id, name: uploaded.name }
      setDocuments(items => [document, ...items])
      setSelectedId(uploaded.id)
      setSummary(null)
      setAnswer('')
      setNotice('PDF uploaded and text extracted.')
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Could not upload this PDF')
    } finally {
      setLoading(false)
    }
  }

  const generateSummary = async (selectedMode: SummaryMode) => {
    if (!selectedId) {
      setError('Upload or select a PDF first.')
      return
    }
    setMode(selectedMode)
    setError('')
    setNotice('')
    setLoading(true)
    try {
      const result = await api<SummaryResult>(`/documents/${selectedId}/summarize`, {
        method: 'POST',
        body: JSON.stringify({ mode: selectedMode }),
      })
      setSummary(result)
    } catch (summaryError) {
      setError(summaryError instanceof Error ? summaryError.message : 'Could not summarize this document')
    } finally {
      setLoading(false)
    }
  }

  const askDocument = async () => {
    if (!selectedId || !question.trim()) return
    setError('')
    setAnswer('')
    setLoading(true)
    try {
      const result = await api<{ answer: string }>(`/documents/${selectedId}/ask`, {
        method: 'POST',
        body: JSON.stringify({ question: question.trim() }),
      })
      setAnswer(result.answer)
    } catch (questionError) {
      setError(questionError instanceof Error ? questionError.message : 'Could not answer from this document')
    } finally {
      setLoading(false)
    }
  }

  const saveSummary = async () => {
    if (!summary) return
    const document = documents.find(item => item._id === selectedId)
    const content = [
      summary.summary && `Summary\n${summary.summary}`,
      summary.keyTopics?.length && `Key topics\n${summary.keyTopics.map(topic => `- ${topic}`).join('\n')}`,
      summary.revisionNotes && `Revision notes\n${summary.revisionNotes}`,
      summary.questions?.length && `Practice questions\n${summary.questions.map(item => `- ${item}`).join('\n')}`,
    ].filter(Boolean).join('\n\n')
    setError('')
    setNotice('')
    setLoading(true)
    try {
      await api('/notes', {
        method: 'POST',
        body: JSON.stringify({ title: `${document?.name ?? 'Document'} — ${mode} summary`, content, subject: 'Other', tags: ['AI generated'] }),
      })
      setNotice('Summary saved to your Notes Library.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save this summary')
    } finally {
      setLoading(false)
    }
  }

  const selectedDocument = documents.find(item => item._id === selectedId)
  const modes: Array<{ key: SummaryMode; label: string }> = [
    { key: 'short', label: 'Short summary' },
    { key: 'detailed', label: 'Detailed summary' },
    { key: 'topics', label: 'Key topics' },
    { key: 'revision', label: 'Revision notes' },
    { key: 'questions', label: 'Exam questions' },
  ]

  return <Page title="Notes & PDF Summarizer" description="Upload a PDF, summarize it, and save the result to your notes." action={
    <label className={`inline-flex h-10 items-center gap-2 rounded-md bg-[#3158c7] px-4 text-sm font-semibold text-white ${loading ? 'cursor-wait opacity-60' : 'cursor-pointer hover:bg-[#274ba9]'}`}>
      <Upload className="h-4 w-4" />Upload PDF
      <input type="file" accept="application/pdf,.pdf" className="hidden" disabled={loading} onChange={event => {
        const file = event.target.files?.[0]
        event.target.value = ''
        void uploadDocument(file)
      }} />
    </label>
  }>
    <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
      <Card className="p-4">
        <h2 className="mb-3 font-bold text-[#26324a]">Documents</h2>
        {documents.length === 0
          ? <EmptyState title="No documents" description="Upload a PDF to begin." />
          : <div className="space-y-2">{documents.map(document => (
            <button key={document._id} onClick={() => { setSelectedId(document._id); setSummary(null); setAnswer(''); setNotice('') }} className={`w-full rounded-md border p-3 text-left text-sm ${selectedId === document._id ? 'border-[#9db1e5] bg-[#f3f6fd]' : 'border-[#e2e7ef] hover:bg-[#fafbfc]'}`}>
              <span className="block truncate font-semibold text-[#34425a]">{document.name}</span>
            </button>
          ))}</div>}
      </Card>
      <Card className="p-5">
        {selectedDocument ? <p className="mb-4 truncate text-sm font-semibold text-[#526078]">Selected: {selectedDocument.name}</p> : <p className="mb-4 text-sm text-[#718096]">Select a document to generate study material.</p>}
        <div className="flex flex-wrap gap-2">
          {modes.map(item => <Button key={item.key} variant={mode === item.key ? 'primary' : 'secondary'} disabled={loading || !selectedId} onClick={() => void generateSummary(item.key)}>{item.label}</Button>)}
        </div>
        {error && <p role="alert" className="mt-4 rounded-md border border-[#f0caca] bg-[#fff7f7] p-3 text-sm text-[#a43636]">{error}</p>}
        {notice && <p role="status" className="mt-4 rounded-md border border-[#c9dfce] bg-[#f3faf4] p-3 text-sm text-[#39704a]">{notice}</p>}
        {loading && <p role="status" className="mt-4 text-sm text-[#718096]">Working on your document...</p>}
        {summary && <div className="mt-5 space-y-4">
          {summary.summary && <section><h3 className="font-bold text-[#26324a]">Summary</h3><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#526078]">{summary.summary}</p></section>}
          {summary.keyTopics && summary.keyTopics.length > 0 && <section><h3 className="font-bold text-[#26324a]">Key topics</h3><ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-[#526078]">{summary.keyTopics.map((topic, index) => <li key={`${topic}-${index}`}>{topic}</li>)}</ul></section>}
          {summary.revisionNotes && <section><h3 className="font-bold text-[#26324a]">Revision notes</h3><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#526078]">{summary.revisionNotes}</p></section>}
          {summary.questions && summary.questions.length > 0 && <section><h3 className="font-bold text-[#26324a]">Practice questions</h3><ol className="mt-1 list-decimal space-y-1 pl-5 text-sm text-[#526078]">{summary.questions.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ol></section>}
          <Button variant="secondary" disabled={loading} onClick={() => void saveSummary()}>Save to Notes Library</Button>
        </div>}
        <div className="mt-6 border-t border-[#edf0f5] pt-5">
          <h3 className="mb-2 font-semibold text-[#26324a]">Ask about this PDF</h3>
          <div className="flex gap-2"><Input value={question} onChange={event => setQuestion(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') void askDocument() }} placeholder="Ask a question based on the document" disabled={!selectedId || loading} /><Button variant="secondary" disabled={!selectedId || loading || !question.trim()} onClick={() => void askDocument()}>Ask</Button></div>
          {answer && <p className="mt-3 whitespace-pre-wrap rounded-md bg-[#f3f5f8] p-3 text-sm leading-6 text-[#526078]">{answer}</p>}
        </div>
      </Card>
    </div>
  </Page>
}

function Notes() {
  const [search, setSearch] = useState('')
  const [notes, setNotes] = useState<StoredNote[]>([])
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const loadNotes = () => api<{ items: StoredNote[] }>('/notes')
    .then(result => setNotes(result.items))
    .catch(loadError => setError(loadError instanceof Error ? loadError.message : 'Could not load notes'))

  useEffect(() => { void loadNotes() }, [])

  const saveNote = async () => {
    if (!title.trim()) {
      setError('Enter a title for this note.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const note = await api<StoredNote>('/notes', {
        method: 'POST',
        body: JSON.stringify({ title: title.trim(), content, subject: 'Other' }),
      })
      setNotes(items => [note, ...items])
      setTitle('')
      setContent('')
      setEditing(false)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save this note')
    } finally {
      setLoading(false)
    }
  }

  const togglePin = async (note: StoredNote) => {
    try {
      const updated = await api<StoredNote>(`/notes/${note._id}`, { method: 'PATCH', body: JSON.stringify({ pinned: !note.pinned }) })
      setNotes(items => items.map(item => item._id === updated._id ? updated : item))
    } catch (pinError) {
      setError(pinError instanceof Error ? pinError.message : 'Could not update this note')
    }
  }

  const deleteNote = async (note: StoredNote) => {
    try {
      await api(`/notes/${note._id}`, { method: 'DELETE' })
      setNotes(items => items.filter(item => item._id !== note._id))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete this note')
    }
  }

  const filteredNotes = notes.filter(note => `${note.title} ${note.content} ${note.tags.join(' ')}`.toLowerCase().includes(search.toLowerCase()))

  return <Page title="Notes Library" description="Create, organize, search, and manage study notes." action={<Button onClick={() => { setEditing(value => !value); setError('') }}><Plus className="h-4 w-4" />New note</Button>}>
    <div className="mb-4 flex flex-wrap gap-3">
      <div className="flex max-w-md flex-1 items-center gap-2 rounded-md border border-[#dfe5ef] bg-white px-3"><Search className="h-4 w-4 text-[#94a0b2]" /><Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search notes" className="border-0 px-0 focus:ring-0" /></div>
    </div>
    {error && <p role="alert" className="mb-4 rounded-md border border-[#f0caca] bg-[#fff7f7] p-3 text-sm text-[#a43636]">{error}</p>}
    {editing && <Card className="mb-5 space-y-3 p-4">
      <Input value={title} onChange={event => setTitle(event.target.value)} placeholder="Note title" />
      <Textarea value={content} onChange={event => setContent(event.target.value)} placeholder="Write your notes..." className="min-h-32" />
      <div className="flex gap-2"><Button onClick={() => void saveNote()} disabled={loading}>{loading ? 'Saving...' : 'Save note'}</Button><Button variant="secondary" onClick={() => setEditing(false)}><X className="h-4 w-4" />Cancel</Button></div>
    </Card>}
    {filteredNotes.length === 0
      ? <EmptyState title={notes.length === 0 ? 'No notes yet' : 'No notes found'} description={search ? `No notes match "${search}".` : 'Create a note or save AI-generated revision materials from a PDF.'} />
      : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filteredNotes.map(note => <Card key={note._id} className="p-4">
        <div className="flex items-start justify-between gap-2"><div><h2 className="font-bold text-[#26324a]">{note.title}</h2><p className="mt-1 text-xs text-[#8a95a7]">{note.subject} · {new Date(note.createdAt).toLocaleDateString()}</p></div><div className="flex gap-1">
          <Button variant="ghost" className="h-8 w-8 px-0" aria-label={note.pinned ? 'Unpin note' : 'Pin note'} onClick={() => void togglePin(note)}><Pin className={`h-4 w-4 ${note.pinned ? 'text-[#3158c7]' : ''}`} /></Button>
          <Button variant="ghost" className="h-8 w-8 px-0" aria-label="Delete note" onClick={() => void deleteNote(note)}><Trash2 className="h-4 w-4 text-[#a43636]" /></Button>
        </div></div>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#526078]">{note.content}</p>
        {note.tags.length > 0 && <div className="mt-3 flex flex-wrap gap-1">{note.tags.map(tag => <span key={tag} className="rounded bg-[#f1f3f7] px-2 py-1 text-xs text-[#66758b]">{tag}</span>)}</div>}
      </Card>)}</div>}
  </Page>
}

function Quizzes() {
  const [topic, setTopic] = useState('')
  const [subject, setSubject] = useState('Computer Science')
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium')
  const [count, setCount] = useState(10)
  const [quiz, setQuiz] = useState<QuizData | null>(null)
  const [answers, setAnswers] = useState<number[]>([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [review, setReview] = useState<QuizReview | null>(null)
  const [score, setScore] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const generateQuiz = async () => {
    if (!topic.trim()) {
      setError('Enter a topic before generating a quiz.')
      return
    }
    setError('')
    setLoading(true)
    setReview(null)
    try {
      const generatedQuiz = await api<QuizData>('/ai/quiz', {
        method: 'POST',
        body: JSON.stringify({ subject, topic: topic.trim(), difficulty, count }),
      })
      setQuiz(generatedQuiz)
      setAnswers(Array.from({ length: generatedQuiz.questions.length }, () => -1))
      setQuestionIndex(0)
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : 'Could not generate this quiz')
    } finally {
      setLoading(false)
    }
  }

  const submitQuiz = async () => {
    if (!quiz || answers.some(answer => answer < 0)) return
    setError('')
    setLoading(true)
    try {
      const result = await api<{ score: number; review: QuizReview }>(`/quizzes/${quiz._id}/attempt`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      })
      setScore(result.score)
      setReview(result.review)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Could not submit this quiz')
    } finally {
      setLoading(false)
    }
  }

  const currentQuestion = quiz?.questions[questionIndex]
  return <Page title="AI Quiz Generator" description="Generate and take practice questions by subject and topic." action={<Button onClick={() => void generateQuiz()} disabled={loading}><Plus className="h-4 w-4" />{loading ? 'Working...' : 'Generate quiz'}</Button>}>
    <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
      <Card className="h-fit p-5">
        <label className="mb-1.5 block text-sm font-semibold">Subject</label>
        <select value={subject} onChange={event => setSubject(event.target.value)} className="mb-4 h-10 w-full rounded-md border border-[#dfe5ef] bg-white px-3 text-sm"><option>Computer Science</option><option>Mathematics</option><option>Physics</option><option>Chemistry</option><option>Electronics</option><option>Other</option></select>
        <label className="mb-1.5 block text-sm font-semibold">Topic</label>
        <Input value={topic} onChange={event => setTopic(event.target.value)} placeholder="e.g. Operating systems" />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div><label className="mb-1.5 block text-sm font-semibold">Questions</label><select value={count} onChange={event => setCount(Number(event.target.value))} className="h-10 w-full rounded-md border border-[#dfe5ef] px-3 text-sm"><option value={5}>5</option><option value={10}>10</option><option value={15}>15</option><option value={20}>20</option></select></div>
          <div><label className="mb-1.5 block text-sm font-semibold">Difficulty</label><select value={difficulty} onChange={event => setDifficulty(event.target.value as typeof difficulty)} className="h-10 w-full rounded-md border border-[#dfe5ef] px-3 text-sm"><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
        </div>
        <Button className="mt-4 w-full" onClick={() => void generateQuiz()} disabled={loading}><Plus className="h-4 w-4" />{loading ? 'Generating...' : 'Generate quiz'}</Button>
      </Card>
      <Card className="p-5">
        {error && <p role="alert" className="mb-4 rounded-md border border-[#f0caca] bg-[#fff7f7] p-3 text-sm text-[#a43636]">{error}</p>}
        {!quiz && <EmptyState title="Configure a quiz" description="Choose a subject, topic, question count, and difficulty to generate a quiz." />}
        {quiz && review && <div>
          <div className="mb-5 rounded-md bg-[#f3f6fd] p-4"><h2 className="font-bold text-[#26324a]">{quiz.topic}</h2><p className="mt-1 text-sm text-[#526078]">Score: {score} / {quiz.questions.length}</p></div>
          <div className="space-y-4">{quiz.questions.map((question, index) => (
            <section key={`${quiz._id}-${index}`} className="rounded-md border border-[#e2e7ef] p-4">
              <p className="font-semibold text-[#26324a]">{index + 1}. {question.question}</p>
              <ul className="mt-2 space-y-1 text-sm text-[#526078]">{question.options.map((option, optionIndex) => (
                <li key={`${option}-${optionIndex}`} className={optionIndex === review[index]?.correctIndex ? 'font-semibold text-[#287346]' : optionIndex === review[index]?.selectedIndex ? 'text-[#a43636]' : ''}>{optionIndex + 1}. {option}{optionIndex === review[index]?.correctIndex ? ' — Correct answer' : ''}</li>
              ))}</ul>
              {review[index]?.explanation && <p className="mt-2 text-sm text-[#718096]">{review[index].explanation}</p>}
            </section>
          ))}</div>
        </div>}
        {quiz && !review && currentQuestion && <div>
          <div className="mb-5 flex items-center justify-between"><div><p className="text-sm font-semibold text-[#526078]">{quiz.subject} · {quiz.topic}</p><p className="mt-1 text-xs text-[#8a95a7]">Question {questionIndex + 1} of {quiz.questions.length}</p></div><Button variant="secondary" onClick={() => { setQuiz(null); setReview(null); setAnswers([]) }}>New quiz</Button></div>
          <div className="rounded-md border border-[#e2e7ef] p-5">
            <h2 className="text-lg font-bold text-[#26324a]">{currentQuestion.question}</h2>
            <div className="mt-4 space-y-2">{currentQuestion.options.map((option, optionIndex) => <button key={`${option}-${optionIndex}`} onClick={() => setAnswers(items => items.map((answer, index) => index === questionIndex ? optionIndex : answer))} className={`w-full rounded-md border p-3 text-left text-sm ${answers[questionIndex] === optionIndex ? 'border-[#9db1e5] bg-[#f3f6fd] text-[#26324a]' : 'border-[#e2e7ef] text-[#526078] hover:bg-[#fafbfc]'}`}>{option}</button>)}</div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <Button variant="secondary" disabled={questionIndex === 0} onClick={() => setQuestionIndex(index => index - 1)}><ChevronLeft className="h-4 w-4" />Previous</Button>
            <span className="text-sm text-[#718096]">{answers.filter(answer => answer >= 0).length} answered</span>
            {questionIndex < quiz.questions.length - 1
              ? <Button onClick={() => setQuestionIndex(index => index + 1)}>Next<ChevronRight className="h-4 w-4" /></Button>
              : <Button onClick={() => void submitQuiz()} disabled={loading || answers.some(answer => answer < 0)}><Check className="h-4 w-4" />Submit quiz</Button>}
          </div>
          {loading && <p role="status" className="mt-3 text-sm text-[#718096]">Submitting your answers...</p>}
        </div>}
      </Card>
    </div>
  </Page>
}

function QuizHistory() {
  const [attempts, setAttempts] = useState<QuizAttemptRecord[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    api<QuizAttemptRecord[]>('/quiz-history')
      .then(setAttempts)
      .catch(loadError => setError(loadError instanceof Error ? loadError.message : 'Could not load quiz history'))
  }, [])

  return <Page title="Quiz History" description="Review completed attempts and scores." action={<Link to="/quizzes" className="inline-flex h-10 items-center rounded-md border border-[#dfe5ef] bg-white px-4 text-sm font-semibold text-[#26324a]">Create quiz</Link>}>
    {error && <p role="alert" className="mb-4 rounded-md border border-[#f0caca] bg-[#fff7f7] p-3 text-sm text-[#a43636]">{error}</p>}
    <Card className="p-5">{attempts.length === 0
      ? <EmptyState title="No quiz attempts" description="Completed quizzes will appear here with your saved scores." />
      : <div className="divide-y divide-[#edf0f5]">{attempts.map(attempt => <div key={attempt._id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
        <div><h2 className="font-semibold text-[#26324a]">{attempt.quiz?.topic ?? 'Quiz'}</h2><p className="mt-1 text-sm text-[#718096]">{attempt.quiz?.subject ?? 'Subject'} · {attempt.quiz?.difficulty ?? 'Difficulty'} · {new Date(attempt.createdAt).toLocaleString()}</p></div>
        <p className="text-sm font-bold text-[#3158c7]">{attempt.score} / {attempt.total}</p>
      </div>)}</div>}
    </Card>
  </Page>
}

function Planner() {
  const [subject, setSubject] = useState('Computer Science')
  const [topicsText, setTopicsText] = useState('')
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium')
  const [preparationLevel, setPreparationLevel] = useState<'Not started' | 'Beginner' | 'Intermediate' | 'Advanced'>('Beginner')
  const [dailyHours, setDailyHours] = useState('2')
  const [examDate, setExamDate] = useState('')
  const [tasks, setTasks] = useState<StudyTaskData[]>([])
  const [planTitle, setPlanTitle] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const loadLatestPlan = async () => {
      try {
        const result = await api<{ items: StudyPlanRecord[] }>('/study-plans')
        const latestPlan = result.items[0]
        if (!latestPlan) return
        const saved = await api<{ plan: StudyPlanRecord; tasks: StudyTaskData[] }>(`/study-plans/${latestPlan._id}/tasks`)
        setPlanTitle(saved.plan.title)
        setTasks(saved.tasks)
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Could not load your study plan')
      }
    }
    void loadLatestPlan()
  }, [])

  const generatePlan = async () => {
    const topics = topicsText.split(/\r?\n/).map(topic => topic.trim()).filter(Boolean)
    if (topics.length === 0 || !examDate || Number(dailyHours) <= 0) {
      setError('Add at least one topic, a future exam date, and your available daily hours.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const result = await api<{ plan: { title: string }; tasks: StudyTaskData[] }>('/ai/study-plan', {
        method: 'POST',
        body: JSON.stringify({
          topics: topics.map(topic => ({ subject, topic, difficulty, preparationLevel })),
          examDate,
          dailyHours: Number(dailyHours),
        }),
      })
      setPlanTitle(result.plan.title)
      setTasks(result.tasks)
    } catch (planError) {
      setError(planError instanceof Error ? planError.message : 'Could not generate the study plan')
    } finally {
      setLoading(false)
    }
  }

  const toggleTask = async (task: StudyTaskData) => {
    setError('')
    try {
      const updated = await api<StudyTaskData>(`/study-tasks/${task._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !task.completed }),
      })
      setTasks(items => items.map(item => item._id === updated._id ? updated : item))
    } catch (taskError) {
      setError(taskError instanceof Error ? taskError.message : 'Could not update this task')
    }
  }

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minimumExamDate = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`

  return <Page title="Smart Study Planner" description="Build a realistic schedule around your topics, exam date, and daily availability." action={<Button onClick={() => void generatePlan()} disabled={loading}><Plus className="h-4 w-4" />{loading ? 'Planning...' : 'Generate plan'}</Button>}>
    <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
      <Card className="h-fit p-5">
        <label className="mb-1.5 block text-sm font-semibold">Subject</label>
        <select value={subject} onChange={event => setSubject(event.target.value)} className="mb-4 h-10 w-full rounded-md border border-[#dfe5ef] bg-white px-3 text-sm"><option>Computer Science</option><option>Mathematics</option><option>Physics</option><option>Chemistry</option><option>Electronics</option><option>Other</option></select>
        <label className="mb-1.5 block text-sm font-semibold">Chapters or topics</label>
        <Textarea value={topicsText} onChange={event => setTopicsText(event.target.value)} placeholder={'One topic per line, for example:\nData structures\nOperating systems'} className="mb-4 min-h-28" />
        <div className="grid grid-cols-2 gap-3">
          <div><label className="mb-1.5 block text-sm font-semibold">Difficulty</label><select value={difficulty} onChange={event => setDifficulty(event.target.value as typeof difficulty)} className="h-10 w-full rounded-md border border-[#dfe5ef] px-3 text-sm"><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
          <div><label className="mb-1.5 block text-sm font-semibold">Preparation</label><select value={preparationLevel} onChange={event => setPreparationLevel(event.target.value as typeof preparationLevel)} className="h-10 w-full rounded-md border border-[#dfe5ef] px-3 text-sm"><option>Not started</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>
        </div>
        <label className="mt-4 mb-1.5 block text-sm font-semibold">Daily available study hours</label>
        <Input type="number" min="0.25" max="24" step="0.25" value={dailyHours} onChange={event => setDailyHours(event.target.value)} />
        <label className="mt-4 mb-1.5 block text-sm font-semibold">Examination date</label>
        <Input type="date" min={minimumExamDate} value={examDate} onChange={event => setExamDate(event.target.value)} />
        <Button className="mt-4 w-full" onClick={() => void generatePlan()} disabled={loading}><Plus className="h-4 w-4" />{loading ? 'Generating...' : 'Generate study plan'}</Button>
      </Card>
      <Card className="p-5">
        {error && <p role="alert" className="mb-4 rounded-md border border-[#f0caca] bg-[#fff7f7] p-3 text-sm text-[#a43636]">{error}</p>}
        {loading && <p role="status" className="mb-4 text-sm text-[#718096]">Creating a schedule within your daily time limit...</p>}
        {tasks.length === 0
          ? <EmptyState title="No study plan yet" description="Enter your topics, preparation level, available hours, and exam date to generate a schedule." />
          : <div>
            <div className="mb-4"><h2 className="font-bold text-[#26324a]">{planTitle}</h2><p className="mt-1 text-sm text-[#718096]">Generated {tasks.length} study tasks · Daily limit {dailyHours} hours</p></div>
            <div className="space-y-2">{tasks.slice().sort((a, b) => a.date.localeCompare(b.date)).map(task => (
              <button key={task._id} onClick={() => void toggleTask(task)} className={`flex w-full items-center gap-3 rounded-md border p-3 text-left ${task.completed ? 'border-[#c9dfce] bg-[#f7fbf8]' : 'border-[#e2e7ef] hover:bg-[#fafbfc]'}`}>
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${task.completed ? 'border-[#388453] bg-[#388453] text-white' : 'border-[#c6ceda]'}`}>{task.completed && <Check className="h-3 w-3" />}</span>
                <span className="min-w-0 flex-1"><span className={`block text-sm font-semibold ${task.completed ? 'text-[#718096] line-through' : 'text-[#34425a]'}`}>{task.title}</span><span className="mt-1 block text-xs text-[#8390a4]">{task.subject} · {new Date(task.date).toLocaleDateString()} · {task.durationMinutes} min · {task.priority} priority</span></span>
              </button>
            ))}</div>
          </div>}
      </Card>
    </div>
  </Page>
}

function toLocalDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function Calendar() {
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selectedDate, setSelectedDate] = useState(() => toLocalDateKey(new Date()))
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [updatingTaskId, setUpdatingTaskId] = useState('')
  const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setEvents([])
    api<{ events: CalendarEvent[] }>(`/calendar?month=${monthKey}`)
      .then(result => { if (active) setEvents(result.events) })
      .catch(loadError => { if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load calendar events') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [monthKey])

  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1)
  const gridStart = new Date(month.getFullYear(), month.getMonth(), 1 - ((firstDay.getDay() + 6) % 7))
  const visibleDayCount = Math.ceil((((firstDay.getDay() + 6) % 7) + new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()) / 7) * 7
  const days = Array.from({ length: visibleDayCount }, (_, index) => new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index))
  const eventsByDate = events.reduce<Record<string, CalendarEvent[]>>((grouped, event) => {
    if (!grouped[event.date]) grouped[event.date] = []
    grouped[event.date].push(event)
    return grouped
  }, {})
  const selectedEvents = eventsByDate[selectedDate] ?? []
  const selectedDay = new Date(`${selectedDate}T12:00:00`)

  const changeMonth = (amount: number) => {
    const nextMonth = new Date(month.getFullYear(), month.getMonth() + amount, 1)
    setMonth(nextMonth)
    setSelectedDate(toLocalDateKey(nextMonth))
  }

  const toggleStudyTask = async (event: CalendarEvent) => {
    setError('')
    setUpdatingTaskId(event.id)
    try {
      const updated = await api<StudyTaskData>(`/study-tasks/${event.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !event.completed }),
      })
      setEvents(items => items.map(item => item.id === event.id ? { ...item, completed: updated.completed } : item))
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Could not update this study task')
    } finally {
      setUpdatingTaskId('')
    }
  }

  return <Page title="Calendar" description="See examinations, assignments, and study tasks in one timeline.">
    {error && <p role="alert" className="mb-4 rounded-md border border-[#f0caca] bg-[#fff7f7] p-3 text-sm text-[#a43636]">{error}</p>}
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">
      <Card className="p-4 sm:p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button variant="secondary" className="h-9 w-9 px-0" aria-label="Previous month" onClick={() => changeMonth(-1)}><ChevronLeft className="h-4 w-4" /></Button>
            <h2 className="min-w-36 text-center text-lg font-bold text-[#26324a]">{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
            <Button variant="secondary" className="h-9 w-9 px-0" aria-label="Next month" onClick={() => changeMonth(1)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
          <Button variant="secondary" onClick={() => { const today = new Date(); setMonth(new Date(today.getFullYear(), today.getMonth(), 1)); setSelectedDate(toLocalDateKey(today)) }}>Today</Button>
        </div>
        <div className="grid grid-cols-7 border-b border-[#edf0f5] pb-2 text-center text-xs font-semibold text-[#718096]">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => <div key={day}>{day}</div>)}</div>
        <div className="grid grid-cols-7">
          {days.map(day => {
            const dateKey = toLocalDateKey(day)
            const dayEvents = eventsByDate[dateKey] ?? []
            const isCurrentMonth = day.getMonth() === month.getMonth()
            const isToday = dateKey === toLocalDateKey(new Date())
            return <button key={dateKey} type="button" aria-pressed={selectedDate === dateKey} onClick={() => {
              setSelectedDate(dateKey)
              if (!isCurrentMonth) setMonth(new Date(day.getFullYear(), day.getMonth(), 1))
            }} className={`min-h-20 border-b border-r border-[#edf0f5] p-1.5 text-left transition hover:bg-[#f7f9fc] sm:min-h-24 sm:p-2 ${selectedDate === dateKey ? 'bg-[#f3f6fd]' : ''}`}>
              <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm ${isToday ? 'bg-[#3158c7] font-bold text-white' : isCurrentMonth ? 'text-[#34425a]' : 'text-[#b0b8c5]'}`}>{day.getDate()}</span>
              <span className="mt-1 flex flex-col gap-1">
                {dayEvents.slice(0, 2).map(event => <span key={event.id} className={`truncate rounded px-1 py-0.5 text-[10px] ${event.type === 'assignment' ? 'bg-[#fff1e8] text-[#a85220]' : event.completed ? 'bg-[#eef6f0] text-[#477352]' : 'bg-[#edf2ff] text-[#3158c7]'}`}>{event.title}</span>)}
                {dayEvents.length > 2 && <span className="px-1 text-[10px] text-[#718096]">+{dayEvents.length - 2} more</span>}
              </span>
            </button>
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#718096]"><span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-[#fff1e8]" />Assignment</span><span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-[#edf2ff]" />Study task</span></div>
      </Card>
      <Card className="h-fit p-5">
        <h2 className="font-bold text-[#26324a]">{selectedDay.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</h2>
        {loading ? <div className="mt-5"><LoadingState label="Loading events..." /></div> : selectedEvents.length === 0 ? <EmptyState title="Nothing scheduled" description="Assignments and study tasks for this date will appear here." /> : <ul className="mt-4 space-y-3">{selectedEvents.map(event => <li key={`${event.type}-${event.id}`} className={`rounded-md border p-3 ${event.type === 'assignment' ? 'border-[#f2dccd] bg-[#fffaf7]' : 'border-[#dfe6f5] bg-[#fafbff]'}`}>
          <div className="flex items-start justify-between gap-2"><div className="min-w-0"><span className="text-[11px] font-semibold uppercase tracking-wide text-[#718096]">{event.type === 'assignment' ? 'Assignment' : 'Study task'}</span><h3 className={`mt-1 break-words text-sm font-semibold text-[#26324a] ${event.completed ? 'line-through opacity-60' : ''}`}>{event.title}</h3><p className="mt-1 text-xs text-[#718096]">{event.subject}{event.durationMinutes ? ` · ${event.durationMinutes} min` : ''}{event.type === 'assignment' ? ` · ${event.priority} priority` : ''}</p></div>
            {event.type === 'study-task' ? <Button variant="secondary" className="shrink-0 px-2 text-xs" disabled={updatingTaskId === event.id} onClick={() => void toggleStudyTask(event)}>{updatingTaskId === event.id ? 'Saving...' : event.completed ? 'Undo' : 'Complete'}</Button> : <Link to="/assignments" className="shrink-0 text-xs font-semibold text-[#3158c7]">View</Link>}
          </div>
        </li>)}</ul>}
      </Card>
    </div>
  </Page>
}

function Assignments() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'all' | 'pending' | 'completed' | 'overdue'>('all')
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([])
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [deadline, setDeadline] = useState('')
  const [priority, setPriority] = useState<AssignmentRecord['priority']>('medium')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api<{ items: AssignmentRecord[] }>('/assignments')
      .then(result => setAssignments(result.items))
      .catch(loadError => setError(loadError instanceof Error ? loadError.message : 'Could not load assignments'))
  }, [])

  const saveAssignment = async () => {
    if (!title.trim() || !subject.trim() || !deadline) {
      setError('Enter an assignment title, subject, and due date.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const assignment = await api<AssignmentRecord>('/assignments', {
        method: 'POST',
        body: JSON.stringify({ title: title.trim(), subject: subject.trim(), description: description.trim(), deadline, priority }),
      })
      setAssignments(items => [assignment, ...items])
      setTitle('')
      setSubject('')
      setDescription('')
      setDeadline('')
      setPriority('medium')
      setEditing(false)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save this assignment')
    } finally {
      setLoading(false)
    }
  }

  const toggleAssignment = async (assignment: AssignmentRecord) => {
    setError('')
    try {
      const updated = await api<AssignmentRecord>(`/assignments/${assignment._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !assignment.completed }),
      })
      setAssignments(items => items.map(item => item._id === updated._id ? updated : item))
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Could not update this assignment')
    }
  }

  const deleteAssignment = async (assignment: AssignmentRecord) => {
    setError('')
    try {
      await api(`/assignments/${assignment._id}`, { method: 'DELETE' })
      setAssignments(items => items.filter(item => item._id !== assignment._id))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete this assignment')
    }
  }

  const today = new Date()
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = `${assignment.title} ${assignment.subject} ${assignment.description}`.toLowerCase().includes(search.toLowerCase())
    const overdue = !assignment.completed && assignment.deadline.slice(0, 10) < todayKey
    const matchesStatus = status === 'all'
      || (status === 'pending' && !assignment.completed && !overdue)
      || (status === 'completed' && assignment.completed)
      || (status === 'overdue' && overdue)
    return matchesSearch && matchesStatus
  })

  return <Page title="Assignments" description="Manage deadlines, priorities, and completion status." action={<Button onClick={() => { setEditing(value => !value); setError('') }}><Plus className="h-4 w-4" />Add assignment</Button>}>
    <div className="mb-4 flex flex-wrap gap-2">
      <div className="flex items-center gap-2 rounded-md border border-[#dfe5ef] bg-white px-3"><Search className="h-4 w-4 text-[#94a0b2]" /><Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search assignments" className="w-64 border-0 px-0 focus:ring-0" /></div>
      <select value={status} onChange={event => setStatus(event.target.value as typeof status)} className="h-10 rounded-md border border-[#dfe5ef] bg-white px-3 text-sm">
        <option value="all">All statuses</option><option value="pending">Pending</option><option value="completed">Completed</option><option value="overdue">Overdue</option>
      </select>
    </div>
    {error && <p role="alert" className="mb-4 rounded-md border border-[#f0caca] bg-[#fff7f7] p-3 text-sm text-[#a43636]">{error}</p>}
    {editing && <Card className="mb-5 space-y-3 p-4">
      <Input value={title} onChange={event => setTitle(event.target.value)} placeholder="Assignment title" aria-label="Assignment title" />
      <Input value={subject} onChange={event => setSubject(event.target.value)} placeholder="Subject" aria-label="Subject" />
      <Textarea value={description} onChange={event => setDescription(event.target.value)} placeholder="Description (optional)" aria-label="Description" />
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="mb-1.5 block text-sm font-semibold">Due date</label><Input type="date" value={deadline} onChange={event => setDeadline(event.target.value)} /></div>
        <div><label className="mb-1.5 block text-sm font-semibold">Priority</label><select value={priority} onChange={event => setPriority(event.target.value as AssignmentRecord['priority'])} className="h-10 w-full rounded-md border border-[#dfe5ef] bg-white px-3 text-sm"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
      </div>
      <div className="flex gap-2">
        <Button type="button" onClick={() => void saveAssignment()} disabled={loading}>{loading ? 'Saving...' : 'Save assignment'}</Button>
        <Button type="button" variant="secondary" onClick={() => { setEditing(false); setError('') }}><X className="h-4 w-4" />Cancel</Button>
      </div>
    </Card>}
    {filteredAssignments.length === 0
      ? <Card className="p-5"><EmptyState title={assignments.length === 0 ? 'No assignments' : 'No matching assignments'} description={search || status !== 'all' ? 'Try changing your search or status filter.' : 'Add your first assignment and keep upcoming deadlines visible.'} /></Card>
      : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filteredAssignments.map(assignment => (
        <Card key={assignment._id} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className={`break-words font-bold text-[#26324a] ${assignment.completed ? 'line-through opacity-60' : ''}`}>{assignment.title}</h2>
              <p className="mt-1 text-sm text-[#718096]">{assignment.subject} · Due {new Date(`${assignment.deadline.slice(0, 10)}T12:00:00`).toLocaleDateString()}</p>
            </div>
            <span className="shrink-0 rounded bg-[#f1f3f7] px-2 py-1 text-xs capitalize text-[#66758b]">{assignment.priority}</span>
          </div>
          {assignment.description && <p className="mt-3 whitespace-pre-wrap text-sm text-[#526078]">{assignment.description}</p>}
          <div className="mt-4 flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => void toggleAssignment(assignment)}><Check className="h-4 w-4" />{assignment.completed ? 'Mark pending' : 'Mark complete'}</Button>
            <Button variant="ghost" className="h-10 w-10 px-0" aria-label="Delete assignment" onClick={() => void deleteAssignment(assignment)}><Trash2 className="h-4 w-4 text-[#a43636]" /></Button>
          </div>
        </Card>
      ))}</div>}
  </Page>
}

function Progress() {
  const [progress, setProgress] = useState<AcademicProgressData | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api<AcademicProgressData>('/progress')
      .then(setProgress)
      .catch(requestError => setError(requestError instanceof Error ? requestError.message : 'Could not load academic progress'))
  }, [])

  return <Page title="Academic Progress" description="Track study activity and preparation across subjects.">
    {error && <p role="alert" className="mb-4 rounded-md border border-[#f0caca] bg-[#fff7f7] p-3 text-sm text-[#a43636]">{error}</p>}
    {!progress && !error ? <LoadingState label="Loading your academic progress..." /> : progress && <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      <Card className="p-5"><h2 className="text-sm font-bold text-[#26324a]">Weekly study hours</h2><p className="mt-4 text-3xl font-bold text-[#3158c7]">{progress.weeklyStudyHours.toFixed(1)} <span className="text-base font-medium text-[#718096]">hours</span></p><p className="mt-1 text-sm text-[#718096]">From completed study tasks this week</p></Card>
      <Card className="p-5"><h2 className="text-sm font-bold text-[#26324a]">Completed assignments</h2><p className="mt-4 text-3xl font-bold text-[#3158c7]">{progress.completedAssignments}<span className="text-base font-medium text-[#718096]"> / {progress.totalAssignments}</span></p><p className="mt-1 text-sm text-[#718096]">Assignments completed</p></Card>
      <Card className="p-5"><h2 className="text-sm font-bold text-[#26324a]">Quiz performance</h2><p className="mt-4 text-3xl font-bold text-[#3158c7]">{progress.quizAveragePercent === null ? '—' : `${progress.quizAveragePercent}%`}</p><p className="mt-1 text-sm text-[#718096]">{progress.quizAttempts ? `Average across ${progress.quizAttempts} quiz attempts` : 'Complete a quiz to see your average'}</p></Card>
      <Card className="p-5"><h2 className="text-sm font-bold text-[#26324a]">Study streak</h2><p className="mt-4 text-3xl font-bold text-[#3158c7]">{progress.studyStreakDays} <span className="text-base font-medium text-[#718096]">days</span></p><p className="mt-1 text-sm text-[#718096]">Consecutive days with completed study tasks</p></Card>
      <Card className="p-5"><h2 className="text-sm font-bold text-[#26324a]">Completed study tasks</h2><p className="mt-4 text-3xl font-bold text-[#3158c7]">{progress.completedStudyTasks}<span className="text-base font-medium text-[#718096]"> / {progress.totalStudyTasks}</span></p><p className="mt-1 text-sm text-[#718096]">Tasks completed across all study plans</p></Card>
      <Card className="p-5"><h2 className="mb-4 text-sm font-bold text-[#26324a]">Subject progress</h2>{progress.subjects.length === 0 ? <p className="py-5 text-sm text-[#718096]">Create a study plan to track subject progress.</p> : <ul className="space-y-4">{progress.subjects.map(item => <li key={item.subject}><div className="mb-1 flex justify-between gap-3 text-sm"><span className="truncate font-medium text-[#26324a]">{item.subject}</span><span className="shrink-0 text-[#718096]">{item.completedTasks}/{item.totalTasks} · {item.completionPercent}%</span></div><div className="h-2 overflow-hidden rounded-full bg-[#edf0f5]"><div className="h-full rounded-full bg-[#3158c7]" style={{ width: `${item.completionPercent}%` }} /></div></li>)}</ul>}</Card>
    </div>}
  </Page>
}

function Career() {
  const [skills, setSkills] = useState('')
  const [interests, setInterests] = useState('')
  const [plan, setPlan] = useState<CareerPlan | null>(null)
  const [error, setError] = useState('')
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [loadingPlan, setLoadingPlan] = useState(false)

  useEffect(() => {
    api<{ skills?: string[]; careerInterests?: string[] }>('/auth/me')
      .then(profile => {
        setSkills((profile.skills ?? []).join(', '))
        setInterests((profile.careerInterests ?? []).join(', '))
      })
      .catch(requestError => setError(requestError instanceof Error ? requestError.message : 'Could not load your career profile'))
      .finally(() => setLoadingProfile(false))
  }, [])

  const analyzeProfile = async () => {
    const skillList = skills.split(/[,\n;]/).map(item => item.trim()).filter(Boolean)
    const interestList = interests.split(/[,\n;]/).map(item => item.trim()).filter(Boolean)
    if (!skillList.length || !interestList.length) {
      setError('Add at least one skill and one career interest to continue.')
      return
    }

    setError('')
    setPlan(null)
    setLoadingPlan(true)
    try {
      await api('/auth/me', { method: 'PATCH', body: JSON.stringify({ skills: skillList, careerInterests: interestList }) })
      const result = await api<CareerPlan>('/ai/career-plan', {
        method: 'POST',
        body: JSON.stringify({ skills: skillList, interests: interestList }),
      })
      setPlan(result)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not create your career plan')
    } finally {
      setLoadingPlan(false)
    }
  }

  return <Page title="AI Career Assistant" description="Turn your skills and interests into a practical development plan.">
    {error && <p role="alert" className="mb-4 rounded-md border border-[#f0caca] bg-[#fff7f7] p-3 text-sm text-[#a43636]">{error}</p>}
    <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
      <Card className="h-fit space-y-3 p-5">
        <div><label htmlFor="career-skills" className="mb-1.5 block text-sm font-semibold">Skills</label><Textarea id="career-skills" value={skills} onChange={event => setSkills(event.target.value)} placeholder="Python, React, SQL..." rows={4} /></div>
        <div><label htmlFor="career-interests" className="mb-1.5 block text-sm font-semibold">Career interests</label><Textarea id="career-interests" value={interests} onChange={event => setInterests(event.target.value)} placeholder="Software engineer, data analyst..." rows={4} /></div>
        <p className="text-xs text-[#718096]">Separate skills and interests with commas or new lines. Your profile is saved to your account.</p>
        <Button className="w-full" onClick={() => void analyzeProfile()} disabled={loadingProfile || loadingPlan}>{loadingPlan ? 'Building your plan...' : 'Analyze profile'}</Button>
      </Card>
      <div className="space-y-5">
        {loadingPlan ? <Card className="p-5"><LoadingState label="Building your personalized career roadmap..." /></Card> : plan ? <>
          <Card className="p-5"><h2 className="font-bold text-[#26324a]">Your career direction</h2><p className="mt-2 text-sm leading-6 text-[#526078]">{plan.overview}</p><h3 className="mt-5 text-sm font-bold text-[#26324a]">Roles to explore</h3><div className="mt-3 grid gap-3 sm:grid-cols-2">{plan.roles.map(role => <div key={role.title} className="rounded-md bg-[#fafbfc] p-3"><h4 className="text-sm font-semibold text-[#26324a]">{role.title}</h4><p className="mt-1 text-sm text-[#718096]">{role.matchReason}</p></div>)}</div></Card>
          <Card className="p-5"><h2 className="font-bold text-[#26324a]">Skills to develop</h2><ul className="mt-3 space-y-3">{plan.skillsToDevelop.map(item => <li key={item.skill} className="text-sm"><span className="font-semibold text-[#26324a]">{item.skill}</span><span className="text-[#718096]"> — {item.reason}</span></li>)}</ul></Card>
          <Card className="p-5"><h2 className="font-bold text-[#26324a]">Your roadmap</h2><ol className="mt-4 space-y-4">{plan.roadmap.map((phase, index) => <li key={`${phase.phase}-${index}`} className="border-l-2 border-[#dbe4ff] pl-4"><div className="flex flex-wrap justify-between gap-2"><h3 className="text-sm font-semibold text-[#26324a]">{phase.phase}</h3><span className="text-xs text-[#718096]">{phase.duration}</span></div><ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-[#526078]">{phase.actions.map((action, actionIndex) => <li key={`${action}-${actionIndex}`}>{action}</li>)}</ul></li>)}</ol></Card>
        </> : <Card className="p-5"><EmptyState title="Complete your career profile" description="Add your skills and interests, then analyze your profile to get role suggestions and a personalized learning roadmap." /></Card>}
      </div>
    </div>
  </Page>
}

function Settings() {
  const { updateCurrentUser } = useOutletContext<{ updateCurrentUser: (profile: Pick<ProfileData, 'name' | 'email'>) => void }>()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [profileNotice, setProfileNotice] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordNotice, setPasswordNotice] = useState('')

  useEffect(() => {
    api<ProfileData>('/auth/me')
      .then(profile => {
        setName(profile.name)
        setEmail(profile.email)
      })
      .catch(error => setProfileError(error instanceof Error ? error.message : 'Could not load your profile'))
      .finally(() => setLoadingProfile(false))
  }, [])

  const saveProfile = async () => {
    setProfileError('')
    setProfileNotice('')
    setSavingProfile(true)
    try {
      const profile = await api<ProfileData>('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({ name: name.trim(), email: email.trim() }),
      })
      setName(profile.name)
      setEmail(profile.email)
      updateCurrentUser({ name: profile.name, email: profile.email })
      setProfileNotice('Profile updated successfully.')
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Could not update your profile')
    } finally {
      setSavingProfile(false)
    }
  }

  const updatePassword = async () => {
    setPasswordError('')
    setPasswordNotice('')
    setSavingPassword(true)
    try {
      await api('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      setCurrentPassword('')
      setNewPassword('')
      setPasswordNotice('Password updated successfully.')
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Could not update your password')
    } finally {
      setSavingPassword(false)
    }
  }

  return <Page title="Profile & Settings" description="Manage account details and password.">
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="p-5">
        <h2 className="mb-4 font-bold">Profile</h2>
        {profileError && <p role="alert" className="mb-3 rounded-md border border-[#f0caca] bg-[#fff7f7] p-3 text-sm text-[#a43636]">{profileError}</p>}
        {profileNotice && <p role="status" className="mb-3 rounded-md border border-[#c9dfce] bg-[#f7fbf8] p-3 text-sm text-[#39704a]">{profileNotice}</p>}
        <label htmlFor="settings-name" className="mb-1.5 block text-sm font-semibold">Full name</label>
        <Input id="settings-name" value={name} onChange={event => setName(event.target.value)} autoComplete="name" disabled={loadingProfile} />
        <label htmlFor="settings-email" className="mt-4 mb-1.5 block text-sm font-semibold">Email</label>
        <Input id="settings-email" type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" disabled={loadingProfile} />
        <Button className="mt-4" onClick={() => void saveProfile()} disabled={loadingProfile || savingProfile}>{savingProfile ? 'Saving...' : 'Save profile'}</Button>
      </Card>
      <Card className="p-5">
        <h2 className="mb-4 font-bold">Change password</h2>
        {passwordError && <p role="alert" className="mb-3 rounded-md border border-[#f0caca] bg-[#fff7f7] p-3 text-sm text-[#a43636]">{passwordError}</p>}
        {passwordNotice && <p role="status" className="mb-3 rounded-md border border-[#c9dfce] bg-[#f7fbf8] p-3 text-sm text-[#39704a]">{passwordNotice}</p>}
        <label htmlFor="current-password" className="mb-1.5 block text-sm font-semibold">Current password</label>
        <Input id="current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} />
        <label htmlFor="new-password" className="mt-4 mb-1.5 block text-sm font-semibold">New password</label>
        <Input id="new-password" type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={event => setNewPassword(event.target.value)} />
        <p className="mt-2 text-xs text-[#718096]">Use at least 8 characters.</p>
        <Button className="mt-4" variant="secondary" onClick={() => void updatePassword()} disabled={savingPassword || !currentPassword || newPassword.length < 8}>{savingPassword ? 'Updating...' : 'Update password'}</Button>
      </Card>
    </div>
  </Page>
}

function Admin() {
  const { currentUser } = useOutletContext<{ currentUser: ProfileData | null }>()
  const [usage, setUsage] = useState<AdminUsage | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [notices, setNotices] = useState<AdminNotice[]>([])
  const [noticeTitle, setNoticeTitle] = useState('')
  const [noticeBody, setNoticeBody] = useState('')
  const [editingNotice, setEditingNotice] = useState<AdminNotice | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editBody, setEditBody] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [noticeMessage, setNoticeMessage] = useState('')

  useEffect(() => {
    if (currentUser?.role !== 'admin') return
    let active = true
    Promise.all([
      api<AdminUsage>('/admin/usage'),
      api<AdminUser[]>('/admin/users'),
      api<AdminNotice[]>('/notices'),
    ]).then(([usageData, userData, noticeData]) => {
      if (!active) return
      setUsage(usageData)
      setUsers(userData)
      setNotices(noticeData)
    }).catch(loadError => {
      if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load admin data')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [currentUser?.role])

  const changeRole = async (user: AdminUser, role: AdminUser['role']) => {
    setError('')
    try {
      const updated = await api<AdminUser>(`/admin/users/${user._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      })
      setUsers(items => items.map(item => item._id === updated._id ? updated : item))
      setNoticeMessage(`${updated.name}'s role updated.`)
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Could not update this user')
    }
  }

  const createNotice = async () => {
    setError('')
    setNoticeMessage('')
    setSaving(true)
    try {
      const notice = await api<AdminNotice>('/admin/notices', {
        method: 'POST',
        body: JSON.stringify({ title: noticeTitle.trim(), body: noticeBody.trim() }),
      })
      setNotices(items => [notice, ...items])
      setUsage(value => value ? { ...value, notices: value.notices + 1 } : value)
      setNoticeTitle('')
      setNoticeBody('')
      setNoticeMessage('Notice published.')
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'Could not publish this notice')
    } finally {
      setSaving(false)
    }
  }

  const startEditingNotice = (notice: AdminNotice) => {
    setEditingNotice(notice)
    setEditTitle(notice.title)
    setEditBody(notice.body)
    setError('')
  }

  const saveNotice = async () => {
    if (!editingNotice) return
    setError('')
    setSaving(true)
    try {
      const updated = await api<AdminNotice>(`/admin/notices/${editingNotice._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ title: editTitle.trim(), body: editBody.trim() }),
      })
      setNotices(items => items.map(item => item._id === updated._id ? updated : item))
      setEditingNotice(null)
      setNoticeMessage('Notice updated.')
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Could not update this notice')
    } finally {
      setSaving(false)
    }
  }

  const deleteNotice = async (notice: AdminNotice) => {
    setError('')
    try {
      await api(`/admin/notices/${notice._id}`, { method: 'DELETE' })
      setNotices(items => items.filter(item => item._id !== notice._id))
      setUsage(value => value ? { ...value, notices: Math.max(0, value.notices - 1) } : value)
      setNoticeMessage('Notice deleted.')
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete this notice')
    }
  }

  if (currentUser?.role !== 'admin') {
    return <Page title="Admin Dashboard" description="Manage users, notices, and platform activity."><Card className="p-5"><EmptyState title="Administrator access required" description="This area is only available to administrator accounts." /></Card></Page>
  }

  return <Page title="Admin Dashboard" description="Manage users, notices, and platform activity.">
    {error && <p role="alert" className="mb-4 rounded-md border border-[#f0caca] bg-[#fff7f7] p-3 text-sm text-[#a43636]">{error}</p>}
    {noticeMessage && <p role="status" className="mb-4 rounded-md border border-[#c9dfce] bg-[#f7fbf8] p-3 text-sm text-[#39704a]">{noticeMessage}</p>}
    {loading ? <LoadingState label="Loading admin dashboard..." /> : <>
      {usage && <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[
        ['Registered users', usage.users],
        ['Assignments', usage.assignments],
        ['Quiz attempts', usage.quizAttempts],
        ['Academic notices', usage.notices],
      ].map(([label, count]) => <Card key={label} className="p-5"><h2 className="text-sm font-bold text-[#526078]">{label}</h2><p className="mt-3 text-2xl font-bold text-[#26324a]">{count}</p></Card>)}</div>}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-bold text-[#26324a]">User accounts</h2>
          {users.length === 0 ? <EmptyState title="No users found" description="Registered users will appear here." /> : <div className="divide-y divide-[#edf0f5]">{users.map(user => <div key={user._id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#26324a]">{user.name}</p><p className="truncate text-xs text-[#718096]">{user.email}</p></div><select aria-label={`Role for ${user.name}`} value={user.role} disabled={user._id === currentUser.id} onChange={event => void changeRole(user, event.target.value as AdminUser['role'])} className="h-9 rounded-md border border-[#dfe5ef] bg-white px-2 text-sm disabled:opacity-60"><option value="student">Student</option><option value="admin">Admin</option></select></div>)}</div>}
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-bold text-[#26324a]">Publish an academic notice</h2>
          <Input value={noticeTitle} onChange={event => setNoticeTitle(event.target.value)} placeholder="Notice title" aria-label="Notice title" className="mb-3" />
          <Textarea value={noticeBody} onChange={event => setNoticeBody(event.target.value)} placeholder="Write the notice..." aria-label="Notice body" rows={4} />
          <Button className="mt-3" disabled={saving || !noticeTitle.trim() || !noticeBody.trim()} onClick={() => void createNotice()}>{saving ? 'Saving...' : 'Publish notice'}</Button>
          <h3 className="mb-3 mt-6 text-sm font-bold text-[#26324a]">Published notices</h3>
          {notices.length === 0 ? <p className="text-sm text-[#718096]">No notices published.</p> : <ul className="space-y-3">{notices.map(notice => <li key={notice._id} className="rounded-md border border-[#e2e7ef] p-3">
            {editingNotice?._id === notice._id ? <div className="space-y-2"><Input value={editTitle} onChange={event => setEditTitle(event.target.value)} aria-label="Edit notice title" /><Textarea value={editBody} onChange={event => setEditBody(event.target.value)} aria-label="Edit notice body" rows={3} /><div className="flex gap-2"><Button disabled={saving || !editTitle.trim() || !editBody.trim()} onClick={() => void saveNotice()}>{saving ? 'Saving...' : 'Save'}</Button><Button variant="secondary" onClick={() => setEditingNotice(null)}>Cancel</Button></div></div> : <><div className="flex items-start justify-between gap-3"><h4 className="text-sm font-semibold text-[#26324a]">{notice.title}</h4><div className="flex shrink-0 gap-2"><button className="text-xs font-semibold text-[#3158c7]" onClick={() => startEditingNotice(notice)}>Edit</button><button className="text-xs font-semibold text-[#a43636]" onClick={() => void deleteNotice(notice)}>Delete</button></div></div><p className="mt-2 whitespace-pre-wrap text-sm text-[#526078]">{notice.body}</p><p className="mt-2 text-xs text-[#8a95a7]">{new Date(notice.createdAt).toLocaleDateString()}</p></>}
          </li>)}</ul>}
        </Card>
      </div>
    </>}
  </Page>
}

function NotFound() {
  const navigate = useNavigate()
  return <div className="flex min-h-screen items-center justify-center bg-[#f7f8fa] px-4"><Card className="w-full max-w-md p-8 text-center"><p className="text-sm font-bold text-[#3158c7]">404</p><h1 className="mt-2 text-2xl font-bold">Page not found</h1><p className="mt-2 text-sm text-[#718096]">The page you requested does not exist.</p><Button className="mt-5" onClick={() => navigate('/dashboard')}><ArrowLeft className="h-4 w-4" />Back to dashboard</Button></Card></div>
}

export default { Assistant, Summarizer, Notes, Quizzes, QuizHistory, Planner, Calendar, Assignments, Progress, Career, Settings, Admin, NotFound }
