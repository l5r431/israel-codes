/* Shared theme switch for every page.
   - First visit (nothing saved): follow the device. Dark device -> dark site, light device -> light site.
   - After the visitor presses a toggle, their choice is saved ('ic-theme' = 'dark' | 'light') and wins.
   - While nothing is saved the site keeps following the device live if the device switches.
   - body.dark-mode is the dark palette; no class is the light palette (same as every stylesheet).
   Load this synchronously as the FIRST thing inside <body> so the right colours are there before first paint. */
(function () {
    'use strict';
    var KEY = 'ic-theme';
    var COLORS = { dark: '#0f0e0c', light: '#f5f2eb' };
    var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };

    function saved() {
        try { var v = localStorage.getItem(KEY); return v === 'dark' || v === 'light' ? v : null; } catch (e) { return null; }
    }
    function current() { return saved() || (mq.matches ? 'dark' : 'light'); }

    function paintIcons(mode) {
        var want = 'favicon-' + (mode === 'dark' ? 'dark' : 'light') + '.svg';
        var links = document.querySelectorAll('link[rel~="icon"][type="image/svg+xml"]');
        for (var i = 0; i < links.length; i++) {
            var old = links[i], href = old.getAttribute('href') || '';
            var next = href.replace(/favicon(-light|-dark)?\.svg/, want);
            if (next === href) continue;
            var fresh = old.cloneNode(false);             // swap the node so every browser refreshes the tab icon
            fresh.setAttribute('href', next);
            old.parentNode.replaceChild(fresh, old);
        }
        var imgs = document.querySelectorAll('img[data-dark-src]');
        for (var j = 0; j < imgs.length; j++) {
            var im = imgs[j];
            if (!im.getAttribute('data-light-src')) im.setAttribute('data-light-src', im.getAttribute('src'));
            im.setAttribute('src', im.getAttribute(mode === 'dark' ? 'data-dark-src' : 'data-light-src'));
        }
    }

    function apply(mode) {
        var body = document.body;
        if (body) body.classList.toggle('dark-mode', mode === 'dark');
        document.documentElement.style.colorScheme = mode;
        var metas = document.querySelectorAll('meta[name="theme-color"]');
        for (var i = 0; i < metas.length; i++) metas[i].setAttribute('content', COLORS[mode]);
        var box = document.getElementById('toggle');      // the slider used on the side-menu pages: ON = dark
        if (box) box.checked = mode === 'dark';
        var btns = document.querySelectorAll('#theme');
        for (var k = 0; k < btns.length; k++) btns[k].setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
        paintIcons(mode);
    }

    function choose(mode) {
        try { localStorage.setItem(KEY, mode); } catch (e) {}
        apply(mode);
    }

    apply(current());

    function onReady() {
        apply(current());                                  // controls and icons that did not exist yet
        var box = document.getElementById('toggle');
        if (box) box.addEventListener('change', function () { choose(box.checked ? 'dark' : 'light'); });
        var btns = document.querySelectorAll('#theme');
        for (var i = 0; i < btns.length; i++) {
            btns[i].addEventListener('click', function () {
                choose(document.body.classList.contains('dark-mode') ? 'light' : 'dark');
            });
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onReady); else onReady();

    var follow = function () { if (!saved()) apply(current()); };
    if (mq.addEventListener) mq.addEventListener('change', follow); else if (mq.addListener) mq.addListener(follow);
    window.addEventListener('storage', function (e) { if (e.key === KEY) apply(current()); });
    window.ICTheme = { get: current, set: choose };
})();
