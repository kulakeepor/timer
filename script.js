class Timer {
    constructor() {
        this.totalTime = 5 * 60; // 默认5分钟，单位：秒
        this.currentTime = this.totalTime;
        this.isRunning = false;
        this.intervalId = null;
        
        this.initElements();
        this.bindEvents();
        this.updateDisplay();
        this.updateProgressBar();
    }
    
    initElements() {
        this.timeDisplay = document.getElementById('timeDisplay');
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.playPauseIcon = document.getElementById('playPauseIcon');
        this.resetBtn = document.getElementById('resetBtn');
        this.add30sBtn = document.getElementById('add30s');
        this.add1mBtn = document.getElementById('add1m');
        this.progressBar = document.querySelector('.progress-bar');
        this.timeControls = document.getElementById('timeControls');
        
        // 计算圆形进度条的周长
        this.circumference = 2 * Math.PI * 140; // r = 140
        this.progressBar.style.strokeDasharray = this.circumference;
    }
    
    bindEvents() {
        this.playPauseBtn.addEventListener('click', () => this.toggleTimer());
        this.resetBtn.addEventListener('click', () => this.resetTimer());
        this.add30sBtn.addEventListener('click', () => this.addTime(30));
        this.add1mBtn.addEventListener('click', () => this.addTime(60));
        
        // 键盘快捷键由AppManager统一处理
    }
    
    toggleTimer() {
        if (this.isRunning) {
            this.pauseTimer();
        } else {
            this.startTimer();
        }
    }
    
    startTimer() {
        if (this.currentTime <= 0) {
            this.resetTimer();
        }
        
        this.isRunning = true;
        this.updateUI();
        
        this.intervalId = setInterval(() => {
            this.currentTime--;
            this.updateDisplay();
            this.updateProgressBar();
            
            if (this.currentTime <= 0) {
                this.timerComplete();
            }
        }, 1000);
    }
    
    pauseTimer() {
        this.isRunning = false;
        this.updateUI();
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }
    
    resetTimer() {
        this.pauseTimer();
        this.currentTime = this.totalTime;
        this.updateDisplay();
        this.updateProgressBar();
        this.updateUI();
    }
    
    addTime(seconds) {
        if (!this.isRunning) {
            this.currentTime += seconds;
            this.totalTime = this.currentTime;
            this.updateDisplay();
            this.updateProgressBar();
        }
    }
    
    timerComplete() {
        this.pauseTimer();
        this.currentTime = 0;
        this.updateDisplay();
        this.updateProgressBar();
        
        // 播放完成提示音（如果浏览器支持）
        this.playNotificationSound();
        
        // 显示完成提示
        this.showCompletionNotification();
    }
    
    updateDisplay() {
        const minutes = Math.floor(this.currentTime / 60);
        const seconds = this.currentTime % 60;
        this.timeDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
    
    updateProgressBar() {
        const progress = this.totalTime > 0 ? (this.totalTime - this.currentTime) / this.totalTime : 0;
        const offset = this.circumference * (1 - progress);
        this.progressBar.style.strokeDashoffset = offset;
    }
    
    updateUI() {
        // 更新播放/暂停按钮
        if (this.isRunning) {
            this.playPauseIcon.textContent = '⏸';
            document.body.classList.remove('paused');
            this.timeControls.style.display = 'none';
        } else {
            this.playPauseIcon.textContent = '▶';
            document.body.classList.add('paused');
            this.timeControls.style.display = 'flex';
        }
    }
    
    playNotificationSound() {
        try {
            // 创建音频上下文播放提示音
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (error) {
            console.log('无法播放提示音:', error);
        }
    }
    
    showCompletionNotification() {
        // 创建完成提示
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 20px 40px;
            border-radius: 10px;
            font-size: 18px;
            font-weight: 500;
            z-index: 1000;
            animation: fadeInOut 3s ease-in-out;
        `;
        notification.textContent = '时间到！';
        
        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeInOut {
                0%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                20%, 80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(notification);
        
        // 3秒后移除提示
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
            if (style.parentNode) {
                style.parentNode.removeChild(style);
            }
        }, 3000);
    }
}

// 秒表类
class Stopwatch {
    constructor() {
        this.currentTime = 0; // 单位：毫秒
        this.isRunning = false;
        this.intervalId = null;
        this.startTime = 0;
        this.pausedTime = 0;
        
        this.initElements();
        this.bindEvents();
        this.updateDisplay();
    }
    
    initElements() {
        this.stopwatchDisplay = document.getElementById('stopwatchDisplay');
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.playPauseIcon = document.getElementById('playPauseIcon');
        this.resetBtn = document.getElementById('resetBtn');
    }
    
    bindEvents() {
        this.playPauseBtn.addEventListener('click', () => this.toggleStopwatch());
        this.resetBtn.addEventListener('click', () => this.resetStopwatch());
    }
    
    toggleStopwatch() {
        if (this.isRunning) {
            this.pauseStopwatch();
        } else {
            this.startStopwatch();
        }
    }
    
    startStopwatch() {
        this.isRunning = true;
        this.startTime = Date.now() - this.pausedTime;
        this.updateUI();
        
        this.intervalId = setInterval(() => {
            this.currentTime = Date.now() - this.startTime;
            this.updateDisplay();
        }, 10); // 更新频率10ms，显示百分秒
    }
    
    pauseStopwatch() {
        this.isRunning = false;
        this.pausedTime = this.currentTime;
        this.updateUI();
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }
    
    resetStopwatch() {
        this.pauseStopwatch();
        this.currentTime = 0;
        this.pausedTime = 0;
        this.updateDisplay();
        this.updateUI();
    }
    
    updateDisplay() {
        const totalSeconds = this.currentTime / 1000;
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = Math.floor(totalSeconds % 60);
        const centiseconds = Math.floor((this.currentTime % 1000) / 10);
        
        if (minutes > 0) {
            this.stopwatchDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
        } else {
            this.stopwatchDisplay.textContent = `${seconds}.${centiseconds.toString().padStart(2, '0')}`;
        }
    }
    
    updateUI() {
        // 更新播放/暂停按钮
        if (this.isRunning) {
            this.playPauseIcon.textContent = '⏸';
            document.body.classList.remove('paused');
            document.body.classList.add('stopwatch-running');
        } else {
            this.playPauseIcon.textContent = '▶';
            document.body.classList.add('paused');
            document.body.classList.remove('stopwatch-running');
        }
    }
}

// 应用管理类
class AppManager {
    constructor() {
        this.currentMode = 'timer'; // 'timer' 或 'stopwatch'
        this.timer = null;
        this.stopwatch = null;
        
        this.initElements();
        this.initModes();
        this.bindEvents();
    }
    
    initElements() {
        this.timerTab = document.getElementById('timerTab');
        this.stopwatchTab = document.getElementById('stopwatchTab');
        this.timerContainer = document.getElementById('timerContainer');
        this.stopwatchContainer = document.getElementById('stopwatchContainer');
    }
    
    initModes() {
        this.timer = new Timer();
        this.stopwatch = new Stopwatch();
        this.switchToTimer(); // 默认显示计时器
    }
    
    bindEvents() {
        this.timerTab.addEventListener('click', () => this.switchToTimer());
        this.stopwatchTab.addEventListener('click', () => this.switchToStopwatch());
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.currentMode === 'timer') {
                    this.timer.toggleTimer();
                } else {
                    this.stopwatch.toggleStopwatch();
                }
            } else if (e.code === 'KeyR') {
                e.preventDefault();
                if (this.currentMode === 'timer') {
                    this.timer.resetTimer();
                } else {
                    this.stopwatch.resetStopwatch();
                }
            }
        });
    }
    
    switchToTimer() {
        this.currentMode = 'timer';
        this.timerTab.classList.add('active');
        this.stopwatchTab.classList.remove('active');
        this.timerContainer.style.display = 'flex';
        this.stopwatchContainer.style.display = 'none';
        
        // 更新图标
        const timerIcon = document.getElementById('timerIcon');
        const stopwatchIcon = document.getElementById('stopwatchIcon');
        
        if (timerIcon && stopwatchIcon) {
            timerIcon.textContent = '✓';
            stopwatchIcon.textContent = '⏱';
        }
        
        // 暂停秒表
        if (this.stopwatch.isRunning) {
            this.stopwatch.pauseStopwatch();
        }
        
        // 更新UI状态
        this.timer.updateUI();
        document.body.classList.remove('stopwatch-running');
    }
    
    switchToStopwatch() {
        this.currentMode = 'stopwatch';
        this.stopwatchTab.classList.add('active');
        this.timerTab.classList.remove('active');
        this.stopwatchContainer.style.display = 'flex';
        this.timerContainer.style.display = 'none';
        
        // 更新图标
        const timerIcon = document.getElementById('timerIcon');
        const stopwatchIcon = document.getElementById('stopwatchIcon');
        
        if (timerIcon && stopwatchIcon) {
            timerIcon.textContent = '⏳';
            stopwatchIcon.textContent = '✓';
        }
        
        // 暂停计时器
        if (this.timer.isRunning) {
            this.timer.pauseTimer();
        }
        
        // 更新UI状态
        this.stopwatch.updateUI();
    }
}

// 其他功能
class AppControls {
    constructor() {
        this.initControls();
    }
    
    initControls() {
        // 音量控制
        const soundBtn = document.getElementById('soundBtn');
        let soundEnabled = true;
        
        soundBtn.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
            soundBtn.title = soundEnabled ? '关闭声音' : '开启声音';
        });
        
        // 全屏控制
        const fullscreenBtn = document.getElementById('fullscreenBtn');
        
        fullscreenBtn.addEventListener('click', () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(err => {
                    console.log('无法进入全屏模式:', err);
                });
            } else {
                document.exitFullscreen();
            }
        });
        
        // 监听全屏状态变化
        document.addEventListener('fullscreenchange', () => {
            fullscreenBtn.textContent = document.fullscreenElement ? '⛶' : '⛶';
        });
        
        // 标签页切换功能已移至AppManager类中处理
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    const appManager = new AppManager();
    const appControls = new AppControls();
    
    // 防止页面刷新时丢失焦点
    window.addEventListener('beforeunload', () => {
        if (appManager.timer.isRunning || appManager.stopwatch.isRunning) {
            return '计时器或秒表正在运行，确定要离开吗？';
        }
    });
});

// 防止空格键滚动页面
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
    }
});