using System;
using System.Drawing;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Win32;

namespace Wallpaper3D
{
    internal static class Native
    {
        public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

        [StructLayout(LayoutKind.Sequential)]
        public struct RECT { public int Left, Top, Right, Bottom; }

        [StructLayout(LayoutKind.Sequential)]
        public struct POINT { public int X, Y; }

        public const int GWL_STYLE = -16;
        public const int GWL_EXSTYLE = -20;

        public const uint WS_POPUP = 0x80000000;
        public const uint WS_CHILD = 0x40000000;
        public const uint WS_VISIBLE = 0x10000000;
        public const uint WS_CAPTION = 0x00C00000;
        public const uint WS_THICKFRAME = 0x00040000;
        public const uint WS_SYSMENU = 0x00080000;

        public const uint WS_EX_TOPMOST = 0x00000008;
        public const uint WS_EX_TOOLWINDOW = 0x00000080;
        public const uint WS_EX_APPWINDOW = 0x00040000;
        public const uint WS_EX_LAYERED = 0x00080000;
        public const uint WS_EX_NOACTIVATE = 0x08000000;

        public const uint LWA_ALPHA = 0x00000002;

        public const uint SWP_NOSIZE = 0x0001;
        public const uint SWP_NOMOVE = 0x0002;
        public const uint SWP_NOZORDER = 0x0004;
        public const uint SWP_NOACTIVATE = 0x0010;
        public const uint SWP_FRAMECHANGED = 0x0020;
        public const uint SWP_SHOWWINDOW = 0x0040;

        public static readonly IntPtr HWND_TOPMOST = new IntPtr(-1);
        public static readonly IntPtr HWND_NOTOPMOST = new IntPtr(-2);
        public static readonly IntPtr HWND_BOTTOM = new IntPtr(1);

        public const uint SMTO_NORMAL = 0x0000;
        public const uint RDW_INVALIDATE = 0x0001;
        public const uint RDW_ALLCHILDREN = 0x0080;
        public const uint RDW_UPDATENOW = 0x0100;

        public const int WM_HOTKEY = 0x0312;
        public const uint MOD_ALT = 0x0001;
        public const uint MOD_CONTROL = 0x0002;
        public const uint MOD_NOREPEAT = 0x4000;
        public const uint VK_SPACE = 0x20;

        [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr dpiContext);
        [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Unicode)] public static extern IntPtr FindWindow(string lpClassName, string lpWindowName);
        [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Unicode)] public static extern IntPtr FindWindowEx(IntPtr hwndParent, IntPtr hwndChildAfter, string lpszClass, string lpszWindow);
        [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
        [DllImport("user32.dll", SetLastError = true)] public static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam, uint fuFlags, uint uTimeout, out IntPtr lpdwResult);
        [DllImport("user32.dll", SetLastError = true)] public static extern IntPtr SetParent(IntPtr hWndChild, IntPtr hWndNewParent);
        [DllImport("user32.dll")] public static extern IntPtr GetParent(IntPtr hWnd);
        [DllImport("user32.dll", SetLastError = true)] public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);
        [DllImport("user32.dll", EntryPoint = "GetWindowLongPtrW")] public static extern IntPtr GetWindowLongPtr(IntPtr hWnd, int nIndex);
        [DllImport("user32.dll", EntryPoint = "SetWindowLongPtrW")] public static extern IntPtr SetWindowLongPtr(IntPtr hWnd, int nIndex, IntPtr dwNewLong);
        [DllImport("user32.dll", SetLastError = true)] public static extern bool SetLayeredWindowAttributes(IntPtr hwnd, uint crKey, byte bAlpha, uint dwFlags);
        [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
        [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);
        [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
        [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);
        [DllImport("user32.dll")] public static extern int MapWindowPoints(IntPtr hWndFrom, IntPtr hWndTo, ref POINT lpPoints, uint cPoints);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetClassName(IntPtr hWnd, StringBuilder lpClassName, int nMaxCount);
        [DllImport("user32.dll")] public static extern bool RedrawWindow(IntPtr hWnd, IntPtr lprcUpdate, IntPtr hrgnUpdate, uint flags);
        [DllImport("user32.dll", SetLastError = true)] public static extern bool RegisterHotKey(IntPtr hWnd, int id, uint fsModifiers, uint vk);
        [DllImport("user32.dll", SetLastError = true)] public static extern bool UnregisterHotKey(IntPtr hWnd, int id);

        public static string GetWindowClass(IntPtr hWnd)
        {
            var sb = new StringBuilder(256);
            GetClassName(hWnd, sb, sb.Capacity);
            return sb.ToString();
        }
    }

    internal sealed class WallpaperForm : Form
    {
        private const int HOTKEY_TOGGLE_ID = 0x517B;
        private const string RUN_KEY_PATH = @"Software\Microsoft\Windows\CurrentVersion\Run";
        private const string RUN_VALUE_NAME = "Wallpaper3D";
        private const string SCENE_SPACE_STATION = "space-station";
        private const string SCENE_ZOMBIE_DISTRICT = "zombie-district";

        private readonly string _appDir;
        private readonly string _scenesDir;
        private readonly string _dataDir;
        private readonly string _sceneConfigPath;
        private readonly EventWaitHandle _toggleEvent;
        private readonly EventWaitHandle _quitEvent;
        private readonly CancellationTokenSource _ipcCts = new CancellationTokenSource();

        private WebView2 _webView;
        private NotifyIcon _trayIcon;
        private ToolStripMenuItem _miToggle;
        private ToolStripMenuItem _miSpaceStation;
        private ToolStripMenuItem _miZombieDistrict;
        private ToolStripMenuItem _miPause;
        private ToolStripMenuItem _miAutostart;
        private System.Windows.Forms.Timer _watchdogTimer;

        private string _currentScene;
        private bool _webReady;
        private bool _isInteractive;
        private bool _manualPaused;
        private bool _autoPaused;
        private bool _exiting;
        private IntPtr _attachedParent = IntPtr.Zero;

        public WallpaperForm(string appDir, string scenesDir, EventWaitHandle toggleEvent, EventWaitHandle quitEvent, bool startInteractive, string initialScene)
        {
            _appDir = appDir;
            _scenesDir = scenesDir;
            _toggleEvent = toggleEvent;
            _quitEvent = quitEvent;
            _isInteractive = startInteractive;

            _dataDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Wallpaper3D"
            );
            _sceneConfigPath = Path.Combine(_dataDir, "scene.txt");
            _currentScene = ResolveInitialScene(initialScene);

            Text = "3D壁纸 · 动态桌面";
            FormBorderStyle = FormBorderStyle.None;
            StartPosition = FormStartPosition.Manual;
            ShowInTaskbar = false;
            BackColor = Color.FromArgb(3, 5, 12);

            Rectangle bounds = Screen.PrimaryScreen.Bounds;
            Bounds = bounds;

            string icoPath = Path.Combine(_appDir, "app.ico");
            Icon appIcon = File.Exists(icoPath) ? new Icon(icoPath) : SystemIcons.Application;
            Icon = appIcon;

            _webView = new WebView2
            {
                Dock = DockStyle.Fill,
                DefaultBackgroundColor = Color.FromArgb(3, 5, 12)
            };
            Controls.Add(_webView);

            SetupTrayIcon(appIcon);
            UpdateSceneUi();

            Load += async (s, e) => await InitializeAsync();
            FormClosing += OnFormClosingHandler;
            SystemEvents.DisplaySettingsChanged += OnDisplayChanged;
        }

        protected override CreateParams CreateParams
        {
            get
            {
                CreateParams cp = base.CreateParams;
                cp.ExStyle |= (int)Native.WS_EX_TOOLWINDOW;
                return cp;
            }
        }

        private string ResolveInitialScene(string cliScene)
        {
            string normCli = NormalizeSceneKey(cliScene);
            if (!string.IsNullOrEmpty(normCli))
            {
                SaveScenePreference(normCli);
                return normCli;
            }
            try
            {
                if (File.Exists(_sceneConfigPath))
                {
                    string saved = NormalizeSceneKey(File.ReadAllText(_sceneConfigPath, Encoding.UTF8).Trim());
                    if (!string.IsNullOrEmpty(saved)) return saved;
                }
            }
            catch { }
            return SCENE_SPACE_STATION;
        }

        private static string NormalizeSceneKey(string raw)
        {
            if (string.IsNullOrEmpty(raw)) return null;
            string k = raw.Trim().ToLowerInvariant();
            if (k == SCENE_SPACE_STATION || k == "space" || k == "station") return SCENE_SPACE_STATION;
            if (k == SCENE_ZOMBIE_DISTRICT || k == "zombie" || k == "district") return SCENE_ZOMBIE_DISTRICT;
            return null;
        }

        private void SaveScenePreference(string sceneKey)
        {
            try
            {
                Directory.CreateDirectory(_dataDir);
                File.WriteAllText(_sceneConfigPath, sceneKey, Encoding.UTF8);
            }
            catch { }
        }

        private static string GetSceneDisplayName(string sceneKey)
        {
            return sceneKey == SCENE_ZOMBIE_DISTRICT ? "末世 · 剖面街区" : "视界空间站";
        }

        private static string GetSceneUrl(string sceneKey)
        {
            return sceneKey == SCENE_ZOMBIE_DISTRICT
                ? "https://wallpaper.local/zombie-district/index.html"
                : "https://wallpaper.local/space-station/index.html";
        }

        private void Log(string msg)
        {
            try
            {
                string line = string.Format("[{0:yyyy-MM-dd HH:mm:ss}] {1}{2}", DateTime.Now, msg, Environment.NewLine);
                File.AppendAllText(Path.Combine(_appDir, "wallpaper.log"), line, Encoding.UTF8);
            }
            catch { }
        }

        private void SetupTrayIcon(Icon icon)
        {
            var menu = new ContextMenuStrip();
            _miToggle = new ToolStripMenuItem("进入沉浸交互模式 (Ctrl+Alt+Space)", null, (s, e) => ToggleMode());
            _miSpaceStation = new ToolStripMenuItem("场景：视界空间站", null, (s, e) => SwitchScene(SCENE_SPACE_STATION));
            _miZombieDistrict = new ToolStripMenuItem("场景：末世 · 剖面街区", null, (s, e) => SwitchScene(SCENE_ZOMBIE_DISTRICT));
            var miReset = new ToolStripMenuItem("重置默认全景视角", null, (s, e) => RunJs("window.HorizonApp && window.HorizonApp.resetCamera()"));
            _miPause = new ToolStripMenuItem("暂停 3D 渲染", null, (s, e) => ToggleManualPause());
            var miReattach = new ToolStripMenuItem("重新挂载桌面底层", null, (s, e) => { if (!_isInteractive) AttachToDesktop(); });
            _miAutostart = new ToolStripMenuItem("开机自动启动", null, (s, e) => ToggleAutostart())
            {
                Checked = IsAutostartEnabled()
            };
            var miExit = new ToolStripMenuItem("退出壁纸", null, (s, e) => ExitCleanly());

            menu.Items.Add(_miToggle);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(_miSpaceStation);
            menu.Items.Add(_miZombieDistrict);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(miReset);
            menu.Items.Add(_miPause);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(miReattach);
            menu.Items.Add(_miAutostart);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(miExit);

            _trayIcon = new NotifyIcon
            {
                Icon = icon,
                Text = "3D壁纸 · 单击切换壁纸/交互模式",
                ContextMenuStrip = menu,
                Visible = true
            };
            _trayIcon.MouseClick += (s, e) =>
            {
                if (e.Button == MouseButtons.Left) ToggleMode();
            };
        }

        private void UpdateSceneUi()
        {
            if (_miSpaceStation != null) _miSpaceStation.Checked = _currentScene == SCENE_SPACE_STATION;
            if (_miZombieDistrict != null) _miZombieDistrict.Checked = _currentScene == SCENE_ZOMBIE_DISTRICT;
            if (_trayIcon != null)
            {
                string tip = "3D壁纸 · " + GetSceneDisplayName(_currentScene) + "（单击切换交互）";
                _trayIcon.Text = tip.Length > 63 ? tip.Substring(0, 63) : tip;
            }
        }

        private void SwitchScene(string sceneKey)
        {
            string norm = NormalizeSceneKey(sceneKey);
            if (string.IsNullOrEmpty(norm) || norm == _currentScene) return;

            _currentScene = norm;
            SaveScenePreference(_currentScene);
            UpdateSceneUi();
            Log("Switching scene to: " + _currentScene);

            if (_webView != null && _webView.CoreWebView2 != null)
            {
                _webReady = false;
                _webView.CoreWebView2.Navigate(GetSceneUrl(_currentScene));
            }
        }

        private async Task InitializeAsync()
        {
            Log(string.Format("Starting. Screen={0}x{1}, ScenesDir={2}, Scene={3}",
                Screen.PrimaryScreen.Bounds.Width, Screen.PrimaryScreen.Bounds.Height, _scenesDir, _currentScene));

            // Global hotkey Ctrl+Alt+Space works in both Wallpaper and Interactive mode
            Native.RegisterHotKey(Handle, HOTKEY_TOGGLE_ID, Native.MOD_CONTROL | Native.MOD_ALT | Native.MOD_NOREPEAT, Native.VK_SPACE);

            StartIpcListener();

            try
            {
                string userDataDir = Path.Combine(_dataDir, "WebView2Data");
                Directory.CreateDirectory(userDataDir);
                var env = await CoreWebView2Environment.CreateAsync(null, userDataDir);
                await _webView.EnsureCoreWebView2Async(env);

                _webView.CoreWebView2.Settings.AreDefaultContextMenusEnabled = false;
                _webView.CoreWebView2.Settings.AreDevToolsEnabled = false;
                _webView.CoreWebView2.Settings.IsStatusBarEnabled = false;
                _webView.CoreWebView2.Settings.IsZoomControlEnabled = false;

                _webView.CoreWebView2.SetVirtualHostNameToFolderMapping(
                    "wallpaper.local",
                    _scenesDir,
                    CoreWebView2HostResourceAccessKind.Allow
                );

                _webView.CoreWebView2.WebMessageReceived += (s, args) =>
                {
                    string msg = args.TryGetWebMessageAsString();
                    if (msg == "toggle")
                    {
                        BeginInvoke(new Action(ToggleMode));
                    }
                };

                _webView.CoreWebView2.NavigationCompleted += (s, args) =>
                {
                    _webReady = true;
                    SyncWebMode();
                    SyncPauseState();
                };

                _webView.CoreWebView2.Navigate(GetSceneUrl(_currentScene));
            }
            catch (Exception ex)
            {
                Log("WebView2 init error: " + ex);
                MessageBox.Show("WebView2 初始化失败：\n" + ex.Message, "3D壁纸", MessageBoxButtons.OK, MessageBoxIcon.Error);
                ExitCleanly();
                return;
            }

            if (_isInteractive)
                EnterInteractiveMode();
            else
                AttachToDesktop();

            _watchdogTimer = new System.Windows.Forms.Timer { Interval = 1600 };
            _watchdogTimer.Tick += OnWatchdogTick;
            _watchdogTimer.Start();
        }

        private void StartIpcListener()
        {
            Task.Run(() =>
            {
                var handles = new WaitHandle[] { _toggleEvent, _quitEvent, _ipcCts.Token.WaitHandle };
                while (!_ipcCts.IsCancellationRequested)
                {
                    int idx = WaitHandle.WaitAny(handles);
                    if (idx == 0)
                    {
                        if (!IsDisposed && IsHandleCreated)
                            BeginInvoke(new Action(ToggleMode));
                    }
                    else if (idx == 1)
                    {
                        if (!IsDisposed && IsHandleCreated)
                            BeginInvoke(new Action(ExitCleanly));
                        break;
                    }
                    else
                    {
                        break;
                    }
                }
            });
        }

        protected override void WndProc(ref Message m)
        {
            if (m.Msg == Native.WM_HOTKEY && m.WParam.ToInt32() == HOTKEY_TOGGLE_ID)
            {
                ToggleMode();
                return;
            }
            base.WndProc(ref m);
        }

        public void ToggleMode()
        {
            if (_exiting) return;
            if (_isInteractive)
            {
                _isInteractive = false;
                AttachToDesktop();
            }
            else
            {
                _isInteractive = true;
                EnterInteractiveMode();
            }
            SyncWebMode();
            SyncPauseState();
        }

        private void AttachToDesktop()
        {
            Rectangle screen = Screen.PrimaryScreen.Bounds;
            IntPtr progman = Native.FindWindow("Progman", null);
            if (progman == IntPtr.Zero)
            {
                Log("Progman not found; falling back to bottom window.");
                Native.SetParent(Handle, IntPtr.Zero);
                Bounds = screen;
                Native.SetWindowPos(Handle, Native.HWND_BOTTOM, screen.X, screen.Y, screen.Width, screen.Height, Native.SWP_NOACTIVATE | Native.SWP_SHOWWINDOW);
                _miToggle.Text = "进入沉浸交互模式 (Ctrl+Alt+Space)";
                return;
            }

            // Wake up WorkerW / Raised Desktop layer
            IntPtr result;
            Native.SendMessageTimeout(progman, 0x052C, new IntPtr(0xD), new IntPtr(0x1), Native.SMTO_NORMAL, 1000, out result);
            Native.SendMessageTimeout(progman, 0x052C, IntPtr.Zero, IntPtr.Zero, Native.SMTO_NORMAL, 1000, out result);

            IntPtr progmanDefView = Native.FindWindowEx(progman, IntPtr.Zero, "SHELLDLL_DefView", null);
            IntPtr progmanWorkerW = Native.FindWindowEx(progman, IntPtr.Zero, "WorkerW", null);

            TopMost = false;
            long style = Native.GetWindowLongPtr(Handle, Native.GWL_STYLE).ToInt64();
            style &= ~(long)(Native.WS_POPUP | Native.WS_CAPTION | Native.WS_THICKFRAME | Native.WS_SYSMENU);
            style |= (long)(Native.WS_CHILD | Native.WS_VISIBLE);
            Native.SetWindowLongPtr(Handle, Native.GWL_STYLE, new IntPtr(style));

            long exStyle = Native.GetWindowLongPtr(Handle, Native.GWL_EXSTYLE).ToInt64();
            exStyle &= ~(long)(Native.WS_EX_APPWINDOW | Native.WS_EX_TOPMOST);
            exStyle |= (long)(Native.WS_EX_TOOLWINDOW | Native.WS_EX_NOACTIVATE);

            if (progmanDefView != IntPtr.Zero)
            {
                // Windows 11 24H2 / 25H2 / 26H2 Raised Desktop: layered child directly inside Progman, behind SHELLDLL_DefView
                exStyle |= (long)Native.WS_EX_LAYERED;
                Native.SetWindowLongPtr(Handle, Native.GWL_EXSTYLE, new IntPtr(exStyle));
                Native.SetLayeredWindowAttributes(Handle, 0, 255, Native.LWA_ALPHA);

                Native.SetParent(Handle, progman);
                _attachedParent = progman;

                var pt = new Native.POINT { X = screen.X, Y = screen.Y };
                Native.MapWindowPoints(IntPtr.Zero, progman, ref pt, 1);

                Native.SetWindowPos(
                    Handle,
                    progmanDefView,
                    pt.X,
                    pt.Y,
                    screen.Width,
                    screen.Height,
                    Native.SWP_FRAMECHANGED | Native.SWP_NOACTIVATE | Native.SWP_SHOWWINDOW
                );
                Log(string.Format("Attached (Win11 24H2+ RaisedDesktop) parent=Progman({0}) after DefView({1}) childWorkerW={2} pos={3},{4} {5}x{6}",
                    progman, progmanDefView, progmanWorkerW, pt.X, pt.Y, screen.Width, screen.Height));
            }
            else
            {
                // Classic Windows 10 / Windows 11 < 24H2: child of top-level WorkerW behind SHELLDLL_DefView's owner
                IntPtr workerW = IntPtr.Zero;
                Native.EnumWindows((topHwnd, lParam) =>
                {
                    IntPtr def = Native.FindWindowEx(topHwnd, IntPtr.Zero, "SHELLDLL_DefView", null);
                    if (def != IntPtr.Zero)
                    {
                        workerW = Native.FindWindowEx(IntPtr.Zero, topHwnd, "WorkerW", null);
                        return false;
                    }
                    return true;
                }, IntPtr.Zero);

                IntPtr target = workerW != IntPtr.Zero ? workerW : progman;
                Native.SetWindowLongPtr(Handle, Native.GWL_EXSTYLE, new IntPtr(exStyle));
                Native.SetParent(Handle, target);
                _attachedParent = target;

                var pt = new Native.POINT { X = screen.X, Y = screen.Y };
                Native.MapWindowPoints(IntPtr.Zero, target, ref pt, 1);

                Native.SetWindowPos(
                    Handle,
                    IntPtr.Zero,
                    pt.X,
                    pt.Y,
                    screen.Width,
                    screen.Height,
                    Native.SWP_FRAMECHANGED | Native.SWP_NOACTIVATE | Native.SWP_SHOWWINDOW
                );
                Log(string.Format("Attached (Classic WorkerW) parent={0} pos={1},{2} {3}x{4}", target, pt.X, pt.Y, screen.Width, screen.Height));
            }

            Native.RedrawWindow(progman, IntPtr.Zero, IntPtr.Zero, Native.RDW_INVALIDATE | Native.RDW_ALLCHILDREN | Native.RDW_UPDATENOW);
            _miToggle.Text = "进入沉浸交互模式 (Ctrl+Alt+Space)";
        }

        private void EnterInteractiveMode()
        {
            Rectangle screen = Screen.PrimaryScreen.Bounds;

            Native.SetParent(Handle, IntPtr.Zero);
            _attachedParent = IntPtr.Zero;

            long style = Native.GetWindowLongPtr(Handle, Native.GWL_STYLE).ToInt64();
            style &= ~(long)(Native.WS_CHILD | Native.WS_CAPTION | Native.WS_THICKFRAME | Native.WS_SYSMENU);
            style |= (long)(Native.WS_POPUP | Native.WS_VISIBLE);
            Native.SetWindowLongPtr(Handle, Native.GWL_STYLE, new IntPtr(style));

            long exStyle = Native.GetWindowLongPtr(Handle, Native.GWL_EXSTYLE).ToInt64();
            exStyle &= ~(long)Native.WS_EX_NOACTIVATE;
            exStyle |= (long)(Native.WS_EX_TOOLWINDOW | Native.WS_EX_TOPMOST | Native.WS_EX_LAYERED);
            Native.SetWindowLongPtr(Handle, Native.GWL_EXSTYLE, new IntPtr(exStyle));
            Native.SetLayeredWindowAttributes(Handle, 0, 255, Native.LWA_ALPHA);

            TopMost = true;
            Native.SetWindowPos(
                Handle,
                Native.HWND_TOPMOST,
                screen.X,
                screen.Y,
                screen.Width,
                screen.Height,
                Native.SWP_FRAMECHANGED | Native.SWP_SHOWWINDOW
            );

            Show();
            Activate();
            Native.SetForegroundWindow(Handle);
            _webView.Invalidate();
            _webView.Focus();

            _autoPaused = false;
            _miToggle.Text = "回归壁纸模式 (Esc)";
            Log("Entered Interactive Fullscreen Mode");
        }

        private void OnWatchdogTick(object sender, EventArgs e)
        {
            if (_exiting || _isInteractive) return;

            // Self-heal if Explorer restarted or parent detached
            if (_attachedParent != IntPtr.Zero && Native.GetParent(Handle) != _attachedParent)
            {
                Log("Parent lost (Explorer restart?); re-attaching...");
                AttachToDesktop();
            }

            // Auto-pause WebGL when a maximized or fullscreen app covers the desktop (saves GPU!)
            bool covered = IsDesktopCoveredByForegroundWindow();
            if (covered != _autoPaused)
            {
                _autoPaused = covered;
                SyncPauseState();
            }
        }

        private bool IsDesktopCoveredByForegroundWindow()
        {
            IntPtr fg = Native.GetForegroundWindow();
            if (fg == IntPtr.Zero || fg == Handle || !Native.IsWindowVisible(fg) || Native.IsIconic(fg))
                return false;

            string cls = Native.GetWindowClass(fg);
            if (cls == "Progman" || cls == "WorkerW" || cls == "Shell_TrayWnd" || cls == "Shell_SecondaryTrayWnd" || cls == "NotifyIconOverflowWindow")
                return false;

            Native.RECT r;
            if (!Native.GetWindowRect(fg, out r)) return false;
            Rectangle scr = Screen.PrimaryScreen.Bounds;
            int w = Math.Max(0, Math.Min(r.Right, scr.Right) - Math.Max(r.Left, scr.Left));
            int h = Math.Max(0, Math.Min(r.Bottom, scr.Bottom) - Math.Max(r.Top, scr.Top));
            double ratio = (double)(w * (long)h) / Math.Max(1.0, scr.Width * (double)scr.Height);
            return ratio >= 0.90;
        }

        private void OnDisplayChanged(object sender, EventArgs e)
        {
            if (IsDisposed || !IsHandleCreated) return;
            BeginInvoke(new Action(() =>
            {
                if (_isInteractive) EnterInteractiveMode();
                else AttachToDesktop();
            }));
        }

        private void ToggleManualPause()
        {
            _manualPaused = !_manualPaused;
            _miPause.Text = _manualPaused ? "恢复 3D 渲染" : "暂停 3D 渲染";
            SyncPauseState();
        }

        private void SyncWebMode()
        {
            RunJs(_isInteractive
                ? "window.HorizonApp && window.HorizonApp.setMode('interactive')"
                : "window.HorizonApp && window.HorizonApp.setMode('wallpaper')");
        }

        private void SyncPauseState()
        {
            bool shouldPause = _manualPaused || (!_isInteractive && _autoPaused);
            RunJs(shouldPause
                ? "window.HorizonApp && window.HorizonApp.setPaused(true)"
                : "window.HorizonApp && window.HorizonApp.setPaused(false)");
        }

        private void RunJs(string script)
        {
            if (!_webReady || _webView == null || _webView.CoreWebView2 == null) return;
            try { _webView.CoreWebView2.ExecuteScriptAsync(script); } catch { }
        }

        private bool IsAutostartEnabled()
        {
            try
            {
                using (var key = Registry.CurrentUser.OpenSubKey(RUN_KEY_PATH, false))
                    return key != null && key.GetValue(RUN_VALUE_NAME) != null;
            }
            catch { return false; }
        }

        private void ToggleAutostart()
        {
            try
            {
                using (var key = Registry.CurrentUser.OpenSubKey(RUN_KEY_PATH, true))
                {
                    if (key == null) return;
                    if (IsAutostartEnabled())
                    {
                        key.DeleteValue(RUN_VALUE_NAME, false);
                        _miAutostart.Checked = false;
                    }
                    else
                    {
                        key.SetValue(RUN_VALUE_NAME, "\"" + Application.ExecutablePath + "\"");
                        _miAutostart.Checked = true;
                    }
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show("切换开机自启失败：" + ex.Message, "3D壁纸", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            }
        }

        private void ExitCleanly()
        {
            if (_exiting) return;
            _exiting = true;
            Log("Exiting cleanly...");
            Close();
        }

        private void OnFormClosingHandler(object sender, FormClosingEventArgs e)
        {
            _exiting = true;
            _ipcCts.Cancel();
            if (_watchdogTimer != null) _watchdogTimer.Stop();
            SystemEvents.DisplaySettingsChanged -= OnDisplayChanged;
            Native.UnregisterHotKey(Handle, HOTKEY_TOGGLE_ID);

            if (_attachedParent != IntPtr.Zero)
            {
                IntPtr p = _attachedParent;
                Native.SetParent(Handle, IntPtr.Zero);
                Native.RedrawWindow(p, IntPtr.Zero, IntPtr.Zero, Native.RDW_INVALIDATE | Native.RDW_ALLCHILDREN | Native.RDW_UPDATENOW);
                _attachedParent = IntPtr.Zero;
            }
            if (_trayIcon != null)
            {
                _trayIcon.Visible = false;
                _trayIcon.Dispose();
            }
        }
    }

    internal static class Program
    {
        private const string MUTEX_NAME = @"Local\Wallpaper3D_Unified_Mutex_v1";
        private const string TOGGLE_EVENT_NAME = @"Local\Wallpaper3D_Unified_Toggle_v1";
        private const string QUIT_EVENT_NAME = @"Local\Wallpaper3D_Unified_Quit_v1";

        [STAThread]
        private static void Main(string[] args)
        {
            // Must be first call so 150% DPI screens (e.g. 2560x1600) report true physical pixels
            try { Native.SetProcessDpiAwarenessContext(new IntPtr(-4)); } catch { }

            bool argQuit = false;
            bool argInteractive = false;
            bool argToggle = false;
            string argScene = null;
            for (int i = 0; i < args.Length; i++)
            {
                string a = args[i];
                if (string.Equals(a, "--quit", StringComparison.OrdinalIgnoreCase)) argQuit = true;
                else if (string.Equals(a, "--interactive", StringComparison.OrdinalIgnoreCase)) argInteractive = true;
                else if (string.Equals(a, "--toggle", StringComparison.OrdinalIgnoreCase)) argToggle = true;
                else if (string.Equals(a, "--scene", StringComparison.OrdinalIgnoreCase) && i + 1 < args.Length)
                    argScene = args[++i];
                else if (a.StartsWith("--scene=", StringComparison.OrdinalIgnoreCase))
                    argScene = a.Substring("--scene=".Length);
            }

            bool createdNew;
            using (var mutex = new Mutex(true, MUTEX_NAME, out createdNew))
            using (var toggleEvent = new EventWaitHandle(false, EventResetMode.AutoReset, TOGGLE_EVENT_NAME))
            using (var quitEvent = new EventWaitHandle(false, EventResetMode.AutoReset, QUIT_EVENT_NAME))
            {
                if (!createdNew)
                {
                    if (argQuit) quitEvent.Set();
                    else toggleEvent.Set();
                    return;
                }

                if (argQuit) return;

                string appDir = AppDomain.CurrentDomain.BaseDirectory;
                string parentDir = Directory.GetParent(appDir.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar)).FullName;
                string scenesDir = Path.Combine(parentDir, "scenes");
                if (!Directory.Exists(scenesDir))
                {
                    scenesDir = Path.Combine(appDir, "scenes");
                }

                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Application.Run(new WallpaperForm(appDir, scenesDir, toggleEvent, quitEvent, argInteractive && !argToggle, argScene));
            }
        }
    }
}
