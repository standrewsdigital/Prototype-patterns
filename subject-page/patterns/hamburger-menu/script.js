// Navigation Menu Logic
document.addEventListener('DOMContentLoaded', () => {
  const openMenuBtn = document.getElementById('open-menu-btn');
  const closeMenuBtn = document.getElementById('close-menu-btn');
  const navOverlay = document.getElementById('nav-overlay');
  const menuContent = document.getElementById('menu-content');
  
  if (!openMenuBtn || !closeMenuBtn || !navOverlay || !menuContent) return;

  let menuData = null;

  // Load menu data
  const scriptTag = document.currentScript || document.querySelector('script[src*="hamburger-menu/script.js"]');
  const menuPath = scriptTag ? scriptTag.getAttribute('data-menu-path') : '../assets/data/menu.json';
  fetch(menuPath)
    .then(response => response.json())
    .then(data => {
      menuData = data;
      renderMainMenu();
    })
    .catch(error => console.error('Error loading menu data:', error));

  openMenuBtn.addEventListener('click', () => {
    navOverlay.showModal();
    document.body.style.overflow = "hidden";
    openMenuBtn.setAttribute('aria-expanded', 'true');
    const mainContent = document.querySelector('main.container');
    if (mainContent) mainContent.setAttribute('aria-hidden', 'true');
  });

  function closeMenuAnimated() {
    navOverlay.classList.add('is-closing');
    
    const onEnd = (e) => {
      if (e.target === navOverlay) {
        navOverlay.removeEventListener('animationend', onEnd);
        navOverlay.removeEventListener('transitionend', onEnd);
        navOverlay.classList.remove('is-closing');
        navOverlay.close();
      document.body.style.overflow = "";
      }
    };
    
    navOverlay.addEventListener('animationend', onEnd);
    navOverlay.addEventListener('transitionend', onEnd);

    // Fallback timeout just in case
    setTimeout(() => {
      if (navOverlay.classList.contains('is-closing')) {
        navOverlay.classList.remove('is-closing');
        navOverlay.close();
      document.body.style.overflow = "";
      }
    }, 450);
  }

  closeMenuBtn.addEventListener('click', closeMenuAnimated);

  // Sync state when the dialog closes (via button, Escape key, or light dismiss)
  navOverlay.addEventListener('close', () => {
    openMenuBtn.setAttribute('aria-expanded', 'false');
    const mainContent = document.querySelector('main.container');
    if (mainContent) mainContent.removeAttribute('aria-hidden');
    
    // Optional: reset to main menu when closed
    setTimeout(() => {
      if (menuData) renderMainMenu();
    }, 400); // Wait for CSS transition
    
    // Only focus the open button if we're not clicking somewhere else on the page
    if (document.activeElement === document.body) {
      openMenuBtn.focus();
    }
  });

  // Handle escape key specifically so it doesn't snap
  navOverlay.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeMenuAnimated();
  });

  // Fallback for light dismiss if closedby attribute is not supported
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    navOverlay.addEventListener('click', (event) => {
      if (event.target !== navOverlay) return;
      
      const rect = navOverlay.getBoundingClientRect();
      const isDialogContent = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );

      if (!isDialogContent) {
        closeMenuAnimated();
      }
    });
  }

  function renderMainMenu(animateDirection) {
    if (!menuData) return;
    
    let html = `<ul class="menu-list">`;
    
    // Main links
    menuData.main.links.forEach(link => {
      html += `
        <li class="menu-item" ${link.hasSubMenu ? `data-submenu="${link.subMenuId}"` : ''}>
          <span>${link.label}</span>
          ${link.hasSubMenu ? `<img src="../assets/images/chevron-right.svg" alt="Open" class="arrow-icon">` : ''}
        </li>
      `;
    });
    
    html += `</ul>`;
    html += `<div class="divider-thick"></div>`;
    html += `<ul class="menu-list">`;
    
    // Secondary links
    menuData.main.secondaryLinks.forEach(link => {
      html += `
        <li class="menu-item secondary">
          <span>${link.label}</span>
        </li>
      `;
    });
    
    html += `</ul>`;
    
    menuContent.innerHTML = html;
    
    if (animateDirection === 'back') {
      menuContent.classList.remove('slide-in-right');
      menuContent.classList.add('slide-in-left');
      menuContent.style.animation = 'none';
      menuContent.offsetHeight; /* trigger reflow */
      menuContent.style.animation = null;
    } else {
      menuContent.classList.remove('slide-in-left', 'slide-in-right');
    }
    
    attachMenuListeners();
  }

  function renderSubMenu(subMenuId) {
    if (!menuData || !menuData.subMenus[subMenuId]) return;
    const subMenu = menuData.subMenus[subMenuId];
    
    let html = `
      <button class="back-btn" id="back-btn">
        <img src="../assets/images/chevron-left.svg" alt="Back" class="arrow-icon" style="margin-left: 0; margin-right: 8px;">
        Go back
      </button>
      <h2 class="sub-menu-title">${subMenu.title}</h2>
      <ul class="menu-list">
    `;
    
    subMenu.links.forEach(link => {
      html += `
        <li class="menu-item">
          <span>${link.label}</span>
          ${link.hasSubMenu ? `<img src="../assets/images/chevron-right.svg" alt="Open" class="arrow-icon">` : ''}
        </li>
      `;
    });
    
    html += `</ul>`;
    html += `<div class="divider-thick" style="border-bottom: 1px solid var(--nav-border-color); margin: 0;"></div>`;
    html += `<ul class="menu-list">`;
    
    if (subMenu.secondaryLinks) {
      subMenu.secondaryLinks.forEach(link => {
        html += `
          <li class="menu-item secondary">
            <span>${link.label}</span>
          </li>
        `;
      });
    }
    
    html += `</ul>`;
    
    menuContent.innerHTML = html;
    
    menuContent.classList.remove('slide-in-left');
    menuContent.classList.add('slide-in-right');
    menuContent.style.animation = 'none';
    menuContent.offsetHeight; /* trigger reflow */
    menuContent.style.animation = null;
    
    document.getElementById('back-btn').addEventListener('click', () => {
      renderMainMenu('back');
    });
  }

  function attachMenuListeners() {
    const items = menuContent.querySelectorAll('.menu-item[data-submenu]');
    items.forEach(item => {
      item.addEventListener('click', (e) => {
        const subMenuId = e.currentTarget.getAttribute('data-submenu');
        renderSubMenu(subMenuId);
      });
    });
  }
});
