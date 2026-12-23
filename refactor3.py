import re

with open('e:/shrey main/clarifyx/project/src/pages/StudyPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace panelOpen with configOpen
content = content.replace('const [panelOpen, setPanelOpen] = useState(true);', 'const [configOpen, setConfigOpen] = useState(false);')
content = content.replace('setPanelOpen((p) => !p)', 'setConfigOpen((p) => !p)')
content = content.replace('PanelRightClose', 'ChevronUp')
content = content.replace('PanelRightOpen', 'ChevronDown')
content = content.replace('Hide Panel', 'Hide Config')
content = content.replace('Show Panel', 'Show Config')

# Ensure ChevronUp is in the lucide-react imports
if 'ChevronUp,' not in content:
    content = content.replace('ChevronDown,', 'ChevronUp,\n  ChevronDown,')


# We will inject the Horizontal Test Config Bar
top_bar_replacement = '''        <button
          onClick={() => setConfigOpen((p) => !p)}
          className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-semibold text-ink-300 transition-colors duration-200 hover:bg-white/[0.06] hover:text-ink-100"
        >
          {configOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          {configOpen ? 'Hide Config' : 'Show Config'}
        </button>
      </div>

      {/* HORIZONTAL TEST CONFIG BAR */}
      {configOpen && (
        <div className="mb-4 rounded-3xl border border-white/10 bg-white/[0.02] p-4 shadow-xl animate-fade-in-down">
           <div className="flex flex-col md:flex-row gap-4 items-start">
              {/* Academic Profile */}
              <div className="flex-1 w-full rounded-xl border border-white/10 bg-white/[0.02] p-4">
                 <div className="flex items-center gap-2 mb-4">
                   <User size={14} className="text-flamingo-400" />
                   <span className="text-xs font-bold uppercase tracking-wider text-ink-200">Academic Profile</span>
                 </div>
                 <div className="space-y-4">
                   <div>
                     <label className="label">Level</label>
                     <div className="flex gap-2">
                       <button onClick={() => setEducationLevel('school')} className={lex-1 rounded-lg border py-2 text-xs font-bold transition-colors }>School</button>
                       <button onClick={() => setEducationLevel('college')} className={lex-1 rounded-lg border py-2 text-xs font-bold transition-colors }>College</button>
                     </div>
                   </div>
                   {educationLevel === 'school' && (
                     <div className="flex gap-2">
                       <div className="flex-1">
                         <label className="label">Class</label>
                         <select className="input !py-2 !text-xs bg-ink-900 border-white/10" value={schoolClass} onChange={(e) => setSchoolClass(e.target.value)}>
                           <option value="">Select Class</option>
                           {[...Array(12)].map((_, i) => (
                             <option key={i + 1} value={i + 1}>Class {i + 1}</option>
                           ))}
                         </select>
                       </div>
                       {(schoolClass === '11' || schoolClass === '12') && (
                         <div className="flex-1">
                           <label className="label">Stream</label>
                           <select className="input !py-2 !text-xs bg-ink-900 border-white/10" value={stream} onChange={(e) => setStream(e.target.value)}>
                             <option value="">Select Stream</option>
                             <option value="PCM">PCM</option>
                             <option value="PCB">PCB</option>
                             <option value="PCMB">PCMB</option>
                             <option value="Commerce">Commerce</option>
                             <option value="Arts/Humanities">Arts / Humanities</option>
                           </select>
                         </div>
                       )}
                     </div>
                   )}
                 </div>
              </div>

              {/* Test Mode */}
              <div className="flex-1 w-full rounded-xl border border-white/10 bg-white/[0.02] p-4">
                 <div className="flex items-center gap-2 mb-4">
                   <Monitor size={14} className="text-flamingo-400" />
                   <span className="text-xs font-bold uppercase tracking-wider text-ink-200">Test Mode</span>
                 </div>
                 <div className="space-y-2">
                    {TEST_MODES.map((mode) => {
                      const Icon = mode.icon;
                      const active = testMode === mode.id;
                      return (
                        <button key={mode.id} onClick={() => setTestMode(mode.id)} className={lex w-full items-center gap-3 rounded-xl border p-2 text-left transition-colors duration-200 }>
                          <div className={lex h-8 w-8 shrink-0 items-center justify-center rounded-lg }><Icon size={15} /></div>
                          <div className="min-w-0 flex-1">
                            <p className={	ext-xs font-bold }>{mode.label}</p>
                          </div>
                          {active && <CheckCircle2 size={15} className="shrink-0 text-flamingo-400" />}
                        </button>
                      );
                    })}
                 </div>
              </div>

              {/* Topics & Generate */}
              <div className="flex-1 w-full rounded-xl border border-white/10 bg-white/[0.02] p-4 flex flex-col h-full">
                 <div className="flex items-center justify-between mb-4">
                   <div className="flex items-center gap-2">
                     <FileStack size={14} className="text-flamingo-400" />
                     <span className="text-xs font-bold uppercase tracking-wider text-ink-200">Topics</span>
                   </div>
                   <button onClick={extractTopics} disabled={extractingTopics || !resourceText.trim()} className="text-xs text-flamingo-400 hover:text-flamingo-300 disabled:opacity-50">Auto-extract</button>
                 </div>
                 <div className="space-y-2 flex-1 overflow-y-auto max-h-[160px] pr-2 custom-scrollbar">
                    {topics.length === 0 ? (
                      <p className="text-xs text-ink-400 p-2 text-center">Add resource text and extract topics.</p>
                    ) : (
                      topics.map((group) => {
                        const checkedCount = group.subtopics.filter((s) => s.checked).length;
                        return (
                          <div key={group.id} className="rounded-lg border border-white/10 bg-white/[0.02]">
                            <div className="flex items-center gap-2 px-3 py-2">
                              <span className="text-xs font-bold text-ink-200 flex-1 truncate">{group.name}</span>
                              <span className="text-[10px] font-bold text-ink-400 bg-white/5 px-2 py-0.5 rounded-full">{checkedCount}/{group.subtopics.length}</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5 p-2 pt-0">
                              {group.subtopics.map((s) => (
                                <button key={s.id} onClick={() => toggleSubtopic(group.id, s.id)} className={ounded-md border px-2 py-1 text-[10px] font-bold transition-colors }>{s.name}</button>
                              ))}
                            </div>
                          </div>
                        );
                      })
                    )}
                 </div>
                 <button onClick={startTest} className="btn-accent w-full mt-4 shrink-0 shadow-lg hover:shadow-flamingo-500/20">
                   <Sparkles size={16} />
                   {testMode === 'offline' ? 'Generate Printable Sheet' : 'Generate Test'}
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Main workspace: center + right panel */}
      <div className="flex min-h-0 flex-1 gap-4">
        {/* ===== CENTER CONTENT AREA ===== */}
        <div className="flex min-w-0 flex-1 flex-col">'''

top_target = '''        <button
          onClick={() => setConfigOpen((p) => !p)}
          className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-semibold text-ink-300 transition-colors duration-200 hover:bg-white/[0.06] hover:text-ink-100"
        >
          {configOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          {configOpen ? 'Hide Config' : 'Show Config'}
        </button>
      </div>

      {/* Main workspace: center + right panel */}
      <div className="flex min-h-0 flex-1 gap-4">
        {/* ===== CENTER CONTENT AREA ===== */}
        <div className="flex min-w-0 flex-1 flex-col">'''

content = content.replace(top_target, top_bar_replacement)

# Remove the old Right Panel
start_marker = '{/* ===== RIGHT TEST CONFIG PANEL ===== */}'
end_marker = '      {/* Modal Overlay for Pre-Test Instructions */}'

start_idx = content.find(start_marker)
end_idx = content.find(end_marker)

if start_idx != -1 and end_idx != -1:
    content = content[:start_idx] + content[end_idx:]


with open('e:/shrey main/clarifyx/project/src/pages/StudyPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
