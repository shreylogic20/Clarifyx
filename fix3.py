with open('E:/shrey main/clarifyx/project/src/pages/StudyPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace(
    " className={`flex w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors duration-200 ${answers[q.id] === oi ? 'border-flamingo-500/50 bg-flamingo-500/10 text-ink-100' : 'border-white/5 bg-white/[0.02] text-ink-300 hover:bg-white/[0.05]'`}`}",
    " className={`flex w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors duration-200 ${answers[q.id] === oi ? 'border-flamingo-500/50 bg-flamingo-500/10 text-ink-100' : 'border-white/5 bg-white/[0.02] text-ink-300 hover:bg-white/[0.05]'}`}"
)

content = content.replace(
    " className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${answers[q.id] === oi ? 'border-flamingo-400 bg-flamingo-400 text-ink-950' : 'border-white/20 text-ink-400'`}`}",
    " className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${answers[q.id] === oi ? 'border-flamingo-400 bg-flamingo-400 text-ink-950' : 'border-white/20 text-ink-400'}`}"
)

with open('E:/shrey main/clarifyx/project/src/pages/StudyPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print("Fixed StudyPage.tsx again")
