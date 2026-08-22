import re

with open('admin.html', 'r', encoding='utf-8') as f:
    c = f.read()

# Sidebar replace
c = c.replace(
    '<li><a onclick="switchTab(\'categories\', this)">Danh mục Game</a></li>\n            <li><a onclick="switchTab(\'products\', this)">Sản phẩm</a></li>',
    '<li><a onclick="switchTab(\'store\', this)">🎮 Cửa Hàng</a></li>'
)

# Rename tab-categories to tab-store
c = c.replace('id="tab-categories" class="tab-content"', 'id="tab-store" class="tab-content"')

# Find and move TAB: PRODUCTS content
match = re.search(r'<!-- TAB: PRODUCTS -->(.*?)<!-- TAB: ORDERS -->', c, re.DOTALL)
if match:
    products_content = match.group(1)
    
    # Remove original TAB: PRODUCTS
    c = c.replace(f'<!-- TAB: PRODUCTS -->{products_content}', '')
    
    # Modify products_content to just be a block inside tab-store
    products_content_cleaned = products_content.replace('id="tab-products" class="tab-content"', 'style="margin-top: 60px;"')
    
    # Append inside tab-store (right before TAB: ORDERS)
    c = c.replace('<!-- TAB: ORDERS -->', f'<!-- GỘP SẢN PHẨM VÀO ĐÂY -->\n{products_content_cleaned}\n        <!-- TAB: ORDERS -->')

with open('admin.html', 'w', encoding='utf-8') as f:
    f.write(c)

print("Merged tabs")
