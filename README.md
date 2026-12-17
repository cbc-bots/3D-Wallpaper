# 3D壁纸 (3D-Wallpaper)

Windows 桌面动态 3D 壁纸合集（基于 Edge WebView2 + Three.js），一个程序内置两套高精细度 3D 实时场景，支持系统托盘一键切换场景、沉浸交互视角与全屏应用遮挡自动节能暂停。

## 内置场景

1. **视界空间站 (`space-station`)**
   - 深空黑洞与多层体积吸积盘 + Minecraft 像素风轨道巨构空间站
   - 含双逆向旋转居住环、外观观光电梯、干船坞机库、穿梭机、太阳能阵列及巡逻无人机
2. **末世 · 剖面街区 (`zombie-district`)**
   - 双倍加宽的城市地上与地下双层地铁站 3D 剖面微缩景观
   - 含 10 栋各异建筑、救援直升机探照灯、双层穿梭地铁列车、自动扶梯、火堆烟雾与数百名实时运动角色

## 运行方法

- 前置要求：Windows 10 / 11，且系统已安装 **Microsoft Edge WebView2 Runtime**（Windows 11 默认自带）。
- 直接双击运行：
  ```text
  wallpaper\Wallpaper3D.exe
  ```
- 命令行启动参数：
  - `--scene space-station` / `--scene zombie-district`：指定初始启动场景（会自动记忆上次选中的场景）
  - `--interactive`：直接以全屏交互模式启动
  - `--toggle`：在壁纸模式与交互模式之间切换
  - `--quit`：优雅退出正在运行的壁纸进程

## 托盘与快捷键

- **单击系统托盘图标** 或按 **`Ctrl + Alt + Space`**：在「桌面壁纸模式」和「全屏沉浸交互模式」之间切换。
- **在交互模式中按 `Esc`**（或点击右上角按钮）：回归桌面壁纸模式。
- **右键系统托盘图标**：
  - 切换内置场景（**视界空间站** / **末世 · 剖面街区**）
  - 重置默认全景视角
  - 手动暂停 / 恢复 3D 渲染
  - 重新挂载桌面底层 / 开机自动启动 / 退出壁纸

## 重新编译

如需修改 `wallpaper\Program.cs`，直接运行内置 .NET 4.x 编译脚本即可生成 `Wallpaper3D.exe`：

```powershell
powershell -ExecutionPolicy Bypass -File .\wallpaper\build.ps1
```
