import re

with open('e:/shrey main/clarifyx/project/src/pages/StudyPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Locate CenterSetup's chat messages block
chat_msg_start = '{/* Chat messages */}'
chat_msg_end = '{/* Error */}'

cm_start_idx = content.find(chat_msg_start)
cm_end_idx = content.find(chat_msg_end)

chat_messages_block = ""
if cm_start_idx != -1 and cm_end_idx != -1:
    chat_messages_block = content[cm_start_idx:cm_end_idx]
    # Remove from CenterSetup
    content = content[:cm_start_idx] + content[cm_end_idx:]


# Locate Bottom Floating Chat Bar
chat_bar_start = '{/* ===== BOTTOM FLOATING CHAT BAR ===== */}'
chat_bar_end = '''    </div>
  );
}'''

cb_start_idx = content.find(chat_bar_start)
cb_end_idx = content.find(chat_bar_end)

chat_bar_block = ""
if cb_start_idx != -1 and cb_end_idx != -1:
    chat_bar_block = content[cb_start_idx:cb_end_idx]
    # Remove from main view
    content = content[:cb_start_idx] + content[cb_end_idx:]

# Assemble the new Right Panel with Chat
new_aside = '''
        {/* ===== RIGHT CHAT PANEL ===== */}
        <aside className="w-[340px] shrink-0 hidden lg:flex flex-col h-full rounded-2xl border border-white/10 bg-white/[0.02] shadow-xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-2 border-b border-white/5 p-4 bg-white/[0.01]">
             <Bot size={18} className="text-violet2-400" />
             <h3 className="font-display text-base font-bold text-ink-100">AI Tutor</h3>
          </div>
          
          {/* Chat History */}
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
             {chat.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center opacity-50">
                   <Bot size={32} className="mb-2 text-ink-400" />
                   <p className="text-sm text-ink-300">I am your AI tutor. Ask me anything about your topic!</p>
                </div>
             ) : (
                ''' + chat_messages_block.strip() + '''
             )}
          </div>
          
          {/* Chat Input */}
          <div className="border-t border-white/5 bg-white/[0.02]">
             ''' + chat_bar_block.replace('{/* ===== BOTTOM FLOATING CHAT BAR ===== */}', '').strip() + '''
          </div>
        </aside>
      </div>
'''

# Find the end of the Center Content Area to insert the aside
insert_point = '</div>\n\n      {/* Modal Overlay for Pre-Test Instructions */}'
if insert_point in content:
    content = content.replace(insert_point, new_aside + '\n\n      {/* Modal Overlay for Pre-Test Instructions */}')
else:
    # Try a looser match
    idx = content.find('{/* Modal Overlay for Pre-Test Instructions */}')
    if idx != -1:
        # Step back to find the closing div of the flex row
        # We know it ends with </div>
        before = content[:idx].rstrip()
        if before.endswith('</div>'):
            content = before[:-6] + new_aside + '\n\n      {/* Modal Overlay for Pre-Test Instructions */}' + content[idx + len('{/* Modal Overlay for Pre-Test Instructions */}'):]


with open('e:/shrey main/clarifyx/project/src/pages/StudyPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Chat relocation complete")
