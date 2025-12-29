// ==================== 笔尖世界引擎 v1.0 ====================
// 专业写作工具

// 全局状态
const APP = {
    project: {
        name: '我的项目',
        chapters: [
            {id: 1, title: '第一章 开始', content: ''}
        ],
        materials: [],
        characters: [],
        settings: {
            dailyGoal: 3000,
            autoSave: true
        }
    },
    current: {
        chapterIndex: 0,
        startTime: Date.now(),
        todayWords: 0
    },
    stats: {
        totalWords: 0,
        writingMinutes: 0
    }
};

// ========== 初始化 ==========
window.onload = function() {
    loadProject();
    initEditor();
    startTimer();
    console.log('笔尖世界已加载');
};

// 加载项目
function loadProject() {
    const saved = localStorage.getItem('starMoonProject');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            APP.project = {...APP.project, ...data};
            renderChapterTree();
            loadChapter(0);
        } catch (e) {
            console.error('加载项目失败', e);
        }
    }
}

// 保存项目
function saveProject() {
    saveCurrentChapter();
    localStorage.setItem('starMoonProject', JSON.stringify(APP.project));
    alert('✅ 项目已保存！');
}

// ========== 章节管理 ==========
function renderChapterTree() {
    const tree = document.getElementById('chapterTree');
    let html = `
        <div class="tree-node" onclick="selectNode(this, 'project')">
            <span class="tree-icon">📚</span>
            <span>${APP.project.name}</span>
        </div>
    `;

    APP.project.chapters.forEach((ch, i) => {
        const active = i === APP.current.chapterIndex ? 'active' : '';
        html += `
            <div class="tree-node chapter ${active}" onclick="selectChapter(this, ${i})">
                <span class="tree-icon">📄</span>
                <span>${ch.title}</span>
            </div>
        `;
    });

    tree.innerHTML = html;
}

function addChapter() {
    const title = prompt('请输入章节标题：', `第${APP.project.chapters.length + 1}章`);
    if (!title) return;

    APP.project.chapters.push({
        id: Date.now(),
        title: title,
        content: ''
    });

    renderChapterTree();
    selectChapter(null, APP.project.chapters.length - 1);
    saveProject();
}

function selectChapter(el, index) {
    if (index < 0 || index >= APP.project.chapters.length) return;

    saveCurrentChapter();
    APP.current.chapterIndex = index;
    loadChapter(index);

    // 更新UI
    document.querySelectorAll('.tree-node').forEach(n => n.classList.remove('active'));
    if (el) el.classList.add('active');
}

function loadChapter(index) {
    const ch = APP.project.chapters[index];
    document.getElementById('chapterTitle').value = ch.title;
    document.getElementById('mainEditor').value = ch.content || '';
    updateWordCount();
}

function saveCurrentChapter() {
    const index = APP.current.chapterIndex;
    if (index >= 0 && index < APP.project.chapters.length) {
        APP.project.chapters[index].title = document.getElementById('chapterTitle').value;
        APP.project.chapters[index].content = document.getElementById('mainEditor').value;
    }
}

// ========== 编辑器功能 ==========
function initEditor() {
    const editor = document.getElementById('mainEditor');

    // 实时字数统计
    editor.addEventListener('input', () => {
        updateWordCount();
        autoSave();
    });

    // 选中文本统计
    editor.addEventListener('mouseup', updateSelection);
    editor.addEventListener('keyup', updateSelection);
}

function updateWordCount() {
    const content = document.getElementById('mainEditor').value;
    const words = content.length;

    document.getElementById('currentWords').textContent = words;

    // 更新项目统计
    APP.stats.totalWords = APP.project.chapters.reduce((sum, ch) => sum + (ch.content || '').length, 0);
    document.getElementById('totalWords').textContent = APP.stats.totalWords;
    document.getElementById('totalChapters').textContent = APP.project.chapters.length;

    // 更新今日进度
    updateDailyProgress();
}

function updateSelection() {
    const editor = document.getElementById('mainEditor');
    const selected = editor.value.substring(editor.selectionStart, editor.selectionEnd);
    document.getElementById('selectedWords').textContent = selected.length;
}

function updateDailyProgress() {
    const goal = APP.project.settings.dailyGoal;
    const written = APP.current.todayWords;

    document.getElementById('dailyGoal').textContent = goal;
    document.getElementById('dailyWritten').textContent = written;

    const percent = Math.min((written / goal) * 100, 100);
    document.getElementById('dailyProgress').style.width = percent + '%';
}

// 自动保存
let autoSaveTimer;
function autoSave() {
    if (!APP.project.settings.autoSave) return;

    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => {
        saveCurrentChapter();
        localStorage.setItem('starMoonProject', JSON.stringify(APP.project));
    }, 3000);
}

// ========== 定时器 ==========
function startTimer() {
    let minutes = 0;

    setInterval(() => {
        minutes++;
        APP.stats.writingMinutes = minutes;
        document.getElementById('writingTime').textContent = minutes + '分钟';

        // 计算写作速度
        if (minutes > 0) {
            const speed = Math.floor(APP.stats.totalWords / (minutes / 60));
            document.getElementById('currentSpeed').textContent = speed;
        }
    }, 60000); // 每分钟更新
}

// ========== 工具面板 ==========
function toggleRightPanel() {
    document.getElementById('rightPanel').classList.toggle('collapsed');
}

function switchToolTab(index) {
    document.querySelectorAll('.tool-tab').forEach((tab, i) => {
        tab.classList.toggle('active', i === index);
    });

    document.querySelectorAll('.tool-panel').forEach((panel, i) => {
        panel.classList.toggle('active', i === index);
    });
}

// ========== AI助手功能 ==========

// 智能续写
function aiContinue() {
    const editor = document.getElementById('mainEditor');
    const current = editor.value;

    if (!current || current.length < 100) {
        alert('请先写一些内容再使用续写功能！');
        return;
    }

    showModal('智能续写', '<div style="text-align: center; padding: 20px;">正在分析内容，生成续写...</div>');

    setTimeout(() => {
        // 简单的续写逻辑
        const lastPart = current.substring(current.length - 200);
        let continued = '';

        if (lastPart.includes('说') || lastPart.includes('道')) {
            continued = '\n\n听到这话，林峰眉头一皱，心中暗道：看来，这事儿比想象的要复杂。他沉默片刻，缓缓开口："既然如此，那咱们就直说了吧。"';
        } else if (lastPart.includes('看') || lastPart.includes('望')) {
            continued = '\n\n就在这时，远处传来一阵脚步声。林峰警觉地抬起头，只见几个人正朝这边走来，为首那人，脸上挂着冷笑。';
        } else {
            continued = '\n\n林峰深吸一口气，他知道，真正的考验才刚刚开始。无论前方有什么在等着他，他都已经做好了准备。';
        }

        editor.value += continued;
        updateWordCount();
        closeModal();
        alert('✅ 续写完成！');
    }, 1500);
}

// 拆书分析
function aiAnalyze() {
    const editor = document.getElementById('mainEditor');
    let text = editor.value.substring(editor.selectionStart, editor.selectionEnd);

    if (!text) text = editor.value;

    if (!text || text.length < 200) {
        alert('请选中至少200字的文本进行分析！');
        return;
    }

    showModal('拆书分析', '<div style="text-align: center; padding: 20px;">正在分析中...</div>');

    setTimeout(() => {
        const result = {
            字数: text.length,
            题材: detectGenre(text),
            节奏: text.length / text.split(/[。！？]/).length < 20 ? '快节奏' : '慢节奏',
            卖点: detectSellPoints(text),
            建议: []
        };

        result.建议 = [
            `文本节奏偏${result.节奏}，适合${result.节奏 === '快节奏' ? '爽文快餐' : '细腻描写'}`,
            `识别到${result.卖点.length}个卖点，可以继续强化`,
            `题材为${result.题材}，建议参考该题材的爆款套路`
        ];

        let html = `
            <div class="card">
                <h4>📊 分析结果</h4>
                <p><strong>字数：</strong>${result.字数}</p>
                <p><strong>题材：</strong>${result.题材}</p>
                <p><strong>节奏：</strong>${result.节奏}</p>
                <p><strong>卖点：</strong>${result.卖点.join('、')}</p>
            </div>
            <div class="card">
                <h4>💡 创作建议</h4>
                ${result.建议.map(s => `<p>• ${s}</p>`).join('')}
            </div>
        `;

        showModal('拆书分析结果', html);
    }, 1000);
}

function detectGenre(text) {
    if (text.includes('灵气') || text.includes('修仙') || text.includes('境界')) return '玄幻';
    if (text.includes('公司') || text.includes('办公室') || text.includes('项目')) return '都市';
    if (text.includes('官府') || text.includes('江湖') || text.includes('客栈')) return '古代';
    return '现代';
}

function detectSellPoints(text) {
    const points = [];
    if (text.includes('打脸') || text.includes('震惊')) points.push('打脸');
    if (text.includes('逆袭') || text.includes('翻身')) points.push('逆袭');
    if (text.includes('装逼') || text.includes('碾压')) points.push('装逼');
    if (text.includes('复仇') || text.includes('报仇')) points.push('复仇');
    return points.length > 0 ? points : ['日常'];
}

// 生成章节
function aiGenerateChapter() {
    const title = prompt('请输入章节标题：', '第X章');
    if (!title) return;

    const points = prompt('请输入本章要点（可选）：', '主角遇到危机，展现实力');

    showModal('生成章节', '<div style="text-align: center; padding: 20px;">正在生成章节内容...</div>');

    setTimeout(() => {
        let content = `${title}\n\n`;

        // 简单的章节生成
        const paragraphs = [
            `林峰推开门，眼前的一切让他眉头微皱。`,
            `"就你？"对面那人冷笑，"也配在这里？"`,
            `林峰没有说话，只是淡淡地看了他一眼。这一眼，却让那人心头一颤。`,
            `"怎么，不服？"林峰终于开口，声音平静，却带着一丝让人心悸的威压。`,
            `众人面面相觑，他们没想到，这个看似普通的年轻人，竟然有如此气势。`,
            `"好，很好。"林峰点点头，"既然这样，那我就让你们见识见识，什么叫做真正的实力。"`,
            `话音未落，整个房间的气氛骤然一变。所有人都感受到了一股恐怖的压迫感，仿佛有什么巨兽苏醒了一般。`,
            `"这...这怎么可能？！"刚才还嚣张的那人，此刻脸色苍白如纸。`,
            `林峰淡淡一笑："现在，还觉得我不配吗？"`,
            `这一章，注定会让所有人铭记。因为他们终于明白，有些人，是真的惹不起。`,
            `【本章完】`
        ];

        content = paragraphs.join('\n\n');

        document.getElementById('mainEditor').value = content;
        document.getElementById('chapterTitle').value = title;
        updateWordCount();

        closeModal();
        alert('✅ 章节生成完成！');
    }, 2000);
}

// 生成人设
function aiGenerateCharacter() {
    showModal('生成人设', `
        <div class="form-group">
            <label>角色姓名</label>
            <input type="text" id="charName" placeholder="如：林峰">
        </div>
        <div class="form-group">
            <label>角色定位</label>
            <select id="charRole">
                <option>主角</option>
                <option>配角</option>
                <option>反派</option>
            </select>
        </div>
        <button class="btn btn-primary" onclick="doGenerateCharacter()">生成</button>
    `);
}

function doGenerateCharacter() {
    const name = document.getElementById('charName').value || '林峰';
    const role = document.getElementById('charRole').value;

    const char = {
        姓名: name,
        定位: role,
        外貌: `${randomChoice(['方脸', '国字脸', '瓜子脸'])}，${randomChoice(['单眼皮', '双眼皮'])}，身高${randomChoice(['一米七', '一米八', '一米七五'])}，体重${randomChoice(['一百五', '一百三', '两百'])}。${randomChoice(['左眼角有疤', '走路一瘸一拐', '说话带口音'])}。`,
        性格: `${randomChoice(['嗓门大', '说话慢', '话少'])}，${randomChoice(['抽烟', '喝酒', '抖腿'])}，${randomChoice(['打牌', '钓鱼', '看书'])}。`,
        背景: `${randomChoice(['工人家庭', '农村', '城市'])}，${randomChoice(['高中', '大学'])}毕业，${randomChoice(['打工', '创业', '无业'])}，${randomChoice(['当过兵', '坐过牢', '离过婚'])}。`
    };

    let html = `
        <div class="card">
            <h4>👤 ${char.姓名} - ${char.定位}</h4>
            <p><strong>外貌：</strong>${char.外貌}</p>
            <p><strong>性格：</strong>${char.性格}</p>
            <p><strong>背景：</strong>${char.背景}</p>
        </div>
        <button class="btn btn-success" onclick="saveToMaterial('character', ${JSON.stringify(char)})">保存到素材库</button>
    `;

    showModal('人设生成结果', html);
}

function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// ========== 素材库 ==========
function addMaterial() {
    showModal('添加素材', `
        <div class="form-group">
            <label>素材标题</label>
            <input type="text" id="materialTitle" placeholder="如：办公室场景">
        </div>
        <div class="form-group">
            <label>素材内容</label>
            <textarea id="materialContent" rows="5" placeholder="描述素材内容..."></textarea>
        </div>
        <button class="btn btn-primary" onclick="doAddMaterial()">添加</button>
    `);
}

function doAddMaterial() {
    const title = document.getElementById('materialTitle').value;
    const content = document.getElementById('materialContent').value;

    if (!title || !content) {
        alert('请填写完整！');
        return;
    }

    APP.project.materials.push({
        id: Date.now(),
        title: title,
        content: content
    });

    renderMaterials();
    saveProject();
    closeModal();
}

function renderMaterials() {
    const list = document.getElementById('materialList');
    let html = '';

    APP.project.materials.forEach(m => {
        html += `
            <div class="material-item" onclick="insertMaterial(this)" data-content="${m.content}">
                <h5>📝 ${m.title}</h5>
                <p>${m.content.substring(0, 50)}...</p>
            </div>
        `;
    });

    list.innerHTML = html;
}

function insertMaterial(el) {
    const content = el.dataset.content || el.querySelector('p').textContent;
    const editor = document.getElementById('mainEditor');
    const pos = editor.selectionStart;

    editor.value = editor.value.substring(0, pos) + '\n' + content + '\n' + editor.value.substring(pos);
    editor.focus();
    updateWordCount();
}

// ========== 导出功能 ==========
function exportProject() {
    saveCurrentChapter();

    let text = `${APP.project.name}\n\n${'='.repeat(50)}\n\n`;

    APP.project.chapters.forEach(ch => {
        text += `${ch.title}\n\n${ch.content || ''}\n\n${'='.repeat(50)}\n\n`;
    });

    const blob = new Blob([text], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${APP.project.name}_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    alert('✅ 导出成功！');
}

// ========== 写作目标 ==========
function setGoal() {
    const current = APP.project.settings.dailyGoal;
    const newGoal = prompt('设置每日写作目标（字数）：', current);

    if (newGoal && !isNaN(newGoal)) {
        APP.project.settings.dailyGoal = parseInt(newGoal);
        saveProject();
        updateDailyProgress();
        alert('✅ 目标已设置！');
    }
}

function wordCount() {
    alert(`📊 字数统计\n\n当前章节：${document.getElementById('mainEditor').value.length} 字\n总字数：${APP.stats.totalWords} 字\n章节数：${APP.project.chapters.length} 章`);
}

// ========== 模态框 ==========
function showModal(title, content) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = content;
    document.getElementById('aiModal').classList.add('show');
}

function closeModal() {
    document.getElementById('aiModal').classList.remove('show');
}

// 点击模态框外部关闭
document.addEventListener('click', (e) => {
    const modal = document.getElementById('aiModal');
    if (e.target === modal) {
        closeModal();
    }
});

// ========== 其他功能 ==========
function newProject() {
    if (!confirm('确定要新建项目吗？当前项目将被保存。')) return;

    saveProject();

    const name = prompt('请输入项目名称：', '新项目');
    if (!name) return;

    APP.project = {
        name: name,
        chapters: [{id: 1, title: '第一章', content: ''}],
        materials: [],
        characters: [],
        settings: {dailyGoal: 3000, autoSave: true}
    };

    APP.current.chapterIndex = 0;

    renderChapterTree();
    loadChapter(0);
    saveProject();
}

function showSearch() {
    const keyword = prompt('查找：');
    if (!keyword) return;

    const content = document.getElementById('mainEditor').value;
    const index = content.indexOf(keyword);

    if (index === -1) {
        alert('未找到！');
    } else {
        const editor = document.getElementById('mainEditor');
        editor.focus();
        editor.setSelectionRange(index, index + keyword.length);
        alert(`找到了！位置：${index}`);
    }
}

function showAITool(tool) {
    switch(tool) {
        case '拆书': aiAnalyze(); break;
        case '续写': aiContinue(); break;
        case '生成章节': aiGenerateChapter(); break;
        case '生成大纲': alert('功能开发中...'); break;
        case '生成人设': aiGenerateCharacter(); break;
    }
}

function selectNode(el, type) {
    if (type === 'project') {
        alert(`项目：${APP.project.name}\n\n总字数：${APP.stats.totalWords}\n章节数：${APP.project.chapters.length}`);
    }
}

function showMaterial() {
    switchToolTab(1);
}

// ========== 短剧生成 ==========
function generateDrama() {
    const theme = document.getElementById('drama-theme').value;
    const keyword = document.getElementById('drama-keyword').value.trim();
    const count = parseInt(document.getElementById('scene-count').value);

    if (!keyword) {
        alert('请输入关键词（主角名字）！');
        return;
    }

    const resultDiv = document.getElementById('drama-result');
    resultDiv.innerHTML = '<div style="text-align: center; padding: 20px; color: #667eea;">正在生成短剧剧本...</div>';

    setTimeout(() => {
        const drama = {
            标题: `${keyword}的${randomChoice(['逆袭', '崛起', '复仇', '传奇', '觉醒'])}`,
            主题: theme,
            梗概: generateDramaOutline(keyword, theme),
            场景: []
        };

        // 生成场景
        for (let i = 0; i < count; i++) {
            const locations = ['办公室', '酒店大堂', '街道', '会所', '豪宅', '公司', '餐厅', '会议室'];
            const location = locations[i % locations.length];
            const scene = {
                场景: i + 1,
                地点: location,
                描述: '',
                对话: []
            };

            if (i === 0) {
                // 开场：被羞辱
                scene.描述 = `${location}，${keyword}被众人嘲笑羞辱`;
                scene.对话 = [
                    `【反派】冷笑："就你这废物也配${randomChoice(['在这里', '跟我们一起', '拥有这个', '说这种话'])}？"`,
                    `【${keyword}】淡淡地说："${deAI('你们高兴就好')}"`
                ];
            } else if (i === count - 1) {
                // 结尾：身份曝光
                scene.描述 = `${location}，真相大白，所有人目瞪口呆`;
                scene.对话 = [
                    `【众人】震惊："什么？！他竟然是..."`,
                    `【${keyword}】："${deAI('现在知道怕了？晚了')}"`,
                    `【反派】颤抖："${deAI('对不起，我真的错了，求您放过我')}"`
                ];
            } else if (i === Math.floor(count / 2)) {
                // 中间转折：初露锋芒
                scene.描述 = `${location}，${keyword}稍微展示实力，众人开始怀疑`;
                scene.对话 = [
                    `【${keyword}】："${deAI('也罢，那我就让你们见识见识')}"`,
                    `【配角】惊讶："这...这怎么可能？！"`,
                    `【反派】脸色铁青："${deAI('有点东西，但还不够')}"`
                ];
            } else {
                // 其他场景：矛盾升级
                scene.描述 = `${location}，矛盾升级，${keyword}步步为营`;
                scene.对话 = [
                    `【反派】："${deAI('别以为这样就赢了')}"`,
                    `【${keyword}】："${deAI('是吗？那就继续看吧')}"`
                ];
            }

            drama.场景.push(scene);
        }

        // 渲染结果
        let html = `
            <div style="background: #f0f4ff; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                <h3 style="color: #667eea; margin-bottom: 10px;">📺 ${drama.标题}</h3>
                <p style="margin-bottom: 5px;"><strong>主题：</strong>${drama.主题}</p>
                <p><strong>梗概：</strong>${drama.梗概}</p>
            </div>
        `;

        drama.场景.forEach(s => {
            html += `
                <div style="background: white; padding: 12px; border-left: 3px solid #667eea; margin-bottom: 10px; border-radius: 5px;">
                    <h5 style="color: #667eea; margin-bottom: 8px;">场景${s.场景}：${s.地点}</h5>
                    <p style="margin-bottom: 8px;"><strong>描述：</strong>${s.描述}</p>
                    <p style="margin-bottom: 5px;"><strong>对话：</strong></p>
                    ${s.对话.map(d => `<p style="margin-left: 15px; margin-bottom: 3px;">• ${d}</p>`).join('')}
                </div>
            `;
        });

        html += `<button class="btn btn-success" onclick="saveToEditor('drama')">💾 保存到编辑器</button>`;
        resultDiv.innerHTML = html;

        // 保存数据
        window.currentDramaData = drama;
    }, 1500);
}

function generateDramaOutline(name, theme) {
    const outlines = {
        '都市逆袭': `${name}被人羞辱，终于爆发，展现真实身份，原来是隐藏大佬！`,
        '霸总回归': `${name}低调回归，众人不识，经过一系列打脸，最终王者归来！`,
        '赘婿崛起': `${name}忍辱负重三年，今朝一朝觉醒，碾压所有对手！`,
        '真千金归来': `${name}被冒牌货顶替多年，真相大白，众人跪地求饶！`,
        '神医下山': `${name}医术通神，下山救人，顺便打脸无数！`
    };
    return outlines[theme] || `${name}的精彩故事即将展开...`;
}

// ========== 漫剧生成 ==========
function generateComic() {
    const theme = document.getElementById('comic-theme').value;
    const keyword = document.getElementById('comic-keyword').value.trim();
    const count = parseInt(document.getElementById('panel-count').value);

    if (!keyword) {
        alert('请输入主角名字！');
        return;
    }

    const resultDiv = document.getElementById('comic-result');
    resultDiv.innerHTML = '<div style="text-align: center; padding: 20px; color: #667eea;">正在生成漫剧脚本...</div>';

    setTimeout(() => {
        const comic = {
            标题: `${keyword}${getComicTitle(theme)}`,
            风格: theme,
            分镜: []
        };

        // 生成分镜
        for (let i = 0; i < count; i++) {
            const panelTypes = ['开场', '对话', '行动', '战斗', '转折', '高潮', '结尾'];
            const typeIndex = Math.min(Math.floor(i / count * panelTypes.length), panelTypes.length - 1);
            const type = panelTypes[typeIndex];

            const panel = {
                分镜: i + 1,
                类型: type,
                画面: generatePanelScene(keyword, type, theme, i),
                动作: generatePanelAction(keyword, type, i),
                对话: generatePanelDialogue(keyword, type, i),
                特效: generatePanelEffect(type, i)
            };

            comic.分镜.push(panel);
        }

        // 渲染结果
        let html = `
            <div style="background: #fff4e6; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                <h3 style="color: #ff8c00; margin-bottom: 10px;">🎨 ${comic.标题}</h3>
                <p><strong>风格：</strong>${comic.风格}</p>
            </div>
        `;

        comic.分镜.forEach(p => {
            html += `
                <div style="background: white; padding: 12px; border-left: 3px solid #ff8c00; margin-bottom: 10px; border-radius: 5px;">
                    <h5 style="color: #ff8c00; margin-bottom: 8px;">分镜${p.分镜} [${p.类型}]</h5>
                    <p style="margin-bottom: 5px;"><strong>📷 画面：</strong>${p.画面}</p>
                    <p style="margin-bottom: 5px;"><strong>🎬 动作：</strong>${p.动作}</p>
                    <p style="margin-bottom: 5px;"><strong>💬 对话：</strong>${p.对话}</p>
                    <p style="margin-bottom: 5px;"><strong>✨ 特效：</strong>${p.特效}</p>
                </div>
            `;
        });

        html += `<button class="btn btn-success" onclick="saveToEditor('comic')">💾 保存到编辑器</button>`;
        resultDiv.innerHTML = html;

        // 保存数据
        window.currentComicData = comic;
    }, 1500);
}

function getComicTitle(theme) {
    const titles = {
        '热血战斗': '的战斗传说',
        '悬疑推理': '的推理之路',
        '校园恋爱': '的青春物语',
        '奇幻冒险': '的冒险日记',
        '都市职场': '的职场风云'
    };
    return titles[theme] || '的故事';
}

function generatePanelScene(name, type, theme, index) {
    const positions = ['画面中央', '画面左侧', '画面右侧', '画面上方', '画面下方'];
    const pos = positions[index % positions.length];

    const scenes = {
        '开场': `远景，${name}站在${pos}，背景是${getThemeBackground(theme)}`,
        '对话': `中景，${name}位于${pos}，与对方对视`,
        '行动': `动态镜头，${name}从${pos}移动，速度感强烈`,
        '战斗': `近景特写，${name}位于${pos}，肌肉紧绷，气势凛然`,
        '转折': `仰视角度，${name}位于${pos}，表情剧变`,
        '高潮': `大全景，${name}位于${pos}，背景爆炸效果`,
        '结尾': `远景淡出，${name}背影位于${pos}，夕阳余晖`
    };

    return scenes[type] || `${name}位于${pos}`;
}

function generatePanelAction(name, type, index) {
    const actions = {
        '开场': ['眺望远方', '深呼吸', '握紧拳头', '眼神坚定'],
        '对话': ['冷笑一声', '皱起眉头', '点头', '摇头'],
        '行动': ['快速奔跑', '跃起', '转身', '闪避'],
        '战斗': ['一拳轰出', '挥剑', '格挡', '反击'],
        '转折': ['震惊', '愤怒', '觉醒', '爆发'],
        '高潮': ['终极爆发', '全力一击', '能量爆炸', '技能释放'],
        '结尾': ['转身离去', '仰天长啸', '平静站立', '微笑']
    };

    const actionList = actions[type] || ['站立'];
    return `${name}${randomChoice(actionList)}`;
}

function generatePanelDialogue(name, type, index) {
    const dialogues = {
        '开场': ['终于来了', '等这一天等了很久', '开始了', '让我看看'],
        '对话': ['有意思', '是吗', '哦？', '然后呢'],
        '行动': ['来了！', '就是现在', '看招', '闪开'],
        '战斗': ['接招！', '这就是我的力量', '还没结束', '再来'],
        '转折': ['什么？！', '怎么可能', '原来如此', '我明白了'],
        '高潮': ['觉悟吧！', '结束了', '这就是终结', '见证奇迹'],
        '结尾': ['不过如此', '结束了', '再见', '...']
    };

    const dialogueList = dialogues[type] || ['...'];
    return `【${name}】"${deAI(randomChoice(dialogueList))}"`;
}

function generatePanelEffect(type, index) {
    const effects = {
        '开场': ['淡入', '光晕', '微风', '阳光'],
        '对话': ['对话框', '汗珠', '问号', '感叹号'],
        '行动': ['速度线', '残影', '风压', '扬尘'],
        '战斗': ['冲击波', '爆炸', '火花', '闪光'],
        '转折': ['震惊线', '背景变暗', '时间停止', '特写'],
        '高潮': ['能量爆发', '屏幕震动', '光柱', '全屏特效'],
        '结尾': ['淡出', '定格', '模糊', '渐黑']
    };

    const effectList = effects[type] || ['无'];
    return randomChoice(effectList);
}

function getThemeBackground(theme) {
    const backgrounds = {
        '热血战斗': '竞技场',
        '悬疑推理': '阴暗的房间',
        '校园恋爱': '樱花树下',
        '奇幻冒险': '神秘森林',
        '都市职场': '摩天大楼'
    };
    return backgrounds[theme] || '城市街道';
}

// ========== 工具函数 ==========
function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function deAI(text) {
    // 简单的去AI味处理
    const particles = ['吧', '呢', '啊', '嘛', '咯'];
    const phrases = ['得嘞', '绝了', '破防了', '好家伙'];

    if (Math.random() > 0.7) {
        return randomChoice(phrases) + '，' + text;
    }
    if (Math.random() > 0.6) {
        return text + randomChoice(particles);
    }
    return text;
}

function saveToEditor(type) {
    const editor = document.getElementById('mainEditor');
    let content = '';

    if (type === 'drama' && window.currentDramaData) {
        const d = window.currentDramaData;
        content = `【短剧】${d.标题}\n\n主题：${d.主题}\n梗概：${d.梗概}\n\n${'='.repeat(50)}\n\n`;

        d.场景.forEach(s => {
            content += `场景${s.场景}：${s.地点}\n`;
            content += `描述：${s.描述}\n`;
            content += `对话：\n`;
            s.对话.forEach(dialog => {
                content += `  ${dialog}\n`;
            });
            content += `\n`;
        });
    } else if (type === 'comic' && window.currentComicData) {
        const c = window.currentComicData;
        content = `【漫剧】${c.标题}\n\n风格：${c.风格}\n\n${'='.repeat(50)}\n\n`;

        c.分镜.forEach(p => {
            content += `分镜${p.分镜} [${p.类型}]\n`;
            content += `画面：${p.画面}\n`;
            content += `动作：${p.动作}\n`;
            content += `对话：${p.对话}\n`;
            content += `特效：${p.特效}\n\n`;
        });
    }

    if (content) {
        editor.value = content;
        updateWordCount();
        alert('✅ 已保存到编辑器！');
    }
}

// ========== 旧的榜单功能已移除，使用新的横置布局 ==========

// 加载TXT文件
function loadBookFile() {
    const fileInput = document.getElementById('book-file-upload');
    const file = fileInput.files[0];

    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const content = e.target.result;
        document.getElementById('custom-book-content').value = content;
        updateBookContentCount();
        alert(`✅ 文件加载成功！\n字数：${content.length} 字`);
    };
    reader.readAsText(file, 'UTF-8');
}

// 实时更新字数统计
document.addEventListener('DOMContentLoaded', function() {
    const textarea = document.getElementById('custom-book-content');
    if (textarea) {
        textarea.addEventListener('input', updateBookContentCount);
    }
});

function updateBookContentCount() {
    const content = document.getElementById('custom-book-content')?.value || '';
    const countEl = document.getElementById('book-content-count');
    if (countEl) {
        countEl.textContent = content.length;
    }
}

// 全文本深度拆书分析
function analyzeFullBook() {
    // 先检查是否选择了榜单书籍
    if (selectedBook) {
        // 使用榜单书籍进行分析
        analyzeSelectedRankBook();
        return;
    }

    // 如果没有选择榜单书籍，则使用自定义内容
    const content = document.getElementById('custom-book-content').value.trim();

    if (!content || content.length < 500) {
        alert('请先选择榜单小说或输入至少500字的小说内容！\n\n提示：\n1. 点击榜单小说选择\n2. 或粘贴完整小说内容（几万到几十万字）\n3. 或上传TXT文件');
        return;
    }

    const resultDiv = document.getElementById('book-analysis-result');

    // 触发布局变化：2/3 + 1/3
    const bookLayout = document.querySelector('.book-layout');
    const bookRight = document.querySelector('.book-right');
    if (bookLayout) bookLayout.classList.add('analyzing');
    if (bookRight) bookRight.classList.remove('collapsed');

    resultDiv.innerHTML = '<div style="text-align: center; padding: 20px; color: #ff6b6b;">正在进行全文本深度拆书分析...<br><br>分析中：章节识别、结构分析、人物关系、情节曲线...</div>';

    setTimeout(() => {
        const analysis = performFullTextAnalysis('自定义小说', content);
        renderFullAnalysisResult(analysis);
    }, 2000);
}

// 分析选中的榜单书籍
function analyzeSelectedRankBook() {
    if (!selectedBook) return;

    const resultDiv = document.getElementById('book-analysis-result');

    // 触发布局变化：2/3 + 1/3
    const bookLayout = document.querySelector('.book-layout');
    const bookRight = document.querySelector('.book-right');
    if (bookLayout) bookLayout.classList.add('analyzing');
    if (bookRight) bookRight.classList.remove('collapsed');

    // 显示分析提示
    resultDiv.innerHTML = `
        <div style="text-align: center; padding: 50px 20px;">
            <div style="font-size: 48px; margin-bottom: 20px;">📖</div>
            <h3 style="color: #667eea; margin-bottom: 15px;">正在分析《${selectedBook.title}》</h3>
            <p style="color: #999; margin-bottom: 10px;">作者：${selectedBook.author}</p>
            <p style="color: #999; margin-bottom: 20px;">类型：${selectedBook.genre} | 字数：${selectedBook.words}</p>
            <div style="background: #f0f4ff; padding: 15px; border-radius: 10px; display: inline-block;">
                ${selectedBook.tags ? selectedBook.tags.map(tag => `<span style="background: #667eea; color: white; padding: 4px 10px; border-radius: 15px; margin: 3px; display: inline-block; font-size: 12px;">${tag}</span>`).join('') : ''}
            </div>
            <div style="margin-top: 30px; color: #667eea;">
                <div style="font-size: 14px;">正在生成拆书分析报告...</div>
                <div style="font-size: 12px; color: #999; margin-top: 10px;">
                    分析维度：题材定位、爆点设计、节奏把控、受众画像
                </div>
            </div>
        </div>
    `;

    // 生成分析报告
    setTimeout(() => {
        const analysis = generateBookAnalysisFromMeta(selectedBook);
        renderBookAnalysisResult(analysis, selectedBook);
    }, 2000);
}

// ========== 深度拆书分析算法 ==========
function performDeepAnalysis(title, content, genre, tags) {
    const wordCount = content.length;
    const sentences = content.split(/[。！？]/).filter(s => s.trim());
    const avgSentenceLength = wordCount / sentences.length;

    // 节奏分析
    const pace = avgSentenceLength < 15 ? '极快' : avgSentenceLength < 25 ? '快' : avgSentenceLength < 35 ? '中等' : '慢';
    const paceScore = avgSentenceLength < 15 ? 95 : avgSentenceLength < 25 ? 85 : avgSentenceLength < 35 ? 70 : 60;

    // 卖点识别
    const sellPoints = detectSellPointsAdvanced(content);

    // 爽点识别
    const coolPoints = detectCoolPointsAdvanced(content);

    // 钩子识别
    const hooks = detectHooks(content);

    // 文风分析
    const style = analyzeWritingStyle(content);

    // 人物分析
    const characters = analyzeCharacters(content);

    // 对话比例
    const dialogueRatio = (content.match(/["「『]/g) || []).length / wordCount * 100;

    // 冲突密度
    const conflictWords = ['但是', '然而', '可是', '却', '竟然', '居然', '震惊', '愤怒', '冷笑', '怒'];
    const conflictCount = conflictWords.reduce((count, word) => count + (content.match(new RegExp(word, 'g')) || []).length, 0);
    const conflictDensity = conflictCount / (wordCount / 1000); // 每千字冲突数

    return {
        title,
        wordCount,
        genre,
        tags,
        pace,
        paceScore,
        sellPoints,
        coolPoints,
        hooks,
        style,
        characters,
        dialogueRatio: dialogueRatio.toFixed(1),
        conflictDensity: conflictDensity.toFixed(1),
        avgSentenceLength: avgSentenceLength.toFixed(1)
    };
}

// 高级题材识别
function detectGenreAdvanced(text) {
    const genres = {
        '都市修仙': ['灵气', '修仙', '境界', '灵力', '法宝'],
        '都市神医': ['医术', '针灸', '诊断', '病人', '药方'],
        '都市赘婿': ['赘婿', '入赘', '岳母', '老婆', '上门'],
        '玄幻': ['斗气', '魔法', '妖兽', '武技', '大陆'],
        '现代言情': ['爱情', '感情', '心动', '男朋友', '告白'],
        '都市': ['公司', '办公室', '项目', '合同', '老板']
    };

    for (let [genre, keywords] of Object.entries(genres)) {
        const matchCount = keywords.filter(k => text.includes(k)).length;
        if (matchCount >= 2) return genre;
    }

    return '都市';
}

// 高级标签识别
function detectTagsAdvanced(text) {
    const tagMap = {
        '逆袭': ['逆袭', '翻身', '崛起', '从此'],
        '打脸': ['打脸', '震惊', '傻眼', '跪', '求饶'],
        '装逼': ['装逼', '碾压', '秒杀', '不屑', '蝼蚁'],
        '收小弟': ['小弟', '跟随', '追随', '大哥', '老大'],
        '复仇': ['复仇', '报仇', '血债', '仇人'],
        '扮猪吃虎': ['低调', '隐藏', '不显山', '扮猪吃虎'],
        '系统': ['系统', '签到', '奖励', '任务'],
        '金手指': ['空间', '戒指', '传承', '秘籍']
    };

    const tags = [];
    for (let [tag, keywords] of Object.entries(tagMap)) {
        if (keywords.some(k => text.includes(k))) {
            tags.push(tag);
        }
    }

    return tags.length > 0 ? tags : ['日常'];
}

// 卖点识别
function detectSellPointsAdvanced(text) {
    const points = [];

    if (text.includes('身份') || text.includes('隐藏')) points.push('身份反转');
    if (text.includes('美女') || text.includes('女神')) points.push('美女环绕');
    if (text.includes('系统') || text.includes('签到')) points.push('金手指');
    if (text.includes('首富') || text.includes('董事长')) points.push('装逼打脸');
    if (text.includes('修炼') || text.includes('突破')) points.push('快速成长');
    if (text.includes('宝物') || text.includes('神器')) points.push('获得宝物');

    return points.length > 0 ? points : ['情节紧凑', '节奏明快'];
}

// 爽点识别
function detectCoolPointsAdvanced(text) {
    const points = [];

    if (text.match(/震惊|傻眼|呆住|愣住/)) points.push('打脸爽点：让敌人震惊');
    if (text.match(/跪|求饶|求您|对不起/)) points.push('复仇爽点：敌人跪地求饶');
    if (text.match(/董事长|总裁|首富|大佬/)) points.push('身份爽点：真实身份曝光');
    if (text.match(/美女|女神|倾国/)) points.push('异性爽点：美女主动');
    if (text.match(/碾压|秒杀|一招/)) points.push('实力爽点：碾压敌人');

    return points.length > 0 ? points : ['节奏流畅', '情节合理'];
}

// 钩子识别
function detectHooks(text) {
    const hooks = [];

    if (text.match(/^.*[？！]$/m)) hooks.push('悬念钩子：章节结尾留悬念');
    if (text.match(/这时|就在这时|突然/)) hooks.push('转折钩子：剧情突然转折');
    if (text.match(/难道|莫非|不会吧/)) hooks.push('疑问钩子：引发读者思考');
    if (text.match(/下一章|且看|欲知后事/)) hooks.push('预告钩子：预告后续');

    return hooks;
}

// 文风分析
function analyzeWritingStyle(text) {
    const styles = [];

    const dialogueRatio = (text.match(/["「『]/g) || []).length / text.length;
    if (dialogueRatio > 0.15) styles.push('对话流');
    else if (dialogueRatio < 0.05) styles.push('叙述流');

    const shortSentences = text.split(/[。！？]/).filter(s => s.length < 15).length;
    const totalSentences = text.split(/[。！？]/).length;
    if (shortSentences / totalSentences > 0.6) styles.push('短句快节奏');

    if (text.match(/嗯|啊|哦|呢|吧/g)?.length > text.length / 100) styles.push('口语化');

    return styles.length > 0 ? styles.join('、') : '平衡型';
}

// 人物分析
function analyzeCharacters(text) {
    const characters = [];

    // 简单识别常见人物
    const names = text.match(/[林王李张刘陈杨黄赵吴周徐孙马朱胡郭何高罗郑梁谢宋唐许韩冯邓曹彭曾肖田董袁潘于蒋蔡余杜叶程苏魏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方白邹孟熊秦][a-z\u4e00-\u9fa5]{1,2}/g) || [];
    const uniqueNames = [...new Set(names)].slice(0, 3);

    uniqueNames.forEach(name => {
        characters.push(name);
    });

    return characters.length > 0 ? characters : ['主角'];
}

// ========== 脑洞仿写方向推荐 ==========
function generateParodyDirections(analysis) {
    const directions = [];

    // 方向1：题材变换
    const genreMap = {
        '都市': '玄幻',
        '玄幻': '都市',
        '都市修仙': '古代修仙',
        '现代言情': '古代言情'
    };
    const newGenre = genreMap[analysis.genre] || '都市';
    directions.push({
        title: `题材变换法：${analysis.genre} → ${newGenre}`,
        desc: `保留核心爽点（${analysis.coolPoints.slice(0, 2).join('、')}），将背景从${analysis.genre}换成${newGenre}`,
        example: `原：都市装逼打脸 → 新：修仙界装逼打脸`
    });

    // 方向2：性别反转
    directions.push({
        title: '性别反转法：男主 → 女主',
        desc: `所有卖点保留，但主角性别反转，女性视角更受欢迎`,
        example: `原：赘婿逆袭 → 新：真千金归来`
    });

    // 方向3：时代变迁
    directions.push({
        title: '时代变迁法：现代 → 古代/未来',
        desc: `核心套路不变，更换时代背景，增加新鲜感`,
        example: `原：现代总裁 → 新：古代王爷 或 星际指挥官`
    });

    // 方向4：爽点叠加
    const extraCoolPoint = ['系统加持', '美女团宠', '天才觉醒', '神器在手'][Math.floor(Math.random() * 4)];
    directions.push({
        title: `爽点叠加法：原有爽点 + ${extraCoolPoint}`,
        desc: `在现有${analysis.coolPoints.length}个爽点基础上，再加一个${extraCoolPoint}，爽度翻倍`,
        example: `原：打脸 → 新：打脸 + ${extraCoolPoint}`
    });

    // 方向5：节奏调整
    const paceChange = analysis.pace === '极快' || analysis.pace === '快' ? '放慢节奏，增加细节' : '加快节奏，密集爽点';
    directions.push({
        title: `节奏调整法：${paceChange}`,
        desc: `当前节奏${analysis.pace}，可以${paceChange}，适配不同平台`,
        example: analysis.pace === '快' ? '原：快节奏爽文 → 新：慢热成长文' : '原：慢节奏 → 新：快节奏番茄爽文'
    });

    return directions;
}

// 渲染分析结果
function renderAnalysisResult(analysis, book) {
    const directions = generateParodyDirections(analysis);
    const resultDiv = document.getElementById('book-analysis-result');

    let html = `
        <div style="background: linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%); padding: 15px; border-radius: 8px; color: white; margin-bottom: 15px;">
            <h3 style="margin-bottom: 10px;">📖 ${analysis.title}</h3>
            <p style="font-size: 12px; opacity: 0.9;">题材：${analysis.genre} | 字数：${analysis.wordCount}字</p>
        </div>

        <!-- 核心指标 -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 15px;">
            <div style="background: #f8f9fa; padding: 10px; border-radius: 5px; text-align: center;">
                <div style="font-size: 24px; color: #ff6b6b; font-weight: bold;">${analysis.paceScore}</div>
                <div style="font-size: 11px; color: #666;">节奏评分</div>
            </div>
            <div style="background: #f8f9fa; padding: 10px; border-radius: 5px; text-align: center;">
                <div style="font-size: 24px; color: #4CAF50; font-weight: bold;">${analysis.coolPoints.length}</div>
                <div style="font-size: 11px; color: #666;">爽点数量</div>
            </div>
            <div style="background: #f8f9fa; padding: 10px; border-radius: 5px; text-align: center;">
                <div style="font-size: 18px; color: #2196F3; font-weight: bold;">${analysis.dialogueRatio}%</div>
                <div style="font-size: 11px; color: #666;">对话比例</div>
            </div>
            <div style="background: #f8f9fa; padding: 10px; border-radius: 5px; text-align: center;">
                <div style="font-size: 18px; color: #FF9800; font-weight: bold;">${analysis.conflictDensity}</div>
                <div style="font-size: 11px; color: #666;">冲突密度/千字</div>
            </div>
        </div>

        <!-- 详细分析 -->
        <div style="background: white; padding: 12px; border-left: 3px solid #ff6b6b; margin-bottom: 10px; border-radius: 5px;">
            <h5 style="color: #ff6b6b; margin-bottom: 8px;">🎯 卖点分析</h5>
            <p style="font-size: 12px; line-height: 1.6;">
                ${analysis.sellPoints.map(p => `<span style="background: #ffe0e0; padding: 3px 8px; border-radius: 3px; margin-right: 5px; display: inline-block; margin-bottom: 5px;">${p}</span>`).join('')}
            </p>
        </div>

        <div style="background: white; padding: 12px; border-left: 3px solid #4CAF50; margin-bottom: 10px; border-radius: 5px;">
            <h5 style="color: #4CAF50; margin-bottom: 8px;">💥 爽点拆解</h5>
            ${analysis.coolPoints.map(p => `<p style="font-size: 12px; margin-bottom: 5px;">• ${p}</p>`).join('')}
        </div>

        <div style="background: white; padding: 12px; border-left: 3px solid #2196F3; margin-bottom: 10px; border-radius: 5px;">
            <h5 style="color: #2196F3; margin-bottom: 8px;">🎣 钩子技巧</h5>
            ${analysis.hooks.length > 0 ? analysis.hooks.map(h => `<p style="font-size: 12px; margin-bottom: 5px;">• ${h}</p>`).join('') : '<p style="font-size: 12px; color: #999;">暂未识别到明显钩子</p>'}
        </div>

        <div style="background: white; padding: 12px; border-left: 3px solid #FF9800; margin-bottom: 10px; border-radius: 5px;">
            <h5 style="color: #FF9800; margin-bottom: 8px;">✍️ 文风特点</h5>
            <p style="font-size: 12px;">
                <strong>节奏：</strong>${analysis.pace}（平均句长${analysis.avgSentenceLength}字）<br>
                <strong>风格：</strong>${analysis.style}<br>
                <strong>标签：</strong>${analysis.tags.map(t => `<span style="background: #fff3e0; padding: 2px 6px; border-radius: 3px; margin-right: 4px;">${t}</span>`).join('')}
            </p>
        </div>

        <!-- 脑洞仿写方向 -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 12px; border-radius: 8px; color: white; margin-top: 20px; margin-bottom: 10px;">
            <h4 style="margin-bottom: 5px;">💡 5个脑洞仿写方向</h4>
            <p style="font-size: 11px; opacity: 0.9;">基于以上分析，为你推荐以下创作方向</p>
        </div>
    `;

    directions.forEach((dir, i) => {
        html += `
            <div style="background: white; padding: 12px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #e0e0e0;">
                <h5 style="color: #667eea; margin-bottom: 8px;">方向${i + 1}：${dir.title}</h5>
                <p style="font-size: 12px; color: #666; margin-bottom: 5px;">${dir.desc}</p>
                <p style="font-size: 11px; color: #999; background: #f5f5f5; padding: 6px; border-radius: 3px;">
                    <strong>示例：</strong>${dir.example}
                </p>
            </div>
        `;
    });

    html += `
        <button class="btn btn-success" onclick="saveAnalysisToMaterial()">💾 保存分析到素材库</button>
    `;

    resultDiv.innerHTML = html;
    window.currentAnalysis = {analysis, book, directions};
}

// 保存分析到素材库
function saveAnalysisToMaterial() {
    if (!window.currentAnalysis) return;

    const {analysis, book, directions} = window.currentAnalysis;

    const content = `【拆书分析】${analysis.title}\n\n` +
                   `题材：${analysis.genre}\n` +
                   `卖点：${analysis.sellPoints.join('、')}\n` +
                   `爽点：${analysis.coolPoints.join('\n')}\n\n` +
                   `仿写方向：\n${directions.map((d, i) => `${i + 1}. ${d.title}\n   ${d.desc}`).join('\n\n')}`;

    APP.project.materials.push({
        id: Date.now(),
        title: `【拆书】${analysis.title}`,
        content: content
    });

    renderMaterials();
    saveProject();
    alert('✅ 分析结果已保存到素材库！');
}

// ========== 全文本拆书分析 ==========
function performFullTextAnalysis(title, fullText) {
    console.log('开始全文本分析，字数：', fullText.length);

    // 1. 基础数据
    const wordCount = fullText.length;

    // 2. 章节识别
    const chapters = detectChapters(fullText);

    // 3. 分段分析（开头、中间、结尾）
    const opening = fullText.substring(0, Math.min(3000, Math.floor(wordCount * 0.1)));
    const middle = fullText.substring(Math.floor(wordCount * 0.4), Math.floor(wordCount * 0.6));
    const ending = fullText.substring(Math.max(0, wordCount - 3000));

    // 4. 题材和标签
    const genre = detectGenreAdvanced(fullText);
    const tags = detectTagsAdvanced(fullText);

    // 5. 节奏分析（全文）
    const sentences = fullText.split(/[。！？]/).filter(s => s.trim());
    const avgSentenceLength = wordCount / sentences.length;
    const pace = avgSentenceLength < 15 ? '极快' : avgSentenceLength < 25 ? '快' : avgSentenceLength < 35 ? '中等' : '慢';
    const paceScore = avgSentenceLength < 15 ? 95 : avgSentenceLength < 25 ? 85 : avgSentenceLength < 35 ? 70 : 60;

    // 6. 开头分析
    const openingAnalysis = {
        hook: analyzeOpening(opening),
        sellPoints: detectSellPointsAdvanced(opening),
        coolPoints: detectCoolPointsAdvanced(opening),
        pace: opening.split(/[。！？]/).length > 0 ? (opening.length / opening.split(/[。！？]/).length < 20 ? '快' : '慢') : '中等'
    };

    // 7. 中间分析
    const middleAnalysis = {
        coolPoints: detectCoolPointsAdvanced(middle),
        conflicts: detectConflicts(middle)
    };

    // 8. 结尾分析
    const endingAnalysis = {
        hooks: detectHooks(ending),
        climax: detectClimax(ending)
    };

    // 9. 人物关系分析
    const characters = analyzeCharactersFull(fullText);

    // 10. 对话比例
    const dialogueRatio = ((fullText.match(/["「『]/g) || []).length / wordCount * 100).toFixed(1);

    // 11. 冲突密度
    const conflictWords = ['但是', '然而', '可是', '却', '竟然', '居然', '震惊', '愤怒', '冷笑', '怒'];
    const conflictCount = conflictWords.reduce((count, word) => count + (fullText.match(new RegExp(word, 'g')) || []).length, 0);
    const conflictDensity = (conflictCount / (wordCount / 1000)).toFixed(1);

    // 12. 全文卖点汇总
    const allSellPoints = detectSellPointsAdvanced(fullText);

    // 13. 全文爽点汇总
    const allCoolPoints = detectCoolPointsAdvanced(fullText);

    // 14. 文风特点
    const style = analyzeWritingStyle(fullText);

    // 15. 情节曲线（简化版：统计每章爽点密度）
    const plotCurve = analyzePlotCurve(chapters, fullText);

    return {
        title,
        wordCount,
        genre,
        tags,
        chapters,
        chapterCount: chapters.length,
        pace,
        paceScore,
        avgSentenceLength: avgSentenceLength.toFixed(1),
        dialogueRatio,
        conflictDensity,
        openingAnalysis,
        middleAnalysis,
        endingAnalysis,
        characters,
        allSellPoints,
        allCoolPoints,
        style,
        plotCurve
    };
}

// 章节识别
function detectChapters(text) {
    const chapterPatterns = [
        /第[一二三四五六七八九十百千0-9]+[章节回]/g,
        /Chapter\s*\d+/gi,
        /[0-9]+\./g
    ];

    let chapters = [];
    let maxMatches = 0;
    let bestPattern = null;

    // 找出匹配最多的模式
    chapterPatterns.forEach(pattern => {
        const matches = text.match(pattern) || [];
        if (matches.length > maxMatches) {
            maxMatches = matches.length;
            bestPattern = pattern;
        }
    });

    if (maxMatches > 0 && bestPattern) {
        const matches = text.match(bestPattern);
        chapters = matches.slice(0, 100); // 最多识别100章
    } else {
        // 没有明显章节标记，按字数分段
        const segmentSize = Math.max(3000, Math.floor(text.length / 10));
        const segmentCount = Math.ceil(text.length / segmentSize);
        for (let i = 0; i < Math.min(segmentCount, 20); i++) {
            chapters.push(`片段${i + 1}`);
        }
    }

    return chapters;
}

// 开头分析（钩子）
function analyzeOpening(opening) {
    const hooks = [];

    if (opening.match(/重生|穿越|回到|醒来/)) hooks.push('时空钩子：重生/穿越开局');
    if (opening.match(/系统|签到|绑定/)) hooks.push('金手指钩子：系统开局');
    if (opening.match(/废物|垃圾|羞辱|嘲笑/)) hooks.push('打脸钩子：被羞辱开局');
    if (opening.match(/三年|隐忍|忍辱/)) hooks.push('爆发钩子：隐忍多年');
    if (opening.match(/婚书|婚约|未婚妻/)) hooks.push('婚约钩子：婚约开局');
    if (opening.match(/遗产|继承|亿/)) hooks.push('身份钩子：隐藏身份');

    return hooks.length > 0 ? hooks : ['常规开局'];
}

// 冲突分析
function detectConflicts(text) {
    const conflicts = [];

    if (text.match(/对峙|对抗|冲突/)) conflicts.push('直接冲突');
    if (text.match(/阴谋|陷阱|暗算/)) conflicts.push('阴谋冲突');
    if (text.match(/误会|误解/)) conflicts.push('误会冲突');
    if (text.match(/竞争|比试|较量/)) conflicts.push('竞争冲突');

    return conflicts.length > 0 ? conflicts : ['平稳发展'];
}

// 高潮分析
function detectClimax(ending) {
    const climax = [];

    if (ending.match(/决战|终极|最后|决定性/)) climax.push('决战高潮');
    if (ending.match(/真相|揭露|曝光/)) climax.push('真相揭露');
    if (ending.match(/跪地|求饶|臣服/)) climax.push('敌人臣服');
    if (ending.match(/圆满|成功|胜利/)) climax.push('大团圆结局');

    return climax.length > 0 ? climax : ['开放式结局'];
}

// 完整人物分析
function analyzeCharactersFull(text) {
    // 识别主要人物（出现频率最高的前5个）
    const namePattern = /[林王李张刘陈杨黄赵吴周徐孙马朱胡郭何高罗郑梁谢宋唐许韩冯邓曹彭曾肖田董袁潘于蒋蔡余杜叶程苏魏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方白邹孟熊秦][a-z\u4e00-\u9fa5]{1,2}/g;
    const names = text.match(namePattern) || [];

    // 统计频率
    const nameCount = {};
    names.forEach(name => {
        nameCount[name] = (nameCount[name] || 0) + 1;
    });

    // 排序取前10
    const topCharacters = Object.entries(nameCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([name, count]) => ({
            name,
            mentions: count,
            role: count > names.length / 50 ? '主角' : count > names.length / 200 ? '重要配角' : '配角'
        }));

    return topCharacters;
}

// 情节曲线分析
function analyzePlotCurve(chapters, fullText) {
    if (chapters.length === 0) return [];

    const chapterSize = Math.floor(fullText.length / Math.min(chapters.length, 10));
    const curve = [];

    for (let i = 0; i < Math.min(chapters.length, 10); i++) {
        const start = i * chapterSize;
        const end = (i + 1) * chapterSize;
        const segment = fullText.substring(start, end);

        const coolPoints = detectCoolPointsAdvanced(segment);
        const intensity = coolPoints.length * 20 + (segment.match(/震惊|爆发|高潮/g) || []).length * 10;

        curve.push({
            chapter: chapters[i] || `片段${i + 1}`,
            intensity: Math.min(100, intensity),
            coolPoints: coolPoints.length
        });
    }

    return curve;
}

// 渲染全文本分析结果
function renderFullAnalysisResult(analysis) {
    const resultDiv = document.getElementById('book-analysis-result');
    const directions = generateParodyDirections(analysis);

    let html = `
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; border-radius: 10px; color: white; margin-bottom: 20px; box-shadow: 0 4px 15px rgba(102,126,234,0.3);">
            <h2 style="margin-bottom: 10px;">📚 全文本深度拆书报告</h2>
            <h3 style="margin-bottom: 15px; opacity: 0.95;">${analysis.title}</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px;">
                <div style="text-align: center;">
                    <div style="font-size: 28px; font-weight: bold;">${(analysis.wordCount / 10000).toFixed(1)}万</div>
                    <div style="font-size: 12px; opacity: 0.9;">总字数</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 28px; font-weight: bold;">${analysis.chapterCount}</div>
                    <div style="font-size: 12px; opacity: 0.9;">章节数</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 28px; font-weight: bold;">${analysis.genre}</div>
                    <div style="font-size: 12px; opacity: 0.9;">题材</div>
                </div>
            </div>
        </div>

        <!-- 核心指标看板 -->
        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <h4 style="margin-bottom: 12px; color: #333;">📊 核心指标看板</h4>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;">
                <div style="background: white; padding: 12px; border-radius: 5px; text-align: center; border-left: 3px solid #ff6b6b;">
                    <div style="font-size: 24px; color: #ff6b6b; font-weight: bold;">${analysis.paceScore}</div>
                    <div style="font-size: 11px; color: #666;">节奏评分</div>
                </div>
                <div style="background: white; padding: 12px; border-radius: 5px; text-align: center; border-left: 3px solid #4CAF50;">
                    <div style="font-size: 24px; color: #4CAF50; font-weight: bold;">${analysis.allCoolPoints.length}</div>
                    <div style="font-size: 11px; color: #666;">爽点数量</div>
                </div>
                <div style="background: white; padding: 12px; border-radius: 5px; text-align: center; border-left: 3px solid #2196F3;">
                    <div style="font-size: 20px; color: #2196F3; font-weight: bold;">${analysis.dialogueRatio}%</div>
                    <div style="font-size: 11px; color: #666;">对话比例</div>
                </div>
                <div style="background: white; padding: 12px; border-radius: 5px; text-align: center; border-left: 3px solid #FF9800;">
                    <div style="font-size: 20px; color: #FF9800; font-weight: bold;">${analysis.conflictDensity}</div>
                    <div style="font-size: 11px; color: #666;">冲突密度/千字</div>
                </div>
            </div>
        </div>

        <!-- 三幕结构分析 -->
        <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 15px; border: 2px solid #667eea;">
            <h4 style="color: #667eea; margin-bottom: 12px;">🎬 三幕结构分析</h4>

            <div style="margin-bottom: 15px;">
                <h5 style="color: #ff6b6b; margin-bottom: 8px;">第一幕：开头（前10%）</h5>
                <div style="background: #fff5f5; padding: 10px; border-radius: 5px; margin-bottom: 8px;">
                    <p style="font-size: 12px; margin-bottom: 5px;"><strong>钩子：</strong></p>
                    ${analysis.openingAnalysis.hook.map(h => `<p style="font-size: 12px; margin-left: 15px; margin-bottom: 3px;">• ${h}</p>`).join('')}
                </div>
                <div style="background: #f5f5f5; padding: 10px; border-radius: 5px;">
                    <p style="font-size: 12px;"><strong>开局节奏：</strong>${analysis.openingAnalysis.pace}</p>
                    <p style="font-size: 12px;"><strong>开局卖点：</strong>${analysis.openingAnalysis.sellPoints.join('、')}</p>
                    <p style="font-size: 12px;"><strong>开局爽点：</strong>${analysis.openingAnalysis.coolPoints.slice(0, 3).join('、')}</p>
                </div>
            </div>

            <div style="margin-bottom: 15px;">
                <h5 style="color: #4CAF50; margin-bottom: 8px;">第二幕：中间（40%-60%）</h5>
                <div style="background: #f1f8f4; padding: 10px; border-radius: 5px;">
                    <p style="font-size: 12px;"><strong>冲突类型：</strong>${analysis.middleAnalysis.conflicts.join('、')}</p>
                    <p style="font-size: 12px;"><strong>中段爽点：</strong>${analysis.middleAnalysis.coolPoints.slice(0, 3).join('、') || '平稳发展'}</p>
                </div>
            </div>

            <div>
                <h5 style="color: #FF9800; margin-bottom: 8px;">第三幕：结尾（后3000字）</h5>
                <div style="background: #fff8e1; padding: 10px; border-radius: 5px;">
                    <p style="font-size: 12px;"><strong>高潮类型：</strong>${analysis.endingAnalysis.climax.join('、')}</p>
                    <p style="font-size: 12px;"><strong>钩子设置：</strong>${analysis.endingAnalysis.hooks.length}个（${analysis.endingAnalysis.hooks.slice(0, 2).join('、') || '无明显钩子'}）</p>
                </div>
            </div>
        </div>

        <!-- 人物关系网 -->
        <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 15px; border-left: 3px solid #9C27B0;">
            <h4 style="color: #9C27B0; margin-bottom: 12px;">👥 人物关系网（TOP10）</h4>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;">
                ${analysis.characters.slice(0, 10).map(char => `
                    <div style="background: #f5f5f5; padding: 8px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 13px; font-weight: bold;">${char.name}</span>
                        <div>
                            <span style="font-size: 11px; background: #9C27B0; color: white; padding: 2px 6px; border-radius: 3px; margin-right: 5px;">${char.role}</span>
                            <span style="font-size: 11px; color: #666;">出现${char.mentions}次</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>

        <!-- 情节曲线 -->
        <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 15px; border-left: 3px solid #00BCD4;">
            <h4 style="color: #00BCD4; margin-bottom: 12px;">📈 情节强度曲线</h4>
            ${analysis.plotCurve.map((point, i) => `
                <div style="margin-bottom: 8px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
                        <span style="font-size: 12px; font-weight: bold;">${point.chapter}</span>
                        <span style="font-size: 11px; color: #666;">强度: ${point.intensity} | 爽点: ${point.coolPoints}个</span>
                    </div>
                    <div style="background: #e0e0e0; height: 20px; border-radius: 10px; overflow: hidden;">
                        <div style="background: linear-gradient(90deg, #00BCD4, #00E676); height: 100%; width: ${point.intensity}%; transition: width 0.3s;"></div>
                    </div>
                </div>
            `).join('')}
        </div>

        <!-- 全文卖点与爽点 -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
            <div style="background: white; padding: 15px; border-radius: 8px; border-left: 3px solid #ff6b6b;">
                <h5 style="color: #ff6b6b; margin-bottom: 10px;">🎯 全文卖点汇总</h5>
                <div>
                    ${analysis.allSellPoints.map(p => `<span style="display: inline-block; background: #ffe0e0; padding: 4px 10px; border-radius: 4px; margin: 3px; font-size: 12px;">${p}</span>`).join('')}
                </div>
            </div>
            <div style="background: white; padding: 15px; border-radius: 8px; border-left: 3px solid #4CAF50;">
                <h5 style="color: #4CAF50; margin-bottom: 10px;">💥 全文爽点汇总</h5>
                <div>
                    ${analysis.allCoolPoints.map(p => `<p style="font-size: 12px; margin-bottom: 5px;">• ${p}</p>`).join('')}
                </div>
            </div>
        </div>

        <!-- 文风特征 -->
        <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 15px; border-left: 3px solid #673AB7;">
            <h4 style="color: #673AB7; margin-bottom: 10px;">✍️ 文风特征分析</h4>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
                <div><strong>节奏：</strong>${analysis.pace}（平均句长${analysis.avgSentenceLength}字）</div>
                <div><strong>风格：</strong>${analysis.style}</div>
                <div><strong>对话比例：</strong>${analysis.dialogueRatio}%</div>
                <div><strong>冲突密度：</strong>${analysis.conflictDensity}/千字</div>
            </div>
            <div style="margin-top: 10px;">
                <strong>标签：</strong>
                ${analysis.tags.map(t => `<span style="background: #e1bee7; padding: 3px 8px; border-radius: 3px; margin-right: 5px; font-size: 12px;">${t}</span>`).join('')}
            </div>
        </div>

        <!-- 脑洞仿写方向 -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 15px; border-radius: 8px; color: white; margin-bottom: 15px;">
            <h4 style="margin-bottom: 5px;">💡 5个脑洞仿写方向</h4>
            <p style="font-size: 11px; opacity: 0.9;">基于全文本深度分析，为你推荐以下创作方向</p>
        </div>
    `;

    directions.forEach((dir, i) => {
        html += `
            <div style="background: white; padding: 12px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #e0e0e0;">
                <h5 style="color: #667eea; margin-bottom: 8px;">方向${i + 1}：${dir.title}</h5>
                <p style="font-size: 12px; color: #666; margin-bottom: 5px;">${dir.desc}</p>
                <p style="font-size: 11px; color: #999; background: #f5f5f5; padding: 6px; border-radius: 3px;">
                    <strong>示例：</strong>${dir.example}
                </p>
            </div>
        `;
    });

    html += `
        <button class="btn btn-success" style="width: 100%; padding: 12px; font-size: 14px;" onclick="saveFullAnalysisToMaterial()">💾 保存完整分析报告到素材库</button>
    `;

    resultDiv.innerHTML = html;
    window.currentFullAnalysis = {analysis, directions};
}

// 保存完整分析到素材库
function saveFullAnalysisToMaterial() {
    if (!window.currentFullAnalysis) return;

    const {analysis, directions} = window.currentFullAnalysis;

    const content = `【全文本拆书分析】${analysis.title}\n\n` +
                   `字数：${(analysis.wordCount / 10000).toFixed(1)}万字\n` +
                   `章节：${analysis.chapterCount}章\n` +
                   `题材：${analysis.genre}\n` +
                   `节奏评分：${analysis.paceScore}\n\n` +
                   `=== 开头分析 ===\n` +
                   `钩子：${analysis.openingAnalysis.hook.join('、')}\n` +
                   `开局节奏：${analysis.openingAnalysis.pace}\n\n` +
                   `=== 卖点 ===\n${analysis.allSellPoints.join('、')}\n\n` +
                   `=== 爽点 ===\n${analysis.allCoolPoints.join('\n')}\n\n` +
                   `=== 主要人物 ===\n${analysis.characters.slice(0, 5).map(c => `${c.name}（${c.role}，出现${c.mentions}次）`).join('\n')}\n\n` +
                   `=== 仿写方向 ===\n${directions.map((d, i) => `${i + 1}. ${d.title}\n   ${d.desc}`).join('\n\n')}`;

    APP.project.materials.push({
        id: Date.now(),
        title: `【全文拆书】${analysis.title}`,
        content: content
    });

    renderMaterials();
    saveProject();
    alert('✅ 完整分析报告已保存到素材库！');
}

// 页面加载时初始化榜单
setTimeout(() => {
    if (document.getElementById('booklist-type')) {
        loadBookList();
    }
}, 100);

// ========== 爆款脑洞生成器 ==========

// 切换平台
function switchPlatform(platform) {
    // 更新标签状态
    document.querySelectorAll('.platform-tab').forEach(tab => tab.classList.remove('active'));
    event.currentTarget.classList.add('active');

    // 切换内容
    document.querySelectorAll('.platform-content').forEach(content => content.classList.remove('active'));
    document.getElementById('platform-' + platform).classList.add('active');

    // 清空结果
    document.getElementById('idea-result').innerHTML = '';
}

// 切换元素标签
function toggleTag(element) {
    element.classList.toggle('selected');
}

// 获取选中的标签
function getSelectedTags(platform) {
    const container = document.getElementById('platform-' + platform);
    const selected = container.querySelectorAll('.element-tag.selected');
    return Array.from(selected).map(tag => tag.textContent);
}

// 生成脑洞
function generateIdea(platform) {
    const genre = document.getElementById(platform + '-genre').value;
    const tags = getSelectedTags(platform);

    if (tags.length === 0) {
        alert('请至少选择1个风格元素！');
        return;
    }

    const resultDiv = document.getElementById('idea-result');
    resultDiv.innerHTML = '<div style="text-align: center; padding: 30px; color: #667eea;">正在生成爆款脑洞...</div>';

    setTimeout(() => {
        const ideas = generateIdeasByPlatform(platform, genre, tags);
        renderIdeas(ideas, platform, genre, tags);
    }, 1500);
}

// 根据平台生成脑洞
function generateIdeasByPlatform(platform, genre, tags) {
    const ideas = [];

    // 生成3个不同的脑洞
    for (let i = 0; i < 3; i++) {
        const idea = {
            title: '',
            description: '',
            hook: '',
            sellPoint: '',
            outline: []
        };

        // 根据平台生成不同风格的脑洞
        if (platform === 'fanqie') {
            idea.title = generateFanqieTitle(genre, tags);
            idea.description = generateFanqieDescription(genre, tags);
            idea.hook = generateFanqieHook(tags);
            idea.sellPoint = generateSellPoints(tags);
            idea.outline = generateFanqieOutline(genre, tags);
        } else if (platform === 'qidian') {
            idea.title = generateQidianTitle(genre, tags);
            idea.description = generateQidianDescription(genre, tags);
            idea.hook = generateQidianHook(tags);
            idea.sellPoint = generateSellPoints(tags);
            idea.outline = generateQidianOutline(genre, tags);
        } else if (platform === 'jinjiang') {
            idea.title = generateJinjiangTitle(genre, tags);
            idea.description = generateJinjiangDescription(genre, tags);
            idea.hook = generateJinjiangHook(tags);
            idea.sellPoint = generateSellPoints(tags);
            idea.outline = generateJinjiangOutline(genre, tags);
        } else if (platform === 'qimao') {
            idea.title = generateQimaoTitle(genre, tags);
            idea.description = generateQimaoDescription(genre, tags);
            idea.hook = generateQimaoHook(tags);
            idea.sellPoint = generateSellPoints(tags);
            idea.outline = generateQimaoOutline(genre, tags);
        } else if (platform === 'zongheng') {
            idea.title = generateZonghengTitle(genre, tags);
            idea.description = generateZonghengDescription(genre, tags);
            idea.hook = generateZonghengHook(tags);
            idea.sellPoint = generateSellPoints(tags);
            idea.outline = generateZonghengOutline(genre, tags);
        } else if (platform === '17k') {
            idea.title = generate17kTitle(genre, tags);
            idea.description = generate17kDescription(genre, tags);
            idea.hook = generate17kHook(tags);
            idea.sellPoint = generateSellPoints(tags);
            idea.outline = generate17kOutline(genre, tags);
        }

        ideas.push(idea);
    }

    return ideas;
}

// 番茄小说脑洞生成
function generateFanqieTitle(genre, tags) {
    const prefixes = ['开局', '重生之', '我在', '签到', '绑定'];
    const suffixes = ['逆袭人生', '无敌天下', '碾压全场', '震惊世界', '称霸都市'];
    const prefix = randomChoice(prefixes);
    const suffix = randomChoice(suffixes);
    return `${prefix}${tags[0]}系统，${suffix}`;
}

function generateFanqieDescription(genre, tags) {
    const name = randomChoice(['林峰', '叶凡', '陈北玄', '王昊', '张辰']);
    const tagStr = tags.join('、');
    return `${name}本是普通人，却意外${randomChoice(['重生', '获得系统', '觉醒能力', '继承遗产'])}，从此走上${tagStr}之路，` +
           `${randomChoice(['横扫都市', '碾压一切', '打脸无数', '震惊全场'])}，最终${randomChoice(['登顶巅峰', '成为传奇', '主宰天下', '称霸一方'])}！`;
}

function generateFanqieHook(tags) {
    return `开篇就${randomChoice(['被羞辱', '受打压', '被看不起', '被退婚'])}，然后${randomChoice(['身份曝光', '实力爆发', '系统降临', '觉醒异能'])}，` +
           `立刻${tags.includes('打脸') ? '狠狠打脸' : '震惊众人'}，节奏极快！`;
}

function generateFanqieOutline(genre, tags) {
    return [
        `开局：主角被${randomChoice(['岳母', '前女友', '同学', '同事'])}羞辱，忍无可忍`,
        `转折：${randomChoice(['系统激活', '身份曝光', '觉醒能力', '真相揭露'])}，众人震惊`,
        `发展：一路${tags.includes('装逼') ? '装逼打脸' : '碾压敌人'}，收${randomChoice(['小弟', '美女', '势力', '资源'])}`,
        `高潮：对决${randomChoice(['幕后黑手', '强大敌人', '隐藏势力', '终极BOSS'])}`,
        `结局：${randomChoice(['登顶巅峰', '主宰一切', '成为传奇', '功成身退'])}，留下传说`
    ];
}

// 起点中文网脑洞生成
function generateQidianTitle(genre, tags) {
    const words = {
        '玄幻': ['大陆', '帝尊', '至尊', '霸主', '神话'],
        '仙侠': ['仙界', '仙道', '仙帝', '仙尊', '长生'],
        '都市': ['都市', '超级', '至尊', '王者', '传奇'],
        '科幻': ['星际', '未来', '机甲', '虚拟', '进化'],
        '游戏': ['游戏', '网游', '异界', '全职', '代练'],
        '历史': ['历史', '大明', '三国', '架空', '争霸']
    };
    const wordList = words[genre] || words['玄幻'];
    return `${randomChoice(wordList)}之${tags[0]}${randomChoice(['之路', '传说', '纪元', '时代', '崛起'])}`;
}

function generateQidianDescription(genre, tags) {
    const name = randomChoice(['林动', '萧炎', '叶辰', '秦尘', '陈枫']);
    const tagStr = tags.slice(0, 3).join('、');
    return `${name}本是${randomChoice(['废材', '普通人', '凡人', '无名小卒'])}，却因${randomChoice(['奇遇', '系统', '传承', '重生'])}而改变命运。` +
           `修炼${tagStr}之道，从${randomChoice(['小镇', '宗门', '家族', '学院'])}起步，一路${randomChoice(['突破', '升级', '进阶', '成长'])}，` +
           `最终${randomChoice(['称霸大陆', '傲视群雄', '登临巅峰', '成就不朽'])}！`;
}

function generateQidianHook(tags) {
    return `开篇${randomChoice(['废材逆袭', '天降奇遇', '意外传承', '神秘系统'])}，然后${randomChoice(['修炼升级', '收徒建宗', '征战天下', '炼丹炼器'])}，稳扎稳打！`;
}

function generateQidianOutline(genre, tags) {
    return [
        `起始：主角${randomChoice(['废材', '孤儿', '落魄', '平凡'])}，获得${randomChoice(['系统', '传承', '奇遇', '神器'])}`,
        `修炼：苦修${tags[0]}，从${randomChoice(['炼气', '锻体', '筑基', '开脉'])}开始，逐步突破`,
        `成长：参加${randomChoice(['宗门大比', '秘境探险', '历练试炼', '争霸赛'])}，崭露头角`,
        `争霸：与各路${randomChoice(['天才', '强者', '妖孽', '圣子'])}交锋，建立威名`,
        `巅峰：${randomChoice(['成就大帝', '飞升仙界', '主宰乾坤', '永恒不朽'])}，开创新纪元`
    ];
}

// 晋江文学城脑洞生成
function generateJinjiangTitle(genre, tags) {
    const prefixes = ['重生后', '穿越后', '我在', '当我'];
    const suffixes = ['的日子', '的生活', '那些事', '的故事'];
    return `${randomChoice(prefixes)}我${tags[0]}了${randomChoice(['他', '那个人', 'Alpha', '影帝', '大佬'])}${randomChoice(suffixes)}`;
}

function generateJinjiangDescription(genre, tags) {
    const name = randomChoice(['苏清', '沈言', '顾晨', '江晚', '陆遥']);
    const tagStr = tags.slice(0, 2).join('、');
    return `${name}${randomChoice(['重生', '穿越', '回到过去', '来到异世'])}，遇见了${randomChoice(['那个人', '命中注定', '此生挚爱', '灵魂伴侣'])}。` +
           `在${tagStr}的感情中，两人${randomChoice(['相互救赎', '共同成长', '携手并进', '相知相守'])}，` +
           `最终${randomChoice(['圆满结局', 'HE收场', '幸福一生', '白头偕老'])}。`;
}

function generateJinjiangHook(tags) {
    return `开篇${randomChoice(['重逢', '误会', '暗恋', '初见'])}，情感细腻入微，${tags.includes('虐恋') ? '虐中带甜' : '甜中带虐'}，引人入胜！`;
}

function generateJinjiangOutline(genre, tags) {
    return [
        `初遇：两人${randomChoice(['偶然相遇', '命运安排', '久别重逢', '一见钟情'])}，情愫暗生`,
        `暧昧：通过${randomChoice(['共事', '相处', '误会', '试探'])}，感情逐渐升温`,
        `波折：遭遇${randomChoice(['家族反对', '误会危机', '第三者插足', '身份暴露'])}，感情受挫`,
        `和解：通过${randomChoice(['坦诚相待', '化解误会', '共渡难关', '相互救赎'])}，重归于好`,
        `圆满：${randomChoice(['修成正果', '幸福结婚', '永远在一起', '白头偕老'])}，完美HE`
    ];
}

// 七猫小说脑洞生成
function generateQimaoTitle(genre, tags) {
    const identities = ['首富', '战神', '龙王', '神医', '天王'];
    const situations = ['归来', '下山', '回归', '重生', '觉醒'];
    return `${randomChoice(identities)}${randomChoice(situations)}：${tags[0]}${randomChoice(['岳母', '全场', '众人', '世界'])}`;
}

function generateQimaoDescription(genre, tags) {
    const name = randomChoice(['林峰', '叶凡', '龙傲天', '萧尘', '王腾']);
    const identity = randomChoice(['首富', '战神', '龙王', '神医', '天尊']);
    const tagStr = tags.join('、');
    return `${name}本是隐藏${identity}，却因${randomChoice(['某些原因', '家族使命', '爱情', '承诺'])}入赘豪门。` +
           `三年隐忍，饱受白眼。今日身份曝光，${tagStr}，${randomChoice(['震惊全场', '横扫一切', '碾压众人', '称霸都市'])}！`;
}

function generateQimaoHook(tags) {
    return `开篇就是${randomChoice(['被赶出家门', '岳母羞辱', '众人嘲笑', '离婚威胁'])}，接着${randomChoice(['一个电话', '身份曝光', '真相揭露', '底牌亮出'])}，爽感爆棚！`;
}

function generateQimaoOutline(genre, tags) {
    return [
        `羞辱：主角被${randomChoice(['岳母', '妻子家人', '仇家', '势力'])}各种羞辱打压`,
        `爆发：${randomChoice(['忍无可忍', '期限到了', '意外曝光', '被迫还击'])}，真实身份显露`,
        `打脸：一个电话，${randomChoice(['豪车豪宅', '势力云集', '大佬云集', '集团董事长亲临'])}，狠狠打脸`,
        `横扫：凭借${randomChoice(['财力', '权力', '武力', '人脉'])}，横扫一切不服`,
        `称霸：成为${randomChoice(['都市之王', '地下皇帝', '商业巨擘', '至尊大佬'])}，人人敬畏`
    ];
}

// 纵横中文网脑洞生成
function generateZonghengTitle(genre, tags) {
    const dynasties = ['大明', '大清', '三国', '隋唐', '战国'];
    const roles = ['将军', '谋士', '皇帝', '霸主', '枭雄'];
    return `${randomChoice(dynasties)}之${tags[0]}${randomChoice(roles)}`;
}

function generateZonghengDescription(genre, tags) {
    const name = randomChoice(['李云', '王霸', '张良', '赵括', '刘备']);
    const tagStr = tags.slice(0, 3).join('、');
    return `${name}穿越到${randomChoice(['明朝', '清朝', '三国', '战国', '架空历史'])}，凭借${tagStr}，` +
           `从${randomChoice(['小兵', '县令', '谋士', '武将'])}做起，${randomChoice(['招兵买马', '练兵备战', '发展科技', '收揽人才'])}，` +
           `最终${randomChoice(['一统天下', '称霸一方', '名垂青史', '开创盛世'])}！`;
}

function generateZonghengHook(tags) {
    return `开篇穿越乱世，依靠${tags[0]}${randomChoice(['谋略', '军事', '科技', '人才'])}，逐步${randomChoice(['统一天下', '建立霸业', '改变历史', '开创新朝'])}！`;
}

function generateZonghengOutline(genre, tags) {
    return [
        `穿越：主角穿越到${randomChoice(['乱世', '战国', '末年', '争霸时代'])}，获得${randomChoice(['系统', '知识', '军事才能', '科技'])}`,
        `起兵：收编${randomChoice(['流民', '败军', '山贼', '义军'])}，建立基本盘`,
        `发展：${randomChoice(['屯田种粮', '练兵备战', '发展科技', '收揽人才'])}，壮大实力`,
        `争霸：与${randomChoice(['诸侯', '军阀', '列国', '势力'])}交锋，攻城略地`,
        `统一：${randomChoice(['消灭群雄', '一统江山', '称帝建国', '开创盛世'])}，名垂青史`
    ];
}

// 17K小说网脑洞生成
function generate17kTitle(genre, tags) {
    const styles = ['我的', '这个', '全能', '无敌的', '最强'];
    return `${randomChoice(styles)}${tags[0]}${randomChoice(['系统', '人生', '生活', '日常', '世界'])}${randomChoice(['有点', '好像', '似乎', '真的'])}${randomChoice(['不一般', '很奇怪', '太离谱', '太搞笑'])}`;
}

function generate17kDescription(genre, tags) {
    const name = randomChoice(['小明', '阿宅', '路人甲', '我', '主角']);
    const tagStr = tags.join('、');
    return `${name}本以为自己只是个${randomChoice(['普通人', '路人', '咸鱼', '宅男'])}，直到有一天发现自己拥有了${tagStr}能力。` +
           `从此${randomChoice(['日常变得不日常', '生活充满欢乐', '到处搞事情', '开启开挂人生'])}，` +
           `${randomChoice(['轻松愉快', '欢乐沙雕', '温馨治愈', '爆笑日常'])}地度过每一天！`;
}

function generate17kHook(tags) {
    return `开篇就是${randomChoice(['日常搞笑', '沙雕剧情', '吐槽满满', '轻松愉快'])}，${tags.includes('搞笑') ? '笑点密集' : '节奏轻快'}，让人欲罢不能！`;
}

function generate17kOutline(genre, tags) {
    return [
        `开局：主角${randomChoice(['获得系统', '穿越', '觉醒能力', '发现秘密'])}，开启${randomChoice(['搞笑', '沙雕', '欢乐', '吐槽'])}之旅`,
        `日常：在${randomChoice(['学校', '家里', '公司', '异世界'])}展开各种${randomChoice(['搞笑', '温馨', '治愈', '沙雕'])}日常`,
        `发展：${randomChoice(['结交朋友', '收获爱情', '提升能力', '解决危机'])}，生活丰富多彩`,
        `高潮：面对${randomChoice(['大危机', '大挑战', '大事件', '大boss'])}，${randomChoice(['轻松化解', '搞笑应对', '意外解决', '神反转'])}`,
        `结局：${randomChoice(['继续日常', '开启新篇章', '圆满收官', '留下悬念'])}，欢乐不断`
    ];
}

// 生成卖点
function generateSellPoints(tags) {
    const points = [];
    if (tags.includes('打脸')) points.push('打脸爽点');
    if (tags.includes('装逼')) points.push('装逼碾压');
    if (tags.includes('逆袭')) points.push('废材逆袭');
    if (tags.includes('复仇')) points.push('复仇快感');
    if (tags.includes('系统')) points.push('系统金手指');
    if (tags.includes('美女')) points.push('美女环绕');
    if (tags.includes('甜宠')) points.push('甜蜜恋爱');
    if (tags.includes('虐恋')) points.push('虐恋情深');
    if (tags.includes('权谋')) points.push('智斗权谋');
    if (tags.includes('搞笑')) points.push('爆笑沙雕');

    return points.length > 0 ? points.join('、') : '节奏紧凑、情节精彩';
}

// 渲染脑洞结果
function renderIdeas(ideas, platform, genre, tags) {
    const resultDiv = document.getElementById('idea-result');

    const platformNames = {
        'fanqie': '番茄小说',
        'qidian': '起点中文网',
        'jinjiang': '晋江文学城',
        'qimao': '七猫小说',
        'zongheng': '纵横中文网',
        '17k': '17K小说网'
    };

    let html = `
        <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 20px; border-radius: 15px; margin-bottom: 20px; box-shadow: 0 4px 15px rgba(240, 147, 251, 0.4);">
            <h3 style="margin-bottom: 10px;">🎉 ${platformNames[platform]} 爆款脑洞已生成</h3>
            <p style="font-size: 14px; opacity: 0.95;">题材：${genre} | 元素：${tags.join('、')}</p>
        </div>
    `;

    ideas.forEach((idea, index) => {
        html += `
            <div class="idea-result-card">
                <h3>脑洞${index + 1}：${idea.title}</h3>
                <p><strong>📖 简介：</strong>${idea.description}</p>
                <p><strong>🎣 开篇钩子：</strong>${idea.hook}</p>
                <p><strong>🎯 核心卖点：</strong>${idea.sellPoint}</p>
                <p><strong>📝 大纲概要：</strong></p>
                <div style="padding-left: 20px;">
                    ${idea.outline.map((line, i) => `<p style="margin-bottom: 5px;">${i + 1}. ${line}</p>`).join('')}
                </div>
                <div class="idea-meta">
                    <div class="idea-meta-item">平台：${platformNames[platform]}</div>
                    <div class="idea-meta-item">题材：${genre}</div>
                    <div class="idea-meta-item">元素：${tags.length}个</div>
                </div>
                <button class="btn btn-success" style="margin-top: 15px;" onclick="saveIdeaToEditor(${index})">💾 保存到编辑器</button>
            </div>
        `;
    });

    html += `
        <button class="btn btn-primary" onclick="generateIdea('${platform}')" style="width: 100%; margin-top: 10px;">🔄 重新生成更多脑洞</button>
    `;

    resultDiv.innerHTML = html;
    window.currentIdeas = ideas;
}

// 保存脑洞到编辑器
function saveIdeaToEditor(index) {
    if (!window.currentIdeas || !window.currentIdeas[index]) return;

    const idea = window.currentIdeas[index];
    const editor = document.getElementById('mainEditor');
    const titleInput = document.getElementById('chapterTitle');

    if (titleInput) titleInput.value = idea.title;

    const content = `${idea.title}\n\n` +
                   `【简介】\n${idea.description}\n\n` +
                   `【开篇钩子】\n${idea.hook}\n\n` +
                   `【核心卖点】\n${idea.sellPoint}\n\n` +
                   `【大纲概要】\n${idea.outline.map((line, i) => `${i + 1}. ${line}`).join('\n')}\n\n` +
                   `【正文】\n在这里开始你的创作...`;

    if (editor) {
        editor.value = content;
        updateWordCount();
    }

    alert('✅ 脑洞已保存到编辑器！');

    // 切换到编辑器页面
    switchPage('editor');
}

// ==================== 拆书功能 - 番茄小说榜单 ====================

// 番茄小说榜单数据（模拟数据，每个榜单15-20本）
const FANQIE_BOOKS = {
    hot: {
        male: [
            {title: '开局签到百亿资产', author: '云中鹤', genre: '都市', words: '156万', tags: ['系统', '签到', '打脸', '装逼'], link: 'https://fanqienovel.com/page/123456'},
            {title: '我在异界当赘婿', author: '叶轻尘', genre: '玄幻', words: '230万', tags: ['赘婿', '逆袭', '打脸', '复仇'], link: 'https://fanqienovel.com/page/123457'},
            {title: '神医下山', author: '林峰', genre: '都市', words: '189万', tags: ['神医', '美女', '扮猪吃虎', '逆袭'], link: 'https://fanqienovel.com/page/123458'},
            {title: '重生之都市修仙', author: '陈北玄', genre: '玄幻', words: '278万', tags: ['重生', '修仙', '装逼', '碾压'], link: 'https://fanqienovel.com/page/123459'},
            {title: '开局就无敌', author: '王昊', genre: '玄幻', words: '198万', tags: ['无敌', '系统', '爽文', '装逼'], link: 'https://fanqienovel.com/page/123460'},
            {title: '最强战神归来', author: '萧战', genre: '都市', words: '267万', tags: ['战神', '复仇', '打脸', '护短'], link: 'https://fanqienovel.com/page/123461'},
            {title: '超级学霸系统', author: '张扬', genre: '都市', words: '143万', tags: ['系统', '学霸', '逆袭', '装逼'], link: 'https://fanqienovel.com/page/123462'},
            {title: '万界之至尊', author: '林动', genre: '玄幻', words: '312万', tags: ['穿越', '热血', '升级', '收徒'], link: 'https://fanqienovel.com/page/123463'},
            {title: '我有一座恐怖屋', author: '林凡', genre: '悬疑', words: '234万', tags: ['恐怖', '悬疑', '搞笑', '系统'], link: 'https://fanqienovel.com/page/123464'},
            {title: '退婚后我无敌了', author: '叶凡', genre: '玄幻', words: '201万', tags: ['退婚', '打脸', '装逼', '逆袭'], link: 'https://fanqienovel.com/page/123465'},
            {title: '龙王归来', author: '秦风', genre: '都市', words: '176万', tags: ['龙王', '赘婿', '身份反转', '打脸'], link: 'https://fanqienovel.com/page/123466'},
            {title: '绝世丹帝', author: '苏尘', genre: '玄幻', words: '289万', tags: ['炼丹', '修仙', '天才', '逆袭'], link: 'https://fanqienovel.com/page/123467'},
            {title: '我的美女总裁老婆', author: '王林', genre: '都市', words: '198万', tags: ['美女', '神医', '装逼', '护短'], link: 'https://fanqienovel.com/page/123468'},
            {title: '无双剑神', author: '叶辰', genre: '玄幻', words: '245万', tags: ['剑道', '热血', '打脸', '复仇'], link: 'https://fanqienovel.com/page/123469'},
            {title: '超级兵王在都市', author: '张辰', genre: '都市', words: '167万', tags: ['兵王', '战神', '美女', '打脸'], link: 'https://fanqienovel.com/page/123470'},
            {title: '诸天从签到开始', author: '林峰', genre: '玄幻', words: '256万', tags: ['签到', '系统', '诸天', '无敌'], link: 'https://fanqienovel.com/page/123471'},
            {title: '神级保镖在都市', author: '陈枫', genre: '都市', words: '134万', tags: ['保镖', '美女', '打脸', '装逼'], link: 'https://fanqienovel.com/page/123472'},
            {title: '万古第一神', author: '秦尘', genre: '玄幻', words: '298万', tags: ['重生', '天才', '碾压', '装逼'], link: 'https://fanqienovel.com/page/123473'}
        ],
        female: [
            {title: '闪婚后，大佬每天都想官宣', author: '苏小暖', genre: '现言', words: '145万', tags: ['甜宠', '豪门', '闪婚', '宠妻'], link: 'https://fanqienovel.com/page/223456'},
            {title: '重生后我成了豪门真千金', author: '林诗音', genre: '现言', words: '167万', tags: ['真千金', '重生', '打脸', '马甲'], link: 'https://fanqienovel.com/page/223457'},
            {title: '穿成恶毒女配后我躺赢了', author: '顾倾城', genre: '古言', words: '198万', tags: ['穿书', '逆袭', '甜宠', '爽文'], link: 'https://fanqienovel.com/page/223458'},
            {title: '替嫁后被残疾总裁宠上天', author: '苏念', genre: '现言', words: '176万', tags: ['替嫁', '甜宠', '豪门', '宠妻'], link: 'https://fanqienovel.com/page/223459'},
            {title: '七零年代俏军嫂', author: '苏婉', genre: '年代', words: '189万', tags: ['年代', '穿越', '甜宠', '军婚'], link: 'https://fanqienovel.com/page/223460'},
            {title: '重生之首富千金', author: '沈清', genre: '现言', words: '154万', tags: ['重生', '豪门', '打脸', '复仇'], link: 'https://fanqienovel.com/page/223461'},
            {title: '穿书后我嫁给了反派大佬', author: '林婉', genre: '古言', words: '143万', tags: ['穿书', '反派', '甜宠', '救赎'], link: 'https://fanqienovel.com/page/223462'},
            {title: '闪婚成宠：傅少的心尖宠', author: '顾清', genre: '现言', words: '167万', tags: ['闪婚', '甜宠', '豪门', '宠妻'], link: 'https://fanqienovel.com/page/223463'},
            {title: '重生八零：福运小娇妻', author: '苏雨', genre: '年代', words: '198万', tags: ['重生', '年代', '甜宠', '空间'], link: 'https://fanqienovel.com/page/223464'},
            {title: '团宠小祖宗马甲又掉了', author: '林诗', genre: '现言', words: '134万', tags: ['团宠', '马甲', '打脸', '甜宠'], link: 'https://fanqienovel.com/page/223465'},
            {title: '千亿宠妻：顾总的娇妻', author: '沈念', genre: '现言', words: '156万', tags: ['豪门', '甜宠', '宠妻', '霸总'], link: 'https://fanqienovel.com/page/223466'},
            {title: '穿成炮灰后我靠种田爆红', author: '苏小小', genre: '古言', words: '145万', tags: ['穿越', '种田', '逆袭', '甜宠'], link: 'https://fanqienovel.com/page/223467'},
            {title: '重生后我不做替身了', author: '顾念', genre: '现言', words: '178万', tags: ['重生', '替身', '打脸', '复仇'], link: 'https://fanqienovel.com/page/223468'},
            {title: '快穿：反派大佬又撩我', author: '林雨', genre: '快穿', words: '234万', tags: ['快穿', '反派', '甜宠', '治愈'], link: 'https://fanqienovel.com/page/223469'},
            {title: '离婚后，霸总追妻火葬场', author: '苏倾', genre: '现言', words: '167万', tags: ['离婚', '追妻', '火葬场', '爽文'], link: 'https://fanqienovel.com/page/223470'}
        ]
    },
    new: {
        male: [
            {title: '开局获得万倍返还', author: '张辰', genre: '都市', words: '23万', tags: ['系统', '返还', '装逼', '逆袭'], link: 'https://fanqienovel.com/page/323456'},
            {title: '签到三年，我无敌了', author: '秦风', genre: '玄幻', words: '35万', tags: ['签到', '无敌', '装逼', '爽文'], link: 'https://fanqienovel.com/page/323457'},
            {title: '全球降临：我能看到隐藏提示', author: '叶辰', genre: '游戏', words: '41万', tags: ['游戏', '金手指', '逆袭', '热血'], link: 'https://fanqienovel.com/page/323459'},
            {title: '开局觉醒神级血脉', author: '林动', genre: '玄幻', words: '28万', tags: ['血脉', '天才', '打脸', '逆袭'], link: 'https://fanqienovel.com/page/323460'},
            {title: '我在末世建立基地', author: '王昊', genre: '科幻', words: '32万', tags: ['末世', '基地', '升级', '爽文'], link: 'https://fanqienovel.com/page/323461'},
            {title: '退婚后，我成了天命主角', author: '陈北玄', genre: '玄幻', words: '26万', tags: ['退婚', '主角', '打脸', '装逼'], link: 'https://fanqienovel.com/page/323462'},
            {title: '开局继承千亿资产', author: '苏尘', genre: '都市', words: '19万', tags: ['继承', '豪门', '装逼', '美女'], link: 'https://fanqienovel.com/page/323463'},
            {title: '神豪：开局奖励一个亿', author: '叶凡', genre: '都市', words: '37万', tags: ['神豪', '系统', '装逼', '打脸'], link: 'https://fanqienovel.com/page/323464'},
            {title: '万族之劫', author: '老鹰吃小鸡', genre: '玄幻', words: '42万', tags: ['热血', '战斗', '成长', '权谋'], link: 'https://fanqienovel.com/page/323465'},
            {title: '开局被退婚，我转身娶了女帝', author: '林峰', genre: '玄幻', words: '31万', tags: ['退婚', '女帝', '打脸', '爽文'], link: 'https://fanqienovel.com/page/323466'},
            {title: '诸天：从吞噬星空开始', author: '张辰', genre: '玄幻', words: '29万', tags: ['诸天', '穿越', '升级', '热血'], link: 'https://fanqienovel.com/page/323467'},
            {title: '我能复制神级天赋', author: '秦尘', genre: '玄幻', words: '34万', tags: ['复制', '天赋', '逆袭', '打脸'], link: 'https://fanqienovel.com/page/323468'},
            {title: '开局送美女徒弟千年修为', author: '陈枫', genre: '玄幻', words: '27万', tags: ['师徒', '美女', '修仙', '装逼'], link: 'https://fanqienovel.com/page/323469'},
            {title: '都市之最强狂兵', author: '王林', genre: '都市', words: '38万', tags: ['兵王', '战神', '打脸', '美女'], link: 'https://fanqienovel.com/page/323470'},
            {title: '我在诸天有聊天群', author: '林凡', genre: '玄幻', words: '33万', tags: ['聊天群', '诸天', '金手指', '爽文'], link: 'https://fanqienovel.com/page/323471'}
        ],
        female: [
            {title: '穿书后我嫁给了反派大佬', author: '沈清', genre: '古言', words: '19万', tags: ['穿书', '反派', '甜宠', '救赎'], link: 'https://fanqienovel.com/page/423456'},
            {title: '七零年代俏军嫂', author: '苏婉', genre: '年代', words: '26万', tags: ['年代', '穿越', '军婚', '甜宠'], link: 'https://fanqienovel.com/page/423457'},
            {title: '重生后我拒绝当舔狗', author: '林诗音', genre: '现言', words: '22万', tags: ['重生', '打脸', '逆袭', '爽文'], link: 'https://fanqienovel.com/page/423458'},
            {title: '穿成恶毒女配要造反', author: '顾倾城', genre: '古言', words: '24万', tags: ['穿书', '女配', '逆袭', '爽文'], link: 'https://fanqienovel.com/page/423459'},
            {title: '闪婚后我成了首富白月光', author: '苏念', genre: '现言', words: '18万', tags: ['闪婚', '甜宠', '豪门', '宠妻'], link: 'https://fanqienovel.com/page/423460'},
            {title: '快穿：炮灰女配逆袭记', author: '林雨', genre: '快穿', words: '31万', tags: ['快穿', '逆袭', '爽文', '打脸'], link: 'https://fanqienovel.com/page/423461'},
            {title: '团宠千金她又美又飒', author: '沈念', genre: '现言', words: '27万', tags: ['团宠', '马甲', '打脸', '爽文'], link: 'https://fanqienovel.com/page/423462'},
            {title: '重生八零：娇妻有空间', author: '苏雨', genre: '年代', words: '29万', tags: ['重生', '年代', '空间', '甜宠'], link: 'https://fanqienovel.com/page/423463'},
            {title: '离婚后我成了全球首富', author: '顾清', genre: '现言', words: '21万', tags: ['离婚', '逆袭', '打脸', '爽文'], link: 'https://fanqienovel.com/page/423464'},
            {title: '穿成炮灰后我靠美食爆红', author: '林婉', genre: '古言', words: '25万', tags: ['穿越', '美食', '逆袭', '甜宠'], link: 'https://fanqienovel.com/page/423465'},
            {title: '重生后我不做替身了', author: '苏倾', genre: '现言', words: '23万', tags: ['重生', '替身', '打脸', '复仇'], link: 'https://fanqienovel.com/page/423466'},
            {title: '快穿之打脸渣男', author: '林诗', genre: '快穿', words: '34万', tags: ['快穿', '打脸', '渣男', '爽文'], link: 'https://fanqienovel.com/page/423467'},
            {title: '穿成豪门弃妇后我爆红了', author: '顾念', genre: '现言', words: '20万', tags: ['豪门', '弃妇', '逆袭', '爽文'], link: 'https://fanqienovel.com/page/423468'}
        ]
    },
    bestseller: {
        male: [
            {title: '最强战神', author: '萧炎', genre: '都市', words: '456万', tags: ['战神', '复仇', '打脸', '护短'], link: 'https://fanqienovel.com/page/523456'},
            {title: '永恒至尊', author: '叶凡', genre: '玄幻', words: '589万', tags: ['重生', '至尊', '碾压', '装逼'], link: 'https://fanqienovel.com/page/523457'},
            {title: '豪婿', author: '林峰', genre: '都市', words: '378万', tags: ['赘婿', '龙王', '身份反转', '打脸'], link: 'https://fanqienovel.com/page/523458'},
            {title: '万古神帝', author: '秦尘', genre: '玄幻', words: '623万', tags: ['神帝', '重生', '修仙', '碾压'], link: 'https://fanqienovel.com/page/523459'},
            {title: '都市极品医仙', author: '陈北玄', genre: '都市', words: '412万', tags: ['神医', '美女', '装逼', '打脸'], link: 'https://fanqienovel.com/page/523460'},
            {title: '无敌剑域', author: '杨叶', genre: '玄幻', words: '534万', tags: ['剑道', '热血', '升级', '打脸'], link: 'https://fanqienovel.com/page/523461'},
            {title: '龙王殿', author: '张辰', genre: '都市', words: '367万', tags: ['龙王', '战神', '复仇', '打脸'], link: 'https://fanqienovel.com/page/523462'},
            {title: '绝世神医', author: '林动', genre: '都市', words: '445万', tags: ['神医', '修仙', '美女', '装逼'], link: 'https://fanqienovel.com/page/523463'},
            {title: '武道至尊', author: '王昊', genre: '玄幻', words: '498万', tags: ['武道', '热血', '升级', '碾压'], link: 'https://fanqienovel.com/page/523464'},
            {title: '神级龙卫', author: '秦风', genre: '都市', words: '389万', tags: ['龙卫', '战神', '打脸', '护短'], link: 'https://fanqienovel.com/page/523465'},
            {title: '极品上门女婿', author: '叶辰', genre: '都市', words: '423万', tags: ['赘婿', '逆袭', '打脸', '装逼'], link: 'https://fanqienovel.com/page/523466'},
            {title: '万界至尊', author: '苏尘', genre: '玄幻', words: '567万', tags: ['诸天', '至尊', '碾压', '热血'], link: 'https://fanqienovel.com/page/523467'},
            {title: '都市最强赘婿', author: '陈枫', genre: '都市', words: '356万', tags: ['赘婿', '身份反转', '打脸', '复仇'], link: 'https://fanqienovel.com/page/523468'},
            {title: '混沌剑神', author: '林凡', genre: '玄幻', words: '612万', tags: ['剑道', '混沌', '修仙', '升级'], link: 'https://fanqienovel.com/page/523469'},
            {title: '至尊瞳术师', author: '王林', genre: '玄幻', words: '487万', tags: ['瞳术', '天才', '打脸', '逆袭'], link: 'https://fanqienovel.com/page/523470'}
        ],
        female: [
            {title: '重生后，我撩了豪门大佬', author: '顾倾城', genre: '现言', words: '298万', tags: ['重生', '豪门', '甜宠', '宠妻'], link: 'https://fanqienovel.com/page/623456'},
            {title: '替嫁后被残疾总裁宠上天', author: '苏念', genre: '现言', words: '345万', tags: ['替嫁', '甜宠', '豪门', '宠妻'], link: 'https://fanqienovel.com/page/623457'},
            {title: '闪婚成宠：霸道总裁轻点爱', author: '林诗音', genre: '现言', words: '267万', tags: ['闪婚', '甜宠', '霸总', '宠妻'], link: 'https://fanqienovel.com/page/623458'},
            {title: '重生之首富千金', author: '沈清', genre: '现言', words: '234万', tags: ['重生', '豪门', '打脸', '复仇'], link: 'https://fanqienovel.com/page/623459'},
            {title: '团宠小祖宗她又美又飒', author: '苏婉', genre: '现言', words: '312万', tags: ['团宠', '马甲', '打脸', '甜宠'], link: 'https://fanqienovel.com/page/623460'},
            {title: '七零年代：军婚甜蜜蜜', author: '林雨', genre: '年代', words: '289万', tags: ['年代', '穿越', '军婚', '甜宠'], link: 'https://fanqienovel.com/page/623461'},
            {title: '快穿：反派大佬宠翻天', author: '顾清', genre: '快穿', words: '376万', tags: ['快穿', '反派', '甜宠', '治愈'], link: 'https://fanqienovel.com/page/623462'},
            {title: '离婚后，霸总跪求复合', author: '苏雨', genre: '现言', words: '254万', tags: ['离婚', '追妻', '火葬场', '爽文'], link: 'https://fanqienovel.com/page/623463'},
            {title: '穿书后我成了团宠', author: '林婉', genre: '古言', words: '298万', tags: ['穿书', '团宠', '甜宠', '爽文'], link: 'https://fanqienovel.com/page/623464'},
            {title: '重生八零：福运小福星', author: '沈念', genre: '年代', words: '323万', tags: ['重生', '年代', '空间', '甜宠'], link: 'https://fanqienovel.com/page/623465'},
            {title: '千亿宠妻：顾少的心尖宠', author: '顾念', genre: '现言', words: '276万', tags: ['豪门', '甜宠', '宠妻', '霸总'], link: 'https://fanqienovel.com/page/623466'},
            {title: '穿成反派白月光', author: '苏倾', genre: '古言', words: '245万', tags: ['穿书', '白月光', '甜宠', '救赎'], link: 'https://fanqienovel.com/page/623467'},
            {title: '重生后我不当替身了', author: '林诗', genre: '现言', words: '267万', tags: ['重生', '替身', '打脸', '复仇'], link: 'https://fanqienovel.com/page/623468'}
        ]
    }
};

// 合并男女频数据到all
FANQIE_BOOKS.hot.all = [...FANQIE_BOOKS.hot.male, ...FANQIE_BOOKS.hot.female];
FANQIE_BOOKS.new.all = [...FANQIE_BOOKS.new.male, ...FANQIE_BOOKS.new.female];
FANQIE_BOOKS.bestseller.all = [...FANQIE_BOOKS.bestseller.male, ...FANQIE_BOOKS.bestseller.female];

// 当前选择的榜单和频道
let currentRankType = 'hot';
let currentChannel = 'all';
let selectedBook = null;
let selectedFilterTags = []; // 选中的筛选标签

// 切换榜单类型
function switchRankType(type) {
    currentRankType = type;

    // 更新UI
    document.querySelectorAll('.rank-tab').forEach(tab => tab.classList.remove('active'));
    event.currentTarget.classList.add('active');

    // 重置筛选标签
    selectedFilterTags = [];

    // 更新标签和榜单
    updateFilterTags();
    loadRankBooks();
}

// 切换频道
function switchChannel(channel) {
    currentChannel = channel;

    // 更新UI
    document.querySelectorAll('.channel-tab').forEach(tab => tab.classList.remove('active'));
    event.currentTarget.classList.add('active');

    // 重置筛选标签
    selectedFilterTags = [];

    // 更新标签和榜单
    updateFilterTags();
    loadRankBooks();
}

// 更新筛选标签显示
function updateFilterTags() {
    const books = FANQIE_BOOKS[currentRankType][currentChannel];
    const container = document.getElementById('filter-tags');

    if (!container || !books) return;

    // 收集所有标签
    const allTags = new Set();
    books.forEach(book => {
        if (book.tags) {
            book.tags.forEach(tag => allTags.add(tag));
        }
    });

    // 生成标签HTML
    const sortedTags = Array.from(allTags).sort();
    let html = '';
    sortedTags.forEach(tag => {
        const active = selectedFilterTags.includes(tag) ? 'active' : '';
        html += `<div class="filter-tag ${active}" onclick="toggleFilterTag('${tag}')">${tag}</div>`;
    });

    container.innerHTML = html || '<div style="text-align: center; color: #999; padding: 10px;">暂无标签</div>';
}

// 切换筛选标签
function toggleFilterTag(tag) {
    const index = selectedFilterTags.indexOf(tag);
    if (index > -1) {
        selectedFilterTags.splice(index, 1);
    } else {
        selectedFilterTags.push(tag);
    }

    // 更新UI和榜单
    updateFilterTags();
    loadRankBooks();
}

// 清除所有筛选标签
function clearTagFilters() {
    selectedFilterTags = [];
    updateFilterTags();
    loadRankBooks();
}

// 加载榜单小说（支持标签筛选）
function loadRankBooks() {
    let books = FANQIE_BOOKS[currentRankType][currentChannel];
    const container = document.getElementById('book-rank-list');
    const countDisplay = document.getElementById('book-count-display');

    if (!books || books.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 30px; color: #999;">暂无数据</div>';
        if (countDisplay) countDisplay.textContent = '';
        return;
    }

    // 根据选中的标签筛选书籍
    let filteredBooks = books;
    if (selectedFilterTags.length > 0) {
        filteredBooks = books.filter(book => {
            // 书籍的标签必须包含所有选中的筛选标签
            return selectedFilterTags.every(filterTag =>
                book.tags && book.tags.includes(filterTag)
            );
        });
    }

    // 更新书籍数量显示
    if (countDisplay) {
        if (selectedFilterTags.length > 0) {
            countDisplay.textContent = `(共 ${filteredBooks.length} 本，已筛选)`;
        } else {
            countDisplay.textContent = `(共 ${filteredBooks.length} 本)`;
        }
    }

    if (filteredBooks.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 30px; color: #999;">没有符合条件的小说<br><span style="font-size: 12px;">试试其他标签或清除筛选</span></div>';
        return;
    }

    let html = '';
    filteredBooks.forEach((book, index) => {
        const originalIndex = books.indexOf(book);
        const coverGradients = [
            'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
            'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
            'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
            'linear-gradient(135deg, #ff9a56 0%, #ff6a88 100%)'
        ];
        const gradient = coverGradients[index % coverGradients.length];

        const tagsHtml = book.tags ? book.tags.slice(0, 3).map(tag =>
            `<span class="book-tag-mini">${tag}</span>`
        ).join('') : '';

        html += `
            <div class="book-item" data-book-index="${originalIndex}" onclick="selectBookFiltered(${originalIndex})">
                <div class="book-cover" style="background: ${gradient};">
                    <div class="book-cover-text">${book.title}</div>
                </div>
                <div class="book-item-info">
                    <div>
                        <div class="book-item-title">${book.title}</div>
                        <div class="book-item-meta">${book.author} · ${book.words}</div>
                    </div>
                    <div class="book-item-tags">
                        ${tagsHtml}
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

// 直接拆书分析
function analyzeBookDirectly(originalIndex) {
    const books = FANQIE_BOOKS[currentRankType][currentChannel];
    const book = books[originalIndex];

    if (!book) return;

    selectedBook = book;
    const resultDiv = document.getElementById('book-analysis-result');

    // 显示分析提示
    resultDiv.innerHTML = `
        <div style="text-align: center; padding: 50px 20px;">
            <div style="font-size: 48px; margin-bottom: 20px;">📖</div>
            <h3 style="color: #667eea; margin-bottom: 15px;">正在分析《${book.title}》</h3>
            <p style="color: #999; margin-bottom: 10px;">作者：${book.author}</p>
            <p style="color: #999; margin-bottom: 20px;">类型：${book.genre} | 字数：${book.words}</p>
            <div style="background: #f0f4ff; padding: 15px; border-radius: 10px; display: inline-block;">
                ${book.tags ? book.tags.map(tag => `<span style="background: #667eea; color: white; padding: 4px 10px; border-radius: 15px; margin: 3px; display: inline-block; font-size: 12px;">${tag}</span>`).join('') : ''}
            </div>
            <div style="margin-top: 30px; color: #667eea;">
                <div style="font-size: 14px;">正在生成拆书分析报告...</div>
                <div style="font-size: 12px; color: #999; margin-top: 10px;">
                    ⏱️ 分析中：题材定位 → 爆点识别 → 节奏分析 → 仿写建议
                </div>
            </div>
        </div>
    `;

    // 模拟拆书分析
    setTimeout(() => {
        const analysis = generateBookAnalysisFromMeta(book);
        renderBookAnalysisResult(analysis, book);
    }, 2000);
}

// 根据小说元数据生成拆书分析
function generateBookAnalysisFromMeta(book) {
    const tags = book.tags || [];

    return {
        title: book.title,
        author: book.author,
        genre: book.genre,
        words: book.words,
        tags: tags,

        // 题材定位
        positioning: {
            mainGenre: book.genre,
            subGenres: tags.slice(0, 3),
            targetAudience: currentChannel === 'male' ? '男频读者' : currentChannel === 'female' ? '女频读者' : '全频道读者',
            platform: currentRankType === 'hot' ? '热门榜' : currentRankType === 'new' ? '新书榜' : '畅销榜'
        },

        // 核心爆点
        explosionPoints: tags.map(tag => {
            const explosionMap = {
                '打脸': '主角被轻视后强势反击，狠狠打脸反派',
                '逆袭': '从底层崛起，完成阶层跨越',
                '装逼': '低调隐藏实力，关键时刻震惊全场',
                '系统': '金手指加持，快速成长碾压对手',
                '重生': '携带前世记忆重来，改写命运',
                '复仇': '为前世/过往仇恨展开报复',
                '甜宠': '高甜无虐，宠溺感拉满',
                '豪门': '豪门背景加持，身份优越',
                '赘婿': '隐藏身份，被岳母看不起后曝光',
                '神医': '医术高超，手到病除',
                '修仙': '突破境界，修炼升级',
                '战神': '战场归来，无人可挡',
                '穿书': '穿越到小说世界，改变剧情',
                '团宠': '被所有人宠爱，万众瞩目',
                '马甲': '多重身份，层层揭晓',
                '闪婚': '先婚后爱，甜蜜互动'
            };
            return explosionMap[tag] || `${tag}元素贯穿全文`;
        }),

        // 节奏分析
        pace: {
            opening: tags.includes('系统') || tags.includes('重生') ? '开局即爽，金手指立现' : '铺垫简短，快速入戏',
            middle: tags.includes('打脸') || tags.includes('装逼') ? '打脸节奏密集，爽点不断' : '稳步推进，冲突升级',
            ending: tags.includes('逆袭') || tags.includes('复仇') ? '最终大胜，敌人伏诛' : '圆满结局，实力登顶'
        },

        // 仿写建议
        suggestions: [
            `主打${tags[0] || book.genre}元素，这是该书的核心卖点`,
            `${currentChannel === 'male' ? '男频' : currentChannel === 'female' ? '女频' : ''}市场验证过的成功配方`,
            `保持${book.words}左右的篇幅，符合${currentRankType}的长度标准`,
            `结合${tags.slice(0, 3).join('+')}的多元素组合，增加可看性`,
            `参考该书在${currentRankType}的表现，调整节奏和爽点密度`
        ]
    };
}

// 渲染拆书分析结果
function renderBookAnalysisResult(analysis, book) {
    const resultDiv = document.getElementById('book-analysis-result');

    const html = `
        <div style="padding: 15px;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 18px; border-radius: 12px; margin-bottom: 15px;">
                <h2 style="margin-bottom: 8px; font-size: 18px;">📖 《${analysis.title}》</h2>
                <p style="opacity: 0.9; font-size: 13px; margin-bottom: 8px;">${analysis.author} · ${analysis.genre} · ${analysis.words}</p>
                <div style="margin-top: 10px;">
                    ${analysis.tags.map(tag => `<span style="background: rgba(255,255,255,0.25); padding: 4px 10px; border-radius: 12px; margin: 2px; display: inline-block; font-size: 11px;">${tag}</span>`).join('')}
                </div>
            </div>

            <div style="background: white; padding: 15px; border-radius: 10px; margin-bottom: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
                <h3 style="color: #667eea; margin-bottom: 12px; font-size: 15px;">📍 题材定位</h3>
                <p style="line-height: 1.7; color: #666; font-size: 13px;">
                    <strong>主类型：</strong>${analysis.positioning.mainGenre}<br>
                    <strong>子类型：</strong>${analysis.positioning.subGenres.join('、')}<br>
                    <strong>目标读者：</strong>${analysis.positioning.targetAudience}<br>
                    <strong>榜单表现：</strong>${analysis.positioning.platform}
                </p>
            </div>

            <div style="background: white; padding: 15px; border-radius: 10px; margin-bottom: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
                <h3 style="color: #667eea; margin-bottom: 12px; font-size: 15px;">💥 核心爆点</h3>
                ${analysis.explosionPoints.map((point, i) => `
                    <div style="padding: 10px; background: #f8f9ff; border-left: 3px solid #667eea; margin-bottom: 8px; border-radius: 5px; font-size: 13px;">
                        <strong style="color: #667eea;">${analysis.tags[i]}：</strong><span style="color: #666;">${point}</span>
                    </div>
                `).join('')}
            </div>

            <div style="background: white; padding: 15px; border-radius: 10px; margin-bottom: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
                <h3 style="color: #667eea; margin-bottom: 12px; font-size: 15px;">⏱️ 节奏分析</h3>
                <p style="line-height: 1.7; color: #666; font-size: 13px;">
                    <strong>开篇：</strong>${analysis.pace.opening}<br>
                    <strong>中期：</strong>${analysis.pace.middle}<br>
                    <strong>结局：</strong>${analysis.pace.ending}
                </p>
            </div>

            <div style="background: white; padding: 15px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); margin-bottom: 15px;">
                <h3 style="color: #667eea; margin-bottom: 12px; font-size: 15px;">✍️ 仿写建议</h3>
                ${analysis.suggestions.map((sug, i) => `
                    <div style="padding: 8px 0; margin-bottom: 6px; font-size: 13px; color: #666; line-height: 1.6;">
                        <strong style="color: #667eea;">${i + 1}.</strong> ${sug}
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    resultDiv.innerHTML = html;
}

// 选择小说（筛选后）
function selectBookFiltered(originalIndex) {
    const books = FANQIE_BOOKS[currentRankType][currentChannel];
    selectedBook = books[originalIndex];

    // 更新UI - 找到对应的book-item
    document.querySelectorAll('.book-item').forEach(item => {
        if (item.getAttribute('data-book-index') == originalIndex) {
            item.classList.add('selected');
        } else {
            item.classList.remove('selected');
        }
    });

    // 填充到URL输入框
    const urlInput = document.getElementById('book-url-input');
    if (urlInput) {
        urlInput.value = selectedBook.link;
    }
}

// 选择小说（兼容旧版本）
function selectBook(index) {
    selectBookFiltered(index);
}

// 从URL抓取小说内容（演示版本）
function fetchBookFromUrl() {
    const url = document.getElementById('book-url-input').value.trim();

    if (!url) {
        alert('请输入番茄小说链接！');
        return;
    }

    if (!url.includes('fanqienovel.com') && !url.includes('fanqie')) {
        alert('请输入有效的番茄小说链接！\n格式如：https://fanqienovel.com/page/xxxxx');
        return;
    }

    alert('📢 提示\n\n由于是纯前端演示版本，暂时无法从真实链接抓取小说内容。\n\n建议操作：\n1. 手动复制小说内容\n2. 粘贴到下方"粘贴小说内容"文本框\n3. 或上传TXT文件\n4. 点击"开始深度拆书"进行分析\n\n如需要自动抓取功能，需要配合后端服务。');
}

// 页面加载时初始化榜单和标签
window.addEventListener('load', function() {
    // 延迟加载榜单和标签，确保DOM已就绪
    setTimeout(() => {
        if (document.getElementById('book-rank-list')) {
            updateFilterTags();
            loadRankBooks();
        }
    }, 500);
});

console.log('笔尖世界引擎已加载 v1.0');