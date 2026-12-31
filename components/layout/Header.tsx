"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

// accent: true のものは色を変えて目立たせる。電話口で
// 「上のメニューの、青いリモートサポート」と言えば迷わず辿り着けるようにするため。
// children を持つ項目は、それ自体のページはなく、開くと子の一覧が出る。
type NavLink = {
  href: string;
  label: string;
  key: string;
  accent?: boolean;
  children?: { href: string; label: string }[];
};

const navLinks: NavLink[] = [
  { href: "/", label: "トップ", key: "home" },
  { href: "/services", label: "サービス", key: "services" },
  {
    href: "", label: "よくある修理", key: "repairs",
    children: [{ href: "/boot-repair", label: "自動修復ループの修理" }],
  },
  { href: "/price", label: "料金", key: "price" },
  { href: "/faq", label: "FAQ", key: "faq" },
  { href: "/blog", label: "ブログ", key: "blog" },
  { href: "/about", label: "会社概要", key: "about" },
  { href: "/remote", label: "リモートサポート", key: "remote", accent: true },
];

// PC用の枝分かれメニュー。マウスは乗せると開き、タッチとキーボードは押すと開閉する。
// 子リンクは閉じていてもHTMLに残す（検索エンジンが辿れるように、表示だけを切り替える）。
function NavDropdown({ link }: { link: NavLink }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className="nav-dropdown"
      onPointerEnter={e => { if (e.pointerType === "mouse") setOpen(true); }}
      onPointerLeave={e => { if (e.pointerType === "mouse") setOpen(false); }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    >
      <button
        type="button"
        className="nav-dropdown__button"
        aria-expanded={open}
        aria-controls={`nav-${link.key}`}
        onClick={e => {
          const byMouse = (e.nativeEvent as PointerEvent).pointerType === "mouse";
          setOpen(byMouse ? true : !open);
        }}
      >
        {link.label}
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true" style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.15s" }}><polyline points="5 9 12 16 19 9"/></svg>
      </button>
      <div id={`nav-${link.key}`} className="nav-dropdown__panel" style={{ display: open ? "block" : "none" }}>
        <div className="nav-dropdown__list">
          {link.children?.map((child) => (
            <Link key={child.href} href={child.href} onClick={() => setOpen(false)}>{child.label}</Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(255,255,255,0.90)",
      backdropFilter: "saturate(160%) blur(16px)",
      borderBottom: "1px solid var(--color-border)",
      height: "76px",
      display: "flex", alignItems: "center",
    }}>
      <div className="site-header__inner" style={{
        maxWidth: "var(--container)", margin: "0 auto",
        width: "100%",
        display: "flex", alignItems: "center",
      }}>
        {/* ロゴ */}
        <Link href="/" style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
          <Image src="/logo-full.png" alt="BULLCOM" width={160} height={50} style={{ height: "50px", width: "auto" }} priority />
        </Link>

        {/* PC ナビ */}
        <nav style={{ display: "flex", gap: "2px", flex: 1 }} className="desktop-nav">
          {navLinks.map((link) => link.children ? (
            <NavDropdown key={link.key} link={link} />
          ) : (
            <Link
              key={link.href}
              href={link.href}
              className={link.accent ? "nav-remote" : undefined}
              style={{
                // メニューは全項目を横一列で見せる。そのため nowrap を全項目に付け、
                // 折り返さずに収まるよう左右の余白を詰めている（元は16px。8項目になり7pxに）。
                // 収まらない幅では下のメディアクエリでリモートを隠し、
                // それでも足りない幅ではハンバーガーへ切り替える。
                padding: "10px 7px",
                color: link.accent ? "var(--color-primary-dark)" : "var(--color-text)",
                fontWeight: link.accent ? 700 : 500,
                fontSize: "14.5px",
                whiteSpace: "nowrap",
                borderRadius: "999px",
                transition: "background 0.15s, color 0.15s",
              }}
              onMouseEnter={e => {
                (e.target as HTMLElement).style.background = "var(--color-bg-tint)";
                (e.target as HTMLElement).style.color = "var(--color-primary)";
              }}
              onMouseLeave={e => {
                (e.target as HTMLElement).style.background = "transparent";
                (e.target as HTMLElement).style.color = link.accent ? "var(--color-primary-dark)" : "var(--color-text)";
              }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* CTA */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }} className="desktop-cta">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", fontFamily: "var(--font-en)", lineHeight: 1.1 }}>
            <span style={{ fontSize: "11px", color: "var(--color-text-muted)", letterSpacing: "0.08em" }}>TEL ・ 9:00〜19:00</span>
            <a href="tel:0789122656" data-tel-loc="header-desktop" style={{ fontSize: "20px", fontWeight: 700, color: "var(--color-primary-dark)", marginTop: "2px" }}>078-912-2656</a>
          </div>
          <Link href="/contact" className="btn btn-primary">
            お問い合わせ
          </Link>
        </div>

        {/* ハンバーガー（SP） */}
        <button
          className="nav-toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="メニュー"
          style={{ display: "none" }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
            <span style={{ display: "block", height: "2px", width: "24px", background: "var(--color-text)", transition: "transform 0.2s", transform: isOpen ? "translateY(7px) rotate(45deg)" : "none" }} />
            <span style={{ display: "block", height: "2px", width: "24px", background: "var(--color-text)", opacity: isOpen ? 0 : 1, transition: "opacity 0.2s" }} />
            <span style={{ display: "block", height: "2px", width: "24px", background: "var(--color-text)", transition: "transform 0.2s", transform: isOpen ? "translateY(-7px) rotate(-45deg)" : "none" }} />
          </div>
        </button>
      </div>

      {/* SP メニュー */}
      {isOpen && (
        <div style={{
          position: "absolute", top: "var(--header-h)", left: 0, right: 0,
          background: "#fff", borderBottom: "1px solid var(--color-border)",
          zIndex: 99,
        }}>
          <nav style={{ display: "flex", flexDirection: "column", padding: "8px 16px 16px" }}>
            {navLinks.map((link) => link.children ? (
              <div key={link.key} style={{ padding: "12px 8px", borderBottom: "1px solid var(--color-border)", fontSize: "15px", fontWeight: 500 }}>
                {link.label}
                {link.children.map((child) => (
                  <Link key={child.href} href={child.href} style={{ display: "block", padding: "12px 0 4px 16px", color: "var(--color-primary-dark)" }} onClick={() => setIsOpen(false)}>
                    └ {child.label}
                  </Link>
                ))}
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  padding: "12px 8px",
                  color: link.accent ? "var(--color-primary-dark)" : "var(--color-text)",
                  borderBottom: "1px solid var(--color-border)",
                  fontSize: "15px",
                  fontWeight: link.accent ? 700 : 500,
                }}
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <a href="tel:0789122656" data-tel-loc="header-mobile" style={{ padding: "12px 8px", fontWeight: 700, color: "var(--color-primary-dark)", fontSize: "18px" }}>
              📞 078-912-2656
            </a>
            <Link href="/contact" className="btn btn-primary" style={{ marginTop: "12px", justifyContent: "center" }} onClick={() => setIsOpen(false)}>
              お問い合わせ
            </Link>
          </nav>
        </div>
      )}

      <style>{`
        .site-header__inner { padding: 0 24px; gap: 20px; }
        @media (max-width: 1240px) {
          .site-header__inner { padding: 0 16px; gap: 16px; }
        }
        .nav-dropdown { position: relative; }
        .nav-dropdown__button {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 10px 7px; border: none; border-radius: 999px;
          background: transparent; color: var(--color-text);
          font: inherit; font-size: 14.5px; font-weight: 500;
          white-space: nowrap; cursor: pointer;
          transition: background 0.15s, color 0.15s;
        }
        .nav-dropdown__button:hover, .nav-dropdown__button[aria-expanded="true"] {
          background: var(--color-bg-tint); color: var(--color-primary);
        }
        /* 上の余白もパネルの一部にして、ボタンから下へ動かす途中で閉じないようにする */
        .nav-dropdown__panel { position: absolute; top: 100%; left: 0; padding-top: 8px; z-index: 101; }
        .nav-dropdown__list {
          background: #fff; border: 1px solid var(--color-border);
          border-radius: 12px; padding: 6px;
          box-shadow: 0 10px 28px rgba(28,60,120,0.14);
        }
        .nav-dropdown__list a {
          display: block; padding: 11px 14px; border-radius: 8px;
          color: var(--color-text); font-size: 14.5px; font-weight: 500; white-space: nowrap;
        }
        .nav-dropdown__list a:hover, .nav-dropdown__list a:focus-visible {
          background: var(--color-bg-tint); color: var(--color-primary);
        }
        /* メニューを折り返さず横一列で見せるための段階的な切り替え。
           以前は狭い幅で文字を2行に折り返して無理に収めていた。
           ①余裕がある幅 … 8項目すべて表示
           ②8項目は入らない幅 … リモートを隠して7項目（ヒーロー・フッター・
             SPメニューから辿れるので導線自体は失われない）
           ③7項目も入らない幅 … ハンバーガーへ。電話番号はメニュー内に出る
           しきい値は実測値に合わせている。 */
        @media (max-width: 1060px) {
          .desktop-nav, .desktop-cta { display: none !important; }
          .nav-toggle { display: flex !important; margin-left: auto; }
        }
        @media (max-width: 1200px) {
          .nav-remote { display: none !important; }
        }
      `}</style>
    </header>
  );
}
