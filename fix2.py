with open('E:/shrey main/clarifyx/project/src/pages/StudyPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace(
    " className={`flex gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : ''`} animate-fade-in-up`}>",
    " className={`flex gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : ''} animate-fade-in-up`}>"
)

content = content.replace(
    " className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${m.role === 'ai' ? 'bg-violet2-500/15 text-violet2-400' : 'bg-accent-400/15 text-accent-300'`}`}>",
    " className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${m.role === 'ai' ? 'bg-violet2-500/15 text-violet2-400' : 'bg-accent-400/15 text-accent-300'}`}>"
)

content = content.replace(
    " className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm ${m.role === 'ai' ? 'bg-white/5 text-ink-100' : 'bg-accent-400/10 text-ink-100'`}`}>",
    " className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm ${m.role === 'ai' ? 'bg-white/5 text-ink-100' : 'bg-accent-400/10 text-ink-100'}`}>"
)

with open('E:/shrey main/clarifyx/project/src/pages/StudyPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Fixed syntax")
