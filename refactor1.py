import re

with open('e:/shrey main/clarifyx/project/src/pages/StudyPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Rename panelOpen to configOpen
content = content.replace('const [panelOpen, setPanelOpen] = useState(true);', 'const [configOpen, setConfigOpen] = useState(true);')
content = content.replace('setPanelOpen((p) => !p)', 'setConfigOpen((p) => !p)')
content = content.replace('{panelOpen ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}', '{configOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}')
content = content.replace("{panelOpen ? 'Hide Panel' : 'Show Panel'}", "{configOpen ? 'Hide Config' : 'Show Config'}")

with open('e:/shrey main/clarifyx/project/src/pages/StudyPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
