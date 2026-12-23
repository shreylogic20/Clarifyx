import re

with open('src/pages/StudyPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Change the chat button rendering in center container
old_chat_button = """            {/* Toggle chat sidebar button */}
            <button 
              onClick={() => setIsChatOpen(!isChatOpen)}
              className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-ink-300 transition-colors hover:bg-white/[0.1] hover:text-ink-100"
              title={isChatOpen ? "Hide AI Tutor" : "Show AI Tutor"}
            >
              {isChatOpen ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>"""

new_chat_button = """            {/* Toggle chat sidebar button */}
            {!isChatOpen && (
              <button 
                onClick={() => setIsChatOpen(true)}
                className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-ink-300 transition-colors hover:bg-white/[0.1] hover:text-ink-100"
                title="Show AI Tutor"
              >
                <ChevronLeft size={18} />
              </button>
            )}"""

content = content.replace(old_chat_button, new_chat_button)

# 2. Change the chat box header close button
old_close_button = """              <button onClick={() => setIsChatOpen(false)} className="text-ink-400 hover:text-ink-200 transition-colors lg:hidden">
                <X size={18} />
              </button>"""

new_close_button = """              <button 
                onClick={() => setIsChatOpen(false)} 
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-ink-300 transition-colors hover:bg-white/[0.1] hover:text-ink-100"
                title="Hide AI Tutor"
              >
                <ChevronRight size={18} />
              </button>"""

content = content.replace(old_close_button, new_close_button)

# 3. Swap the resources box and the settings box, and make them stack vertically
# The layout starts at: <div className="flex flex-col lg:flex-row gap-6">
# Let's extract everything inside this div up to the closing tag of this flex container.

start_marker = '                  <div className="flex flex-col lg:flex-row gap-6">'
end_marker = '                  {/* Generate Button positioned compactly under everything */}'

start_idx = content.find(start_marker)
end_idx = content.find(end_marker)

if start_idx != -1 and end_idx != -1:
    section_content = content[start_idx:end_idx]
    
    # Inside this section, we have:
    # 1. flex container start
    # 2. {/* Settings Controls (Vertically Stacked) */} ...
    # 3. {/* Resources Box (Right Side) */} ...
    # 4. </div> closing flex container
    
    # We can split by the Resources Box comment
    res_marker = '{/* Resources Box (Right Side) */}'
    settings_idx = section_content.find('{/* Settings Controls (Vertically Stacked) */}')
    res_idx = section_content.find(res_marker)
    
    if settings_idx != -1 and res_idx != -1:
        # Settings block starts at settings_idx, ends at res_idx
        settings_block = section_content[settings_idx:res_idx]
        # Resources block starts at res_idx, ends before the last </div>
        # Find the last </div> before end
        last_div = section_content.rfind('</div>')
        res_block = section_content[res_idx:last_div]
        
        # We need to change the flex container from lg:flex-row to flex-col only
        new_container_start = '                  <div className="flex flex-col gap-6">\n'
        
        # Modify widths in the blocks
        # Remove w-full lg:w-[320px] shrink-0 from Resources Box
        res_block = res_block.replace('className="w-full lg:w-[320px] shrink-0 space-y-6"', 'className="w-full space-y-6"')
        # Modify the inner h-full min-h-[300px] if needed, we can just leave it or remove h-full
        res_block = res_block.replace('flex flex-col h-full min-h-[300px]', 'flex flex-col min-h-[250px]')
        
        new_section_content = new_container_start + "                    " + res_block + "                    " + settings_block + "                  </div>\n\n"
        
        content = content[:start_idx] + new_section_content + content[end_idx:]

with open('src/pages/StudyPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print("Updated successfully")
