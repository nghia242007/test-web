import os
import re

filepath = r'C:\Users\Admin\.gemini\antigravity\scratch\CapySITO_Shop\products.html'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Remove product-grid class from products-container
content = content.replace('<div class="product-grid" id="products-container">', '<div id="products-container">')

# New renderProducts logic
new_render_logic = '''
const catNames = {
    'acc': 'Acc Roblox',
    'item': 'Item & Gear',
    'robux': 'Robux',
    'pass': 'Game Pass'
};

function renderProducts(products) {
    const container = document.getElementById('products-container');
    
    if(products.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">404</div>
                <h3>Không tìm thấy sản phẩm</h3>
                <p>Thử điều chỉnh lại bộ lọc hoặc từ khóa tìm kiếm nhé!</p>
            </div>
        `;
        return;
    }
    
    // Group products by category
    const grouped = {};
    products.forEach(p => {
        if (!grouped[p.category]) grouped[p.category] = [];
        grouped[p.category].push(p);
    });
    
    let html = '';
    
    for (const cat in grouped) {
        const catProducts = grouped[cat];
        const catName = catNames[cat] || cat.toUpperCase();
        
        html += `
        <div class="category-section" style="margin-bottom: 50px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 12px;">
                <h2 style="font-size: 24px; font-weight: 900; color: var(--text); text-transform: uppercase;">${catName}</h2>
                ${currentCat === 'all' ? `<button class="btn btn-outline btn-sm" onclick="filterCat('${cat}', document.querySelector('.cat-list a[onclick*=\\'${cat}\\']'))">Khám phá</button>` : ''}
            </div>
            <div class="product-grid">
                ${catProducts.map((p, i) => {
                    let badgeHtml = '';
                    if (p.badge) badgeHtml = \`<span class="badge badge-${p.badge} product-badge-abs">${p.badgeText}</span>\`;
                    
                    return \`
                    <div class="card product-card" style="opacity:1; animation: fadeIn 0.4s ease forwards; animation-delay: ${(i%4)*0.05}s">
                        <div class="product-img-wrapper" style="cursor:pointer;" onclick="window.location.href='product.html?id=${p.id}'">
                            ${badgeHtml}
                            <img src="${p.image}" class="product-img" alt="${p.name}">
                        </div>
                        <div class="product-info">
                            <div class="product-tags">
                                ${p.tags.slice(0,2).map(t => \`<span class="product-tag">${t}</span>\`).join('')}
                            </div>
                            <h3 class="product-title" style="cursor:pointer;" onclick="window.location.href='product.html?id=${p.id}'">${p.name}</h3>
                            <div class="product-price-row">
                                <span class="product-price">${formatPrice(p.price)}</span>
                                ${p.oldPrice ? \`<span class="product-old-price">${formatPrice(p.oldPrice)}</span>\` : ''}
                            </div>
                            <button class="btn btn-primary" style="width: 100%;" onclick="Store.addToCart('${p.id}', 1)">
                                Chọn Mua
                            </button>
                        </div>
                    </div>\`;
                }).join('')}
            </div>
        </div>
        `;
    }
    
    container.innerHTML = html;
}
'''

content = re.sub(r'function renderProducts\(products\) \{.*?\n\}', new_render_logic.strip(), content, flags=re.DOTALL)

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)
print('Updated products.html layout')
