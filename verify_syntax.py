import re
with open('products.html', 'r', encoding='utf-8') as f:
    c = f.read()

if r'\`' in c:
    print('Still has escaped backticks!')
    c = c.replace(r'\`', '`')
    with open('products.html', 'w', encoding='utf-8') as f:
        f.write(c)
    print('Fixed now.')
else:
    print('Clean!')
