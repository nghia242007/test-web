import os

def replace_in_file(filepath, replacements):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    for k, v in replacements.items():
        content = content.replace(k, v)
        
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

base_dir = r'C:\Users\Admin\.gemini\antigravity\scratch\CapySITO_Shop'

# header.html
replace_in_file(os.path.join(base_dir, 'components', 'header.html'), {
    '<span class="cart-count"': '🛒\n                <span class="cart-count"'
})

# index.html
replace_in_file(os.path.join(base_dir, 'index.html'), {
    'Thêm vào giỏ': '🛒 Thêm vào giỏ'
})

# products.html
replace_in_file(os.path.join(base_dir, 'products.html'), {
    'Ch\u1ecdn Mua': '🛒 Chọn Mua',
    'Chọn Mua': '🛒 Chọn Mua'
})

# cart.html
replace_in_file(os.path.join(base_dir, 'cart.html'), {
    '<div class="empty-cart-icon"></div>': '<div class="empty-cart-icon">🛒</div>'
})

print("Restored shopping cart emoji.")
