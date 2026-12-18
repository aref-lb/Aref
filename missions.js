// GTA-Style Compact Sequential Missions (Starts at 0% Affection)
(function () {
  const MISSIONS = [
    {
      id: 'restaurant',
      stepLabel: 'M1',
      title: 'Dinner at Restaurant',
      targetDoorId: 'restaurant',
      doorPos: { x: 12.3, z: 12.0 },
      icon: '🍽️',
      affectionGain: 15,
      loveNote: 'Dinner Together +15% Love',
      checkDone: () => (window.MemoryState?.specialMoments || []).some(
        (s) => s.place === 'Paris Restaurant' || s.place === 'Bistro Étoile'
      )
    },
    {
      id: 'coffee',
      stepLabel: 'M2',
      title: 'Paris Coffee Shop',
      targetDoorId: 'cafe',
      doorPos: { x: -12.3, z: 12.0 },
      icon: '☕',
      affectionGain: 15,
      loveNote: 'Coffee Date +15% Love',
      checkDone: () => (window.MemoryState?.coffeeMoments?.length || 0) > 0
    },
    {
      id: 'flowers',
      stepLabel: 'M3',
      title: 'Buy Flowers for Madi',
      targetDoorId: 'flowers',
      doorPos: { x: -7.5, z: -12.5 },
      icon: '💐',
      affectionGain: 15,
      loveNote: 'Bouquet for Madi +15% Love',
      checkDone: () => (window.MemoryState?.specialMoments || []).some((s) => s.id === 'bought_flowers')
    },
    {
      id: 'park',
      stepLabel: 'M4',
      title: 'Park Swing (Jhula) & Slide',
      targetDoorId: 'park',
      doorPos: { x: 8.5, z: -32.0 },
      icon: '🛝',
      affectionGain: 20,
      loveNote: 'Park Swing & Slide +20% Love',
      checkDone: () => (window.MemoryState?.specialMoments || []).some((s) => s.id === 'park_swing_slide')
    },
    {
      id: 'concert',
      stepLabel: 'M5',
      title: 'Karan Aujla Concert',
      targetDoorId: 'concert',
      doorPos: { x: 12.3, z: -20.0 },
      icon: '🎤',
      affectionGain: 15,
      loveNote: 'Concert Night +15% Love',
      checkDone: () => (window.MemoryState?.concertMemories?.length || 0) > 0
    },
    {
      id: 'proposal',
      stepLabel: 'Final',
      title: 'Under the Stars',
      targetDoorId: 'starlit',
      doorPos: { x: 0.0, z: -37.0 },
      icon: '💍',
      affectionGain: 20,
      loveNote: '100% Love — Forever!',
      checkDone: () => (window.MemoryState?.specialMoments || []).some(
        (s) => s.id === 'final_earrings_accepted' || s.id === 'final_earrings_shared_day'
      )
    }
  ];

  function injectUI() {
    if (document.getElementById('p3-mission-styles')) return;
    const style = document.createElement('style');
    style.id = 'p3-mission-styles';
    style.textContent = `
      #p3-mission-card {
        position: fixed; top: 48px; left: 10px; z-index: 21; display: none;
        width: min(46vw, 168px); padding: 5px 8px; border-radius: 10px;
        background: rgba(16, 12, 24, 0.78); border: 1px solid rgba(255, 214, 152, 0.45);
        -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); color: #fff5ea;
        box-shadow: 0 4px 14px rgba(0,0,0,0.35);
      }
      #p3-mission-card.show { display: block; }
      #p3-m-kicker {
        font-family: system-ui, sans-serif; font-size: 0.6rem; font-weight: 700;
        text-transform: uppercase; letter-spacing: 0.06em; color: #ffd98f;
        display: flex; justify-content: space-between; margin-bottom: 1px;
      }
      #p3-m-title {
        font-family: system-ui, sans-serif; font-size: 0.66rem; font-weight: 700;
        color: #ffeaf3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        margin-bottom: 4px;
      }
      .aff-top {
        display: flex; justify-content: space-between; align-items: center;
        font-family: system-ui, sans-serif; font-size: 0.58rem; font-weight: 700;
        color: #ffb8d6; margin-bottom: 2px;
      }
      .aff-track { height: 5px; border-radius: 999px; background: rgba(255,255,255,0.14); overflow: hidden; }
      .aff-fill {
        height: 100%; width: 0%; border-radius: 999px;
        background: linear-gradient(90deg, #ff7eb3, #ff4d8d, #ffd166);
        transition: width 0.55s cubic-bezier(.22,1,.36,1);
      }

      #p3-aff-pop {
        position: fixed; top: 34%; left: 50%; transform: translate(-50%, -50%) scale(0.85);
        z-index: 66; pointer-events: none; opacity: 0;
        padding: 12px 24px; border-radius: 12px;
        background: rgba(14, 10, 22, 0.92);
        border: 2px solid #ffd166; color: #ffd166;
        font-family: 'Georgia', serif; font-size: 1.05rem; font-weight: 800;
        letter-spacing: 0.08em; text-transform: uppercase;
        box-shadow: 0 12px 34px rgba(0, 0, 0, 0.65);
        transition: opacity 0.35s ease, transform 0.35s ease;
        text-align: center; max-width: 88vw;
      }
      #p3-aff-pop .sub {
        display: block; font-family: system-ui, sans-serif; font-size: 0.76rem;
        font-weight: 600; color: #ffeaf3; letter-spacing: 0.02em; text-transform: none; margin-top: 3px;
      }
      #p3-aff-pop.show { opacity: 1; transform: translate(-50%, -56%) scale(1); }
    `;
    document.head.appendChild(style);

    const card = document.createElement('div');
    card.id = 'p3-mission-card';
    card.innerHTML = `
      <div id="p3-m-kicker"><span id="p3-m-step">M1/${MISSIONS.length}</span><span id="p3-m-dist"></span></div>
      <div id="p3-m-title"></div>
      <div class="aff-top"><span>❤️ Love</span><span id="p3-aff-pct">0%</span></div>
      <div class="aff-track"><div class="aff-fill" id="p3-aff-fill"></div></div>
    `;
    document.body.appendChild(card);

    const pop = document.createElement('div');
    pop.id = 'p3-aff-pop';
    document.body.appendChild(pop);
  }

  let popTimer = null;
  function showMissionPassed(subText) {
    const el = document.getElementById('p3-aff-pop');
    if (!el) return;
    el.innerHTML = `MISSION PASSED!<span class="sub">${subText}</span>`;
    el.classList.add('show');
    clearTimeout(popTimer);
    popTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function init(THREE, parisGroup) {
    injectUI();
    const card = document.getElementById('p3-mission-card');
    const stepEl = document.getElementById('p3-m-step');
    const distEl = document.getElementById('p3-m-dist');
    const titleEl = document.getElementById('p3-m-title');
    const affPctEl = document.getElementById('p3-aff-pct');
    const affFillEl = document.getElementById('p3-aff-fill');

    const dinnerArrow = new THREE.Group();
    const arrowMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.9 });
    const aShaft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.55), arrowMat);
    aShaft.position.z = -0.1;
    const aHead = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.44, 4), arrowMat);
    aHead.rotation.x = Math.PI / 2; aHead.position.z = 0.34;
    dinnerArrow.add(aShaft, aHead);
    dinnerArrow.visible = false;
    parisGroup.add(dinnerArrow);

    let currentIdx = 0;
    let allDone = false;
    let checkTimer = 0;
    let completedIds = new Set();

    const AFF_KEY = 'arif_madiha_peak_affection_v1';
    let storedPeakAffection = 0;
    try {
      storedPeakAffection = Math.max(0, Math.min(100, parseInt(localStorage.getItem(AFF_KEY) || '0', 10) || 0));
    } catch (e) {}

    function calcAffection() {
      let total = 0;
      MISSIONS.forEach((m) => { if (m.checkDone()) total += m.affectionGain; });
      const combined = Math.min(100, Math.max(storedPeakAffection, total));
      storedPeakAffection = combined;
      try { localStorage.setItem(AFF_KEY, String(combined)); } catch (e) {}
      return combined;
    }

    function startNewRunKeepAffection() {
      const preservedAff = calcAffection();
      storedPeakAffection = preservedAff;
      try { localStorage.setItem(AFF_KEY, String(preservedAff)); } catch (e) {}
      if (window.MemoryState) {
        window.MemoryState.donuts = [];
        window.MemoryState.stationery = [];
        window.MemoryState.coffeeMoments = [];
        window.MemoryState.concertMemories = [];
        window.MemoryState.specialMoments = [];
        try { localStorage.setItem('arif_madiha_paris_memories_v2', JSON.stringify(window.MemoryState)); } catch (e) {}
      }
      completedIds.clear();
      allDone = false;
      currentIdx = 0;
      syncCard();
      showMissionPassed(`New Run Started • Affection Kept at ${preservedAff}%`);
    }

    function syncCard() {
      const aff = calcAffection();
      window.AffectionScore = aff;
      affPctEl.textContent = `${aff}%`;
      affFillEl.style.width = `${aff}%`;

      if (allDone) {
        stepEl.textContent = 'COMPLETE';
        distEl.textContent = '💍';
        titleEl.textContent = 'Forever in Paris';
        return;
      }
      const m = MISSIONS[currentIdx];
      stepEl.textContent = `${m.stepLabel} (${currentIdx + 1}/${MISSIONS.length})`;
      titleEl.textContent = `${m.icon} ${m.title}`;
    }

    function advanceCompleted(silentInit = false) {
      let newlyCompleted = null;
      MISSIONS.forEach((m) => {
        if (m.checkDone() && !completedIds.has(m.id)) {
          completedIds.add(m.id);
          newlyCompleted = m;
        }
      });

      const firstUndone = MISSIONS.findIndex((m) => !m.checkDone());
      if (firstUndone === -1) {
        allDone = true;
        currentIdx = MISSIONS.length - 1;
      } else {
        allDone = false;
        currentIdx = firstUndone;
      }

      syncCard();

      if (!silentInit && newlyCompleted) {
        showMissionPassed(newlyCompleted.loveNote);
      }
    }

    function show() {
      advanceCompleted(true);
      card.classList.add('show');
    }

    function update(dt, elapsed, madihaPos, activeInterior) {
      if (!card.classList.contains('show')) return;
      checkTimer += dt;
      if (checkTimer > 0.5) {
        checkTimer = 0;
        advanceCompleted(false);
      }
      if (allDone || activeInterior) {
        dinnerArrow.visible = false;
        if (activeInterior) distEl.textContent = 'Inside';
        return;
      }
      const m = MISSIONS[currentIdx];
      if (!m || !m.doorPos) {
        distEl.textContent = '';
        return;
      }
      const dx = m.doorPos.x - madihaPos.x;
      const dz = m.doorPos.z - madihaPos.z;
      const dist = Math.hypot(dx, dz);
      distEl.textContent = `${Math.round(dist)}m`;
      if (dist > 2.8) {
        dinnerArrow.visible = true;
        dinnerArrow.position.set(madihaPos.x + (dx / dist) * 1.5, 0.16, madihaPos.z + (dz / dist) * 1.5);
        dinnerArrow.rotation.y = Math.atan2(dx, dz);
      } else {
        dinnerArrow.visible = false;
      }
    }

    return { show, update, getAffection: calcAffection, startNewRunKeepAffection };
  }

  window.MissionSystem = { init };
})();
