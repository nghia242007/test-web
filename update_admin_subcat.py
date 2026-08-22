import os

# Update app.js
with open(r'assets/js/app.js', 'r', encoding='utf-8') as f:
    c = f.read()

c = c.replace("category: 'bloxfruit',", "category: 'bloxfruit', subCategory: 'Acc VIP',")
c = c.replace("category: 'freefire',", "category: 'freefire', subCategory: 'Acc VIP',")
c = c.replace("category: 'lienquan',", "category: 'lienquan', subCategory: 'Acc Giá Rẻ',")

with open(r'assets/js/app.js', 'w', encoding='utf-8') as f:
    f.write(c)

# Update admin.html
with open(r'admin.html', 'r', encoding='utf-8') as f:
    c = f.read()

# Add to table header
c = c.replace("<th>Game (Danh mục)</th>", "<th>Game</th><th>Phân loại</th>")

# Add to table body (inside products-table-body map)
c = c.replace("<td>${catName.toUpperCase()}</td>", "<td>${catName.toUpperCase()}</td><td>${p.subCategory || 'Khác'}</td>")

# Add input to modal
modal_insert = """
                <div class="form-group">
                    <label>Danh mục (Game)</label>
                    <select class="form-control" id="p-category"></select>
                </div>
                <div class="form-group">
                    <label>Phân loại nhỏ (Vd: Túi mù, Giá rẻ...)</label>
                    <input type="text" class="form-control" id="p-subcategory" placeholder="Tùy chọn">
                </div>
"""
c = c.replace("""
                <div class="form-group">
                    <label>Danh mục (Game)</label>
                    <select class="form-control" id="p-category">
                        <!-- Render by JS -->
                    </select>
                </div>
""", modal_insert)

# Add to openProductModal
c = c.replace("document.getElementById('p-name').value = '';", "document.getElementById('p-name').value = '';\n    document.getElementById('p-subcategory').value = '';")

# Add to editProduct
c = c.replace("document.getElementById('p-name').value = p.name;", "document.getElementById('p-name').value = p.name;\n    document.getElementById('p-subcategory').value = p.subCategory || '';")

# Add to saveProduct
c = c.replace("category: document.getElementById('p-category').value,", "category: document.getElementById('p-category').value,\n        subCategory: document.getElementById('p-subcategory').value.trim(),")

with open(r'admin.html', 'w', encoding='utf-8') as f:
    f.write(c)
