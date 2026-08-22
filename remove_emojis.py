import os

replacements = {
    '🦫': 'CS',
    '⚡ ': '', '⚡': '',
    '🛒 ': '', '🛒': '',
    '🎮 ': '', '🎮': '',
    '⚙️ ': '', '⚙️': '',
    '🚪 ': '', '🚪': '',
    '📋 ': '', '📋': '',
    '🚀 ': '', '🚀': '',
    '📝 ': '', '📝': '',
    '✨ ': '', '✨': '',
    '👤 ': '', '👤': 'AVT',
    '🔒 ': '', '🔒': '',
    '📦 ': '', '📦': '',
    '💎 ': '', '💎': '',
    '🔑 ': '', '🔑': '',
    '🔄 ': '', '🔄': '',
    '🔍 ': '', '🔍': '',
    '🕵️‍♂️': '404',
    '🏦 ': '', '🏦': '',
    '💳 ': '', '💳': '',
    '📱 ': '', '📱': '',
    '⚠️ ': '', '⚠️': '',
    '⏳ ': '', '⏳': '',
    '🎉': '',
    '🛡️ ': '', '🛡️': '',
    '📘 ': '', '📘': '',
    '💬 ': '', '💬': '',
    '✈️ ': '', '✈️': '',
    '📜 ': '', '📜': '',
    '🧾': '',
    '✅ ': '', '✅': '',
    '❌ ': '', '❌': '',
    'ℹ️ ': '', 'ℹ️': '',
    '💾 ': '', '💾': '',
    '🗑️ ': '', '🗑️': '',
    '👁️ ': '', '👁️': '',
    '✏️ ': '', '✏️': '',
    '🔥 ': '', '🔥': '',
    '🏷️ ': '', '🏷️': '',
    '📷 ': '', '📷': '',
    '⚔️ ': '', '⚔️': ''
}

def replace_in_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        for k, v in replacements.items():
            content = content.replace(k, v)
            
        # Fix empty layout divs
        content = content.replace('<div class="feature-icon animate-float"></div>', '<div class="feature-icon animate-float">Auto</div>')
        content = content.replace('<div class="feature-icon animate-float" style="animation-delay: 1s; background: rgba(16,185,129,0.1); border-color: rgba(16,185,129,0.3); box-shadow: 0 0 20px rgba(16,185,129,0.3);"></div>', '<div class="feature-icon animate-float" style="animation-delay: 1s; background: rgba(16,185,129,0.1); border-color: rgba(16,185,129,0.3); box-shadow: 0 0 20px rgba(16,185,129,0.3);">Safe</div>')
        content = content.replace('<div class="feature-icon animate-float" style="animation-delay: 2s; background: rgba(244,63,94,0.1); border-color: rgba(244,63,94,0.3); box-shadow: 0 0 20px rgba(244,63,94,0.3);"></div>', '<div class="feature-icon animate-float" style="animation-delay: 2s; background: rgba(244,63,94,0.1); border-color: rgba(244,63,94,0.3); box-shadow: 0 0 20px rgba(244,63,94,0.3);">VIP</div>')
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
    except Exception as e:
        print(f"Error processing {filepath}: {e}")

for root, dirs, files in os.walk('C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\CapySITO_Shop'):
    for file in files:
        if file.endswith('.html') or file.endswith('.js'):
            replace_in_file(os.path.join(root, file))

print("Done removing emojis.")
