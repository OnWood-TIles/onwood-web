// Shared styles for the help-centre pages (/guides and /faq), so they look the same: the dark search hero,
// cards overlapping it, the topics list (chips on phones), the white list card, the accordion and the
// "ask a real person" band. Class names are gh-*; each page renders <style>{HELP_CSS}</style>.
export const HELP_CSS = `
        .gh-wrap { max-width: 1240px; margin: 0 auto; padding: 0 28px; }
        .gh-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
        .gh-search { display: flex; align-items: center; gap: 12px; max-width: 620px; background: #fff; color: #6b7177; border-radius: 12px; padding: 0 16px; box-shadow: 0 10px 30px -18px rgba(0,0,0,.5); }
        .gh-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font: inherit; font-size: 16px; color: var(--ink); padding: 15px 0; }
        .gh-search:focus-within { box-shadow: 0 0 0 3px color-mix(in oklab, var(--accent) 45%, transparent); }
        .gh-pops { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 16px; }
        .gh-pop { flex-shrink: 0; font: inherit; font-size: 13.5px; font-weight: 600; color: #fff6ee; background: rgba(255,246,238,.08); border: 1px solid rgba(255,246,238,.28); border-radius: 999px; padding: 7px 14px; cursor: pointer; }
        .gh-pop:hover { background: rgba(255,246,238,.16); }
        .gh-tools { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-top: -46px; position: relative; }
        .gh-tool { display: flex; align-items: center; gap: 12px; background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 16px; text-decoration: none; color: var(--ink); box-shadow: 0 14px 30px -24px rgba(32,48,58,.45); transition: border-color .15s, transform .15s; }
        .gh-tool:hover { border-color: color-mix(in oklab, var(--accent) 45%, var(--line)); transform: translateY(-2px); }
        .gh-main { display: grid; grid-template-columns: 230px minmax(0, 1fr); gap: 36px; margin-top: 44px; align-items: start; }
        .gh-main > * { min-width: 0; } /* lets the phone topic chips scroll instead of widening the page */
        .gh-topics-head { font-size: 11.5px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: #7a7f84; margin: 4px 10px 10px; }
        .gh-topics { display: flex; flex-direction: column; gap: 2px; }
        .gh-topic { display: flex; justify-content: space-between; align-items: center; gap: 10px; font: inherit; font-size: 14.5px; font-weight: 600; text-align: left; color: var(--ink); background: transparent; border: 0; border-radius: 9px; padding: 10px 12px; cursor: pointer; }
        .gh-topic:hover { background: color-mix(in oklab, var(--ink) 6%, transparent); }
        .gh-topic.on { background: var(--ink); color: #fff6ee; }
        .gh-count { font-size: 12.5px; opacity: .55; }
        .gh-list { background: #fff; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
        .gh-row { display: flex; align-items: center; gap: 16px; padding: 14px 18px; text-decoration: none; transition: background .12s; }
        .gh-row:hover { background: color-mix(in oklab, var(--accent) 5%, #fff); }
        .gh-row[hidden] { display: none; }
        /* a line between visible rows only (hidden rows stay in the HTML) */
        .gh-row:not([hidden]) ~ .gh-row:not([hidden]) { border-top: 1px solid var(--line); }
        .gh-badge { flex-shrink: 0; width: 92px; text-align: center; font-size: 10.5px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; border-radius: 6px; padding: 5px 0; }
        .gh-faq { margin-top: 64px; }
        .gh-q { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 16px; font: inherit; font-family: var(--font-archivo); font-weight: 700; font-size: 16.5px; text-align: left; color: var(--ink); background: none; border: 0; padding: 18px 2px; cursor: pointer; }
        .gh-a { font-size: 15.5px; line-height: 1.7; color: #3a444a; padding: 0 2px 16px; max-width: 72ch; }
        .gh-a p { margin: 0 0 10px; }
        .gh-a a { color: var(--accent); font-weight: 700; }
        .gh-band { display: flex; justify-content: space-between; align-items: center; gap: 24px; flex-wrap: wrap; margin-top: 60px; border-radius: 18px; padding: 28px 30px; background: var(--accent); color: #fff6ee; }
        .gh-band-ctas { display: flex; flex-wrap: wrap; gap: 10px; }
        .gh-btn { display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 14.5px; text-decoration: none; color: #fff6ee; border: 1px solid rgba(255,246,238,.6); border-radius: 10px; padding: 12px 18px; }
        .gh-btn:hover { background: rgba(255,246,238,.12); }
        .gh-btn-solid { background: #fff; color: var(--ink); border-color: #fff; }
        .gh-btn-solid:hover { background: #fff6ee; }
        @media (max-width: 980px) {
          .gh-tools { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 760px) {
          .gh-wrap { padding: 0 18px; }
          .gh-main { grid-template-columns: 1fr; gap: 18px; margin-top: 30px; }
          .gh-topics-head { display: none; }
          .gh-topics { flex-direction: row; overflow-x: auto; gap: 8px; padding-bottom: 6px; margin: 0 -18px; padding-left: 18px; padding-right: 18px; scrollbar-width: none; }
          .gh-topics::-webkit-scrollbar { display: none; }
          .gh-topic { flex-shrink: 0; border: 1px solid var(--line); background: #fff; border-radius: 999px; padding: 8px 14px; white-space: nowrap; }
          .gh-topic.on { border-color: var(--ink); }
          .gh-row { padding: 13px 14px; gap: 12px; }
          .gh-badge { width: auto; padding: 4px 7px; font-size: 9.5px; }
          .gh-faq { margin-top: 44px; }
          .gh-band { padding: 24px 20px; }
        }
        @media (max-width: 760px) {
          .gh-pops { flex-wrap: nowrap; overflow-x: auto; margin: 16px -18px 0; padding: 0 18px 4px; scrollbar-width: none; }
          .gh-pops::-webkit-scrollbar { display: none; }
        }
        /* Phones: the four tools sit 2 x 2, title only, so the guides list is closer to the top. */
        @media (max-width: 460px) {
          .gh-tools { gap: 10px; }
          .gh-tool { padding: 12px; gap: 10px; }
          .gh-tool > span:first-child { width: 34px !important; height: 34px !important; }
          .gh-tool > span:last-child > span:last-child { display: none !important; }
          .gh-tool > span:last-child > span:first-child { font-size: 13.5px !important; }
        }
      
        /* FAQ page: questions in the white list card, the three tips under the hero */
        .gh-fitem[hidden] { display: none; }
        .gh-fitem:not([hidden]) ~ .gh-fitem:not([hidden]) { border-top: 1px solid var(--line); }
        .gh-fitem .gh-q { padding: 17px 20px; }
        .gh-fitem .gh-a { padding: 0 20px 18px; }
        .gh-fcat { display: block; font-family: var(--font-manrope), system-ui, sans-serif; font-weight: 600; font-size: 12.5px; color: #7a7f84; margin-top: 3px; }
        .gh-tips { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-top: -46px; position: relative; }
        .gh-tip { display: flex; align-items: center; gap: 12px; background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 16px; box-shadow: 0 14px 30px -24px rgba(32,48,58,.45); font-size: 14.5px; line-height: 1.45; color: var(--ink); }
        .gh-tip-n { flex-shrink: 0; width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; background: color-mix(in oklab, var(--accent) 16%, #fff); font-family: var(--font-archivo); font-weight: 800; font-size: 15px; }
        @media (max-width: 760px) {
          .gh-tips { grid-template-columns: 1fr; gap: 8px; }
          .gh-tip { padding: 11px 14px; font-size: 14px; }
          .gh-fitem .gh-q { padding: 15px 14px; font-size: 15.5px; }
          .gh-fitem .gh-a { padding: 0 14px 16px; }
        }
`;
