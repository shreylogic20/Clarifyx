import re

with open('e:/shrey main/clarifyx/project/src/pages/StudyPage.tsx', 'r', encoding='utf-8') as f:
    original_code = f.read()

def extract_block(code, start_marker, end_marker):
    start_idx = code.find(start_marker)
    end_idx = code.find(end_marker, start_idx) + len(end_marker)
    if start_idx == -1 or end_idx < len(end_marker):
        return None, code
    return code[start_idx:end_idx], code[:start_idx] + code[end_idx:]

print("Extraction started")
