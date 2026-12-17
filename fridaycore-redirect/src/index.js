// Permanent (301) redirects from the old domains to https://israelcodes.com
//
//   fridaycore.win, www.fridaycore.win   -> the matching Friday page (old paths are mapped)
//   dev.fridaycore.win, israel.fridaycore.win -> the portfolio
//   www.israelcodes.com                  -> israelcodes.com (same path)
//
// Anything not listed in HOSTS (for example downloads.fridaycore.win) is not touched.

const TARGET = 'https://israelcodes.com';

// old path (lower-case) -> new path
const FRIDAY_PATHS = {
  '/': '/download',
  '/index.html': '/download',
  '/download.html': '/download',
  '/download': '/download',
  '/how-to-use.html': '/friday/guide',
  '/how-to-use': '/friday/guide',
  '/privacy.html': '/friday/guide#privacy',
  '/privacy': '/friday/guide#privacy',
  '/about-me.html': '/about',
  '/friday-sitemap.xml': '/sitemap.xml',
  '/robots.txt': '/robots.txt'
};
const PORTFOLIO_PATHS = {
  '/': '/',
  '/index.html': '/',
  '/about-me.html': '/about',
  '/about-me': '/about',
  '/blog.html': '/blog',
  '/blog': '/blog'
};

export default {
  fetch(request) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    const path = url.pathname.toLowerCase();
    let dest;

    if (host === 'www.israelcodes.com') {
      dest = url.pathname + url.search;               // same page, no "www"
    } else if (host === 'dev.fridaycore.win' || host === 'israel.fridaycore.win') {
      dest = (PORTFOLIO_PATHS[path] ?? '/') + url.search;
    } else {                                           // fridaycore.win and www.fridaycore.win
      const mapped = FRIDAY_PATHS[path];
      dest = mapped ? withSearch(mapped, url.search) : '/download' + url.search;
    }
    return Response.redirect(TARGET + dest, 301);
  }
};

// keep ?utm=... style query strings, but put them before a #fragment
function withSearch(path, search) {
  if (!search) return path;
  const [p, hash] = path.split('#');
  return p + search + (hash ? '#' + hash : '');
}
