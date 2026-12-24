/* =========================================================
   CONTENTS
   1. Header: journey tracker & progress
   2. Hero video
   3. 01 Verify
   4. 02 Discover
   5. 03 Visit (ride selector, map embed)
   6. 04 Book (counter slip)
   7. 05 Pay
   8. Community modal
   9. Reset demo (uses all of the above, so it stays last)
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     1. HEADER: JOURNEY TRACKER & PROGRESS
     ========================================================= */
  const stepLinks = document.querySelectorAll(".step-link[data-step]");
  const progressBar = document.getElementById("journeyProgressBar");
  const progressFill = document.getElementById("journeyProgressFill");
  const progressLabel = document.getElementById("journeyProgressLabel");
  const completedSteps = new Set();
  const TOTAL_STEPS = 5;

  function updateProgressUI() {
    const count = completedSteps.size;
    const pct = (count / TOTAL_STEPS) * 100;

    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(count));
    if (progressLabel) {
      progressLabel.textContent =
        count === TOTAL_STEPS
          ? "READY TO RIDE: 5 / 5 ✓"
          : `STATION READINESS: ${count} / ${TOTAL_STEPS}`;
    }

    stepLinks.forEach((link) => {
      link.classList.toggle("is-done", completedSteps.has(link.getAttribute("data-step")));
    });
  }

  function markStepDone(stepId) {
    if (!completedSteps.has(stepId)) {
      completedSteps.add(stepId);
      updateProgressUI();
    }
  }

  // Highlight the current step while scrolling
  const trackedSections = ["verify", "discover", "visit", "book", "pay"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function setActiveStep(stepId) {
    stepLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("data-step") === stepId);
    });
  }

  if ("IntersectionObserver" in window && trackedSections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveStep(entry.target.id);
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
    );

    trackedSections.forEach((sec) => observer.observe(sec));

    // The hero has no step, so reaching it clears the highlight
    const hero = document.querySelector(".hero-section");
    if (hero) observer.observe(hero);
  }

  updateProgressUI();

  /* =========================================================
     2. HERO VIDEO: PLAY / PAUSE & REDUCED MOTION
     ========================================================= */
  const heroVideo = document.getElementById("heroVideo");
  const videoToggleBtn = document.getElementById("videoToggleBtn");

  if (heroVideo && videoToggleBtn) {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      heroVideo.pause();
      videoToggleBtn.textContent = "PLAY";
      videoToggleBtn.setAttribute("aria-pressed", "true");
    }

    videoToggleBtn.addEventListener("click", () => {
      if (heroVideo.paused) {
        heroVideo.play().catch(() => {});
        videoToggleBtn.textContent = "PAUSE";
        videoToggleBtn.setAttribute("aria-pressed", "false");
      } else {
        heroVideo.pause();
        videoToggleBtn.textContent = "PLAY";
        videoToggleBtn.setAttribute("aria-pressed", "true");
      }
    });
  }

  /* =========================================================
     3. 01 VERIFY: GUEST <-> KYC-VERIFIED
     ========================================================= */
  const verifyToggleBtn = document.getElementById("verifyToggleBtn");
  const verifyStatusText = document.getElementById("verifyStatusText");
  const verifyDesc = document.getElementById("verifyDesc");
  const slipVerifyLine = document.getElementById("slipVerifyLine");
  let isKycVerified = false;

  if (verifyToggleBtn && verifyStatusText && verifyDesc) {
    verifyToggleBtn.addEventListener("click", () => {
      isKycVerified = !isKycVerified;
      verifyToggleBtn.setAttribute("aria-pressed", String(isKycVerified));

      if (isKycVerified) {
        verifyStatusText.textContent = "KYC-VERIFIED USER (DEMO)";
        verifyDesc.textContent =
          "Simulated KYC-verified status active. Your Counter Slip carries your verified member label for SRCHN community context (counter payment still happens in person).";
        verifyToggleBtn.textContent = "SWITCH TO GUEST EXPLORER";
        if (slipVerifyLine) slipVerifyLine.textContent = "KYC-Verified User (Demo)";
      } else {
        verifyStatusText.textContent = "GUEST EXPLORER";
        verifyDesc.textContent =
          "Browse station guidance and cultural previews freely as a guest, or switch to KYC-verified status to simulate SRCHN member continuity across offline community events.";
        verifyToggleBtn.textContent = "SWITCH TO KYC-VERIFIED USER";
        if (slipVerifyLine) slipVerifyLine.textContent = "Guest Explorer";
      }

      markStepDone("verify");
    });
  }

  /* =========================================================
     4. 02 DISCOVER
     ========================================================= */
  document.querySelectorAll(".discovery-card .card-action").forEach((el) => {
    el.addEventListener("click", () => markStepDone("discover"));
  });

  /* =========================================================
     5. 03 VISIT: RIDE & PAY SELECTOR, MAP EMBED
     ========================================================= */
  const fareOptions = document.querySelectorAll(".fare-option[data-ride]");
  const rideDetailTitle = document.getElementById("rideDetailTitle");
  const rideDetailText = document.getElementById("rideDetailText");
  const rideDetailCtaWrap = document.getElementById("rideDetailCtaWrap");

  const rideContent = {
    contactless: {
      title: "USE CONTACTLESS — NO COUNTER VISIT NEEDED",
      text: "Touch your contactless bank card, Apple Pay, or Google Pay on the yellow reader at the Liverpool Street barriers when entering, and touch out with the same device at your destination. Daily fare capping applies automatically.",
      showBookCta: false
    },
    oyster: {
      title: "USE OYSTER CARD — NEW CARDS COME FROM UNDERGROUND MACHINES",
      text: "Choose an Oyster card if you prefer paying with cash, have a UK Railcard discount (ask Underground station staff to add it), or want a dedicated transit card. Buy a new card at a London Underground ticket machine. To top up at the ticket office, use Step 04 (BOOK) below to prepare a Counter Slip.",
      showBookCta: true
    },
    travelcard: {
      title: "USE PAPER TRAVELCARD — PREPARE A COUNTER SLIP BELOW",
      text: "Choose a paper Travelcard if you want a printed day pass or are combining travel with National Rail paper ticketing. Use Step 04 (BOOK) below to generate a clear Counter Slip to show or read out at the window.",
      showBookCta: true
    }
  };

  fareOptions.forEach((card) => {
    card.addEventListener("click", () => {
      const mode = card.getAttribute("data-ride");
      fareOptions.forEach((btn) => {
        const isSelected = btn === card;
        btn.classList.toggle("active", isSelected);
        btn.setAttribute("aria-selected", String(isSelected));
      });

      const info = rideContent[mode];
      if (info && rideDetailTitle && rideDetailText) {
        rideDetailTitle.textContent = info.title;
        rideDetailText.textContent = info.text;
        if (rideDetailCtaWrap) {
          rideDetailCtaWrap.hidden = !info.showBookCta;
        }
      }

      markStepDone("visit");
    });
  });

  const mapToggle = document.querySelector("[data-map-toggle]");
  const mapEmbed = document.getElementById("wayfindingMapEmbed");

  if (mapToggle && mapEmbed) {
    mapToggle.addEventListener("click", () => {
      const expanded = mapToggle.getAttribute("aria-expanded") === "true";
      mapToggle.setAttribute("aria-expanded", String(!expanded));
      mapToggle.textContent = expanded ? "SHOW EMBED" : "HIDE EMBED";
      mapEmbed.hidden = expanded;
    });
  }

  /* =========================================================
     6. 04 BOOK: COUNTER SLIP GENERATOR & COPY
     ========================================================= */
  const counterSlipForm = document.getElementById("counterSlipForm");
  const passTypeSelect = document.getElementById("passType");
  const destinationSelect = document.getElementById("destinationContext");
  const qtySelect = document.getElementById("passengerQty");
  const payMethodSelect = document.getElementById("counterPayMethod");

  const instrPayMethod = document.getElementById("instrPayMethod");
  const slipOrderLine = document.getElementById("slipOrderLine");
  const slipRouteLine = document.getElementById("slipRouteLine");
  const slipPayLine = document.getElementById("slipPayLine");
  const copySlipBtn = document.getElementById("copySlipBtn");
  const copyFeedback = document.getElementById("copyFeedback");

  const counterSteps = document.getElementById("counterSteps");
  const machineSteps = document.getElementById("machineSteps");
  const staffCounterCard = document.getElementById("staffCounterCard");

  function updateCounterSlip() {
    if (!passTypeSelect || !qtySelect || !payMethodSelect || !destinationSelect) return;

    const qty = Number(qtySelect.value) || 1;
    const item = passTypeSelect.value;
    const route = destinationSelect.value;
    const payMethod = payMethodSelect.value;

    if (slipOrderLine) slipOrderLine.textContent = `${qty}× ${item}`;
    if (slipRouteLine) slipRouteLine.textContent = route;
    if (slipPayLine) slipPayLine.textContent = payMethod;
    if (instrPayMethod) instrPayMethod.textContent = payMethod;

    // A new Oyster card comes from a machine, so swap the steps and hide the staff card
    const isNewCard = item.startsWith("New Oyster");
    if (counterSteps) counterSteps.hidden = isNewCard;
    if (machineSteps) machineSteps.hidden = !isNewCard;
    if (staffCounterCard) staffCounterCard.hidden = isNewCard;
  }

  [passTypeSelect, destinationSelect, qtySelect, payMethodSelect].forEach((el) => {
    if (el) el.addEventListener("change", updateCounterSlip);
  });

  if (counterSlipForm) {
    counterSlipForm.addEventListener("submit", (e) => {
      e.preventDefault();
      updateCounterSlip();
      markStepDone("book");
      if (copyFeedback) {
        copyFeedback.textContent = "SELECTION CONFIRMED";
        setTimeout(() => {
          if (copyFeedback.textContent === "SELECTION CONFIRMED") copyFeedback.textContent = "";
        }, 2000);
      }
    });
  }

  if (copySlipBtn) {
    copySlipBtn.addEventListener("click", async () => {
      markStepDone("book");

      const orderText = [
        "LONDON LIVERPOOL STREET (ELIZABETH LINE)",
        `REQUEST: ${slipOrderLine ? slipOrderLine.textContent : ""}`,
        `ROUTE CONTEXT: ${slipRouteLine ? slipRouteLine.textContent : ""}`,
        `PAY AT COUNTER BY: ${slipPayLine ? slipPayLine.textContent : ""}`,
        "NOTE: DEMO PROTOTYPE DATA — Pay directly at official station ticket counter."
      ].join("\n");

      try {
        await navigator.clipboard.writeText(orderText);
        if (copyFeedback) copyFeedback.textContent = "COPIED TO CLIPBOARD";
      } catch {
        if (copyFeedback) copyFeedback.textContent = "SELECT TEXT ABOVE TO COPY";
      }

      setTimeout(() => {
        if (copyFeedback) copyFeedback.textContent = "";
      }, 2500);
    });
  }

  updateCounterSlip();

  /* =========================================================
     7. 05 PAY: COUNTER STATUS TOGGLE
     ========================================================= */
  const markPaidBtn = document.getElementById("markPaidBtn");
  const payStatusText = document.getElementById("payStatusText");
  let markedPaidDemo = false;

  if (markPaidBtn && payStatusText) {
    markPaidBtn.addEventListener("click", () => {
      markedPaidDemo = !markedPaidDemo;
      markPaidBtn.setAttribute("aria-pressed", String(markedPaidDemo));

      if (markedPaidDemo) {
        payStatusText.textContent = "DEMO: MARKED PAID AT STATION";
        markPaidBtn.textContent = "RESET TO AWAITING PAYMENT";
      } else {
        payStatusText.textContent = "AWAITING PAYMENT AT LIVERPOOL STREET";
        markPaidBtn.textContent = "MARK AS PAID (DEMO)";
      }

      markStepDone("pay");
    });
  }

  /* =========================================================
     8. COMMUNITY MODAL
     ========================================================= */
  const communityModal = document.getElementById("communityModal");
  const openCommunityBtn = document.getElementById("openCommunityBtn");
  const closeCommunityBtn = document.getElementById("closeCommunityBtn");
  const communityTriggers = document.querySelectorAll("[data-open-community]");
  let lastFocusedTrigger = null;

  function openModal(triggerEl) {
    if (!communityModal) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    communityModal.hidden = false;
    if (closeCommunityBtn) closeCommunityBtn.focus();
  }

  function closeModal() {
    if (!communityModal) return;
    communityModal.hidden = true;
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  if (openCommunityBtn) {
    openCommunityBtn.addEventListener("click", () => openModal(openCommunityBtn));
  }

  communityTriggers.forEach((el) => {
    el.addEventListener("click", (e) => {
      if (el.tagName === "A") e.preventDefault();
      openModal(el);
    });
  });

  if (closeCommunityBtn) {
    closeCommunityBtn.addEventListener("click", closeModal);
  }

  if (communityModal) {
    communityModal.addEventListener("click", (e) => {
      if (e.target === communityModal) closeModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && communityModal && !communityModal.hidden) {
      closeModal();
    }
  });

  /* =========================================================
     9. RESET DEMO
     ========================================================= */
  const resetDemoBtn = document.getElementById("resetDemoBtn");

  if (resetDemoBtn) {
    resetDemoBtn.addEventListener("click", () => {
      // Reset 01. VERIFY
      if (isKycVerified && verifyToggleBtn) verifyToggleBtn.click();

      // Reset 03. VISIT back to Contactless
      const defaultRide = document.querySelector('.fare-option[data-ride="contactless"]');
      if (defaultRide) defaultRide.click();

      // Close the map embed if it is open
      if (mapToggle && mapEmbed && !mapEmbed.hidden) mapToggle.click();

      // Reset 04. BOOK form
      if (counterSlipForm) {
        counterSlipForm.reset();
        updateCounterSlip();
      }

      // Reset 05. PAY
      if (markedPaidDemo && markPaidBtn) markPaidBtn.click();

      // Clear progress last, because the clicks above mark steps as done
      completedSteps.clear();
      updateProgressUI();

      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
});