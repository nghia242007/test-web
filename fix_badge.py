import re
with open('admin.html', 'r', encoding='utf-8') as f:
    c = f.read()

badge_html = """
            <div class="form-group">
                <label>Badge (HOT, SALE, NEW...)</label>
                <input type="text" class="form-control" id="p-badge" placeholder="Tùy chọn">
            </div>
"""

c = c.replace(
    '<div class="form-group">\n                <label>Mô tả chi tiết</label>',
    badge_html + '            <div class="form-group">\n                <label>Mô tả chi tiết</label>'
)

with open('admin.html', 'w', encoding='utf-8') as f:
    f.write(c)
print('Fixed p-badge missing error.')
