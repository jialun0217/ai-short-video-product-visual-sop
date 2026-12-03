# 🎬 短视频真实产品视觉工业化实战包（AI画面 × 产品硬核植入）

> **用途说明**：本分享包沉淀自《NB实验室》五幕 2K AI 短剧（V1→V11）的真实生产实战，专门解决 **「AI 生成视频里软件/App/硬件产品画面失真、穿帮、贴屏抖动、音效不卡点」** 的行业痛点。可直接打包发给其他 **Agent** 或研发/剪辑同学复用。

---

<a id="nb-hand-overlay"></a>

## 给平板视频补一只会操作的手

`nb-hand-overlay` 可以把一只写实右手叠在已经剪好的视频上，让食指点中开关、拖动滑块，或跟随旋转按钮绕弧线移动。只需提供能看清操作的成片。有鼠标时可以跟踪箭头尖端，没有鼠标时可以跟踪控件本身。把完整 ZIP 发给能运行本地命令的助手即可复用。

[下载独立安装包](https://github.com/jialun0217/ai-short-video-product-visual-sop/raw/refs/heads/main/downloads/nb-hand-overlay-v1.zip) · [看 2.8 秒样片](skill/nb-hand-overlay/assets/demo/preview.mp4) · [查看轨迹与导出说明](skill/nb-hand-overlay/SKILL.md)

### 交给 AntiGravity、Codex 或 Claude Code

下载 ZIP，把它和要处理的视频一同交给助手，再发送下面这段话。

> 把附件里的 `nb-hand-overlay` 安装到当前项目，先用包内样片试跑。然后找到我这条视频里真正被操作的控件，让食指在控件开始动的那一帧落下，拖动时跟住，松开后抬手。保留原音轨，输出合成 MP4 和可单独剪辑的透明手部 MOV。

### 自己安装和试跑

准备 Python 3.10 或以上，以及可从终端调用的 `ffmpeg` 和 `ffprobe`。FFmpeg 需要包含 `libx264` 和 `prores_ks` 编码器。解压后进入 `nb-hand-overlay` 文件夹，在 Python 虚拟环境中执行以下命令。将示例中的项目路径替换为自己的已有项目目录。使用 Codex 或 Claude Code 时，将 `antigravity` 改为 `codex` 或 `claude-code`。

```sh
python -m pip install -r requirements.txt
python install.py --agent antigravity --project "/path/to/your/project"
python scripts/hand_overlay.py assets/demo/input.mp4 assets/demo/track.json demo-hand.mp4
```

播放 `demo-hand.mp4`，食指应按住绿色滑块、向左拖动，然后抬起。处理自己的视频时，按新片的时间和控件位置生成轨迹。导出透明图层时加 `--layer`，再按脚本给出的时间把 MOV 放在原片上方。两种导出命令和坐标示例见[完整使用说明](skill/nb-hand-overlay/SKILL.md)。

---

## 一、目录结构总览

```text
NB实验室_短视频产品视觉实战分享包/
├── README_产品视觉实战方法论与SOP指南.md   # 本文件：核心方法论、避坑铁律与 Agent 执行清单
├── skill/
│   ├── nb-hand-overlay/                    # 写实手部叠加、控件跟踪与透明轨道导出
│   └── short-video-remake-sop/
│       └── SKILL.md                        # 完整工业化复刻 SOP（可直接放入 ~/.gemini/config/skills/ 安装）
├── scripts/
│   ├── composite_tablet_screen.py          # OpenCV 零滞后刚性透视贴屏脚本（v2.3，<=0.35px 误差）
│   └── build_v4_audio_mix.py               # 多轨 BGM Ducking 与广播级响度混音参考脚本
├── remotion/
│   └── src/
│       ├── Root.tsx                        # Remotion 合成入口（1080×1920 @ 24fps CFR）
│       └── components/
│           ├── Ep01Act1Pilot.tsx           # 第一幕：RealExplosionPOV + 144BPM 音画 0ms 锁点三连爆
│           ├── Ep01Act2Pilot.tsx           # 第二幕：RealDemoTablet + 直播间 UI 遮穿帮
│           ├── Ep01Act3Pilot.tsx           # 第三幕：CompactMicroTabletPip 胸前小平板画中画
│           ├── Ep01Act4Pilot.tsx           # 第四幕：标准剧情与字幕/水印合成
│           ├── Ep01Act5Pilot.tsx           # 第五幕：RealProductStage + Logo + 转化 CTA 按钮
│           ├── Ep01FullDraft.tsx           # 全五幕串联母版组件
│           ├── OfficialLiveOverlay.tsx     # 官方直播间动态 UI 遮罩（0 积分遮空脚架）
│           ├── ComplianceWatermark.tsx     # 双角标平台合规水印（右上 AI 声明 + 右下三行合规提示）
│           ├── V7SegmentPreviews.tsx       # 含 CompactMicroTabletPip 与局部试看预览组件
│           └── S11UiPreview.tsx            # 直播间 UI 方案比稿预览组件
└── examples/
    ├── v9_s03_triple_boom_rendered_qa.jpg  # 视觉参考：第一幕三连爆 0ms 卡点与推进裁边终检图
    └── 静态帧2_官方直播间UI画面_第二幕.png  # 视觉参考：直播间 UI + OpenCV 贴屏 + 双角标水印成片帧
```

---

## 二、核心底层原则：绝不让 AI 直接“画”或“重绘”产品界面

视频生成模型（即梦 Seedance / Muse 等）擅长人物表演和环境光影，但**绝对不擅长还原软件 UI、文字、按钮与实验细节**；即使把真实录屏当作 `ref_video` 喂给 AI，也只会出现文字乱码、UI 变形，还会触发参考视频翻倍扣积分。

**正确做法是「分层生产、本地合成」：**
1. **AI 只负责拍“人、景、光影表演、以及一个干净的物理载体（深色/绿屏平板）”**；
2. **产品画面全部使用真实高分截图（PNG）或真实操作录屏（MP4）**；
3. **最后在本地用 OpenCV + Remotion + FFmpeg 精确合成、对位、加微反光与卡点音效**（0 积分返工、文字 100% 锐利）。

---

## 三、按镜头类型拆解的 4 种产品视觉打法

### 1. 人物与产品同框展示：绿屏 AI 载体 + OpenCV 零滞后刚性贴屏
适用场景：角色双手举起平板/手机面向观众展示真实界面（如 `S11` / `S14` 直播间说明）。
- **AI 生成阶段**：Prompt 要求角色双手持深色边框平板，屏幕显示**纯绿屏（`#00FF00`）**，四角清晰。
- **本地合成阶段（`scripts/composite_tablet_screen.py` v2.3）**：
  - **四直线亚像素求交定位**：摒弃易抖动的 `minAreaRect`，对绿屏掩码上下外沿按列采样、左右外沿按行采样，用 Huber 直线拟合四边并求交点，抗手指局部遮挡与大倾角畸变。
  - **硬限幅零滞后滤波（Zero-Lag Clamp）**：
    `quad_final[t] = quad_raw[t] + clip(quad_smooth[t] - quad_raw[t], -0.35px, +0.35px)`
    保证每帧与物理黑框偏差严格 `≤ 0.35px`——静止时不抖，快速翻转急停时**无果冻感、无拖尾滞后**。
  - **真实感融合**：自动抠除屏幕周围绿色溢色（spill suppression）、保留前景手指遮挡层，并随倾角叠加微弱玻璃反光与亮度匹配。
  - **帧率 1:1 锁定**：即梦原生输出为 `24fps`，OpenCV 贴屏与 Remotion 工程必须统一按 **`24fps CFR`** 渲染，杜绝 `24→30fps` 抽帧顿挫。

### 2. 纯功能展示 / 强视觉冲击：Remotion 仿真平板 POV 硬切
适用场景：让观众看清实验现象、操作步骤或制造爆点（如 `Ep01Act1Pilot.tsx` 的 `RealExplosionPOV`、`Ep01Act5Pilot.tsx` 的 `RealProductStage`）。
- 深色微光背景 + 高对比度暗色 iPad 边框 + 原生 `2360×1640` 真实录屏；
- 配合 `1.08× → 1.18×` 缓慢推进运镜（同时裁掉原录屏震动时的边缘细白边）；
- 爆点瞬间叠 **2 帧微闪光 + 5 帧阻尼震屏**，0 积分成本实现电影级冲击力。

### 3. 口播镜头补充产品画面：胸前紧凑悬浮画中画（PIP 小平板）
适用场景：口播视频已定稿，需要直观佐证台词内容但不想重拍或打断表情（如 `Ep01Act3Pilot.tsx` 中 `S20` 调用 `CompactMicroTabletPip`）。
- 在人物胸前下方、字幕上方叠一个紧凑小平板画中画（`460×324px` 左右，约占屏 7%）；
- 0 积分局部增补真实产品画面，不遮脸、不挡字幕。

### 4. 人物自己看屏反应镜头：深色背壳朝外，不强行贴屏
适用场景：人物低头操作或自己盯着屏幕看，而机位在人物正面（如第一幕 `S01–S02 / S04`）。
- **严禁为了让观众看清屏幕而把平板反过来朝向镜头**（“人盯着平板背面看”属于严重穿帮）；
- AI 直接生成**深空灰/黑色背面朝向镜头**的平板（无需绿屏、无需贴屏），焦点留给人物表演；屏幕内容由前后全屏 POV 切镜或脸部 0.2s 克制反光交代。

---

## 四、必须死守的 4 条“产品真实性”铁律

1. **动静匹配原则（防“幽灵操作”）**：无人碰屏幕时必须贴**静止高清产品图（PNG）**；只有手指正在点击/拖拽或切入全屏演示时，才贴**动态录屏（MP4）**。
2. **虚拟产品特效物理边界（防实体明火穿帮）**：爆炸和起火只发生在**屏幕内部**，现实桌面和人物面前严禁冒出真实火焰、火星或浓烟；需要反光时在 Remotion 里叠 `0.15–0.25s` 柔和方向性 `screen` 屏幕光即可。
3. **禁止比喻修辞写进 Prompt（防科幻直译）**：写实短剧禁止写“眼睛一亮”“冒金光”等比喻，模型会逐字直译成眼部发光特效；必须改写为纯物理面部动作。
4. **音画锁点（视觉优先卡点）**：软件真实录屏的原生音效常比碎屏/爆炸画面抢跑 `150–200ms`，必须拆出音频与 24fps 逐帧图，将真实爆裂瞬态精确对齐到**视觉炸裂第 1 帧**（如 `f02`），再做短尾淡出，确保多段连爆严丝合缝。

---

## 五、给其他 Agent 的快速上手指南

1. **安装 Skill**：将本目录下的 `skill/short-video-remake-sop/` 整个文件夹复制到目标环境 `~/.gemini/config/skills/` 下，Agent 即可自动读取并遵循全套 SOP。
2. **标准执行链路**：
   - 先用 `480P` 满血模型跑通人物表演 + 深色背壳 / 纯绿屏载体；
   - 本地跑通 `composite_tablet_screen.py` 贴屏 + Remotion 仿真框/PIP + 音画 0ms 锁点；
   - 用户确认一镜不改后，再在平台对定稿卡一键升级 `智能超清 2K` 并重跑一次 2K 贴屏；
   - 渲染成片后用 `ffmpeg` 核验响度（约 `-17 LUFS`、True Peak `< -0.5 dBFS`），必要时用 `x264 slow CRF 22` 压一份 `<50 MB` 轻量分享版。
