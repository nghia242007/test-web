import re
with open('admin.html', 'r', encoding='utf-8') as f:
    c = f.read()

c = c.replace(
    "const newId = document.getElementById('c-id').value.trim().toLowerCase();",
    "const newId = document.getElementById('c-id').value.trim().toLowerCase().replace(/\\s+/g, '-');"
)

with open('admin.html', 'w', encoding='utf-8') as f:
    f.write(c)
