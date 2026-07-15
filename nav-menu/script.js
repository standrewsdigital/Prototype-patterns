document.addEventListener('DOMContentLoaded', () => {
  const openMenuBtn = document.getElementById('open-menu-btn');
  const closeMenuBtn = document.getElementById('close-menu-btn');
  const navOverlay = document.getElementById('nav-overlay');
  const menuContent = document.getElementById('menu-content');
  
  let menuData = null;

  // Load menu data
  fetch('menu.json')
    .then(response => response.json())
    .then(data => {
      menuData = data;
      renderMainMenu();
    })
    .catch(error => console.error('Error loading menu data:', error));

  openMenuBtn.addEventListener('click', () => {
    navOverlay.classList.remove('hidden');
  });

  closeMenuBtn.addEventListener('click', () => {
    navOverlay.classList.add('hidden');
    // Optional: reset to main menu when closed
    setTimeout(() => {
      if (menuData) renderMainMenu();
    }, 300);
  });

  function renderMainMenu(animateDirection) {
    if (!menuData) return;
    
    let html = `<ul class="menu-list">`;
    
    // Main links
    menuData.main.links.forEach(link => {
      html += `
        <li class="menu-item" ${link.hasSubMenu ? `data-submenu="${link.subMenuId}"` : ''}>
          <span>${link.label}</span>
          ${link.hasSubMenu ? `<img src="Right arrow.svg" alt="Open" class="arrow-icon">` : ''}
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
        <img src="Left arrow.svg" alt="Back" class="arrow-icon" style="margin-left: 0; margin-right: 8px;">
        Go back
      </button>
      <h2 class="sub-menu-title">${subMenu.title}</h2>
      <ul class="menu-list">
    `;
    
    subMenu.links.forEach(link => {
      html += `
        <li class="menu-item">
          <span>${link.label}</span>
          ${link.hasSubMenu ? `<img src="Right arrow.svg" alt="Open" class="arrow-icon">` : ''}
        </li>
      `;
    });
    
    html += `</ul>`;
    html += `<div class="divider-thick" style="border-bottom: 1px solid var(--border-color); margin: 0;"></div>`;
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
