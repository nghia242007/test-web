import os
import re

with open('products.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix the escaped backticks which cause JS syntax error
content = content.replace(r'\`', '`')
# Also fix the weird single quote escape if any
content = content.replace(r"\\'", "'")

with open('products.html', 'w', encoding='utf-8') as f:
    f.write(content)
print("Fixed products.html")
