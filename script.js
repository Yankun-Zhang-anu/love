/* ====== 通用工具函数 ====== */
function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function escapeAttr(str) {
    return str.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ====== Tab 切换 ====== */
var tabTitles = {
    'tab-home': '我们的日记',
    'tab-diary': '情侣日记',
    'tab-journey': '我们一起走过的路',
    'tab-menu': 'Love Menu'
};

function switchTab(tabId) {
    var content = document.getElementById('app-content');
    var panels = document.querySelectorAll('.tab-panel');
    var btns = document.querySelectorAll('.tab-btn');

    panels.forEach(function(p) { p.classList.remove('active'); });
    btns.forEach(function(b) { b.classList.remove('active'); });

    var target = document.getElementById(tabId);
    target.classList.add('active');

    var btn = document.querySelector('.tab-btn[data-tab="' + tabId + '"]');
    if (btn) btn.classList.add('active');

    document.getElementById('app-title').textContent = tabTitles[tabId] || '我们的日记';
    content.scrollTop = 0;

    animateChildren(target);
}

/* ====== 子元素逐个进入动画 ====== */
function animateChildren(container) {
    var items = container.querySelectorAll('.animate-in');
    items.forEach(function(el, i) {
        el.classList.remove('visible');
        setTimeout(function() {
            el.classList.add('visible');
        }, 100 + i * 120);
    });
}

/* ====== 头像上传预览 + 本地持久化 ====== */
function previewAvatar(input) {
    var file = input.files[0];
    if (!file) return;
    var key = input.parentElement.dataset.key;
    var reader = new FileReader();
    reader.onload = function(e) {
        var dataUrl = e.target.result;
        var img = input.parentElement.querySelector('img');
        img.src = dataUrl;
        img.classList.add('loaded');
        try { localStorage.setItem(key, dataUrl); } catch(ex) {}
    };
    reader.readAsDataURL(file);
}

function loadSavedAvatars() {
    document.querySelectorAll('.avatar[data-key]').forEach(function(avatar) {
        var saved = localStorage.getItem(avatar.dataset.key);
        if (saved) {
            var img = avatar.querySelector('img');
            img.src = saved;
            img.classList.add('loaded');
        }
    });
}

/* ====== 情侣日记 ====== */
function addDiary() {
    var dateInput = document.getElementById('diary-date');
    var hisInput = document.getElementById('diary-his');
    var hersInput = document.getElementById('diary-hers');

    var hisText = hisInput.value.trim();
    var hersText = hersInput.value.trim();
    if (!hisText && !hersText) return;

    var weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    var dateStr;
    if (dateInput.value) {
        var d = new Date(dateInput.value + 'T00:00:00');
        dateStr = d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 · 周' + weekdays[d.getDay()];
    } else {
        var d = new Date();
        dateStr = d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 · 周' + weekdays[d.getDay()];
    }

    var card = document.createElement('div');
    card.className = 'diary-card animate-in';

    var html = '<div class="diary-date">' + escapeHtml(dateStr) + '</div>';
    if (hisText) {
        html += '<div class="diary-section"><div class="diary-label his">他 说</div>'
              + '<div class="diary-text his-border">' + escapeHtml(hisText) + '</div></div>';
    }
    if (hersText) {
        html += '<div class="diary-section"><div class="diary-label hers">她 说</div>'
              + '<div class="diary-text hers-border">' + escapeHtml(hersText) + '</div></div>';
    }
    card.innerHTML = html;

    var list = document.getElementById('diary-list');
    list.prepend(card);
    requestAnimationFrame(function() {
        requestAnimationFrame(function() { card.classList.add('visible'); });
    });

    dateInput.value = '';
    hisInput.value = '';
    hersInput.value = '';
    saveDiaries();
}

function saveDiaries() {
    var cards = document.querySelectorAll('#diary-list .diary-card');
    var data = [];
    cards.forEach(function(card) {
        var date = card.querySelector('.diary-date').textContent;
        var hisEl = card.querySelector('.his-border');
        var hersEl = card.querySelector('.hers-border');
        data.push({
            date: date,
            his: hisEl ? hisEl.textContent : '',
            hers: hersEl ? hersEl.textContent : ''
        });
    });
    try { localStorage.setItem('couple-diaries', JSON.stringify(data)); } catch(ex) {}
}

function loadSavedDiaries() {
    var saved = localStorage.getItem('couple-diaries');
    if (!saved) return;
    var data = JSON.parse(saved);
    var list = document.getElementById('diary-list');
    list.innerHTML = '';
    data.forEach(function(item) {
        var card = document.createElement('div');
        card.className = 'diary-card animate-in';
        var html = '<div class="diary-date">' + item.date + '</div>';
        if (item.his) {
            html += '<div class="diary-section"><div class="diary-label his">他 说</div>'
                  + '<div class="diary-text his-border">' + item.his + '</div></div>';
        }
        if (item.hers) {
            html += '<div class="diary-section"><div class="diary-label hers">她 说</div>'
                  + '<div class="diary-text hers-border">' + item.hers + '</div></div>';
        }
        card.innerHTML = html;
        list.appendChild(card);
    });
}

/* ====== 回忆相册 ====== */
var defaultMemories = [
    {
        location: '杭州 · 西湖',
        date: '2025 年 10 月',
        desc: '那天下着小雨，湖面上雾蒙蒙的。你说雨天的西湖最美，我说有你在的西湖最美。虽然有点傻，但你笑了，那个画面我一直记得。',
        photos: ['', '', '']
    },
    {
        location: '厦门 · 环岛路',
        date: '2025 年 8 月',
        desc: '沿着海边骑了很久的车，风很大，你在后座一直笑。后来我们坐在礁石上看日落，你靠在我肩上，什么都没说，但那是我最幸福的傍晚。',
        photos: ['', '', '']
    },
    {
        location: '我们的小家',
        date: '2025 年 12 月',
        desc: '第一次一起布置圣诞树，灯串缠了好几遍才弄好。你挂上最后一颗星星的时候，整个房间亮了起来。那一刻我想，这就是家的感觉。',
        photos: ['', '', '']
    }
];

function getMemories() {
    var saved = localStorage.getItem('couple-memories');
    return saved ? JSON.parse(saved) : defaultMemories;
}

function saveMemories(data) {
    try { localStorage.setItem('couple-memories', JSON.stringify(data)); } catch(ex) {}
}

function buildPhotoSlotHTML(src, label) {
    var loadedClass = src ? ' loaded' : '';
    var srcAttr = src ? ' src="' + src + '"' : '';
    return '<div class="photo-slot" onclick="this.querySelector(\'input\').click()">'
         + '<input type="file" accept="image/*" onchange="handleMemoryPhoto(this)">'
         + '<img alt="照片"' + srcAttr + ' class="' + loadedClass + '">'
         + '<div class="slot-placeholder"><span class="slot-icon">+</span><span class="slot-label">' + (label || '添加照片') + '</span></div>'
         + '</div>';
}

function renderMemoryCard(item, index) {
    var card = document.createElement('div');
    card.className = 'memory-card animate-in';
    card.dataset.index = index;

    var gridHTML = '<div class="photo-grid">';
    gridHTML += buildPhotoSlotHTML(item.photos[0], '添加封面照片');
    gridHTML += buildPhotoSlotHTML(item.photos[1], '添加照片');
    gridHTML += buildPhotoSlotHTML(item.photos[2], '添加照片');
    gridHTML += '</div>';

    var infoHTML = '<div class="memory-info">'
        + '<div class="memory-meta">'
        + '<span class="memory-location">' + escapeHtml(item.location) + '</span>'
        + '<span class="memory-date">' + escapeHtml(item.date) + '</span>'
        + '</div>'
        + '<p class="memory-desc">' + escapeHtml(item.desc) + '</p>'
        + '<div class="memory-actions">'
        + '<button class="btn-sm" onclick="editMemory(' + index + ')">编 辑</button>'
        + '<button class="btn-sm danger" onclick="deleteMemory(' + index + ')">删 除</button>'
        + '</div></div>';

    var editHTML = '<div class="memory-edit">'
        + '<div class="form-group form-row">'
        + '<div class="form-group"><label class="form-label">地 点</label>'
        + '<input class="form-input edit-location" value="' + escapeAttr(item.location) + '"></div>'
        + '<div class="form-group"><label class="form-label">日 期</label>'
        + '<input class="form-input edit-date" value="' + escapeAttr(item.date) + '"></div>'
        + '</div>'
        + '<div class="form-group"><label class="form-label">回忆文案</label>'
        + '<textarea class="form-textarea edit-desc">' + escapeHtml(item.desc) + '</textarea></div>'
        + '<div class="edit-actions">'
        + '<button class="btn-sm" onclick="saveMemoryEdit(' + index + ')">保 存</button>'
        + '<button class="btn-sm" onclick="cancelMemoryEdit(' + index + ')">取 消</button>'
        + '</div></div>';

    card.innerHTML = gridHTML + infoHTML + editHTML;
    return card;
}

function renderAllMemories() {
    var list = document.getElementById('memory-list');
    list.innerHTML = '';
    var data = getMemories();
    data.forEach(function(item, i) {
        list.appendChild(renderMemoryCard(item, i));
    });
}

function editMemory(index) {
    var card = document.querySelector('.memory-card[data-index="' + index + '"]');
    card.classList.add('editing');
}

function cancelMemoryEdit(index) {
    var card = document.querySelector('.memory-card[data-index="' + index + '"]');
    card.classList.remove('editing');
    var data = getMemories();
    var slots = card.querySelectorAll('.photo-slot');
    slots.forEach(function(slot, i) {
        var img = slot.querySelector('img');
        var src = data[index].photos[i] || '';
        if (src) { img.src = src; img.classList.add('loaded'); }
        else { img.removeAttribute('src'); img.classList.remove('loaded'); }
    });
}

function saveMemoryEdit(index) {
    var card = document.querySelector('.memory-card[data-index="' + index + '"]');
    var data = getMemories();

    data[index].location = card.querySelector('.edit-location').value.trim() || '未命名地点';
    data[index].date = card.querySelector('.edit-date').value.trim() || '';
    data[index].desc = card.querySelector('.edit-desc').value.trim() || '';

    var slots = card.querySelectorAll('.photo-slot img');
    data[index].photos = [];
    slots.forEach(function(img) {
        data[index].photos.push(img.classList.contains('loaded') ? img.src : '');
    });

    saveMemories(data);
    renderAllMemories();
}

function deleteMemory(index) {
    if (!confirm('确定要删除这条回忆吗？')) return;
    var data = getMemories();
    data.splice(index, 1);
    saveMemories(data);
    renderAllMemories();
}

function addMemory() {
    var data = getMemories();
    data.push({ location: '', date: '', desc: '', photos: ['', '', ''] });
    saveMemories(data);
    renderAllMemories();

    var lastIndex = data.length - 1;
    var newCard = document.querySelector('.memory-card[data-index="' + lastIndex + '"]');
    newCard.classList.add('visible');
    newCard.classList.add('editing');
    setTimeout(function() { newCard.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 100);
}

function handleMemoryPhoto(input) {
    var file = input.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(e) {
        var img = input.parentElement.querySelector('img');
        img.src = e.target.result;
        img.classList.add('loaded');
    };
    reader.readAsDataURL(file);
}

/* ====== Love Menu ====== */
var defaultMenuItems = [
    {
        name: '草莓吐司',
        desc: '周末早晨你做的第一道菜，虽然面包烤焦了一点，但加了满满的草莓和奶油，是最甜的早餐。',
        price: '一个拥抱',
        photo: ''
    },
    {
        name: '番茄意面',
        desc: '我们第一次一起下厨的作品，酱汁溅到了你的围裙上，但味道意外地好。',
        price: '一个亲亲',
        photo: ''
    },
    {
        name: '热可可',
        desc: '冬天夜里的专属饮品，你总是往我的杯子里多加一颗棉花糖。',
        price: '窝在沙发看一部电影',
        photo: ''
    }
];

function getMenuItems() {
    var saved = localStorage.getItem('love-menu');
    return saved ? JSON.parse(saved) : defaultMenuItems;
}

function saveMenuItems(data) {
    try { localStorage.setItem('love-menu', JSON.stringify(data)); } catch(ex) {}
}

var menuEditingIndex = -1;

function renderMenuCard(item, index) {
    var card = document.createElement('div');
    card.className = 'menu-card animate-in';
    card.dataset.index = index;

    var photoLoadedClass = item.photo ? ' loaded' : '';
    var photoSrc = item.photo ? ' src="' + escapeAttr(item.photo) + '"' : '';

    var photoHTML = '<div class="menu-photo">'
        + '<img alt="菜品照片"' + photoSrc + ' class="' + photoLoadedClass + '">'
        + '<div class="photo-placeholder"><span class="ph-icon">+</span><span class="ph-text">暂无照片</span></div>'
        + '</div>';

    var priceDisplay = item.price ? escapeHtml(item.price) : '';

    var bodyHTML = '<div class="menu-body">'
        + '<div class="menu-name">' + escapeHtml(item.name || '未命名菜品') + '</div>'
        + '<div class="menu-desc">' + escapeHtml(item.desc) + '</div>'
        + '<div class="menu-price-row">'
        + '<span class="menu-price">' + priceDisplay + '</span>'
        + '<span class="menu-card-actions">'
        + '<button class="btn-sm" onclick="openMenuModal(' + index + ')">编辑</button>'
        + '<button class="btn-sm danger" onclick="deleteMenuItem(' + index + ')">删除</button>'
        + '</span></div></div>';

    card.innerHTML = photoHTML + bodyHTML;
    return card;
}

function renderAllMenu() {
    var list = document.getElementById('menu-list');
    var empty = document.getElementById('menu-empty');
    list.innerHTML = '';
    var data = getMenuItems();
    if (data.length === 0) {
        empty.style.display = 'block';
    } else {
        empty.style.display = 'none';
        data.forEach(function(item, i) {
            list.appendChild(renderMenuCard(item, i));
        });
    }
}

function openMenuModal(index) {
    menuEditingIndex = index;
    var overlay = document.getElementById('menu-modal-overlay');
    var title = document.getElementById('menu-modal-title');
    var nameInput = document.getElementById('modal-menu-name');
    var descInput = document.getElementById('modal-menu-desc');
    var priceInput = document.getElementById('modal-menu-price');
    var photoPreview = document.getElementById('modal-photo-preview');

    if (index >= 0) {
        title.textContent = '编辑菜品';
        var data = getMenuItems();
        var item = data[index];
        nameInput.value = item.name;
        descInput.value = item.desc;
        priceInput.value = item.price;
        if (item.photo) {
            photoPreview.src = item.photo;
            photoPreview.classList.add('loaded');
        } else {
            photoPreview.removeAttribute('src');
            photoPreview.classList.remove('loaded');
        }
    } else {
        title.textContent = '新增菜品';
        nameInput.value = '';
        descInput.value = '';
        priceInput.value = '';
        photoPreview.removeAttribute('src');
        photoPreview.classList.remove('loaded');
    }

    overlay.style.display = 'flex';
    requestAnimationFrame(function() {
        requestAnimationFrame(function() {
            overlay.classList.add('show');
        });
    });
    nameInput.focus();
}

function closeMenuModal() {
    var overlay = document.getElementById('menu-modal-overlay');
    overlay.classList.remove('show');
    setTimeout(function() {
        overlay.style.display = 'none';
    }, 350);
}

function closeMenuModalOnOverlay(e) {
    if (e.target === e.currentTarget) closeMenuModal();
}

function saveMenuFromModal() {
    var data = getMenuItems();
    var nameInput = document.getElementById('modal-menu-name');
    var descInput = document.getElementById('modal-menu-desc');
    var priceInput = document.getElementById('modal-menu-price');
    var photoPreview = document.getElementById('modal-photo-preview');

    var item = {
        name: nameInput.value.trim() || '未命名菜品',
        desc: descInput.value.trim(),
        price: priceInput.value.trim(),
        photo: photoPreview.classList.contains('loaded') ? photoPreview.src : ''
    };

    if (menuEditingIndex >= 0) {
        data[menuEditingIndex] = item;
    } else {
        data.push(item);
    }

    saveMenuItems(data);
    renderAllMenu();
    closeMenuModal();

    if (menuEditingIndex < 0) {
        var lastIndex = data.length - 1;
        setTimeout(function() {
            var newCard = document.querySelector('.menu-card[data-index="' + lastIndex + '"]');
            if (newCard) {
                newCard.classList.add('visible');
                newCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 100);
    }
}

function deleteMenuItem(index) {
    if (!confirm('确定要删除这道菜吗？')) return;
    var data = getMenuItems();
    data.splice(index, 1);
    saveMenuItems(data);
    renderAllMenu();
}

function handleModalPhoto(input) {
    var file = input.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(e) {
        var img = document.getElementById('modal-photo-preview');
        img.src = e.target.result;
        img.classList.add('loaded');
    };
    reader.readAsDataURL(file);
}

/* ====== PWA / Service Worker ====== */
function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol === 'file:') return;

    window.addEventListener('load', function() {
        navigator.serviceWorker.register('./service-worker.js').catch(function(error) {
            console.warn('Service worker registration failed:', error);
        });
    });
}

/* ====== 初始化 ====== */
loadSavedAvatars();
loadSavedDiaries();
renderAllMemories();
renderAllMenu();
registerServiceWorker();

// 首页动画
requestAnimationFrame(function() {
    requestAnimationFrame(function() {
        animateChildren(document.getElementById('tab-home'));
    });
});
