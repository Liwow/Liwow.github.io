// 配乐按默认 1.25 倍速录制，与画面共用时间轴。
window.filmMusic = (speed, src, position, playing, rate) => {
    const zh = document.documentElement.lang.startsWith('zh');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'film-music';
    button.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 9q3 3 0 6M19 6q5 6 0 12"/><path d="M16 10l5 5m0-5-5 5"/></svg>';
    button.setAttribute('aria-label', zh ? '背景音乐' : 'Background music');
    speed.before(button);
    const audio = new Audio();
    audio.preload = 'none';
    audio.src = src;
    audio.addEventListener('playing', sync, { once: true });
    function enable(on) {
        button.setAttribute('aria-pressed', String(on));
        button.title = zh ? (on ? '关闭配乐' : '开启配乐') : (on ? 'Mute music' : 'Play music');
    }
    enable(false);
    function sync() {
        if (button.getAttribute('aria-pressed') === 'false' || !playing()) {
            audio.pause();
            return;
        }
        audio.playbackRate = rate() / 1.25;
        if (audio.readyState && (audio.paused || Math.abs(audio.currentTime - position()/1.25) > .15)) {
            audio.currentTime = position() / 1.25;
        }
        if (audio.paused) audio.play().catch(error => {
            if (error.name !== 'AbortError') enable(false);
        });
    }
    button.addEventListener('click', () => {
        enable(button.getAttribute('aria-pressed') === 'false');
        sync();
    });
    return sync;
};
