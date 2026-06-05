/**
 * RodoForte — Landing Page
 * JavaScript puro: navbar, scroll reveal, accordion, validação de formulário
 */

(function () {
  "use strict";

  /* --------------------------------------------------------------------------
     Elementos DOM
     -------------------------------------------------------------------------- */
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".navbar__link");
  const revealElements = document.querySelectorAll(".reveal");
  const accordionTriggers = document.querySelectorAll(".accordion__trigger");
  const form = document.getElementById("simulacaoForm");
  const submitBtn = document.getElementById("submitBtn");
  const formSuccess = document.getElementById("formSuccess");
  const yearEl = document.getElementById("year");

  const WHATSAPP_NUMBER = "553499534548";
  const WHATSAPP_DEFAULT_TEXT =
    "Olá! Vim pelo site da Rodoforte e gostaria de solicitar uma cotação de seguro.";

  const SEGURO_LABELS = {
    veicular: "Seguro Veicular",
    vida: "Seguro de Vida",
    residencial: "Seguro Residencial",
    empresarial: "Seguro Empresarial",
    carga: "Seguro Transporte de Carga",
    agricola: "Equipamentos Agrícolas",
    outro: "Outro",
  };

  function getWhatsAppUrl(text) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
  }

  document.querySelectorAll("[data-whatsapp-link]").forEach(function (link) {
    link.href = getWhatsAppUrl(WHATSAPP_DEFAULT_TEXT);
  });

  function buildQuoteWhatsAppMessage(data) {
    const lines = [
      "*NOVA SOLICITAÇÃO DE COTAÇÃO*",
      "_Rodoforte Corretora de Seguros_",
      "",
      "Olá, equipe Rodoforte!",
      "Vim pelo site e gostaria de solicitar uma cotação.",
      "",
      "--------------------",
      "*DADOS DO SOLICITANTE*",
      "",
      "*Nome:* " + data.nome,
      "*Telefone:* " + data.telefone,
      "*Cidade:* " + data.cidade,
      "",
      "*Tipo de seguro:* " + data.tipo,
    ];

    if (data.mensagem) {
      lines.push("", "*Observações:*", data.mensagem);
    }

    lines.push("", "--------------------", "", "Aguardo retorno. Obrigado(a)!");

    return lines.join("\n");
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.body.classList.add("is-loading");
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  /* --------------------------------------------------------------------------
     Ano no footer
     -------------------------------------------------------------------------- */
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* --------------------------------------------------------------------------
     Navbar: scroll + blur + sombra
     -------------------------------------------------------------------------- */
  function handleNavbarScroll() {
    if (!navbar) return;
    if (window.scrollY > 50) {
      navbar.classList.add("is-scrolled");
    } else {
      navbar.classList.remove("is-scrolled");
    }
  }

  window.addEventListener("scroll", handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  /* --------------------------------------------------------------------------
     Menu mobile (hamburguer)
     -------------------------------------------------------------------------- */
  function closeMobileMenu() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove("is-open");
    navToggle.classList.remove("is-active");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  function openMobileMenu() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.add("is-open");
    navToggle.classList.add("is-active");
    navToggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      const isOpen = navMenu.classList.contains("is-open");
      if (isOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  /* --------------------------------------------------------------------------
     Scroll com offset da navbar + fechar menu mobile
     -------------------------------------------------------------------------- */
  function getScrollOffset() {
    return (navbar ? navbar.offsetHeight : 80) + 16;
  }

  function scrollToElement(target) {
    const top = target.getBoundingClientRect().top + window.scrollY - getScrollOffset();
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  function handleAnchorClick(e, link) {
    const href = link.getAttribute("href");
    if (!href || href === "#" || href.length < 2) return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();

    const menuWasOpen = navMenu && navMenu.classList.contains("is-open");
    if (menuWasOpen) closeMobileMenu();

    const doScroll = function () {
      scrollToElement(target);
    };

    if (menuWasOpen) {
      setTimeout(doScroll, 320);
    } else {
      doScroll();
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      handleAnchorClick(e, link);
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMobileMenu();
  });

  /* --------------------------------------------------------------------------
     Link ativo na navbar (scroll spy)
     -------------------------------------------------------------------------- */
  const sections = document.querySelectorAll("section[id], footer[id]");

  function getSectionTop(section) {
    return section.getBoundingClientRect().top + window.scrollY;
  }

  function updateActiveNavLink() {
    const triggerPoint = window.scrollY + getScrollOffset() + 80;
    let currentId = "";

    sections.forEach(function (section) {
      const id = section.getAttribute("id");
      if (!id) return;

      if (triggerPoint >= getSectionTop(section)) {
        currentId = id;
      }
    });

    const footer = document.getElementById("contato");
    if (footer) {
      const rect = footer.getBoundingClientRect();
      const navHeight = navbar ? navbar.offsetHeight : 80;
      const atPageBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;

      if (rect.top <= navHeight + 120 || atPageBottom) {
        currentId = "contato";
      }
    }

    navLinks.forEach(function (link) {
      link.classList.remove("is-active");
      const href = link.getAttribute("href");
      if (href === "#" + currentId || (currentId === "simulacao" && href === "#cotacao")) {
        link.classList.add("is-active");
      }
    });
  }

  let navSpyTicking = false;
  function requestNavSpy() {
    if (navSpyTicking) return;
    navSpyTicking = true;
    requestAnimationFrame(function () {
      updateActiveNavLink();
      navSpyTicking = false;
    });
  }
  window.addEventListener("scroll", requestNavSpy, { passive: true });
  window.addEventListener("resize", requestNavSpy, { passive: true });
  updateActiveNavLink();

  /* --------------------------------------------------------------------------
     Scroll reveal (Intersection Observer)
     -------------------------------------------------------------------------- */
  function initScrollReveal() {
    if (!revealElements.length) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      revealElements.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const delay = entry.target.dataset.delay || 0;
            setTimeout(function () {
              entry.target.classList.add("is-visible");
            }, parseInt(delay, 10));
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: "0px 0px -60px 0px",
        threshold: 0.1,
      }
    );

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  }

  initScrollReveal();

  /* --------------------------------------------------------------------------
     Accordion FAQ
     -------------------------------------------------------------------------- */
  accordionTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = document.getElementById(panelId);

      accordionTriggers.forEach(function (other) {
        if (other !== trigger) {
          other.setAttribute("aria-expanded", "false");
          const otherPanel = document.getElementById(other.getAttribute("aria-controls"));
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      if (expanded) {
        trigger.setAttribute("aria-expanded", "false");
        if (panel) panel.hidden = true;
      } else {
        trigger.setAttribute("aria-expanded", "true");
        if (panel) panel.hidden = false;
      }
    });
  });

  /* --------------------------------------------------------------------------
     Máscara de telefone
     -------------------------------------------------------------------------- */
  const telefoneInput = document.getElementById("telefone");

  if (telefoneInput) {
    telefoneInput.addEventListener("input", function (e) {
      let value = e.target.value.replace(/\D/g, "");
      if (value.length > 11) value = value.slice(0, 11);

      if (value.length > 6) {
        value = "(" + value.slice(0, 2) + ") " + value.slice(2, 7) + "-" + value.slice(7);
      } else if (value.length > 2) {
        value = "(" + value.slice(0, 2) + ") " + value.slice(2);
      } else if (value.length > 0) {
        value = "(" + value;
      }

      e.target.value = value;
    });
  }

  /* --------------------------------------------------------------------------
     Validação do formulário
     -------------------------------------------------------------------------- */
  const validators = {
    nome: function (value) {
      if (!value.trim()) return "Informe seu nome completo.";
      if (value.trim().length < 3) return "Nome deve ter pelo menos 3 caracteres.";
      return "";
    },
    telefone: function (value) {
      const digits = value.replace(/\D/g, "");
      if (!digits) return "Informe seu telefone.";
      if (digits.length < 10) return "Telefone inválido.";
      return "";
    },
    tipo: function (value) {
      if (!value) return "Selecione o tipo de seguro.";
      return "";
    },
    cidade: function (value) {
      if (!value.trim()) return "Informe sua cidade.";
      if (value.trim().length < 2) return "Cidade inválida.";
      return "";
    },
  };

  function showFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const errorEl = document.getElementById(fieldId + "-error");
    if (input) {
      input.classList.toggle("is-invalid", !!message);
      input.classList.toggle("is-valid", !message && input.value);
    }
    if (errorEl) errorEl.textContent = message;
  }

  function validateField(fieldId) {
    const input = document.getElementById(fieldId);
    if (!input || !validators[fieldId]) return true;
    const message = validators[fieldId](input.value);
    showFieldError(fieldId, message);
    return !message;
  }

  function validateForm() {
    let valid = true;
    Object.keys(validators).forEach(function (fieldId) {
      if (!validateField(fieldId)) valid = false;
    });
    return valid;
  }

  if (form) {
    ["nome", "telefone", "tipo", "cidade"].forEach(function (fieldId) {
      const input = document.getElementById(fieldId);
      if (input) {
        input.addEventListener("blur", function () {
          validateField(fieldId);
        });
        input.addEventListener("input", function () {
          if (input.classList.contains("is-invalid")) {
            validateField(fieldId);
          }
        });
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!validateForm()) {
        const firstInvalid = form.querySelector(".is-invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const nome = document.getElementById("nome").value.trim();
      const telefone = document.getElementById("telefone").value.trim();
      const cidade = document.getElementById("cidade").value.trim();
      const tipoValue = document.getElementById("tipo").value;
      const tipoSelect = document.getElementById("tipo");
      const tipo =
        (tipoSelect && tipoSelect.options[tipoSelect.selectedIndex].text) ||
        SEGURO_LABELS[tipoValue] ||
        tipoValue;
      const mensagem = document.getElementById("mensagem").value.trim();

      const whatsappMessage = buildQuoteWhatsAppMessage({
        nome: nome,
        telefone: telefone,
        cidade: cidade,
        tipo: tipo,
        mensagem: mensagem,
      });

      submitBtn.classList.add("is-loading");
      submitBtn.disabled = true;

      window.open(getWhatsAppUrl(whatsappMessage), "_blank", "noopener,noreferrer");

      setTimeout(function () {
        submitBtn.classList.remove("is-loading");
        submitBtn.disabled = false;
        form.reset();
        ["nome", "telefone", "tipo", "cidade"].forEach(function (fieldId) {
          const input = document.getElementById(fieldId);
          if (input) {
            input.classList.remove("is-invalid", "is-valid");
          }
          showFieldError(fieldId, "");
        });
        formSuccess.hidden = false;
        formSuccess.scrollIntoView({ behavior: "smooth", block: "nearest" });

        setTimeout(function () {
          formSuccess.hidden = true;
        }, 8000);
      }, 600);
    });
  }

  /* --------------------------------------------------------------------------
     Carrossel de seguros
     -------------------------------------------------------------------------- */
  function initSegurosCarousel() {
    const carousel = document.getElementById("segurosCarousel");
    const track = document.getElementById("segurosTrack");
    const viewport = document.getElementById("segurosViewport");
    const dotsContainer = document.getElementById("segurosDots");
    const prevBtn = document.getElementById("segurosPrev");
    const nextBtn = document.getElementById("segurosNext");

    if (!carousel || !track || !viewport) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const originalCards = Array.from(track.querySelectorAll(".seguro-card:not(.is-clone)"));
    const slideCount = originalCards.length;

    if (slideCount === 0) return;

    let currentIndex = 0;
    let trackIndex = 1;
    let autoTimer = null;
    let isTransitioning = false;
    let cardStep = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragDeltaX = 0;
    let activePointerId = null;

    function cloneSlides() {
      const first = originalCards[0].cloneNode(true);
      const last = originalCards[slideCount - 1].cloneNode(true);
      first.classList.add("is-clone");
      last.classList.add("is-clone");
      first.setAttribute("aria-hidden", "true");
      last.setAttribute("aria-hidden", "true");
      track.insertBefore(last, track.firstChild);
      track.appendChild(first);
    }

    function buildDots() {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = "";
      for (let i = 0; i < slideCount; i++) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "seguros-carousel__dot" + (i === 0 ? " is-active" : "");
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", "Ir para seguro " + (i + 1));
        dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
        dot.dataset.index = String(i);
        dot.addEventListener("click", function () {
          goToSlide(parseInt(dot.dataset.index, 10));
          resetAuto();
        });
        dotsContainer.appendChild(dot);
      }
    }

    function measure() {
      const card = track.querySelector(".seguro-card");
      if (!card) return;
      const style = getComputedStyle(track);
      const gap = parseFloat(style.gap) || 20;
      cardStep = card.offsetWidth + gap;
    }

    function setTrackPosition(animate, dragOffset) {
      if (!animate) track.classList.add("is-resetting");
      const offset = typeof dragOffset === "number" ? dragOffset : 0;
      track.style.transform = "translate3d(" + (-trackIndex * cardStep + offset) + "px, 0, 0)";
      if (!animate && !isDragging) {
        requestAnimationFrame(function () {
          track.classList.remove("is-resetting");
        });
      }
    }

    function updateUI() {
      const dots = dotsContainer ? dotsContainer.querySelectorAll(".seguros-carousel__dot") : [];
      dots.forEach(function (dot, i) {
        const active = i === currentIndex;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", active ? "true" : "false");
      });

      const cards = track.querySelectorAll(".seguro-card");
      cards.forEach(function (card, i) {
        card.classList.toggle("is-center", i === trackIndex);
        card.classList.toggle("is-animated", i === trackIndex);
      });
    }

    function goToSlide(index) {
      const target = ((index % slideCount) + slideCount) % slideCount;
      if (isTransitioning || target === currentIndex) return;
      currentIndex = target;
      trackIndex = currentIndex + 1;
      isTransitioning = true;
      setTrackPosition(true);
      updateUI();
    }

    function nextSlide() {
      if (isTransitioning) return;
      trackIndex += 1;
      isTransitioning = true;
      currentIndex = (currentIndex + 1) % slideCount;
      setTrackPosition(true);
      updateUI();
    }

    function prevSlide() {
      if (isTransitioning) return;
      trackIndex -= 1;
      isTransitioning = true;
      currentIndex = (currentIndex - 1 + slideCount) % slideCount;
      setTrackPosition(true);
      updateUI();
    }

    function handleTransitionEnd(e) {
      if (e.target !== track || e.propertyName !== "transform") return;
      isTransitioning = false;

      if (trackIndex === 0) {
        trackIndex = slideCount;
        setTrackPosition(false);
      } else if (trackIndex === slideCount + 1) {
        trackIndex = 1;
        currentIndex = 0;
        setTrackPosition(false);
        updateUI();
      }
    }

    function startAuto() {
      if (prefersReducedMotion) return;
      stopAuto();
      autoTimer = setInterval(nextSlide, 4500);
      carousel.classList.remove("is-paused");
    }

    function stopAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
      carousel.classList.add("is-paused");
    }

    function resetAuto() {
      stopAuto();
      startAuto();
    }

    function finishDrag() {
      if (!isDragging) return;
      isDragging = false;
      activePointerId = null;
      viewport.classList.remove("is-dragging");
      track.classList.remove("is-resetting");

      const threshold = Math.min(60, cardStep * 0.18);

      if (Math.abs(dragDeltaX) > threshold) {
        if (dragDeltaX < 0) nextSlide();
        else prevSlide();
      } else {
        setTrackPosition(true);
      }

      dragDeltaX = 0;
      resetAuto();
    }

    function initTilt() {
      if (prefersReducedMotion || window.matchMedia("(max-width: 991px)").matches) return;

      track.querySelectorAll(".seguro-card:not(.is-clone)").forEach(function (card) {
        card.addEventListener("mousemove", function (e) {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform =
            "perspective(800px) rotateY(" + x * 8 + "deg) rotateX(" + -y * 8 + "deg) translateY(-4px)";
        });
        card.addEventListener("mouseleave", function () {
          card.style.transform = "";
        });
      });
    }

    cloneSlides();
    buildDots();
    measure();
    setTrackPosition(false);
    updateUI();
    initTilt();

    track.addEventListener("transitionend", handleTransitionEnd);

    if (prevBtn) prevBtn.addEventListener("click", function () { prevSlide(); resetAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { nextSlide(); resetAuto(); });

    carousel.addEventListener("mouseenter", stopAuto);
    carousel.addEventListener("mouseleave", startAuto);
    carousel.addEventListener("focusin", stopAuto);
    carousel.addEventListener("focusout", function (e) {
      if (!carousel.contains(e.relatedTarget)) startAuto();
    });

    viewport.addEventListener("pointerdown", function (e) {
      if (isTransitioning) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      isDragging = true;
      activePointerId = e.pointerId;
      dragStartX = e.clientX;
      dragDeltaX = 0;
      viewport.classList.add("is-dragging");
      track.classList.add("is-resetting");
      stopAuto();

      track.querySelectorAll(".seguro-card").forEach(function (card) {
        card.style.transform = "";
      });

      if (viewport.setPointerCapture) viewport.setPointerCapture(e.pointerId);
    });

    viewport.addEventListener("pointermove", function (e) {
      if (!isDragging || e.pointerId !== activePointerId) return;
      dragDeltaX = e.clientX - dragStartX;
      setTrackPosition(false, dragDeltaX);
    });

    viewport.addEventListener("pointerup", function (e) {
      if (e.pointerId !== activePointerId) return;
      if (viewport.releasePointerCapture) viewport.releasePointerCapture(e.pointerId);
      finishDrag();
    });

    viewport.addEventListener("pointercancel", function (e) {
      if (e.pointerId !== activePointerId) return;
      finishDrag();
    });

    let resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        measure();
        setTrackPosition(false);
      }, 150);
    });

    if (!prefersReducedMotion) startAuto();
    else carousel.classList.add("is-paused");

    window.addEventListener("load", function () {
      measure();
      setTrackPosition(false);
    });

    const carouselObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !prefersReducedMotion) startAuto();
          else stopAuto();
        });
      },
      { threshold: 0.2 }
    );
    carouselObserver.observe(carousel);
  }

  initSegurosCarousel();

  /* --------------------------------------------------------------------------
     Carrossel de diferenciais
     -------------------------------------------------------------------------- */
  function initDiferenciaisCarousel() {
    const carousel = document.getElementById("diferenciaisCarousel");
    const track = document.getElementById("diferenciaisTrack");
    const viewport = document.getElementById("diferenciaisViewport");
    const dotsContainer = document.getElementById("diferenciaisDots");

    if (!carousel || !track || !viewport) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const originalCards = Array.from(track.querySelectorAll(".dif-card:not(.is-clone)"));
    const slideCount = originalCards.length;

    if (slideCount === 0) return;

    let currentIndex = 0;
    let trackIndex = 1;
    let autoTimer = null;
    let isTransitioning = false;
    let cardStep = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragDeltaX = 0;
    let activePointerId = null;

    function cloneSlides() {
      const first = originalCards[0].cloneNode(true);
      const last = originalCards[slideCount - 1].cloneNode(true);
      first.classList.add("is-clone");
      last.classList.add("is-clone");
      first.setAttribute("aria-hidden", "true");
      last.setAttribute("aria-hidden", "true");
      track.insertBefore(last, track.firstChild);
      track.appendChild(first);
    }

    function buildDots() {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = "";
      for (let i = 0; i < slideCount; i++) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "diferenciais-carousel__dot" + (i === 0 ? " is-active" : "");
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", "Ir para diferencial " + (i + 1));
        dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
        dot.dataset.index = String(i);
        dot.addEventListener("click", function () {
          goToSlide(parseInt(dot.dataset.index, 10));
          resetAuto();
        });
        dotsContainer.appendChild(dot);
      }
    }

    function measure() {
      const card = track.querySelector(".dif-card");
      if (!card) return;
      const style = getComputedStyle(track);
      const gap = parseFloat(style.gap) || 24;
      cardStep = card.offsetWidth + gap;
    }

    function setTrackPosition(animate, dragOffset) {
      if (!animate) track.classList.add("is-resetting");
      const offset = typeof dragOffset === "number" ? dragOffset : 0;
      track.style.transform = "translate3d(" + (-trackIndex * cardStep + offset) + "px, 0, 0)";
      if (!animate && !isDragging) {
        requestAnimationFrame(function () {
          track.classList.remove("is-resetting");
        });
      }
    }

    function updateUI() {
      const dots = dotsContainer ? dotsContainer.querySelectorAll(".diferenciais-carousel__dot") : [];
      dots.forEach(function (dot, i) {
        const active = i === currentIndex;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", active ? "true" : "false");
      });

      const cards = track.querySelectorAll(".dif-card");
      cards.forEach(function (card, i) {
        card.classList.toggle("is-center", i === trackIndex);
      });
    }

    function goToSlide(index) {
      const target = ((index % slideCount) + slideCount) % slideCount;
      if (isTransitioning || target === currentIndex) return;
      currentIndex = target;
      trackIndex = currentIndex + 1;
      isTransitioning = true;
      setTrackPosition(true);
      updateUI();
    }

    function nextSlide() {
      if (isTransitioning) return;
      trackIndex += 1;
      isTransitioning = true;
      currentIndex = (currentIndex + 1) % slideCount;
      setTrackPosition(true);
      updateUI();
    }

    function prevSlide() {
      if (isTransitioning) return;
      trackIndex -= 1;
      isTransitioning = true;
      currentIndex = (currentIndex - 1 + slideCount) % slideCount;
      setTrackPosition(true);
      updateUI();
    }

    function handleTransitionEnd(e) {
      if (e.target !== track || e.propertyName !== "transform") return;
      isTransitioning = false;

      if (trackIndex === 0) {
        trackIndex = slideCount;
        setTrackPosition(false);
      } else if (trackIndex === slideCount + 1) {
        trackIndex = 1;
        currentIndex = 0;
        setTrackPosition(false);
        updateUI();
      }
    }

    function startAuto() {
      if (prefersReducedMotion) return;
      stopAuto();
      autoTimer = setInterval(nextSlide, 4500);
      carousel.classList.remove("is-paused");
    }

    function stopAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
      carousel.classList.add("is-paused");
    }

    function resetAuto() {
      stopAuto();
      startAuto();
    }

    function finishDrag() {
      if (!isDragging) return;
      isDragging = false;
      activePointerId = null;
      viewport.classList.remove("is-dragging");
      track.classList.remove("is-resetting");

      const threshold = Math.min(60, cardStep * 0.18);

      if (Math.abs(dragDeltaX) > threshold) {
        if (dragDeltaX < 0) nextSlide();
        else prevSlide();
      } else {
        setTrackPosition(true);
      }

      dragDeltaX = 0;
      resetAuto();
    }

    cloneSlides();
    buildDots();
    measure();
    setTrackPosition(false);
    updateUI();

    track.addEventListener("transitionend", handleTransitionEnd);

    carousel.addEventListener("mouseenter", stopAuto);
    carousel.addEventListener("mouseleave", startAuto);
    carousel.addEventListener("focusin", stopAuto);
    carousel.addEventListener("focusout", function (e) {
      if (!carousel.contains(e.relatedTarget)) startAuto();
    });

    viewport.addEventListener("pointerdown", function (e) {
      if (isTransitioning) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      isDragging = true;
      activePointerId = e.pointerId;
      dragStartX = e.clientX;
      dragDeltaX = 0;
      viewport.classList.add("is-dragging");
      track.classList.add("is-resetting");
      stopAuto();

      if (viewport.setPointerCapture) viewport.setPointerCapture(e.pointerId);
    });

    viewport.addEventListener("pointermove", function (e) {
      if (!isDragging || e.pointerId !== activePointerId) return;
      dragDeltaX = e.clientX - dragStartX;
      setTrackPosition(false, dragDeltaX);
    });

    viewport.addEventListener("pointerup", function (e) {
      if (e.pointerId !== activePointerId) return;
      if (viewport.releasePointerCapture) viewport.releasePointerCapture(e.pointerId);
      finishDrag();
    });

    viewport.addEventListener("pointercancel", function (e) {
      if (e.pointerId !== activePointerId) return;
      finishDrag();
    });

    let resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        measure();
        setTrackPosition(false);
      }, 150);
    });

    if (!prefersReducedMotion) startAuto();
    else carousel.classList.add("is-paused");

    window.addEventListener("load", function () {
      measure();
      setTrackPosition(false);
    });

    const carouselObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !prefersReducedMotion) startAuto();
          else stopAuto();
        });
      },
      { threshold: 0.2 }
    );
    carouselObserver.observe(carousel);
  }

  initDiferenciaisCarousel();

  /* --------------------------------------------------------------------------
     Marquee de parceiros
     -------------------------------------------------------------------------- */
  function initParceirosMarquee() {
    const track = document.getElementById("parceirosTrack");
    const marquee = document.getElementById("parceirosMarquee");
    if (!track || !marquee) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = Array.from(track.children);

    items.forEach(function (item) {
      const clone = item.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });

    track.querySelectorAll("img").forEach(function (img) {
      img.addEventListener("error", function () {
        const wrap = img.closest(".parceiro-logo");
        if (wrap) wrap.classList.add("is-fallback");
      });
    });

    if (prefersReducedMotion) {
      marquee.classList.add("is-reduced-motion");
    }

    marquee.addEventListener("mouseenter", function () {
      if (!prefersReducedMotion) track.style.animationPlayState = "paused";
    });

    marquee.addEventListener("mouseleave", function () {
      if (!prefersReducedMotion) track.style.animationPlayState = "running";
    });
  }

  initParceirosMarquee();

  /* --------------------------------------------------------------------------
     Lazy loading nativo (reforço para imagens)
     -------------------------------------------------------------------------- */
  if ("loading" in HTMLImageElement.prototype) {
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');
    lazyImages.forEach(function (img) {
      if (img.dataset.src) {
        img.src = img.dataset.src;
      }
    });
  }

  /* --------------------------------------------------------------------------
     Contador animado das estatísticas (hero)
     -------------------------------------------------------------------------- */
  function initCounters() {
    const counters = document.querySelectorAll(".hero__stat strong[data-count]");
    if (!counters.length) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function animate(el) {
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || "";
      if (prefersReducedMotion) {
        el.textContent = target + suffix;
        return;
      }
      const duration = 1400;
      const start = performance.now();
      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animate(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );

    counters.forEach(function (el) {
      observer.observe(el);
    });
  }

  initCounters();

  /* --------------------------------------------------------------------------
     GSAP: entrada do hero + parallax interligado entre seções
     -------------------------------------------------------------------------- */
  function heroEntrance() {
    const hasGsap = typeof window.gsap !== "undefined";
    if (!hasGsap || prefersReducedMotion) {
      document.querySelectorAll(".hero-anim").forEach(function (el) { el.style.opacity = "1"; });
      return;
    }
    const gsap = window.gsap;
    gsap.set(".hero-anim", { opacity: 0, y: 28, filter: "blur(6px)" });
    gsap.to(".hero-anim", {
      opacity: 1, y: 0, filter: "blur(0px)",
      duration: 1.05, ease: "power3.out", stagger: 0.11, delay: 0.05,
    });
  }

  function initParallax() {
    const hasGsap = typeof window.gsap !== "undefined";
    const hasST = hasGsap && typeof window.ScrollTrigger !== "undefined";
    if (!hasST || prefersReducedMotion) return;

    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    // Parallax leve e barato (sem custo sobre o vídeo): só o fundo da Chamada Final.
    // scrub com pequeno amortecimento p/ acompanhar o scroll sem travar.
    gsap.to(".cta-final__bg", {
      yPercent: 14, ease: "none",
      scrollTrigger: { trigger: ".cta-final", start: "top bottom", end: "bottom top", scrub: 0.5 },
    });

    window.ScrollTrigger.refresh();
  }

  /* --------------------------------------------------------------------------
     Palavra rotativa do hero
     -------------------------------------------------------------------------- */
  function initHeroRotator() {
    const el = document.getElementById("heroRotator");
    if (!el) return;
    const words = ["frota", "carga", "família", "empresa", "safra", "residência"];
    let i = 0;
    if (prefersReducedMotion) return;
    setInterval(function () {
      el.classList.add("is-out");
      setTimeout(function () {
        i = (i + 1) % words.length;
        el.textContent = words[i];
        el.classList.remove("is-out");
      }, 350);
    }, 2300);
  }

  /* --------------------------------------------------------------------------
     Fonte do vídeo do hero conforme a tela (mobile mais leve) — carrega já no loading
     -------------------------------------------------------------------------- */
  function initHeroVideoSrc() {
    const v = document.getElementById("heroVideo");
    if (!v || v.src) return;
    const base = v.dataset.srcDesktop || v.dataset.srcMobile;
    if (!base) return;
    // VP9/webm onde houver suporte (qualidade melhor por byte); senão mp4 H.264
    const canWebm = v.canPlayType('video/webm; codecs="vp9"') || v.canPlayType("video/webm");
    const ext = canWebm ? "webm" : "mp4";
    v.src = base + "." + ext + "?v=3";
    v.load();
  }

  /* --------------------------------------------------------------------------
     Tela de carregamento (contador 000 → 100 + palavras)
     -------------------------------------------------------------------------- */
  function initLoader() {
    const loader = document.getElementById("loader");
    const countEl = document.getElementById("loaderCount");
    const barEl = document.getElementById("loaderBar");
    const wordEl = document.getElementById("loaderWord");
    const heroVideo = document.getElementById("heroVideo");

    const hasGsap = typeof window.gsap !== "undefined";
    if (hasGsap) document.documentElement.classList.add("gsap-ready");

    function tryPlayVideo() {
      if (heroVideo && heroVideo.paused) {
        const p = heroVideo.play();
        if (p && p.catch) p.catch(function () {});
      }
    }

    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      document.body.classList.remove("is-loading");
      if (loader) loader.classList.add("is-done");
      // Garante que a página inicie no topo (evita restauração de scroll do navegador)
      window.scrollTo(0, 0);
      tryPlayVideo();
      heroEntrance();
      initHeroRotator();
    }

    if (!loader || prefersReducedMotion) {
      if (loader) loader.classList.add("is-done");
      finish();
      return;
    }

    // Rede de segurança: nunca deixar o loader preso (ex.: aba em segundo plano)
    setTimeout(finish, 6000);

    const words = ["Proteção", "Confiança", "Tranquilidade"];
    let wi = 0;
    const wordTimer = setInterval(function () {
      if (!wordEl) return;
      wordEl.classList.add("is-out");
      setTimeout(function () {
        wi = (wi + 1) % words.length;
        wordEl.textContent = words[wi];
        wordEl.classList.remove("is-out");
      }, 280);
    }, 900);

    const duration = 2100;
    const start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 2);
      const count = Math.round(eased * 100);
      if (countEl) countEl.textContent = String(count).padStart(3, "0");
      if (barEl) barEl.style.transform = "scaleX(" + (count / 100) + ")";
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        clearInterval(wordTimer);
        setTimeout(finish, 420);
      }
    }
    requestAnimationFrame(tick);
  }

  /* --------------------------------------------------------------------------
     Botões magnéticos (atração sutil ao cursor) — só no desktop
     -------------------------------------------------------------------------- */
  function initMagneticButtons() {
    if (prefersReducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    document.querySelectorAll(".btn--lg").forEach(function (btn) {
      const strength = 0.28;
      btn.addEventListener("mousemove", function (e) {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * strength;
        const y = (e.clientY - r.top - r.height / 2) * strength;
        btn.style.transform = "translate(" + x + "px, " + (y - 3) + "px)";
      });
      btn.addEventListener("mouseleave", function () {
        btn.style.transform = "";
      });
    });
  }

  /* --- Boot da camada cinematográfica --- */
  initHeroVideoSrc();
  initParallax();
  initMagneticButtons();
  initLoader();

})();
