/**
 * _sidebar.js — Shared navigation for Smart Warehouse UI
 * Tự động inject sidebar + đánh dấu trang active
 */
(function () {
  const NAV = [
    { href: '12_dashboard.html', icon: '⊞', label: 'Trung tâm điều hành' },

    { section: '▪ Kho hàng' },
    { href: '02_warehouse_overview.html', icon: '◈', label: 'Tổng quan hàng hóa' },
    { href: '02_location_items.html',     icon: '⊕', label: 'Hàng theo vị trí', sub: true },
    { href: '02_locations.html',          icon: '⊟', label: 'Cấu trúc vị trí',  sub: true },
    { href: '06_transfer.html',           icon: '⇄', label: 'Chuyển vị trí',    sub: true },

    { section: '▪ Giao dịch' },
    { href: '04_import_web.html',      icon: '↓', label: 'Nhập kho (PC)' },
    { href: '04_import_pda.html',      icon: '↓', label: 'PDA Nhập kho',  sub: true },
    { href: '05_export_web.html',      icon: '↑', label: 'Xuất kho (PC)' },
    { href: '05_export_pda.html',      icon: '↑', label: 'PDA Xuất kho',  sub: true },
    { href: '09_inventory_check.html', icon: '⊛', label: 'Kiểm kê PDA' },

    { section: '▪ Báo cáo' },
    { href: '13_reports.html',   icon: '≡', label: 'Báo cáo tổng hợp' },
    { href: '08_audit_log.html', icon: '⌖', label: 'Nhật ký hoạt động' },

    { section: '▪ Quản trị' },
    { href: '00_catalog_standards.html',  icon: '◫', label: 'Mã chuẩn (A06)' },
    { href: '00_catalog_extensions.html', icon: '◧', label: 'Mã mở rộng (A07)' },
    { href: '14_sensors.html', icon: '⊙', label: 'Cảm biến' },
    { href: '10_users.html',   icon: '⬡', label: 'Người dùng' },
  ];


  // Lấy tên file hiện tại
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';

  function buildSidebar() {
    let html = `
    <div class="sidebar-logo">🏭 <span>Smart</span>WH</div>
    <nav class="sidebar-nav">`;

    NAV.forEach(item => {
      if (item.section) {
        html += `<div class="nav-section">${item.section}</div>`;
        return;
      }
      const isActive = item.href === currentFile;
      const indent = item.sub ? 'padding-left:24px;' : '';
      html += `<a class="nav-item${isActive ? ' active' : ''}" href="${item.href}" style="${indent}">
        <span>${item.icon}</span>${item.label}
      </a>`;
    });

    html += `</nav>`;

    // User info footer
    html += `
    <div style="padding:12px 16px;border-top:1px solid var(--border)">
      <div style="display:flex;align-items:center;gap:8px">
        <div style="width:30px;height:30px;background:var(--primary-dim);border-radius:50%;
          display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:var(--primary)">MGR</div>
        <div>
          <div style="font-size:12px;font-weight:600">Nguyễn Văn A</div>
          <div style="font-size:10px;color:var(--text-muted)">Manager</div>
        </div>
        <div style="margin-left:auto">
          <button onclick="window.location.href='10_login.html'" title="Đăng xuất"
            style="background:none;border:none;cursor:pointer;color:var(--text-dim);font-size:14px">⏻</button>
        </div>
      </div>
    </div>`;

    return html;
  }

  function buildThemeToggle() {
    return `
    <label class="sw-theme-toggle" onclick="window.SWTheme.toggle()" title="Chuyển dark/light">
      <span id="sw-theme-label">🌙</span>
      <div class="sw-toggle-track">
        <div class="sw-toggle-thumb" id="sw-toggle-thumb">☀️</div>
      </div>
    </label>`;
  }

  function injectCSS() {
    const style = document.createElement('style');
    style.textContent = `
      .sw-theme-toggle {
        display:flex;align-items:center;gap:6px;cursor:pointer;
        font-size:12px;color:var(--text-muted);user-select:none;
      }
      .sw-toggle-track {
        width:38px;height:20px;background:var(--bg-card-2);
        border:1px solid var(--border);border-radius:99px;position:relative;transition:background 0.3s;
      }
      .sw-toggle-thumb {
        position:absolute;top:2px;left:2px;width:14px;height:14px;
        border-radius:50%;background:var(--primary);
        font-size:8px;display:flex;align-items:center;justify-content:center;
        transition:transform 0.3s;
      }
      [data-theme="dark"] .sw-toggle-track { background:var(--primary); }
      [data-theme="dark"] .sw-toggle-thumb { transform:translateX(18px); }
      [data-theme="dark"] #sw-theme-label::before { content:"☀️"; }
      #sw-theme-label { font-size:14px; }
    `;
    document.head.appendChild(style);
  }

  // Theme manager
  window.SWTheme = {
    toggle() {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const next = isDark ? '' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('sw-theme', next);
      this._updateLabel(next);
    },
    init() {
      const saved = localStorage.getItem('sw-theme') || '';
      document.documentElement.setAttribute('data-theme', saved);
      this._updateLabel(saved);
    },
    _updateLabel(theme) {
      const lbl = document.getElementById('sw-theme-label');
      if (lbl) lbl.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
  };

  // Inject vào DOM khi ready
  function init() {
    // Inject sidebar
    const mountPoint = document.getElementById('sw-sidebar');
    if (mountPoint) {
      mountPoint.innerHTML = buildSidebar();
    }

    // Inject theme toggle vào tất cả .sw-theme-mount
    document.querySelectorAll('.sw-theme-mount').forEach(el => {
      el.innerHTML = buildThemeToggle();
    });

    // Inject CSS helper
    injectCSS();

    // Init theme từ localStorage
    SWTheme.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
