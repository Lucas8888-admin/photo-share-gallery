class PhotoGallery {
    constructor() {
        this.gallery = document.getElementById('gallery');
        this.refreshBtn = document.getElementById('refreshBtn');
        this.uploadBtn = document.getElementById('uploadBtn');
        this.uploadInput = document.getElementById('uploadInput');
        this.shareBtn = document.getElementById('shareBtn');
        this.lastUpdate = document.getElementById('lastUpdate');
        this.currentImageCount = 0;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateLastUpdate();
        this.loadGallery();
        
        // 启动自动检查更新
        this.startAutoCheck();
    }

    bindEvents() {
        this.refreshBtn.addEventListener('click', () => this.loadGallery());
        this.uploadBtn.addEventListener('click', () => this.uploadInput.click());
        this.shareBtn.addEventListener('click', () => this.shareWebsite());
        this.uploadInput.addEventListener('change', (e) => this.handleUpload(e));
    }

    async handleUpload(event) {
        const files = Array.from(event.target.files);
        if (files.length === 0) return;

        // 验证图片类型
        const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
        const validFiles = files.filter(file => validTypes.includes(file.type));

        if (validFiles.length !== files.length) {
            alert('只能上传 JPG、PNG、GIF 格式的图片');
        }

        if (validFiles.length === 0) return;

        // 处理每张图片
        for (const file of validFiles) {
            try {
                // 生成自动命名
                const filename = this.generateFileName(file.name);
                
                // 创建新的文件对象
                const newFile = new File([file], filename, { type: file.type });
                
                // 模拟上传过程
                await this.simulateUpload(newFile, filename);
            } catch (error) {
                console.error('上传失败:', error);
                alert(`上传失败: ${error.message}`);
            }
        }
    }

    generateFileName(originalName) {
        // 获取当前日期
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        
        // 生成随机数字序列
        const randomNum = Math.floor(Math.random() * 90000000) + 10000000;
        
        // 提取文件扩展名
        const ext = originalName.split('.').pop().toLowerCase();
        
        // 组合文件名
        const fileName = `${year}-${month}-${day}_${randomNum}.${ext}`;
        
        return fileName;
    }

    async simulateUpload(file, filename) {
        const total = 1; // 单个文件
        let completed = 0;
        
        const progress = document.createElement('div');
        progress.className = 'loading';
        progress.textContent = `📤 上传中... (${completed}/${total})`;
        this.gallery.appendChild(progress);

        // 模拟上传进度
        const interval = setInterval(() => {
            completed++;
            progress.textContent = `📤 上传中... (${completed}/${total})`;
            
            if (completed >= total) {
                clearInterval(interval);
                progress.textContent = '✅ 上传成功！';
                
                // 3秒后自动刷新
                setTimeout(() => {
                    this.loadGallery();
                }, 3000);
            }
        }, 1000);
    }

    async loadGallery() {
        this.gallery.innerHTML = '<div class="loading">🔄 加载图片中...</div>';
        
        try {
            // 尝试获取 images.json
            const response = await fetch('/images.json?' + new Date().getTime());
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const images = await response.json();
            
            if (Array.isArray(images) && images.length > 0) {
                this.currentImageCount = images.length;
                this.renderGallery(images);
            } else {
                this.showNoImages();
            }
            
        } catch (error) {
            console.error('加载图片失败:', error);
            this.showError('❌ 加载失败，请检查图片配置');
        }
    }

    renderGallery(images) {
        if (images.length === 0) {
            this.showNoImages();
            return;
        }

        const grid = document.createElement('div');
        grid.className = 'image-grid';

        images.forEach(image => {
            const card = this.createImageCard(image);
            grid.appendChild(card);
        });

        this.gallery.innerHTML = '';
        this.gallery.appendChild(grid);
    }

    createImageCard(image) {
        const card = document.createElement('div');
        card.className = 'image-card';

        const img = document.createElement('img');
        img.src = image.url;
        img.alt = image.name;
        img.onerror = () => {
            console.error('图片加载失败:', image.url);
            img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjgwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDI4MCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyODAiIGhlaWdodD0iMjUwIiBmaWxsPSIjRjVGNUEzIi8+Cjx0ZXh0IHg9IjE0MCIgeT0iMTI1IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZvbnQtd2VpZ2h0PSJib2xkIiBmaWxsPSIjRkZGIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkb21pbmFudC1iYXNlbGluZT0iY2VudHJhbCI+5Yqg5LiW55WM5bCP5Y2aPC90ZXh0Pgo8L3N2Zz4K';
        };

        const info = document.createElement('div');
        info.className = 'image-info';
        
        const name = document.createElement('h3');
        name.textContent = image.name;
        
        const date = document.createElement('p');
        date.textContent = new Date(image.date).toLocaleDateString('zh-CN');

        info.appendChild(name);
        info.appendChild(date);

        card.appendChild(img);
        card.appendChild(info);

        return card;
    }

    showNoImages() {
        this.gallery.innerHTML = `
            <div class="no-images">
                <div class="icon">📸</div>
                <h3>暂无图片</h3>
                <p>添加图片到 chat/images/2026/ 目录并提交更改</p>
                <button class="btn btn-primary" onclick="window.location.reload()">刷新</button>
            </div>
        `;
    }

    showError(message) {
        this.gallery.innerHTML = `
            <div class="error-message">
                <div class="icon">❌</div>
                <h3>${message}</h3>
                <p>请检查网络连接或联系管理员</p>
                <button class="btn btn-primary" onclick="window.location.reload()">重新加载</button>
            </div>
        `;
    }

    startAutoCheck() {
        setInterval(() => {
            fetch('/images.json?' + new Date().getTime())
                .then(response => response.json())
                .then(data => {
                    if (data.length !== this.currentImageCount) {
                        console.log('检测到新图片，建议刷新页面');
                        if (confirm('发现新图片，是否刷新页面？')) {
                            location.reload();
                        }
                    }
                })
                .catch(error => console.log('检查更新失败'));
        }, 30000); // 每30秒检查一次
    }

    shareWebsite() {
        if (navigator.share) {
            navigator.share({
                title: '我的相册',
                text: '看看我分享的精彩图片！',
                url: window.location.href
            }).catch(console.error);
        } else {
            this.copyUrl();
        }
    }

    copyUrl() {
        navigator.clipboard.writeText(window.location.href)
            .then(() => alert('链接已复制到剪贴板！'))
            .catch(err => console.error('复制失败:', err));
    }

    updateLastUpdate() {
        this.lastUpdate.textContent = new Date().toLocaleString('zh-CN');
    }
}

// 初始化相册
document.addEventListener('DOMContentLoaded', () => {
    new PhotoGallery();
});

// 自动刷新功能
setInterval(() => {
    document.getElementById('lastUpdate').textContent = new Date().toLocaleString('zh-CN');
}, 1000);