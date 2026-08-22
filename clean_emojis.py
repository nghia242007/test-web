import re
import os

def remove_emoji(text):
    emoji_pattern = re.compile(
        "["
        u"\U0001F600-\U0001F64F"  # emoticons
        u"\U0001F300-\U0001F5FF"  # symbols & pictographs
        u"\U0001F680-\U0001F6FF"  # transport & map symbols
        u"\U0001F1E0-\U0001F1FF"  # flags
        u"\U00002702-\U000027B0"
        u"\U000024C2-\U0000252F"
        u"\U00002600-\U000026FF"
        u"\U00002190-\U000021FF"
        u"\U00002300-\U000023FF"
        u"\U00002500-\U000025FF"
        u"\u200D" # zero width joiner
        u"\uFE0F" # Variation Selector-16
        "]+", flags=re.UNICODE)
    return emoji_pattern.sub(r'', text)

for root, dirs, files in os.walk(r'C:\Users\Admin\.gemini\antigravity\scratch\CapySITO_Shop'):
    for file in files:
        if file.endswith('.html') or file.endswith('.js'):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            new_content = remove_emoji(content)
            
            # Clean up potential leftovers
            new_content = new_content.replace('<span></span>', '')
            new_content = new_content.replace('<span> </span>', '')
            
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)

print("All emojis aggressively removed!")
