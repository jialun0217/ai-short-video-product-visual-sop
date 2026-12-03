---
name: nb-hand-overlay
description: 给平板成片、软件演示或真实录屏叠加写实右手。用户要求手指点击开关、拖动滑块、沿弧线旋转、跟随鼠标或导出透明手部轨道时使用。根据原片里真实控件的位置和响应时刻生成手势，输出合成 MP4 或透明 ProRes 4444 MOV。
---

# 写实手部叠加

使用随包的右手 PNG 和 Python 脚本。所有素材路径以本 Skill 目录为起点。将生成的轨迹和输出视频写进用户的工作目录。只收到成片时，先从视频定位可见的交互。

## 设备和首次安装

在能够读取本地视频、运行 Python 和 FFmpeg 的工具型助手中执行。包内的两个 Python 脚本也可从终端直接运行。准备 Python 3.10 或以上、可从 PATH 调用的 ffmpeg 和 ffprobe，以及 FFmpeg 的 libx264 与 prores_ks 编码器。渲染支持普通 SDR 视频。装有多个 FFmpeg 版本时，可用 FFMPEG 和 FFPROBE 环境变量指定同一套程序。

解压后，如需安装到项目，在本目录执行其中一条命令，把 PROJECT 换成实际项目目录。

~~~sh
python install.py --agent antigravity --project "PROJECT"
python install.py --agent codex --project "PROJECT"
python install.py --agent claude-code --project "PROJECT"
~~~

使用能导入 cv2 和 numpy 的 Python 环境，或在目标机器的虚拟环境中运行以下命令。macOS、Linux 的 Python 命令常为 python3，Windows 可用 py -3。

~~~sh
python -m pip install -r requirements.txt
~~~

## 先验证样例

从 Skill 根目录运行。把 OUTPUT.mp4 换为工作目录中的新文件路径。与 assets/demo/preview.mp4 对照，观察指尖是否压住绿色滑块、向左移动并抬起。assets/demo/input.mp4 是带轻提示音的 2.8 秒素材。

~~~sh
python scripts/hand_overlay.py assets/demo/input.mp4 assets/demo/track.json "OUTPUT.mp4"
~~~

## 处理用户的视频

1. 按最终观看方向抽帧，确定控件在哪里、何时开始移动及停止。使用成片像素坐标，原点在左上。优先找活动部件本身，避免点到远处的响应，例如开关控制灯泡时点在开关上。
2. 记录四个时间，均为相对于输入文件开始的秒数。enter 为手开始入画，down 为指腹落下，up 为松手，exit 为退出画面。给触屏和退场留出时间，在切镜前撤手。
3. 按下时目标清晰，可跟踪控件或光标。box 为按下那一帧的左、上、宽、高。anchor 是指腹在框内的相对位置，默认居中，跟踪箭头时改为实际尖端。以下数值仅对应随包样片。

~~~sh
python scripts/track_control.py assets/demo/input.mp4 "NEW-TRACK.json" --box 313 457 37 37 --enter 0.067 --down 0.7 --up 1.7 --exit 2.5
~~~

4. 遇到遮挡、控件变形、重复图标或匹配跳动，按关键帧修改 points。每项是 [时间秒, x/(画宽-1), y/(画高-1)]。单击可填一个点，拖动沿轨迹多取几个点，旋转应取弧线上的中间点。跟踪器会在置信度过低时停止。切镜或两个动作之间先退手，用同一数组添加多段互不重叠的手势。可直接写 JSON，无需运行跟踪器。

~~~json
{"hand_scale": 1.0, "gestures": [
  {"enter": 0.1, "down": 0.7, "up": 0.85, "exit": 1.4, "points": [[0.7, 0.60, 0.52]]}
]}
~~~

5. 根据交付需求选择输出。第一条保留视频时间线并复制所有可封装进 MP4 的原音轨。第二条生成仅含手和阴影的透明视频。将 MOV 对齐到脚本打印的原时间线入点。新镜头要重新确定轨迹。原始鼠标已烧进画面的素材可能还有可见光标，合成后检查。

~~~sh
python scripts/hand_overlay.py "INPUT.mp4" "TRACK.json" "OUTPUT.mp4"
python scripts/hand_overlay.py "INPUT.mp4" "TRACK.json" "HAND-ONLY.mov" --layer
~~~

6. 核对落点、拖动中段、松手和退场后的画面。确认手没有挡住要观察的实验结果，手腕边缘无意外截断，输出时长与音轨符合原片。使用 hand_scale 调整手掌大小，使用单个手势内的 wrist_turn 微调手腕转角，单位为度。
