"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import Link from "next/link";
import Image from "../../components/loading-image";
import content from "../../data/lib.json";
import { newProductCollections, productsForNewCollection } from "../../lib/new-product-collections";

const { header } = content;
const headerNavigation = header.navigation.filter((item) => item.label !== "Collections");
const collectionNavigation = newProductCollections.map((collection) => ({
  ...collection,
  image: productsForNewCollection(collection.category)[0]?.localImages[0],
}));
type SearchResult = { kind: "product"; name: string; detail: string; context: string; href: string; image: string };

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProductsOpen, setIsProductsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeHref, setActiveHref] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const mobileCollectionsRef = useRef<HTMLDivElement>(null);
  const toggleIconRef = useRef<SVGSVGElement>(null);
  const searchTriggerDesktopRef = useRef<HTMLButtonElement>(null);
  const searchTriggerMobileRef = useRef<HTMLButtonElement>(null);
  const searchModalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 991px)");
    const syncViewport = () => setIsMobile(media.matches);
    syncViewport();
    media.addEventListener("change", syncViewport);
    return () => media.removeEventListener("change", syncViewport);
  }, []);

  useEffect(() => {
    const updateActiveLink = () => {
      const { pathname, hash } = window.location;
      const routePath = pathname.startsWith("/collections/")
        ? "/collections"
        : pathname.startsWith("/products/")
          ? "/products"
          : pathname.startsWith("/blog/")
            ? "/blog"
            : pathname;
      if (pathname === "/") {
        const sectionHref = header.navigation.find((item) => item.href === `${pathname}${hash}` && hash && hash !== "#home")?.href;
        setActiveHref(sectionHref ?? "/");
        return;
      }

      setActiveHref(routePath);
    };

    updateActiveLink();
    window.addEventListener("hashchange", updateActiveLink);
    window.addEventListener("popstate", updateActiveLink);
    return () => {
      window.removeEventListener("hashchange", updateActiveLink);
      window.removeEventListener("popstate", updateActiveLink);
    };
  }, []);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !isMobile) return;

    const links = nav.querySelectorAll(".site-header__nav-link");
    const timeline = gsap.timeline();

    if (isMenuOpen) {
      timeline
        .to(nav, { height: "auto", autoAlpha: 1, duration: 0.42, ease: "power3.out" })
        .fromTo(links, { y: -8, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.24, stagger: 0.035, ease: "power2.out" }, "-=0.25");
    } else {
      timeline.to(nav, { height: 0, autoAlpha: 0, duration: 0.28, ease: "power2.inOut" });
    }

    return () => { timeline.kill(); };
  }, [isMenuOpen, isMobile]);

  useEffect(() => {
    const panel = mobileCollectionsRef.current;
    if (!panel || !isMobile) return;

    const links = panel.querySelectorAll("a");
    const timeline = gsap.timeline();
    if (isProductsOpen) {
      timeline
        .set(panel, { visibility: "visible" })
        .fromTo(panel, { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: 0.38, ease: "power3.out" })
        .fromTo(links, { y: -6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.22, stagger: 0.055, ease: "power2.out" }, "-=0.2");
    } else {
      timeline.to(panel, { height: 0, autoAlpha: 0, duration: 0.26, ease: "power2.inOut" });
    }

    return () => { timeline.kill(); };
  }, [isProductsOpen, isMobile]);

  useEffect(() => {
    if (!isMenuOpen || !isMobile) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        setIsProductsOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isMenuOpen, isMobile]);

  useEffect(() => {
    const icon = toggleIconRef.current;
    if (!icon || !isMobile) return;
    gsap.to(icon, { rotation: isMenuOpen ? 90 : 0, duration: 0.28, ease: "power2.out" });
  }, [isMenuOpen, isMobile]);

  useEffect(() => {
    if (!isSearchOpen) return;

    const modal = searchModalRef.current;
    const panel = modal?.querySelector(".search-modal__dialog");
    const searchTrigger = isMobile ? searchTriggerMobileRef.current : searchTriggerDesktopRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timeline = gsap.timeline();
    if (modal && panel) {
      timeline
        .fromTo(modal, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: "power2.out" })
        .fromTo(panel, { y: 12, scale: 0.98 }, { y: 0, scale: 1, duration: 0.26, ease: "power3.out" }, "<");
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsSearchOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      timeline.kill();
      window.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = previousOverflow;
      searchTrigger?.focus();
    };
  }, [isSearchOpen, isMobile]);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!isSearchOpen || !query) {
      setSearchResults([]);
      setIsSearchLoading(false);
      setSearchFailed(false);
      return;
    }

    const controller = new AbortController();
    setIsSearchLoading(true);
    setSearchFailed(false);
    setSearchResults([]);
    const timeout = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Search request failed");
        const result = await response.json() as { results: SearchResult[] };
        setSearchResults(result.results);
      } catch {
        if (!controller.signal.aborted) setSearchFailed(true);
      } finally {
        if (!controller.signal.aborted) setIsSearchLoading(false);
      }
    }, 180);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [isSearchOpen, searchQuery]);

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsProductsOpen(false);
  };
  const toggleProducts = () => setIsProductsOpen((open) => !open);
  const navigateTo = (href: string) => {
    setActiveHref(href);
    closeMenu();
  };
  const openSearch = () => {
    setIsMenuOpen(false);
    setSearchQuery("");
    setIsSearchOpen(true);
  };
  const closeSearch = () => setIsSearchOpen(false);

  return (
    <header className={`site-header navbar${isMenuOpen ? " site-header--menu-open" : ""}`}>
      <div className="site-header__inner container-fluid d-flex align-items-center justify-content-between">
        <a className="site-header__brand" href={header.brandHref} onClick={closeMenu} aria-label={`${header.brand} home`}>
          <Image className="site-header__logo" src="/logo/header%20logo.png" alt={header.brand} width={2170} height={725} priority showLoader={false} />
        </a>

        <nav className="site-header__desktop-nav d-none d-lg-flex align-items-center" aria-label="Main navigation">
          {headerNavigation.map((item) => item.label === "Products" ? (
            <div className="site-header__products-menu" key={item.label}>
              <a href={item.href} aria-current={activeHref === item.href ? "page" : undefined} onClick={() => navigateTo(item.href)}>{item.label}</a>
              <div className="site-header__mega-menu" aria-label="Shop product collections">
                {collectionNavigation.map((collection) => (
                  <a className="site-header__mega-card" href={`/collections/${collection.slug}`} key={collection.slug} onClick={() => navigateTo(`/collections/${collection.slug}`)}>
                    <span className="site-header__mega-image">
                      {collection.image && <Image src={collection.image} alt="" width={68} height={78} sizes="68px" />}
                    </span>
                    <span><strong>{collection.name}</strong><small>Explore collection</small></span>
                  </a>
                ))}
                <Link className="site-header__mega-all" href="/collections" onClick={() => navigateTo("/collections")}>View all collections <span aria-hidden="true">→</span></Link>
              </div>
            </div>
          ) : (
            <a key={item.label} href={item.href} aria-current={activeHref === item.href ? "page" : undefined} onClick={() => navigateTo(item.href)}>{item.label}</a>
          ))}
          <a className="site-header__desktop-contact btn btn-sm" href={header.contactHref} aria-current={activeHref === header.contactHref ? "page" : undefined} onClick={() => navigateTo(header.contactHref)}>{header.contactLabel}</a>
          <button ref={searchTriggerDesktopRef} className="site-header__search btn btn-link" type="button" aria-label={header.searchLabel} onClick={openSearch}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4.2 4.2" /></svg>
          </button>
        </nav>

        <div className="site-header__mobile-actions d-flex d-lg-none align-items-center">
          <button ref={searchTriggerMobileRef} className="site-header__search btn btn-link" type="button" aria-label={header.searchLabel} onClick={openSearch}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4.2 4.2" /></svg>
          </button>
          <button
            className="site-header__toggle btn"
            type="button"
            aria-label={isMenuOpen ? header.closeMenuLabel : header.menuLabel}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <svg ref={toggleIconRef} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              {isMenuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {isMobile && isMenuOpen && <button className="site-header__backdrop" type="button" aria-label="Close navigation" onClick={closeMenu} />}
      <nav ref={navRef} className="site-header__nav d-lg-none" aria-label="Main navigation" aria-hidden={isMobile && !isMenuOpen} inert={isMobile && !isMenuOpen}>
        {headerNavigation.map((item) => (
          <div className="site-header__mobile-nav-item" key={item.label}>
            {item.label === "Products" ? <>
              <div className="site-header__mobile-products-row">
                <a className="site-header__nav-link" href={item.href} aria-current={activeHref === item.href ? "page" : undefined} onClick={(event) => { event.preventDefault(); toggleProducts(); }}>{item.label}</a>
                <button className="site-header__products-toggle" type="button" aria-label={isProductsOpen ? "Hide product collections" : "Show product collections"} aria-expanded={isProductsOpen} aria-controls="mobile-product-collections" onClick={toggleProducts}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                </button>
              </div>
              <div id="mobile-product-collections" ref={mobileCollectionsRef} className="site-header__mobile-collections" aria-label="Product collections" aria-hidden={!isProductsOpen} inert={!isProductsOpen}>
                {collectionNavigation.map((collection) => (
                  <a href={`/collections/${collection.slug}`} key={collection.slug} onClick={() => navigateTo(`/collections/${collection.slug}`)}>
                    <span className="site-header__mobile-collection-image">{collection.image && <Image src={collection.image} alt="" width={48} height={56} />}</span>{collection.name}
                  </a>
                ))}
                <Link className="site-header__mobile-all" href="/collections" onClick={() => navigateTo("/collections")}>View all collections <span aria-hidden="true">→</span></Link>
              </div>
            </> : <a className="site-header__nav-link" href={item.href} aria-current={activeHref === item.href ? "page" : undefined} onClick={() => navigateTo(item.href)}>{item.label}</a>}
          </div>
        ))}
        <a className="site-header__contact site-header__nav-link" href={header.contactHref} aria-current={activeHref === header.contactHref ? "page" : undefined} onClick={() => navigateTo(header.contactHref)}>{header.contactLabel}</a>
      </nav>

      {isSearchOpen && (
        <div className="search-modal" ref={searchModalRef} onClick={(event) => { if (event.target === event.currentTarget) closeSearch(); }}>
          <section className="search-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="search-modal-title">
            <button className="search-modal__close" type="button" aria-label={header.closeSearchLabel} onClick={closeSearch}>
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
            <h2 id="search-modal-title">{header.searchLabel}</h2>
            <label className="visually-hidden" htmlFor="site-search">{header.searchLabel}</label>
            <input id="site-search" type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder={header.searchPlaceholder} autoFocus autoComplete="off" />
            <div className="search-modal__results" aria-live="polite">
              {searchQuery.trim().length < 2 ? (
                <p className="search-modal__message">Search products by name, model, or feature.</p>
              ) : isSearchLoading ? (
                <p className="search-modal__message">Searching products…</p>
              ) : searchFailed ? (
                <p className="search-modal__message">Search is unavailable right now. Please try again.</p>
              ) : searchResults.length === 0 ? (
                <p className="search-modal__message">No matching products. Try another keyword.</p>
              ) : (
                <ul>
                  {searchResults.map((result) => (
                    <li key={`${result.kind}-${result.href}`}>
                      <a className="search-modal__result" href={result.href} onClick={closeSearch}>
                        <span className="search-modal__thumb"><Image src={result.image} alt="" width={42} height={56} /></span>
                        <span className="search-modal__result-copy"><strong>{result.name}</strong><span>{result.detail}</span><small>{result.context}</small></span>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      )}
    </header>
  );
}
