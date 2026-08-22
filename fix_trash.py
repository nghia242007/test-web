import os

with open('cart.html', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace('<button class="cart-item-remove" onclick="removeItem(\'${p.id}\')"></button>', '<button class="cart-item-remove" onclick="removeItem(\'${p.id}\')">🗑️</button>')

with open('cart.html', 'w', encoding='utf-8') as f:
    f.write(content)
