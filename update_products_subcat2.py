import re

with open('products.html', 'r', encoding='utf-8') as f:
    c = f.read()

new_logic = r"""
    // Group products by category and subCategory
    const grouped = {};
    products.forEach(p => {
        const sub = p.subCategory ? p.subCategory.trim() : 'Sản phẩm khác';
        const key = p.category + '::' + sub;
        if (!grouped[key]) grouped[key] = { category: p.category, subCategory: sub, items: [] };
        grouped[key].items.push(p);
    });
    
    let html = '';
    
    for (const key in grouped) {
        const group = grouped[key];
        const catProducts = group.items;
        
        const catObj = allCategories.find(c => c.id === group.category);
        const catName = catObj ? catObj.name : group.category.toUpperCase();
        
        let sectionTitle = group.subCategory.toUpperCase();
        if (currentCat === 'all') {
            sectionTitle = `${catName} - ${sectionTitle}`;
        }
        
        html += `
        <div class="category-section" style="margin-bottom: 50px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 12px;">
                <h2 style="font-size: 24px; font-weight: 900; color: var(--text); text-transform: uppercase;">${sectionTitle}</h2>
                ${currentCat === 'all' ? `<button class="btn btn-outline btn-sm" onclick="filterCat('${group.category}', document.querySelector('.cat-list a[onclick*=\\'${group.category}\\']'))">Xem thêm</button>` : ''}
            </div>
            <div class="product-grid">
"""

c = re.sub(r'// Group products by category.*?<div class="product-grid">', new_logic.strip(), c, flags=re.DOTALL)

with open('products.html', 'w', encoding='utf-8') as f:
    f.write(c)
