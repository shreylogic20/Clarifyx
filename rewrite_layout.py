import sys

with open('src/pages/StudyPage.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

# Add imports
if 'ChevronLeft' not in text:
    text = text.replace('ChevronRight,', 'ChevronLeft,\n  ChevronRight,')

if 'isChatOpen' not in text:
    text = text.replace('const [configOpen, setConfigOpen] = useState(true);',
                        'const [configOpen, setConfigOpen] = useState(true);\n  const [isChatOpen, setIsChatOpen] = useState(true);')

# Find replacement boundaries
start_idx = text.find('  return (\n    <div className="flex h-full flex-col">')
end_idx = text.find('/* ===== Test views ===== */')

if start_idx == -1 or end_idx == -1:
    print("Could not find boundaries.")
    sys.exit(1)

new_content = """  const pendingTests = savedTests.filter(t => t.status === 'pending');

  return (
    <div className="flex h-full flex-col">
      {/* Top Header - stretched horizontally */}
      <div className="flex items-center justify-between px-1 pb-4 border-b border-white/5 mb-4 shrink-0">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-400/20 to-violet2-500/10 text-accent-300">
            <BookOpen size={20} />
          </span>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-ink-100">
              Study & Test Engine
            </h1>
            <p className="text-sm text-ink-400">
              Upload resources, configure settings, and generate tests.
            </p>
          </div>
        </div>
      </div>

      {/* Main workspace container (Split view if chat is open) */}
      <div className="flex min-h-0 flex-1 gap-4 flex-col lg:flex-row relative">
        
        {/* CENTER CONTENT AREA */}
        <div className="flex min-w-0 flex-1 flex-col transition-all duration-300">
          <div className="card flex min-h-0 flex-1 flex-col overflow-hidden p-0 relative">
            
            {/* Toggle chat sidebar button */}
            <button 
              onClick={() => setIsChatOpen(!isChatOpen)}
              className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-ink-300 transition-colors hover:bg-white/[0.1] hover:text-ink-100"
              title={isChatOpen ? "Hide AI Tutor" : "Show AI Tutor"}
            >
              {isChatOpen ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>

            <div className="flex-1 overflow-y-auto p-6 relative">
              {/* Setup View */}
              {view === 'setup' && (
                <div className="animate-fade-in-down flex flex-col max-w-4xl mx-auto space-y-6">
                  
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Settings Controls (Vertically Stacked) */}
                    <div className="flex-1 space-y-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5 shadow-inner">
                      <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-100 border-b border-white/5 pb-3">
                        <Settings2 size={18} className="text-accent-400" />
                        Test Settings
                      </h2>
                      
                      {/* 1. Academic Profile */}
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-ink-200 mb-3 flex items-center gap-2">
                          <User size={14} className="text-flamingo-400" /> Academic Profile
                        </label>
                        <div className="space-y-3">
                          <div className="flex gap-2">
                            <button onClick={() => setEducationLevel('school')} className={`flex-1 rounded-lg border py-2 text-xs font-bold transition-colors ${educationLevel === 'school' ? 'bg-accent-500/20 border-accent-500/50 text-accent-300' : 'border-white/10 bg-white/5 text-ink-300 hover:bg-white/10'}`}>School</button>
                            <button onClick={() => setEducationLevel('college')} className={`flex-1 rounded-lg border py-2 text-xs font-bold transition-colors ${educationLevel === 'college' ? 'bg-accent-500/20 border-accent-500/50 text-accent-300' : 'border-white/10 bg-white/5 text-ink-300 hover:bg-white/10'}`}>College</button>
                          </div>
                          {educationLevel === 'school' && (
                            <div className="flex gap-2 animate-fade-in-up">
                              <select className="input flex-1 !py-2 !text-xs bg-ink-900 border-white/10" value={schoolClass} onChange={(e) => setSchoolClass(e.target.value)}>
                                <option value="">Select Class</option>
                                {[...Array(12)].map((_, i) => (
                                  <option key={i + 1} value={i + 1}>Class {i + 1}</option>
                                ))}
                              </select>
                              {(schoolClass === '11' || schoolClass === '12') && (
                                <select className="input flex-1 !py-2 !text-xs bg-ink-900 border-white/10" value={stream} onChange={(e) => setStream(e.target.value)}>
                                  <option value="">Select Stream</option>
                                  <option value="PCM">PCM</option>
                                  <option value="PCB">PCB</option>
                                  <option value="PCMB">PCMB</option>
                                  <option value="Commerce">Commerce</option>
                                  <option value="Arts/Humanities">Arts / Humanities</option>
                                </select>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 2. Topics / Focus */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <label className="text-xs font-bold uppercase tracking-wider text-ink-200 flex items-center gap-2">
                            <FileStack size={14} className="text-flamingo-400" /> Topic Focus
                          </label>
                          <button onClick={generateTopicsFromResource} disabled={extractingTopics || !resourceText.trim()} className="text-xs text-flamingo-400 hover:text-flamingo-300 disabled:opacity-50">Auto-extract from resources</button>
                        </div>
                        <div className="space-y-2 max-h-[150px] overflow-y-auto pr-2 custom-scrollbar border border-white/5 rounded-xl p-2 bg-white/[0.01]">
                          {topics.length === 0 ? (
                            <p className="text-xs text-ink-400 p-2 text-center italic">No topics extracted. Add resources and auto-extract.</p>
                          ) : (
                            topics.map((group) => {
                              const checkedCount = group.subtopics.filter((s) => s.checked).length;
                              return (
                                <div key={group.id} className="rounded-lg border border-white/10 bg-white/[0.02] overflow-hidden">
                                  <div className="flex items-center gap-2 px-3 py-2 bg-white/[0.02]">
                                    <span className="text-xs font-bold text-ink-200 flex-1 truncate">{group.name}</span>
                                    <span className="text-[10px] font-bold text-ink-400 bg-white/5 px-2 py-0.5 rounded-full">{checkedCount}/{group.subtopics.length}</span>
                                  </div>
                                  <div className="flex flex-wrap gap-1.5 p-2 bg-ink-950/30">
                                    {group.subtopics.map((s) => (
                                      <button key={s.id} onClick={() => toggleSubtopic(group.id, s.id)} className={`rounded-md border px-2 py-1 text-[10px] font-bold transition-colors ${s.checked ? 'border-accent-500/50 bg-accent-500/20 text-accent-200' : 'border-white/10 bg-white/5 text-ink-400'}`}>{s.name}</button>
                                    ))}
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* 3. Test Mode */}
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-ink-200 mb-3 flex items-center gap-2">
                          <Monitor size={14} className="text-flamingo-400" /> Mode Selection
                        </label>
                        <div className="space-y-2">
                          {TEST_MODES.map((mode) => {
                            const Icon = mode.icon;
                            const active = testMode === mode.id;
                            return (
                              <button key={mode.id} onClick={() => setTestMode(mode.id)} className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-colors duration-200 ${active ? 'border-flamingo-500/50 bg-flamingo-500/10' : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.05]'}`}>
                                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${active ? 'bg-flamingo-400 text-ink-950' : 'bg-white/10 text-ink-300'}`}><Icon size={15} /></div>
                                <div className="min-w-0 flex-1">
                                  <p className={`text-xs font-bold ${active ? 'text-ink-100' : 'text-ink-300'}`}>{mode.label}</p>
                                </div>
                                {active && <CheckCircle2 size={15} className="shrink-0 text-flamingo-400" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Resources Box (Right Side) */}
                    <div className="w-full lg:w-[320px] shrink-0 space-y-6">
                      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 shadow-inner flex flex-col h-full min-h-[300px]">
                        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-100 border-b border-white/5 pb-3">
                          <Paperclip size={18} className="text-accent-400" />
                          Add Resources
                        </h2>
                        
                        <div className="flex-1 mt-4 flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-xl bg-white/[0.01] p-6 text-center">
                          <div className="relative" ref={attachRef}>
                            <button onClick={() => setAttachOpen(!attachOpen)} className="flex h-14 w-14 items-center justify-center rounded-full bg-flamingo-500 text-ink-950 transition-transform hover:scale-105 hover:bg-flamingo-400 shadow-lg shadow-flamingo-500/20">
                              <Plus size={28} />
                            </button>
                            
                            {/* Opaque Popup Menu */}
                            {attachOpen && (
                              <div className="absolute top-16 left-1/2 -translate-x-1/2 w-48 rounded-xl border border-gray-200 bg-white p-2 shadow-2xl dark:border-gray-700 dark:bg-gray-900 z-[100]">
                                <button onClick={() => openFilePicker('document')} className="flex w-full items-center gap-2 rounded-lg p-2.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800">
                                  <FileText size={16} className="text-blue-500" /> Document
                                </button>
                                <button onClick={() => openFilePicker('image')} className="flex w-full items-center gap-2 rounded-lg p-2.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800">
                                  <ImageIcon size={16} className="text-emerald-500" /> Image
                                </button>
                                <button onClick={() => { setAttachOpen(false); setLinkModalOpen(true); }} className="flex w-full items-center gap-2 rounded-lg p-2.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800">
                                  <LinkIcon size={16} className="text-purple-500" /> Web Link
                                </button>
                              </div>
                            )}
                          </div>
                          <p className="mt-4 text-xs font-medium text-ink-300">Click to upload documents, images, or web links.</p>
                        </div>

                        {/* Attachments List */}
                        {attachments.length > 0 && (
                          <div className="mt-4 space-y-2">
                            {attachments.map((att) => (
                              <div key={att.id} className="flex items-center justify-between rounded-lg bg-white/5 p-2 text-xs border border-white/5">
                                <span className="flex items-center gap-2 truncate text-ink-200">
                                  {att.type === 'image' && <ImageIcon size={12} className="shrink-0 text-emerald-400" />}
                                  {att.type === 'document' && <FileText size={12} className="shrink-0 text-blue-400" />}
                                  {att.type === 'link' && <LinkIcon size={12} className="shrink-0 text-purple-400" />}
                                  <span className="truncate">{att.name}</span>
                                </span>
                                <button onClick={() => removeAttachment(att.id)} className="shrink-0 p-1 text-ink-400 hover:text-rose-400">
                                  <X size={12} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {/* Hidden Text Area for context (so the system can still work with raw text if user types) */}
                        <div className="mt-4">
                          <textarea
                            className="input w-full min-h-[60px] resize-y text-xs"
                            placeholder="Or paste text directly here..."
                            value={resourceText}
                            onChange={(e) => setResourceText(e.target.value)}
                          />
                        </div>

                      </div>
                    </div>
                  </div>

                  {/* Generate Button positioned compactly under everything */}
                  <div className="pt-2 pb-6">
                    <button onClick={startTest} className="btn-accent w-full py-4 shadow-xl hover:shadow-flamingo-500/20 text-base font-bold">
                      <Sparkles size={18} /> {testMode === 'offline' ? 'Generate Printable Sheet' : 'Generate AI Test'}
                    </button>
                  </div>
                  
                  {/* Error Box */}
                  {error && (
                    <div className="flex items-center gap-3 rounded-xl border border-rose2-500/30 bg-rose2-500/5 p-4 mt-2">
                      <AlertCircle className="shrink-0 text-rose2-400" size={18} />
                      <p className="text-sm font-semibold text-rose2-300">{error}</p>
                    </div>
                  )}

                  {/* Pending Generated Tests (from History) */}
                  {pendingTests.length > 0 && (
                    <div className="mt-8 border-t border-white/10 pt-8 animate-fade-in-up">
                      <h3 className="mb-4 font-display text-base font-bold text-ink-100 flex items-center gap-2">
                        <Target size={16} className="text-flamingo-400" /> Saved / Pending Tests
                      </h3>
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {pendingTests.map((test) => (
                          <div key={test.id} className="rounded-xl border border-white/5 bg-white/[0.02] p-4 flex flex-col justify-between hover:border-flamingo-500/30 transition-colors">
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <Badge variant={test.mode === 'offline' ? 'neutral' : 'accent'}>
                                  {test.mode === 'online-mcq' ? 'MCQ Test' : test.mode === 'offline' ? 'Paper Test' : 'Written Test'}
                                </Badge>
                                <span className="text-xs text-ink-400">{test.questions.length} Qs</span>
                              </div>
                              <h4 className="font-semibold text-ink-100 text-sm truncate">{test.topic || 'General Topic'}</h4>
                              <p className="text-[10px] text-ink-400 mt-1 uppercase tracking-wider">{new Date(test.date).toLocaleDateString()}</p>
                            </div>
                            <button onClick={() => openInstructionsModal(test)} className="btn-accent w-full mt-4 py-2 text-xs">
                              Start Test
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* Other Views (Loading, Test, Results) */}
              {view === 'loading' && <LoadingSpinner label="Generating your test…" />}
              {view === 'test' && testMode === 'online-mcq' && (
                <MCQTest questions={mcqQuestions} answers={answers} setAnswers={setAnswers} onFinish={finishTest} />
              )}
              {view === 'test' && testMode === 'online-written' && (
                <WrittenTest questions={writtenQuestions} answers={writtenAnswers} setAnswers={setWrittenAnswers} onFinish={finishTest} />
              )}
              {view === 'test' && testMode === 'offline' && (
                <OfflineSheet questions={mcqQuestions} onFinish={finishTest} />
              )}
              {view === 'results' && <AnalyticsDashboard analytics={analytics} onReset={() => setView('setup')} />}
            </div>
          </div>
        </div>

        {/* ===== RIGHT CHAT PANEL (COLLAPSIBLE) ===== */}
        {isChatOpen && (
          <aside className="w-full lg:w-[340px] shrink-0 flex flex-col h-full min-h-[400px] lg:min-h-0 rounded-2xl border border-white/10 bg-white/[0.02] shadow-xl overflow-hidden animate-fade-in-left">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/5 p-4 bg-white/[0.01]">
              <div className="flex items-center gap-2">
                <Bot size={18} className="text-violet2-400" />
                <h3 className="font-display text-base font-bold text-ink-100">AI Tutor</h3>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="text-ink-400 hover:text-ink-200 transition-colors lg:hidden">
                <X size={18} />
              </button>
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              {chat.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center opacity-50">
                  <Bot size={32} className="mb-3 text-ink-400" />
                  <p className="text-sm font-medium text-ink-200 mb-1">I am your AI tutor.</p>
                  <p className="text-xs text-ink-400 max-w-[200px]">Ask me anything about your topic or uploaded resources!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {chat.map((m) => (
                    <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''} animate-fade-in-up`}>
                      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-sm ${m.role === 'ai' ? 'bg-violet2-500/15 text-violet2-400 border border-violet2-500/20' : 'bg-accent-400/15 text-accent-300 border border-accent-400/20'}`}>
                        {m.role === 'ai' ? <Bot size={16} /> : <User size={16} />}
                      </div>
                      <div className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm shadow-sm ${m.role === 'ai' ? 'bg-white/5 text-ink-100 rounded-tl-sm' : 'bg-accent-500 text-white rounded-tr-sm'}`}>
                        {m.text}
                      </div>
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="flex gap-3 animate-pulse">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet2-500/15 text-violet2-400 border border-violet2-500/20">
                        <Bot size={16} />
                      </div>
                      <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-white/5 px-4 py-3">
                        <div className="h-1.5 w-1.5 rounded-full bg-ink-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="h-1.5 w-1.5 rounded-full bg-ink-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="h-1.5 w-1.5 rounded-full bg-ink-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className="border-t border-white/5 p-4 bg-white/[0.01]">
              {chat.length > 0 && (
                <div className="mb-3 flex justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-ink-500">Study Session Active</span>
                  <button onClick={clearChat} className="text-[10px] font-bold uppercase tracking-wider text-rose2-400 hover:text-rose2-300 transition-colors">Clear Chat</button>
                </div>
              )}
              <div className="relative">
                <textarea
                  className="input min-h-[50px] w-full resize-none pr-12 text-sm"
                  placeholder="Ask a question..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendChat();
                    }
                  }}
                />
                <button
                  onClick={sendChat}
                  disabled={!chatInput.trim() || chatLoading}
                  className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500 text-white transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 shadow-md"
                >
                  <Send size={14} className={chatInput.trim() ? "translate-x-0.5" : ""} />
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Hidden file input */}
      <input type="file" ref={fileInputRef} className="hidden" accept={acceptedFileTypes} onChange={handleFileChange} />

      {/* Modal Overlay for Pre-Test Instructions */}
      {instructionsModalOpen && activePendingTest && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-ink-950 p-6 shadow-2xl animate-fade-in-up">
            <h3 className="mb-2 flex items-center gap-2 font-display text-xl font-bold text-ink-100">
              <AlertCircle className="text-accent-400" size={24} /> Test Instructions
            </h3>
            <p className="mb-6 text-sm text-ink-300">
              You are about to begin a {activePendingTest.mode === 'online-mcq' ? 'Multiple Choice' : activePendingTest.mode === 'offline' ? 'Printable Offline' : 'Written'} test on <strong className="text-ink-100">{activePendingTest.topic || 'General'}</strong>.
            </p>
            <div className="space-y-3 rounded-xl bg-white/[0.02] p-4 text-sm text-ink-200 border border-white/5">
              <p className="flex items-start gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-400" /> Read all questions carefully.</p>
              <p className="flex items-start gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-400" /> Once started, the timer will begin (if applicable).</p>
              <p className="flex items-start gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-400" /> Ensure you have a stable internet connection.</p>
            </div>
            
            <label className="mt-6 flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10">
              <div className="relative flex h-5 w-5 items-center justify-center">
                <input type="checkbox" className="peer sr-only" checked={antiCheatChecked} onChange={(e) => setAntiCheatChecked(e.target.checked)} />
                <div className="h-5 w-5 rounded border-2 border-ink-400 transition-colors peer-checked:border-accent-500 peer-checked:bg-accent-500" />
                <CheckCircle2 size={14} className="absolute text-white opacity-0 transition-opacity peer-checked:opacity-100" />
              </div>
              <span className="text-sm font-semibold text-ink-200">I agree to the honor code and anti-cheat policies.</span>
            </label>

            <div className="mt-6 flex gap-3">
              <button onClick={() => setInstructionsModalOpen(false)} className="btn-ghost flex-1">Cancel</button>
              <button onClick={beginActiveTest} disabled={!antiCheatChecked} className="btn-accent flex-1 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-accent-500/20">
                Begin Test
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Overlay for Web Link */}
      {linkModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-ink-950 p-6 shadow-2xl animate-fade-in-up">
            <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-ink-100">
              <LinkIcon className="text-purple-400" size={20} /> Add Web Link
            </h3>
            <div className="space-y-4">
              <div>
                <label className="label">Resource URL</label>
                <input
                  type="url"
                  className="input w-full"
                  placeholder="https://example.com/article"
                  value={linkInputUrl}
                  onChange={(e) => { setLinkInputUrl(e.target.value); setLinkError(''); }}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAddLink(); }}
                />
                {linkError && <p className="mt-2 text-xs font-semibold text-rose2-400">{linkError}</p>}
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button onClick={() => { setLinkModalOpen(false); setLinkInputUrl(''); setLinkError(''); }} className="btn-ghost px-4">Cancel</button>
                <button onClick={handleAddLink} className="btn-accent px-6">Add Link</button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

/* ===== Test views ===== */"""

final_text = text[:start_idx] + new_content + text[end_idx + len('/* ===== Test views ===== */'):]

with open('src/pages/StudyPage.tsx', 'w', encoding='utf-8') as f:
    f.write(final_text)

print("Replacement done. Length of new text:", len(final_text))
