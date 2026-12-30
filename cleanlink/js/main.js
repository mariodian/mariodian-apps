(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  // Sticky header glass effect
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu
  if (toggle && header) {
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    document.addEventListener("click", (e) => {
      if (!header.classList.contains("open")) return;
      if (!header.contains(e.target)) {
        header.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      }
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        header.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  // Scroll-reveal
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  // Demo video play/pause control (respects reduced motion)
  const demoVideo = document.querySelector("[data-demo-video]");
  const demoToggle = document.querySelector("[data-demo-toggle]");
  if (demoVideo && demoToggle) {
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const updateToggleLabel = () => {
      const paused = demoVideo.paused;
      demoToggle.setAttribute("aria-pressed", paused ? "true" : "false");
      demoToggle.innerHTML = paused
        ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg> Play'
        : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg> Pause';
    };

    if (prefersReduced) {
      demoVideo.pause();
    }
    updateToggleLabel();

    demoToggle.addEventListener("click", () => {
      if (demoVideo.paused) {
        demoVideo.play().catch(() => {});
      } else {
        demoVideo.pause();
      }
    });

    demoVideo.addEventListener("play", updateToggleLabel);
    demoVideo.addEventListener("pause", updateToggleLabel);
  }

  // Interactive URL cleaner (mirrors CleanLink rules.txt)
  const cleanerInput = document.querySelector("[data-cleaner-input]");
  const beforeEl = document.querySelector("[data-cleaner-before]");
  const afterEl = document.querySelector("[data-cleaner-after]");
  const badgeEl = document.querySelector("[data-cleaner-badge]");
  const copyCleanBtn = document.querySelector("[data-cleaner-copy]");
  const presetButtons = document.querySelectorAll("[data-preset-url]");

  if (cleanerInput && beforeEl && afterEl) {
    const GLOBAL_PATTERNS = [
      /^utm_[^=&#]*$/i,
      /^mtm_[^=&#]*$/i,
      /^(pk_campaign|pk_medium|pk_source|pk_kwd|pk_content|pk_vid)$/i,
      /^(fbclid|gclid|dclid|gbraid|wbraid|srsltid|msclkid|twclid|yclid|ttclid|rb_clickid|wickedid)$/i,
      /^(_hsenc|_hsmi|__hsfp|__hssc|__hstc|hsCtaTracking|hsa_[^=&#]*)$/i,
      /^(mc_cid|mc_eid|mkt_tok|oly_anon_id|oly_enc_id|vero_id|vero_conv|ml_subscriber|ml_subscriber_hash)$/i,
      /^(_gl|_openstat|s_cid)$/i,
    ];

    const DOMAIN_RULES = [
      { match: /^(x|twitter)\.com$/i, patterns: [/^(a|s|t|cxt|ref_src|ref_url)$/i] },
      { match: /^instagram\.com$/i, patterns: [/^[a-z]{4}$/i, /^(igshid|ig_rid|click_source)$/i] },
      { match: /^threads\.(net|com)$/i, patterns: [/^(xmt|slof|igshid)$/i] },
      { match: /^facebook\.com$/i, patterns: [/^(fbclid|mibextid|rdid|share_url|sfnsn|__cft__[^=&#]*|__tn__|ref)$/i] },
      { match: /^tiktok\.com$/i, patterns: [/^(_t|_r|_d|is_from_webapp|is_copy_url|sender_device|tt_from|refer|u_code|sec_uid|share_app_name|share_iid|share_item_id|share_link_id)$/i] },
      { match: /^reddit\.com$/i, patterns: [/^(share_id|rdt|ref|ref_source|ref_campaign|correlation_id)$/i] },
      { match: /^linkedin\.com$/i, patterns: [/^(trk|trkInfo|refId|trackingId|lipi|rcm|original_referer)$/i] },
      { match: /^youtu\.be$/i, patterns: [/^(si|is|feature)$/i] },
      { match: /^youtube\.com$/i, patterns: [/^(si|is|pp|feature|app|source_ve_path|embeds_referring_euri|embeds_referring_origin)$/i] },
      { match: /^open\.spotify\.com$/i, patterns: [/^(si|dlsi|pi|nd|dl_branch|referral)$/i] },
      { match: /^amazon\.(com|co\.uk|de|ca|fr|es|it|co\.jp|com\.au)$/i, patterns: [/^(ref_?|tag|pd_rd_r|pd_rd_w|pd_rd_wg|pf_rd_p|pf_rd_r|qid|sr|psc|dib|dib_tag|sp_csd|sbo|th)$/i] },
      { match: /^substack\.com$/i, patterns: [/^(r|triedRedirect)$/i] },
      { match: /^medium\.com$/i, patterns: [/^(source|gi)$/i] },
      { match: /^nytimes\.com$/i, patterns: [/^(smid|smtyp|referringSource|sgrp|impression_id)$/i] },
    ];

    const escapeHtml = (str) =>
      str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const shouldStrip = (host, key) => {
      if (GLOBAL_PATTERNS.some((rx) => rx.test(key))) return true;
      const normalized = host.replace(/^(www|m)\./i, "");
      for (const rule of DOMAIN_RULES) {
        if (rule.match.test(normalized) && rule.patterns.some((rx) => rx.test(key))) {
          return true;
        }
      }
      return false;
    };

    const renderClean = (raw) => {
      const trimmed = raw.trim();
      if (!trimmed) {
        beforeEl.textContent = "Paste a URL above to preview cleaning.";
        afterEl.textContent = "—";
        if (badgeEl) badgeEl.textContent = "";
        if (copyCleanBtn) copyCleanBtn.setAttribute("data-copy", "");
        return;
      }

      let parsed;
      try {
        parsed = new URL(trimmed);
      } catch {
        beforeEl.textContent = trimmed;
        afterEl.textContent = "Enter a valid URL starting with https://";
        if (badgeEl) badgeEl.textContent = "";
        if (copyCleanBtn) copyCleanBtn.setAttribute("data-copy", "");
        return;
      }

      const base = `${parsed.origin}${parsed.pathname}`;
      const entries = Array.from(parsed.searchParams.entries());
      let removedCount = 0;
      const beforeParts = [];
      const keptParams = new URLSearchParams();

      entries.forEach(([k, v], idx) => {
        const sep = idx === 0 ? "?" : "&";
        const pair = v ? `${k}=${v}` : k;
        if (shouldStrip(parsed.hostname, k)) {
          removedCount += 1;
          beforeParts.push(`${escapeHtml(sep)}<span class="param-strip">${escapeHtml(pair)}</span>`);
        } else {
          keptParams.append(k, v);
          beforeParts.push(`${escapeHtml(sep)}<span class="param-keep">${escapeHtml(pair)}</span>`);
        }
      });

      const hash = parsed.hash || "";
      beforeEl.innerHTML = `${escapeHtml(base)}${beforeParts.join("")}${escapeHtml(hash)}`;

      const cleanQuery = keptParams.toString();
      const cleanedUrl = `${base}${cleanQuery ? `?${cleanQuery}` : ""}${hash}`;
      afterEl.textContent = cleanedUrl;

      if (badgeEl) {
        badgeEl.textContent =
          removedCount === 0
            ? "Already clean"
            : `Removed ${removedCount} tracker${removedCount === 1 ? "" : "s"}`;
      }
      if (copyCleanBtn) {
        copyCleanBtn.setAttribute("data-copy", cleanedUrl);
      }
    };

    cleanerInput.addEventListener("input", () => {
      presetButtons.forEach((b) => b.classList.remove("active"));
      renderClean(cleanerInput.value);
    });

    presetButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const url = btn.getAttribute("data-preset-url") || "";
        cleanerInput.value = url;
        presetButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        renderClean(url);
      });
    });

    renderClean(cleanerInput.value);
  }

  // Current year in footer
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // Copy-to-clipboard buttons
  const COPY_FEEDBACK_MS = 1600;

  const resolveCopyText = (btn) => {
    const targetSel = btn.getAttribute("data-copy-target");
    if (targetSel) {
      const target = document.querySelector(targetSel);
      if (target) return { text: target.textContent.trim(), target };
    }
    const copyAttr = btn.getAttribute("data-copy");
    if (copyAttr) return { text: copyAttr, target: null };
    return { text: "", target: null };
  };

  const flashCopied = (btn) => {
    const originalText = btn.textContent;
    btn.classList.add("copied");
    btn.textContent = "Copied";
    window.setTimeout(() => {
      btn.classList.remove("copied");
      btn.textContent = originalText;
    }, COPY_FEEDBACK_MS);
  };

  document.querySelectorAll("[data-copy-target], [data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const { text } = resolveCopyText(btn);
      if (!text) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          flashCopied(btn);
        }
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
    });
  });
})();
