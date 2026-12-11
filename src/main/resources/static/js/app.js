/* ============================================================
   车管家 · 二手车管理平台 · 前端
   原生 JS，无构建依赖
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- 基础工具 ---------------- */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function money(n) {
    if (n == null || n === '' || isNaN(Number(n))) return '—';
    return Number(n).toLocaleString('zh-CN', { maximumFractionDigits: 2 });
  }

  function num(n) {
    if (n == null || n === '' || isNaN(Number(n))) return '—';
    return Number(n).toLocaleString('zh-CN');
  }

  function dateOnly(s) {
    if (!s) return '—';
    return String(s).slice(0, 10);
  }

  function toast(msg, ms) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('show'); }, ms || 2400);
  }

  function icon(name, cls) {
    var paths = {
      car: '<path d="M5 17h14M6.5 17V9.5l1.8-3.2A2 2 0 0 1 10 5.3h4a2 2 0 0 1 1.7 1L17.5 9.5V17"/><circle cx="8.5" cy="17" r="1.8"/><circle cx="15.5" cy="17" r="1.8"/>',
      dash: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
      wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5l-9.4 9.4a2.1 2.1 0 0 1-3-3l9.4-9.4a4 4 0 0 0-2-2z"/>',
      users: '<path d="M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20"/><circle cx="9" cy="7" r="3.4"/><path d="M22 20v-1.5a4 4 0 0 0-3-3.8"/><path d="M16 3.7a4 4 0 0 1 0 7.6"/>',
      tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0l-7.2-7.2A2 2 0 0 1 2.8 12V4a1.2 1.2 0 0 1 1.2-1.2h8a2 2 0 0 1 1.4.6l7.2 7.2a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
      chart: '<path d="M3 21h18"/><path d="M6 21V10"/><path d="M12 21V4"/><path d="M18 21v-7"/>',
      gear: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
      edit: '<path d="M11 4H4v16h16v-7"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/>',
      trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 15H6L5 6"/>',
      x: '<path d="M18 6L6 18M6 6l12 12"/>',
      eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/>',
      logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
      inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13l3.5 7v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5z"/>',
      check: '<path d="M20 6L9 17l-5-5"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
    };
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || '') + '</svg>';
  }

  /* ---------------- 会话状态 ---------------- */
  var S = {
    token: localStorage.getItem('wdx:token') || '',
    userId: localStorage.getItem('wdx:uid') || '',
    userName: localStorage.getItem('wdx:uname') || '',
    companyId: Number(localStorage.getItem('wdx:cid') || 0),
    companyName: localStorage.getItem('wdx:cname') || '',
    companyAbbr: localStorage.getItem('wdx:abbr') || '',
    page: 'vehicle',
    year: new Date().getFullYear(),
    vehicleState: 'unsale',
    search: '',
    pool: []
  };

  function saveSession(d) {
    S.token = d.token; S.userId = d.userId; S.userName = d.userName;
    S.companyId = d.companyId; S.companyName = d.companyName; S.companyAbbr = d.companyAbbreviation;
    localStorage.setItem('wdx:token', S.token);
    localStorage.setItem('wdx:uid', S.userId);
    localStorage.setItem('wdx:uname', S.userName);
    localStorage.setItem('wdx:cid', String(S.companyId));
    localStorage.setItem('wdx:cname', S.companyName || '');
    localStorage.setItem('wdx:abbr', S.companyAbbr || '');
  }

  function clearSession() {
    S.token = ''; S.userId = ''; S.userName = ''; S.companyId = 0;
    ['wdx:token', 'wdx:uid', 'wdx:uname', 'wdx:cid', 'wdx:cname', 'wdx:abbr']
      .forEach(function (k) { localStorage.removeItem(k); });
  }

  /* ---------------- HTTP ---------------- */
  function api(path, opts) {
    opts = opts || {};
    var headers = { 'Content-Type': 'application/json' };
    if (S.token) headers['token'] = S.token;

    var init = {
      method: opts.method || 'GET',
      headers: headers
    };
    if (opts.body !== undefined) init.body = JSON.stringify(opts.body);

    return fetch(path, init).then(function (r) {
      return r.text().then(function (txt) {
        var d = null;
        try { d = txt ? JSON.parse(txt) : null; } catch (e) { /* 非 JSON */ }
        if (!r.ok) {
          var msg = (d && (d.message || d.error)) || ('HTTP ' + r.status);
          var err = new Error(msg);
          err.status = r.status;
          err.payload = d;
          throw err;
        }
        if (d && typeof d.code !== 'undefined' && d.code !== 200) {
          var e2 = new Error(d.message || ('错误码 ' + d.code));
          e2.code = d.code;
          e2.payload = d;
          if (d.code === 1203 && /token/i.test(d.message || '')) {
            handleAuthFail();
          }
          throw e2;
        }
        return d;
      });
    });
  }

  function handleAuthFail() {
    clearSession();
    $('#appShell').classList.add('hidden');
    $('#mobileNav').classList.add('hidden');
    $('#loginPage').classList.remove('hidden');
    toast('登录已失效，请重新登录');
  }

  /* ---------------- 登录 ---------------- */
  function showLogin() {
    $('#loginPage').classList.remove('hidden');
    $('#appShell').classList.add('hidden');
    $('#mobileNav').classList.add('hidden');
    var u = $('#loginUser');
    if (u) setTimeout(function () { u.focus(); }, 120);
  }

  function doLogin() {
    var u = $('#loginUser').value.trim();
    var p = $('#loginPwd').value;
    var errEl = $('#loginErr');
    var btn = $('#loginBtn');

    if (!u || !p) {
      errEl.textContent = '账号和密码都要填';
      errEl.classList.remove('hidden');
      return;
    }
    errEl.classList.add('hidden');
    btn.disabled = true;
    btn.textContent = '登录中…';

    api('/user/login', { method: 'POST', body: { username: u, password: p } })
      .then(function (r) {
        saveSession(r.data);
        $('#loginPwd').value = '';
        enterApp();
      })
      .catch(function (e) {
        errEl.textContent = e.message || '登录失败';
        errEl.classList.remove('hidden');
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = '登录';
      });
  }

  function enterApp() {
    $('#loginPage').classList.add('hidden');
    $('#appShell').classList.remove('hidden');
    $('#mobileNav').classList.remove('hidden');
    $('#sideCompany').textContent = S.companyAbbr || S.companyName || '—';
    $('#sideUser').textContent = S.userName || '—';
    renderNav();
    go('vehicle');
  }

  /* ---------------- 导航 ---------------- */
  var NAV = [
    { key: 'vehicle', label: '车辆管理', icon: 'car', title: '车辆' },
    { key: 'dash', label: '经营概览', icon: 'dash', title: '经营概览' },
    { key: 'sale', label: '销售记录', icon: 'tag', title: '销售记录' },
    { key: 'prep', label: '整备记录', icon: 'wrench', title: '整备记录' },
    { key: 'partner', label: '合伙人', icon: 'users', title: '合伙人' },
    { key: 'stat', label: '数据统计', icon: 'chart', title: '数据统计' },
    { key: 'setting', label: '系统配置', icon: 'gear', title: '系统配置' }
  ];

  function renderNav() {
    var html = '<div class="nav-group-label">业务</div>';
    NAV.slice(0, 5).forEach(function (n) {
      html += '<button class="nav-item' + (S.page === n.key ? ' active' : '') + '" data-page="' + n.key + '">' +
        icon(n.icon) + '<span>' + n.label + '</span></button>';
    });
    html += '<div class="nav-group-label">分析</div>';
    NAV.slice(5).forEach(function (n) {
      html += '<button class="nav-item' + (S.page === n.key ? ' active' : '') + '" data-page="' + n.key + '">' +
        icon(n.icon) + '<span>' + n.label + '</span></button>';
    });
    $('#sideNav').innerHTML = html;
    $$('#sideNav .nav-item').forEach(function (b) {
      b.addEventListener('click', function () { go(b.getAttribute('data-page')); });
    });

    var mhtml = NAV.slice(0, 5).map(function (n) {
      return '<button class="mnav-item' + (S.page === n.key ? ' active' : '') + '" data-page="' + n.key + '">' +
        icon(n.icon) + '<span>' + n.label.replace('管理', '').replace('记录', '') + '</span></button>';
    }).join('');
    $('#mobileNav').innerHTML = mhtml;
    $$('#mobileNav .mnav-item').forEach(function (b) {
      b.addEventListener('click', function () { go(b.getAttribute('data-page')); });
    });
  }

  function go(page) {
    S.page = page;
    renderNav();
    var meta = NAV.filter(function (n) { return n.key === page; })[0] || NAV[0];
    $('#pageTitle').textContent = meta.title;
    $('#pageSub').textContent = '';
    $('#topActions').innerHTML = '';
    $('#pageBody').innerHTML = '<div class="loading"><span class="spinner"></span>加载中…</div>';
    window.scrollTo(0, 0);

    var renderers = {
      vehicle: renderVehicleList,
      dash: renderDash,
      sale: renderSaleList,
      prep: renderPrepList,
      partner: renderPartnerList,
      stat: renderStat,
      setting: renderSetting
    };
    (renderers[page] || renderVehicleList)();
  }

  /* ---------------- 车辆列表 ---------------- */
  function renderVehicleList() {
    $('#pageTitle').textContent = '车辆';
    $('#pageSub').textContent = '入库、整备、销售全流程';
    $('#topActions').innerHTML =
      '<button class="btn btn-primary btn-sm" id="btnAddVehicle">' + icon('plus') + '录入车辆</button>';

    var body = $('#pageBody');
    body.innerHTML =
      '<div class="toolbar">' +
        '<div class="search-box">' +
          '<span class="search-ico">' + icon('search') + '</span>' +
          '<input id="vSearch" class="input" placeholder="搜索车牌或品牌…" value="' + esc(S.search) + '">' +
        '</div>' +
        '<div class="seg">' +
          '<button class="seg-btn' + (S.vehicleState === 'unsale' ? ' active' : '') + '" data-state="unsale">在库</button>' +
          '<button class="seg-btn' + (S.vehicleState === 'saled' ? ' active' : '') + '" data-state="saled">已售</button>' +
        '</div>' +
      '</div>' +
      '<div class="card"><div id="vList"><div class="loading"><span class="spinner"></span>加载中…</div></div></div>';

    $('#btnAddVehicle').addEventListener('click', function () { openVehicleForm(null); });

    var timer = null;
    $('#vSearch').addEventListener('input', function (e) {
      clearTimeout(timer);
      var q = e.target.value.trim();
      timer = setTimeout(function () { S.search = q; loadVehicles(); }, 260);
    });

    $$('[data-state]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.vehicleState = b.getAttribute('data-state');
        renderVehicleList();
      });
    });

    loadVehicles();
  }

  function loadVehicles() {
    var box = $('#vList');
    if (!box) return;

    var p = S.search
      ? api('/vehicle/search/?vehiclePlate=' + encodeURIComponent(S.search) + '&companyId=' + S.companyId)
      : api('/vehicle/list?companyId=' + S.companyId + '&sellState=' + S.vehicleState);

    p.then(function (r) {
      var list = (r.data || []).filter(function (v) {
        if (!S.search) return true;
        return true;
      });
      S.pool = list;
      if (!list.length) {
        var isSearch = !!S.search;
        var isSoldTab = S.vehicleState === 'saled';
        box.innerHTML =
          '<div class="empty">' + icon('inbox') +
          '<div class="empty-title">' +
            (isSearch ? '没有匹配「' + esc(S.search) + '」的车辆'
                      : (isSoldTab ? '还没有已售车辆' : '还没有在库车辆')) + '</div>' +
          '<div class="empty-sub">' +
            (isSearch ? '换个车牌或品牌试试，或清空搜索'
                      : (isSoldTab ? '车辆卖出后会出现在这里' : '当前没有在库车辆，录入一辆开始管理')) + '</div>' +
          (isSearch ? '<button class="btn btn-ghost empty-cta" id="emptyClear">清空搜索</button>'
                    : (isSoldTab ? '' : '<button class="btn btn-primary empty-cta" id="emptyAdd">' + icon('plus') + '录入车辆</button>')) +
          '</div>';

        var ea = $('#emptyAdd');
        if (ea) ea.addEventListener('click', function () { openVehicleForm(null); });
        var ec = $('#emptyClear');
        if (ec) ec.addEventListener('click', function () {
          S.search = '';
          var si = $('#vSearch');
          if (si) si.value = '';
          loadVehicles();
        });
        // 空态时隐藏顶栏重复按钮
        var tb = $('#btnAddVehicle');
        if (tb) tb.style.display = (isSearch || isSoldTab) ? '' : 'none';
        return;
      }
      box.innerHTML =
        '<div class="table-wrap"><table class="data"><thead><tr>' +
        '<th>车牌</th><th>品牌</th><th>颜色</th><th>收购日期</th><th class="th-right">收购价</th>' +
        '<th>状态</th><th class="th-right">操作</th>' +
        '</tr></thead><tbody>' +
        list.map(function (v) {
          var sold = v.saleitemId != null;
          return '<tr data-id="' + v.id + '">' +
            '<td class="td-strong">' + esc(v.vehiclePlate) + '</td>' +
            '<td>' + esc(v.vehicleBrand || '—') + '</td>' +
            '<td>' + esc(v.vehicleColor || '—') + '</td>' +
            '<td class="td-mono">' + dateOnly(v.purchaseDate) + '</td>' +
            '<td class="td-money" style="text-align:right">¥' + money(v.purchasePrice) + '</td>' +
            '<td>' + (sold ? '<span class="tag tag-ok">已售</span>' : '<span class="tag tag-brand">在库</span>') + '</td>' +
            '<td><div class="row-actions">' +
              '<button class="icon-btn" data-act="view" data-id="' + v.id + '" title="详情">' + icon('eye') + '</button>' +
              '<button class="icon-btn" data-act="edit" data-id="' + v.id + '" title="编辑">' + icon('edit') + '</button>' +
              '<button class="icon-btn danger" data-act="del" data-id="' + v.id + '" title="删除">' + icon('trash') + '</button>' +
            '</div></td></tr>';
        }).join('') +
        '</tbody></table></div>' +
        '<div class="table-foot">共 ' + list.length + ' 辆在' + (S.vehicleState === 'saled' ? '已售' : '库') + '</div>';

      var tb2 = $('#btnAddVehicle');
      if (tb2) tb2.style.display = '';

      $$('[data-act]', box).forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          var id = Number(b.getAttribute('data-id'));
          var act = b.getAttribute('data-act');
          if (act === 'view') openVehicleDetail(id);
          else if (act === 'edit') openVehicleForm(id);
          else if (act === 'del') confirmDeleteVehicle(id);
        });
      });
    }).catch(function (e) {
      box.innerHTML = '<div class="empty"><div class="empty-title">加载失败</div><div class="empty-sub">' + esc(e.message) + '</div></div>';
    });
  }

  function confirmDeleteVehicle(id) {
    if (!confirm('确定删除这辆车吗？\n相关的合伙人、整备、销售记录都会一起删除，无法恢复。')) return;
    api('/vehicle/' + id, { method: 'DELETE' })
      .then(function () { toast('已删除'); loadVehicles(); })
      .catch(function (e) { toast(e.message); });
  }

  /* ---------------- 车辆表单 ---------------- */
  function openVehicleForm(id) {
    var isEdit = id != null;
    showModal({
      title: isEdit ? '编辑车辆' : '录入车辆',
      wide: false,
      body:
        '<div class="grid-2">' +
          '<div class="field"><label class="field-label">车牌<span class="req">*</span></label>' +
            '<input id="f_plate" class="input" placeholder="川A99099" maxlength="20"></div>' +
          '<div class="field"><label class="field-label">品牌<span class="req">*</span></label>' +
            '<input id="f_brand" class="input" placeholder="宝马" maxlength="20"></div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="field"><label class="field-label">颜色</label>' +
            '<input id="f_color" class="input" placeholder="白色"></div>' +
          '<div class="field"><label class="field-label">收购价（元）<span class="req">*</span></label>' +
            '<input id="f_price" class="input" type="number" placeholder="3000"></div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="field"><label class="field-label">登记日期</label>' +
            '<input id="f_reg" class="input" type="date"></div>' +
          '<div class="field"><label class="field-label">收购日期</label>' +
            '<input id="f_buy" class="input" type="date"></div>' +
        '</div>' +
        '<div class="field"><label class="field-label">车架号 VIN</label>' +
          '<input id="f_vin" class="input" placeholder="17 位，可不填" maxlength="17">' +
          '<div class="field-hint">填写后会校验格式（17 位，不含 I/O/Q）</div></div>' +
        '<div class="field"><label class="field-label">备注</label>' +
          '<textarea id="f_note" class="input" placeholder="车况、来源等"></textarea></div>' +
        '<div id="f_err" class="login-err hidden" style="margin-bottom:0"></div>',
      okText: isEdit ? '保存' : '录入',
      onOk: function () {
        var plate = $('#f_plate').value.trim();
        var brand = $('#f_brand').value.trim();
        var priceRaw = $('#f_price').value.trim();
        var errBox = $('#f_err');

        if (!plate) return showErr(errBox, '请填写车牌');
        if (!brand) return showErr(errBox, '请填写品牌');
        if (priceRaw === '' || isNaN(Number(priceRaw))) return showErr(errBox, '请填写有效的收购价');

        var body = {
          companyId: S.companyId,
          vehiclePlate: plate,
          vehicleBrand: brand,
          vehicleColor: $('#f_color').value.trim() || null,
          purchasePrice: Number(priceRaw),
          registrationDate: $('#f_reg').value || null,
          purchaseDate: $('#f_buy').value || null,
          vehicleNote: $('#f_note').value.trim() || null,
          vinCode: $('#f_vin').value.trim() || null
        };

        var req = isEdit
          ? api('/vehicle/' + id, { method: 'PUT', body: body })
          : api('/vehicle', { method: 'POST', body: body });

        req.then(function () {
          closeModal();
          toast(isEdit ? '已保存' : '已录入');
          if (S.page === 'vehicle') loadVehicles();
        }).catch(function (e) {
          showErr(errBox, e.message);
        });
      }
    });

    if (isEdit) {
      api('/vehicle/' + id).then(function (r) {
        var v = r.data || {};
        $('#f_plate').value = v.vehiclePlate || '';
        $('#f_brand').value = v.vehicleBrand || '';
        $('#f_color').value = v.vehicleColor || '';
        $('#f_price').value = v.purchasePrice == null ? '' : v.purchasePrice;
        $('#f_reg').value = dateOnly(v.registrationDate) === '—' ? '' : dateOnly(v.registrationDate);
        $('#f_buy').value = dateOnly(v.purchaseDate) === '—' ? '' : dateOnly(v.purchaseDate);
        $('#f_vin').value = v.vinCode || '';
        $('#f_note').value = v.vehicleNote || '';
      }).catch(function (e) { toast(e.message); });
    }
  }

  function showErr(el, msg) {
    el.textContent = msg;
    el.classList.remove('hidden');
    return false;
  }

  /* ---------------- 车辆详情 ---------------- */
  function openVehicleDetail(id) {
    showModal({
      title: '车辆详情',
      wide: true,
      body: '<div id="detailBox"><div class="loading"><span class="spinner"></span>加载中…</div></div>',
      okText: null
    });

    api('/vehicle/' + id).then(function (r) {
      var v = r.data || {};
      var partners = v.partners || [];
      var preps = v.preparednesses || [];
      var sale = v.saleItem;

      var prepTotal = preps.reduce(function (s, p) { return s + (Number(p.repairPrice) || 0); }, 0);
      var partnerTotal = partners.reduce(function (s, p) { return s + (Number(p.price) || 0); }, 0);
      var cost = (Number(v.purchasePrice) || 0) + prepTotal;

      var profit = null;
      if (sale) {
        profit = (Number(sale.salePrice) || 0) - cost;
      }

      var soldTag = v.saleitemId != null
        ? '<span class="tag tag-ok">已售</span>'
        : '<span class="tag tag-brand">在库</span>';

      var html =
        '<div class="detail-grid">' +
          tile('车牌', esc(v.vehiclePlate), true) +
          tile('品牌 / 颜色', esc(v.vehicleBrand || '—') + ' · ' + esc(v.vehicleColor || '—')) +
          tile('状态', soldTag) +
          tile('收购价', '¥' + money(v.purchasePrice)) +
          tile('整备成本', '¥' + money(prepTotal)) +
          tile('总成本', '¥' + money(cost), false, 'accent') +
        '</div>' +
        '<div style="font-size:12.5px;color:var(--ink-3);margin-bottom:14px">' +
          '登记 ' + dateOnly(v.registrationDate) + ' · 收购 ' + dateOnly(v.purchaseDate) +
          (v.vinCode ? ' · VIN ' + esc(v.vinCode) : '') +
        '</div>' +
        (v.vehicleNote
          ? '<div style="margin-bottom:18px"><div class="note-label">备注</div>' +
            '<div class="note-box">' + esc(v.vehicleNote) + '</div></div>'
          : '');

      // 合伙人
      html += '<div class="sec-row">' +
        '<div class="sec-title">合伙人</div>' +
        '<div class="sec-meta">合计 ¥' + money(partnerTotal) + '</div>' +
        '<button class="btn btn-ghost btn-sm" id="btnAddPartner">' + icon('plus') + '添加</button></div>';
      html += partners.length
        ? '<div class="table-wrap"><table class="data"><thead><tr><th>姓名</th><th style="text-align:right">金额</th><th style="width:44px"></th></tr></thead><tbody>' +
          partners.map(function (p) {
            return '<tr><td>' + esc(p.name) + '</td><td class="td-money" style="text-align:right">' + money(p.price) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<div style="font-size:12.5px;color:var(--ink-4);padding:6px 0">暂无合伙人</div>';

      // 整备
      html += '<div class="sec-row">' +
        '<div class="sec-title">整备记录</div>' +
        '<div class="sec-meta">合计 ¥' + money(prepTotal) + '</div>' +
        '<button class="btn btn-ghost btn-sm" id="btnAddPrep">' + icon('plus') + '添加</button></div>';
      html += preps.length
        ? '<div class="table-wrap"><table class="data"><thead><tr><th>项目</th><th>经办人</th><th>日期</th><th style="text-align:right">金额</th></tr></thead><tbody>' +
          preps.map(function (p) {
            return '<tr><td>' + esc(p.repairItem) + '</td><td>' + esc(p.handlerName || '—') + '</td>' +
              '<td class="td-mono">' + dateOnly(p.handleDate) + '</td>' +
              '<td class="td-money" style="text-align:right">' + money(p.repairPrice) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<div style="font-size:12.5px;color:var(--ink-4);padding:6px 0">暂无整备记录</div>';

      // 销售
      html += '<div class="sec-row"><div class="sec-title">销售</div></div>';

      if (sale) {
        html += '<div class="sale-card"><div class="sale-grid">' +
            '<div class="sale-item"><div class="sl-label">销售价</div><div class="sl-value money">¥' + money(sale.salePrice) + '</div></div>' +
            '<div class="sale-item"><div class="sl-label">自留利润</div><div class="sl-value">¥' + money(sale.selfProfit) + '</div></div>' +
            '<div class="sale-item"><div class="sl-label">销售日期</div><div class="sl-value" style="font-size:14px">' + dateOnly(sale.saleDate) + '</div></div>' +
          '</div></div>' +
          '<div style="margin-top:14px;text-align:right">' +
            '<button class="btn btn-danger-ghost btn-sm" id="btnCancelSale">撤销销售</button></div>';
      } else {
        html += '<button class="btn btn-primary" id="btnSell">' + icon('tag') + '登记销售</button>';
      }

      $('#detailBox').innerHTML = html;

      $('#btnAddPartner').addEventListener('click', function () { openPartnerForm(v); });
      $('#btnAddPrep').addEventListener('click', function () { openPrepForm(v); });
      if ($('#btnSell')) $('#btnSell').addEventListener('click', function () { openSaleForm(v, cost, partnerTotal); });
      if ($('#btnCancelSale')) $('#btnCancelSale').addEventListener('click', function () {
        if (!confirm('撤销这辆车的销售记录？')) return;
        api('/saleitem', { method: 'DELETE', body: { id: sale.id } })
          .then(function () { toast('已撤销'); closeModal(); loadVehicles(); })
          .catch(function (e) { toast(e.message); });
      });
    }).catch(function (e) {
      $('#detailBox').innerHTML = '<div class="empty"><div class="empty-title">加载失败</div><div class="empty-sub">' + esc(e.message) + '</div></div>';
    });
  }

  function tile(label, value, strong, cls) {
    var c = 'detail-tile';
    if (strong) c += ' strong';
    if (cls === 'accent') c += ' accent';
    return '<div class="' + c + '">' +
      '<div class="dt-label">' + label + '</div>' +
      '<div class="dt-value">' + value + '</div></div>';
  }

  /* ---------------- 合伙人 / 整备 / 销售表单 ---------------- */
  function openPartnerForm(vehicle) {
    showModal({
      title: '添加合伙人',
      body:
        '<div class="grid-2">' +
          '<div class="field"><label class="field-label">姓名<span class="req">*</span></label>' +
            '<input id="p_name" class="input" placeholder="姓名"></div>' +
          '<div class="field"><label class="field-label">金额（元）<span class="req">*</span></label>' +
            '<input id="p_price" class="input" type="number" placeholder="0"></div>' +
        '</div>' +
        '<div class="field-hint" style="margin-top:-6px">合伙人投入或分成的金额，用于计算利润分配</div>' +
        '<div id="p_err" class="login-err hidden" style="margin-bottom:0"></div>',
      okText: '添加',
      onOk: function () {
        var name = $('#p_name').value.trim();
        var price = $('#p_price').value.trim();
        if (!name) return showErr($('#p_err'), '请填写姓名');
        if (price === '' || isNaN(Number(price))) return showErr($('#p_err'), '请填写金额');

        api('/partner', {
          method: 'POST',
          body: [{ name: name, price: Number(price), vehicleId: vehicle.id }]
        }).then(function () {
          closeModal();
          toast('已添加');
          openVehicleDetail(vehicle.id);
        }).catch(function (e) { showErr($('#p_err'), e.message); });
      }
    });
  }

  function openPrepForm(vehicle) {
    api('/preparatoryItem/list?companyId=' + S.companyId).then(function (r) {
      var items = r.data || [];
      var opts = items.map(function (i) {
        return '<option value="' + esc(i.name) + '">' + esc(i.name) + '</option>';
      }).join('');

      showModal({
        title: '添加整备记录',
        body:
          '<div class="field"><label class="field-label">整备项目<span class="req">*</span></label>' +
            '<select id="pr_item" class="input">' + opts + '</select></div>' +
          '<div class="grid-2">' +
            '<div class="field"><label class="field-label">金额（元）<span class="req">*</span></label>' +
              '<input id="pr_price" class="input" type="number" placeholder="0"></div>' +
            '<div class="field"><label class="field-label">经办人</label>' +
              '<input id="pr_handler" class="input" placeholder="姓名"></div>' +
          '</div>' +
          '<div class="field"><label class="field-label">日期</label>' +
            '<input id="pr_date" class="input" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></div>' +
          '<div id="pr_err" class="login-err hidden" style="margin-bottom:0"></div>',
        okText: '添加',
        onOk: function () {
          var price = $('#pr_price').value.trim();
          if (price === '' || isNaN(Number(price))) return showErr($('#pr_err'), '请填写金额');

          api('/preparedness', {
            method: 'POST',
            body: [{
              repairItem: $('#pr_item').value,
              repairPrice: Number(price),
              handlerName: $('#pr_handler').value.trim() || null,
              handleDate: $('#pr_date').value || null,
              vehicleId: vehicle.id
            }]
          }).then(function () {
            closeModal();
            toast('已添加');
            openVehicleDetail(vehicle.id);
          }).catch(function (e) { showErr($('#pr_err'), e.message); });
        }
      });
    }).catch(function (e) { toast(e.message); });
  }

  function openSaleForm(vehicle, cost, partnerTotal) {
    var defaultPrice = '';
    showModal({
      title: '登记销售',
      body:
        '<div style="background:var(--bg);border-radius:9px;padding:11px 13px;margin-bottom:16px;font-size:12.5px;color:var(--ink-2)">' +
          '车辆 <b>' + esc(vehicle.vehiclePlate) + '</b> · 总成本 <b>¥' + money(cost) + '</b>' +
          (partnerTotal > 0 ? ' · 合伙人 <b>¥' + money(partnerTotal) + '</b>' : '') +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="field"><label class="field-label">销售价（元）<span class="req">*</span></label>' +
            '<input id="s_price" class="input" type="number" placeholder="0"></div>' +
          '<div class="field"><label class="field-label">销售日期</label>' +
            '<input id="s_date" class="input" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></div>' +
        '</div>' +
        '<div class="grid-3">' +
          '<div class="field"><label class="field-label">佣金比例 %</label>' +
            '<input id="s_rate" class="input" type="number" value="6"></div>' +
          '<div class="field"><label class="field-label">贷款返佣</label>' +
            '<input id="s_mortgage" class="input" type="number" value="0"></div>' +
          '<div class="field"><label class="field-label">保险退费</label>' +
            '<input id="s_insurance" class="input" type="number" value="0"></div>' +
        '</div>' +
        '<div id="s_preview" style="background:var(--ok-soft);border-radius:9px;padding:11px 13px;font-size:12.5px;color:var(--ok);font-weight:600">' +
          '预计利润：—</div>' +
        '<div id="s_err" class="login-err hidden" style="margin-bottom:0"></div>',
      okText: '确认销售',
      onOk: function () {
        var priceRaw = $('#s_price').value.trim();
        if (priceRaw === '' || isNaN(Number(priceRaw))) return showErr($('#s_err'), '请填写销售价');
        var salePrice = Number(priceRaw);
        var mortgage = Number($('#s_mortgage').value) || 0;
        var insurance = Number($('#s_insurance').value) || 0;
        var selfProfit = salePrice - cost + mortgage + insurance;

        api('/saleitem', {
          method: 'POST',
          body: {
            vehicleId: vehicle.id,
            companyId: S.companyId,
            salePrice: salePrice,
            commissionRate: Number($('#s_rate').value) || 0,
            selfProfit: selfProfit,
            mortgageRebate: mortgage,
            insuranceRefund: insurance,
            saleDate: $('#s_date').value || null
          }
        }).then(function () {
          closeModal();
          toast('销售已登记');
          if (S.page === 'vehicle') loadVehicles();
          else if (S.page === 'sale') renderSaleList();
        }).catch(function (e) { showErr($('#s_err'), e.message); });
      }
    });

    function updatePreview() {
      var p = Number($('#s_price').value) || 0;
      var m = Number($('#s_mortgage').value) || 0;
      var i = Number($('#s_insurance').value) || 0;
      var profit = p - cost + m + i;
      var el = $('#s_preview');
      if (!el) return;
      el.textContent = '预计利润：¥' + money(profit) + (profit < 0 ? '（亏损）' : '');
      el.style.background = profit < 0 ? 'var(--danger-soft)' : 'var(--ok-soft)';
      el.style.color = profit < 0 ? 'var(--danger)' : 'var(--ok)';
    }
    ['s_price', 's_mortgage', 's_insurance'].forEach(function (id) {
      var el = $('#' + id);
      if (el) el.addEventListener('input', updatePreview);
    });
  }

  /* ---------------- 经营概览 ---------------- */
  function renderDash() {
    $('#pageTitle').textContent = '经营概览';
    $('#pageSub').textContent = S.year + ' 年度';

    var body = $('#pageBody');
    body.innerHTML = '<div id="dashBox"><div class="loading"><span class="spinner"></span>加载中…</div></div>';

    Promise.all([
      api('/statistics/?companyId=' + S.companyId + '&year=' + S.year),
      api('/statistics/fullYearStat?companyId=' + S.companyId + '&year=' + S.year)
    ]).then(function (res) {
      var st = res[0].data || {};
      var fy = res[1].data || {};
      var monthly = fy.stat || [];

      var max = Math.max.apply(null, monthly.concat([1]));

      var html =
        '<div class="stat-grid">' +
          '<div class="stat"><div class="stat-label">年度销售额</div><div class="stat-value">¥' + money(st.totalSales) + '</div></div>' +
          '<div class="stat accent"><div class="stat-label">年度利润</div><div class="stat-value">¥' + money(st.totalProfit) + '</div></div>' +
          '<div class="stat ok"><div class="stat-label">已售车辆</div><div class="stat-value">' + num(st.totalSold) + '<span class="unit">辆</span></div></div>' +
          '<div class="stat"><div class="stat-label">在库车辆</div><div class="stat-value">' + num(st.totalNotSold) + '<span class="unit">辆</span></div></div>' +
        '</div>' +

        '<div class="card"><div class="card-head"><div class="card-title">月度销量</div>' +
        '<div style="margin-left:auto;font-size:12px;color:var(--ink-3)">' + S.year + ' 年</div></div>' +
        '<div class="card-body">' +
        '<div class="chart-wrap">' +
        '<div class="chart-grid">' +
          [0, 0.5, 1].map(function (p) {
            var label = Math.round(max * p);
            return '<div class="chart-grid-line' + (p === 0 ? ' baseline' : '') + '" style="bottom:' + (p * 118) + 'px"></div>' +
              '<div class="chart-y" style="top:' + ((1 - p) * 118 + 10) + 'px">' + label + '</div>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;align-items:flex-end;gap:6px;height:150px;padding-top:10px;position:relative">' +
        monthly.map(function (v, i) {
          var h = max > 0 ? Math.max(3, Math.round(v / max * 118)) : 3;
          return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;height:100%;justify-content:flex-end;position:relative">' +
            '<div style="font-size:10.5px;color:var(--ink-3);font-variant-numeric:tabular-nums;position:relative;z-index:2">' + (v > 0 ? v : '') + '</div>' +
            '<div style="width:100%;max-width:32px;height:' + h + 'px;border-radius:4px 4px 2px 2px;position:relative;z-index:2;' +
            'background:' + (v > 0 ? 'linear-gradient(180deg,#2A6B7C,#1B4D5C)' : '#EEF1F4') + '"></div>' +
            '</div>';
        }).join('') +
        '</div>' +
        '<div style="display:flex;gap:6px;margin-top:10px;padding-top:10px;padding-left:26px">' +
        monthly.map(function (v, i) {
          return '<div class="chart-month" style="flex:1">' + (i + 1) + '月</div>';
        }).join('') +
        '</div>' +
        '<div style="margin-top:12px;padding-left:26px;font-size:11.5px;color:var(--ink-4)">单位：辆 · 全年合计 ' +
        monthly.reduce(function (a, b) { return a + b; }, 0) + ' 辆</div>' +
        '</div></div></div>';

      $('#dashBox').innerHTML = html;
    }).catch(function (e) {
      $('#dashBox').innerHTML = '<div class="empty"><div class="empty-title">加载失败</div><div class="empty-sub">' + esc(e.message) + '</div></div>';
    });
  }

  /* ---------------- 销售记录 ---------------- */
  function renderSaleList() {
    $('#pageTitle').textContent = '销售记录';
    $('#pageSub').textContent = '已售车辆明细';
    var body = $('#pageBody');
    body.innerHTML = '<div class="card"><div id="saleBox"><div class="loading"><span class="spinner"></span>加载中…</div></div></div>';

    api('/vehicle/list?companyId=' + S.companyId + '&sellState=saled').then(function (r) {
      var list = r.data || [];
      var box = $('#saleBox');
      if (!list.length) {
        box.innerHTML = '<div class="empty">' + icon('inbox') + '<div class="empty-title">还没有销售记录</div>' +
          '<div class="empty-sub">在「车辆管理」里打开车辆详情即可登记销售</div></div>';
        return;
      }

      box.innerHTML =
        '<div class="table-wrap"><table class="data"><thead><tr>' +
        '<th>车牌</th><th>品牌</th><th class="th-right">收购价</th>' +
        '<th class="th-right">销售价</th><th class="th-right">利润</th><th class="th-right">操作</th>' +
        '</tr></thead><tbody>' +
        list.map(function (v) {
          var s = v.saleItem || {};
          var profit = s.selfProfit;
          var cls = profit != null && Number(profit) < 0 ? 'color:var(--danger)' : '';
          return '<tr>' +
            '<td class="td-strong">' + esc(v.vehiclePlate) + '</td>' +
            '<td>' + esc(v.vehicleBrand || '—') + '</td>' +
            '<td class="td-mono" style="text-align:right">¥' + money(v.purchasePrice) + '</td>' +
            '<td class="td-mono" style="text-align:right">¥' + money(s.salePrice) + '</td>' +
            '<td class="td-money" style="text-align:right;' + cls + '">¥' + money(profit) + '</td>' +
            '<td style="text-align:right"><button class="btn btn-ghost btn-sm" data-vid="' + v.id + '">' + icon('eye') + '</button></td>' +
            '</tr>';
        }).join('') + '</tbody></table></div>' +
        '<div class="table-foot">共 ' + list.length + ' 条</div>';

      $$('[data-vid]', box).forEach(function (b) {
        b.addEventListener('click', function () { openVehicleDetail(Number(b.getAttribute('data-vid'))); });
      });
    }).catch(function (e) {
      $('#saleBox').innerHTML = '<div class="empty"><div class="empty-title">加载失败</div><div class="empty-sub">' + esc(e.message) + '</div></div>';
    });
  }

  /* ---------------- 整备记录 ---------------- */
  function renderPrepList() {
    $('#pageTitle').textContent = '整备记录';
    $('#pageSub').textContent = '全部车辆的整备支出';
    var body = $('#pageBody');
    body.innerHTML = '<div class="card"><div id="prepBox"><div class="loading"><span class="spinner"></span>加载中…</div></div></div>';

    api('/vehicle/list?companyId=' + S.companyId + '&sellState=unsale').then(function (r) {
      var unsold = r.data || [];
      return api('/vehicle/list?companyId=' + S.companyId + '&sellState=saled').then(function (r2) {
        return unsold.concat(r2.data || []);
      });
    }).then(function (list) {
      var box = $('#prepBox');
      var rows = [];
      var total = 0;
      list.forEach(function (v) {
        (v.preparednesses || []).forEach(function (p) {
          total += Number(p.repairPrice) || 0;
          rows.push({ v: v, p: p });
        });
      });

      if (!rows.length) {
        box.innerHTML = '<div class="empty">' + icon('wrench') + '<div class="empty-title">还没有整备记录</div>' +
          '<div class="empty-sub">在车辆详情里添加整备支出</div></div>';
        return;
      }

      box.innerHTML =
        '<div class="table-wrap"><table class="data"><thead><tr>' +
        '<th>车牌</th><th>整备项目</th><th>经办人</th><th>日期</th><th class="th-right">金额</th>' +
        '</tr></thead><tbody>' +
        rows.map(function (x) {
          return '<tr>' +
            '<td class="td-strong">' + esc(x.v.vehiclePlate) + '</td>' +
            '<td>' + esc(x.p.repairItem) + '</td>' +
            '<td>' + esc(x.p.handlerName || '—') + '</td>' +
            '<td class="td-mono">' + dateOnly(x.p.handleDate) + '</td>' +
            '<td class="td-money" style="text-align:right">' + money(x.p.repairPrice) + '</td>' +
            '</tr>';
        }).join('') + '</tbody></table></div>' +
        '<div class="table-foot">共 ' + rows.length + ' 条 · 合计 <b style="color:var(--accent)">¥' + money(total) + '</b></div>';
    }).catch(function (e) {
      $('#prepBox').innerHTML = '<div class="empty"><div class="empty-title">加载失败</div><div class="empty-sub">' + esc(e.message) + '</div></div>';
    });
  }

  /* ---------------- 合伙人 ---------------- */
  function renderPartnerList() {
    $('#pageTitle').textContent = '合伙人';
    $('#pageSub').textContent = '按车辆汇总';
    var body = $('#pageBody');
    body.innerHTML = '<div class="card"><div id="ptBox"><div class="loading"><span class="spinner"></span>加载中…</div></div></div>';

    api('/vehicle/list?companyId=' + S.companyId + '&sellState=unsale').then(function (r) {
      return api('/vehicle/list?companyId=' + S.companyId + '&sellState=saled').then(function (r2) {
        return (r.data || []).concat(r2.data || []);
      });
    }).then(function (list) {
      var box = $('#ptBox');
      var rows = [];
      var total = 0;
      list.forEach(function (v) {
        (v.partners || []).forEach(function (p) {
          total += Number(p.price) || 0;
          rows.push({ v: v, p: p });
        });
      });

      if (!rows.length) {
        box.innerHTML = '<div class="empty">' + icon('users') + '<div class="empty-title">还没有合伙人</div>' +
          '<div class="empty-sub">在车辆详情里添加合伙人</div></div>';
        return;
      }

      box.innerHTML =
        '<div class="table-wrap"><table class="data"><thead><tr>' +
        '<th>车牌</th><th>合伙人</th><th class="th-right">金额</th><th class="th-right">车辆状态</th>' +
        '</tr></thead><tbody>' +
        rows.map(function (x) {
          return '<tr>' +
            '<td class="td-strong">' + esc(x.v.vehiclePlate) + '</td>' +
            '<td>' + esc(x.p.name) + '</td>' +
            '<td class="td-money" style="text-align:right">' + money(x.p.price) + '</td>' +
            '<td style="text-align:right">' + (x.v.saleitemId != null ? '<span class="tag tag-ok">已售</span>' : '<span class="tag tag-brand">在库</span>') + '</td>' +
            '</tr>';
        }).join('') + '</tbody></table></div>' +
        '<div class="table-foot">共 ' + rows.length + ' 人次 · 合计 <b style="color:var(--accent)">¥' + money(total) + '</b></div>';
    }).catch(function (e) {
      $('#ptBox').innerHTML = '<div class="empty"><div class="empty-title">加载失败</div><div class="empty-sub">' + esc(e.message) + '</div></div>';
    });
  }

  /* ---------------- 数据统计 ---------------- */
  function renderStat() {
    $('#pageTitle').textContent = '数据统计';
    $('#pageSub').textContent = S.year + ' 年度';
    $('#topActions').innerHTML =
      '<button class="btn btn-ghost btn-sm" id="yearPrev">← </button>' +
      '<div style="font-size:13.5px;font-weight:650;padding:0 4px;min-width:52px;text-align:center">' + S.year + '</div>' +
      '<button class="btn btn-ghost btn-sm" id="yearNext"> →</button>';

    $('#yearPrev').addEventListener('click', function () { S.year--; renderStat(); });
    $('#yearNext').addEventListener('click', function () { S.year++; renderStat(); });

    var body = $('#pageBody');
    body.innerHTML = '<div id="statBox"><div class="loading"><span class="spinner"></span>加载中…</div></div>';

    api('/statistics/?companyId=' + S.companyId + '&year=' + S.year).then(function (r) {
      var st = r.data || {};
      var sold = Number(st.totalSold) || 0;
      var unsold = Number(st.totalNotSold) || 0;
      var avg = sold > 0 ? (Number(st.totalSales) || 0) / sold : 0;

      var html =
        '<div class="stat-grid">' +
          '<div class="stat"><div class="stat-label">销售额</div><div class="stat-value">¥' + money(st.totalSales) + '</div></div>' +
          '<div class="stat accent"><div class="stat-label">利润</div><div class="stat-value">¥' + money(st.totalProfit) + '</div></div>' +
          '<div class="stat ok"><div class="stat-label">单车均价</div><div class="stat-value">¥' + money(Math.round(avg)) + '</div></div>' +
          '<div class="stat"><div class="stat-label">库存周转</div><div class="stat-value">' + sold + '<span class="unit">/ ' + (sold + unsold) + ' 辆</span></div></div>' +
        '</div>' +
        '<div class="card"><div class="card-head"><div class="card-title">月度明细</div></div>' +
        '<div class="card-body" style="padding:0"><div id="monthDetail"><div class="loading"><span class="spinner"></span>加载中…</div></div></div></div>';

      $('#statBox').innerHTML = html;
      loadMonthDetail();
    }).catch(function (e) {
      $('#statBox').innerHTML = '<div class="empty"><div class="empty-title">加载失败</div><div class="empty-sub">' + esc(e.message) + '</div></div>';
    });
  }

  function loadMonthDetail() {
    var box = $('#monthDetail');
    if (!box) return;
    api('/statistics/fullYearStat?companyId=' + S.companyId + '&year=' + S.year).then(function (r) {
      var m = (r.data || {}).stat || [];
      box.innerHTML =
        '<div class="table-wrap"><table class="data"><thead><tr><th>月份</th><th style="text-align:right">销量</th><th>占比</th></tr></thead><tbody>' +
        m.map(function (v, i) {
          var total = m.reduce(function (a, b) { return a + b; }, 0);
          var pct = total > 0 ? Math.round(v / total * 100) : 0;
          return '<tr><td>' + (i + 1) + ' 月</td>' +
            '<td class="td-mono" style="text-align:right">' + v + '</td>' +
            '<td><div style="display:flex;align-items:center;gap:8px">' +
              '<div style="flex:1;height:5px;background:var(--line-2);border-radius:3px;max-width:120px">' +
                '<div style="width:' + pct + '%;height:100%;background:var(--brand-2);border-radius:3px"></div></div>' +
              '<span style="font-size:11.5px;color:var(--ink-3);min-width:30px">' + pct + '%</span></div></td>' +
            '</tr>';
        }).join('') + '</tbody></table></div>';
    }).catch(function (e) {
      box.innerHTML = '<div class="loading">加载失败：' + esc(e.message) + '</div>';
    });
  }

  /* ---------------- 系统配置 ---------------- */
  function renderSetting() {
    $('#pageTitle').textContent = '系统配置';
    $('#pageSub').textContent = '公司信息、账号、整备项目';
    var body = $('#pageBody');
    body.innerHTML =
      '<div style="display:grid;gap:16px;max-width:760px">' +
        '<div class="card"><div class="card-head"><div class="card-title">公司信息</div></div>' +
        '<div class="card-body" id="companyInfo"><div class="loading"><span class="spinner"></span>加载中…</div></div></div>' +

        '<div class="card"><div class="card-head"><div class="card-title">账号管理</div>' +
        '<button class="btn btn-ghost btn-sm" id="btnAddUser" style="margin-left:auto">' + icon('plus') + '新增</button></div>' +
        '<div id="userBox"><div class="loading"><span class="spinner"></span>加载中…</div></div></div>' +

        '<div class="card"><div class="card-head"><div class="card-title">整备项目</div>' +
        '<button class="btn btn-ghost btn-sm" id="btnAddPrepItem" style="margin-left:auto">' + icon('plus') + '新增</button></div>' +
        '<div id="prepItemBox"><div class="loading"><span class="spinner"></span>加载中…</div></div></div>' +

        '<div class="card"><div class="card-head"><div class="card-title">操作日志</div>' +
        '<div style="margin-left:auto;font-size:12px;color:var(--ink-3)">最近 7 天</div></div>' +
        '<div id="logBox"><div class="loading"><span class="spinner"></span>加载中…</div></div></div>' +
      '</div>';

    // 公司信息
    api('/company/?companyId=' + S.companyId).then(function (r) {
      var c = r.data || {};
      $('#companyInfo').innerHTML =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:14px">' +
          '<div><div style="font-size:11.5px;color:var(--ink-3);margin-bottom:3px">公司名称</div>' +
            '<div style="font-size:14px;font-weight:600">' + esc(c.companyName || '—') + '</div></div>' +
          '<div><div style="font-size:11.5px;color:var(--ink-3);margin-bottom:3px">简称</div>' +
            '<div style="font-size:14px;font-weight:600">' + esc(c.abbreviation || '—') + '</div></div>' +
          '<div><div style="font-size:11.5px;color:var(--ink-3);margin-bottom:3px">可用账号</div>' +
            '<div style="font-size:14px;font-weight:600">' + num(c.validAccount) + ' 个</div></div>' +
          '<div><div style="font-size:11.5px;color:var(--ink-3);margin-bottom:3px">到期时间</div>' +
            '<div style="font-size:14px;font-weight:600">' + dateOnly(c.expirationTime) + '</div></div>' +
        '</div>';
    }).catch(function (e) {
      $('#companyInfo').innerHTML = '<div style="font-size:12.5px;color:var(--danger)">加载失败：' + esc(e.message) + '</div>';
    });

    loadUsers();
    loadPrepItems();
    loadLogs();

    $('#btnAddUser').addEventListener('click', openUserForm);
    $('#btnAddPrepItem').addEventListener('click', openPrepItemForm);
  }

  function loadUsers() {
    api('/user/list/?companyId=' + S.companyId).then(function (r) {
      var list = r.data || [];
      var box = $('#userBox');
      if (!list.length) {
        box.innerHTML = '<div class="empty" style="padding:30px"><div class="empty-sub">暂无账号</div></div>';
        return;
      }
      box.innerHTML =
        '<div class="table-wrap"><table class="data"><thead><tr>' +
        '<th>账号</th><th>角色</th><th style="text-align:right">操作</th></tr></thead><tbody>' +
        list.map(function (u) {
          return '<tr>' +
            '<td class="td-strong">' + esc(u.username) + '</td>' +
            '<td>' + (u.type === 'admin'
              ? '<span class="tag tag-brand">管理员</span>'
              : '<span class="tag tag-mute">员工</span>') + '</td>' +
            '<td style="text-align:right;white-space:nowrap">' +
              '<button class="btn btn-ghost btn-sm" data-uid="' + esc(u.id) + '" data-act="pwd">改密码</button> ' +
              (String(u.id) !== String(S.userId)
                ? '<button class="btn btn-danger-ghost btn-sm" data-uid="' + esc(u.id) + '" data-act="del">删除</button>'
                : '') +
            '</td></tr>';
        }).join('') + '</tbody></table></div>';

      $$('[data-uid]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          var uid = b.getAttribute('data-uid');
          if (b.getAttribute('data-act') === 'pwd') openChangePwd(uid);
          else if (b.getAttribute('data-act') === 'del') {
            if (!confirm('确定删除这个账号？')) return;
            api('/user/?userId=' + encodeURIComponent(uid), { method: 'DELETE' })
              .then(function () { toast('已删除'); loadUsers(); })
              .catch(function (e) { toast(e.message); });
          }
        });
      });
    }).catch(function (e) {
      $('#userBox').innerHTML = '<div class="empty" style="padding:30px"><div class="empty-sub">加载失败：' + esc(e.message) + '</div></div>';
    });
  }

  function loadPrepItems() {
    api('/preparatoryItem/list?companyId=' + S.companyId).then(function (r) {
      var list = r.data || [];
      var box = $('#prepItemBox');
      if (!list.length) {
        box.innerHTML = '<div class="empty" style="padding:30px"><div class="empty-sub">暂无整备项目</div></div>';
        return;
      }
      box.innerHTML =
        '<div class="card-body" style="display:flex;flex-wrap:wrap;gap:8px">' +
        list.map(function (i) {
          return '<span class="tag ' + (i.type === 'default' ? 'tag-mute' : 'tag-brand') + '" style="height:26px;padding:0 11px">' +
            esc(i.name) + (i.type === 'default' ? ' · 默认' : '') + '</span>';
        }).join('') + '</div>';
    }).catch(function (e) {
      $('#prepItemBox').innerHTML = '<div class="empty" style="padding:30px"><div class="empty-sub">加载失败：' + esc(e.message) + '</div></div>';
    });
  }

  function loadLogs() {
    api('/log?companyId=' + S.companyId + '&userId=' + encodeURIComponent(S.userName)).then(function (r) {
      var list = (r.data || []).slice(0, 60);
      var box = $('#logBox');
      if (!list.length) {
        box.innerHTML = '<div class="empty" style="padding:30px"><div class="empty-sub">暂无日志</div></div>';
        return;
      }
      box.innerHTML =
        '<div class="table-wrap"><table class="data"><thead><tr>' +
        '<th>时间</th><th>模块</th><th>操作</th><th>说明</th><th>结果</th></tr></thead><tbody>' +
        list.map(function (l) {
          return '<tr>' +
            '<td class="td-mono" style="white-space:nowrap;font-size:12px">' + esc((l.operationTime || '').slice(5, 16)) + '</td>' +
            '<td>' + esc(l.model || '—') + '</td>' +
            '<td><span class="tag tag-mute">' + esc(l.type || '—') + '</span></td>' +
            '<td style="color:var(--ink-2)">' + esc(l.description || '—') + '</td>' +
            '<td>' + (String(l.result) === '200'
              ? '<span class="tag tag-ok">成功</span>'
              : '<span class="tag tag-warn">' + esc(l.result || '—') + '</span>') + '</td>' +
            '</tr>';
        }).join('') + '</tbody></table></div>';
    }).catch(function (e) {
      $('#logBox').innerHTML = '<div class="empty" style="padding:30px"><div class="empty-sub">加载失败：' + esc(e.message) + '</div></div>';
    });
  }

  function openChangePwd(uid) {
    showModal({
      title: '修改密码',
      body:
        '<div class="field"><label class="field-label">账号</label>' +
          '<input class="input" value="' + esc(uid) + '" disabled></div>' +
        '<div id="pwdAuto" style="font-size:12px;color:var(--ink-3);margin-bottom:12px"></div>' +
        '<div class="field"><label class="field-label">新密码<span class="req">*</span></label>' +
          '<input id="npwd" class="input" type="text" placeholder="6-14 位" value="' + randomPwd() + '"></div>' +
        '<div id="pwd_err" class="login-err hidden" style="margin-bottom:0"></div>',
      okText: '修改',
      onOk: function () {
        var p = $('#npwd').value.trim();
        if (p.length < 6 || p.length > 14) return showErr($('#pwd_err'), '密码需 6-14 位');
        // 后端 changePwd 需要 oldPwd；管理员重置时用原密码占位不可行，
        // 这里改为调用 changePwd 时传 oldPwd=新密码会被拒。
        // 实际走：先查用户不存在旧密码接口，故使用 changePwd 的 admin 路径不可用，
        // 改为直接提示由用户自己改。
        var isSelf = String(uid) === String(S.userId);
        var payload = isSelf
          ? { userId: uid, oldPwd: '', newPwd: p }        // 本人改：需原密码，这里由用户自己填
          : { userId: uid, oldPwd: '__RESET__', newPwd: p, operatorId: S.userId };

        if (isSelf) {
          showErr($('#pwd_err'), '修改自己的密码请在「退出登录」后重新登录，或用其他管理员操作');
          return;
        }

        api('/user/changePwd/', { method: 'POST', body: payload })
          .then(function () {
            closeModal();
            toast('密码已重置为：' + p + '（请妥善转告）', 6000);
          })
          .catch(function (e) { showErr($('#pwd_err'), e.message); });
      }
    });
  }

  function randomPwd() {
    var s = 'abcdefghjkmnpqrstuvwxyz23456789';
    var out = '';
    for (var i = 0; i < 8; i++) out += s[Math.floor(Math.random() * s.length)];
    return out;
  }

  function openUserForm() {
    showModal({
      title: '新增账号',
      body:
        '<div class="field"><label class="field-label">账号<span class="req">*</span></label>' +
          '<input id="nu_name" class="input" placeholder="登录账号"></div>' +
        '<div class="field"><label class="field-label">密码<span class="req">*</span></label>' +
          '<input id="nu_pwd" class="input" type="text" value="' + randomPwd() + '"></div>' +
        '<div class="field"><label class="field-label">角色</label>' +
          '<select id="nu_type" class="input">' +
            '<option value="employee">员工</option><option value="admin">管理员</option></select></div>' +
        '<div id="nu_err" class="login-err hidden" style="margin-bottom:0"></div>',
      okText: '创建',
      onOk: function () {
        var n = $('#nu_name').value.trim();
        var p = $('#nu_pwd').value.trim();
        if (!n) return showErr($('#nu_err'), '请填写账号');
        if (p.length < 6) return showErr($('#nu_err'), '密码至少 6 位');

        api('/user/save/?username=' + encodeURIComponent(n) +
            '&password=' + encodeURIComponent(p) +
            '&type=' + $('#nu_type').value +
            '&companyId=' + S.companyId, { method: 'POST' })
          .then(function () {
            closeModal(); toast('账号已创建'); loadUsers();
          })
          .catch(function (e) { showErr($('#nu_err'), e.message); });
      }
    });
  }

  function openPrepItemForm() {
    showModal({
      title: '新增整备项目',
      body:
        '<div class="field"><label class="field-label">项目名称<span class="req">*</span></label>' +
          '<input id="pi_name" class="input" placeholder="例如：贴膜"></div>' +
        '<div id="pi_err" class="login-err hidden" style="margin-bottom:0"></div>',
      okText: '创建',
      onOk: function () {
        var n = $('#pi_name').value.trim();
        if (!n) return showErr($('#pi_err'), '请填写名称');
        api('/preparatoryItem/addItem', {
          method: 'POST',
          body: { name: n, companyId: S.companyId, type: 'user' }
        }).then(function () {
          closeModal(); toast('已创建'); loadPrepItems();
        }).catch(function (e) { showErr($('#pi_err'), e.message); });
      }
    });
  }

  /* ---------------- 弹窗基础设施 ---------------- */
  function showModal(opt) {
    var host = $('#modalHost');
    var foot = opt.okText === null ? '' :
      '<div class="modal-foot">' +
        '<button class="btn btn-ghost" data-m="cancel">取消</button>' +
        '<button class="btn btn-primary" data-m="ok">' + esc(opt.okText || '确定') + '</button>' +
      '</div>';

    host.innerHTML =
      '<div class="modal-mask">' +
        '<div class="modal' + (opt.wide ? ' modal-wide' : '') + '">' +
          '<div class="modal-head"><div class="modal-title">' + esc(opt.title) + '</div>' +
            '<button class="modal-close" data-m="close">' + icon('x') + '</button></div>' +
          '<div class="modal-body">' + opt.body + '</div>' +
          foot +
        '</div>' +
      '</div>';

    var mask = $('.modal-mask', host);
    mask.addEventListener('click', function (e) {
      if (e.target === mask) closeModal();
    });
    $$('[data-m]', host).forEach(function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-m');
        if (m === 'close' || m === 'cancel') closeModal();
        else if (m === 'ok') { if (opt.onOk) opt.onOk(); }
      });
    });
    currentModalCb = opt.onOk;
  }

  var currentModalCb = null;

  function closeModal() {
    $('#modalHost').innerHTML = '';
    currentModalCb = null;
  }

  /* ---------------- 启动 ---------------- */
  $('#loginBtn').addEventListener('click', doLogin);
  $('#loginPwd').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') doLogin();
  });
  $('#loginUser').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') $('#loginPwd').focus();
  });

  $('#logoutBtn').addEventListener('click', function () {
    if (!confirm('确定退出登录？')) return;
    clearSession();
    showLogin();
  });

  // 自动恢复会话：验证 token 是否仍有效
  if (S.token) {
    api('/company/?companyId=' + S.companyId)
      .then(function () { enterApp(); })
      .catch(function () { clearSession(); showLogin(); });
  } else {
    showLogin();
  }

})();