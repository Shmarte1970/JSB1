'use strict';

// ── Session (localStorage) ────────────────────────────────────────────────────
const Session = {
    _KEY_USER:     'b1_session',
    _KEY_LISTA:    'b1_lista_actual',
    _KEY_USUARIOS: 'b1_usuarios',
    _KEY_LISTAS:   'b1_listas',

    getUser()  { return JSON.parse(localStorage.getItem(this._KEY_USER) || 'null'); },
    setUser(u) { localStorage.setItem(this._KEY_USER, JSON.stringify(u)); },
    clear()    { localStorage.removeItem(this._KEY_USER); localStorage.removeItem(this._KEY_LISTA); },

    getLista(usuario) {
        const raw = localStorage.getItem(this._KEY_LISTA);
        if (!raw) return new Lista({ usuario });
        try { return new Lista(JSON.parse(raw)); } catch { return new Lista({ usuario }); }
    },
    setLista(lista)  { localStorage.setItem(this._KEY_LISTA, JSON.stringify(lista.toJSON())); },
    clearLista()     { localStorage.removeItem(this._KEY_LISTA); },

    getUsuarios()    { return JSON.parse(localStorage.getItem(this._KEY_USUARIOS) || '[]'); },
    saveUsuario(u)   {
        const usuarios = this.getUsuarios();
        usuarios.push(u);
        localStorage.setItem(this._KEY_USUARIOS, JSON.stringify(usuarios));
    },
    findUsuario(usr, pwd) {
        return this.getUsuarios().find(u => u.usuario === usr && u.contrasena === pwd) || null;
    },

    getListas(usuario) {
        const all = JSON.parse(localStorage.getItem(this._KEY_LISTAS) || '[]');
        return all.filter(l => l.usuario === usuario)
                  .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    },
    saveListaLocal(data) {
        const all = JSON.parse(localStorage.getItem(this._KEY_LISTAS) || '[]');
        data.id   = `lista-${Date.now()}`;
        data.fecha = new Date().toISOString().split('T')[0];
        all.push(data);
        localStorage.setItem(this._KEY_LISTAS, JSON.stringify(all));
    },
    deleteListaLocal(id) {
        const all = JSON.parse(localStorage.getItem(this._KEY_LISTAS) || '[]');
        localStorage.setItem(this._KEY_LISTAS, JSON.stringify(all.filter(l => l.id !== id)));
    }
};

// ── UI helpers ────────────────────────────────────────────────────────────────
const UI = {
    el:   id      => document.getElementById(id),
    val:  id      => document.getElementById(id)?.value.trim() ?? '',
    text: (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; },
    html: (id, h) => { const e = document.getElementById(id); if (e) e.innerHTML  = h; },

    setError(id, msg) {
        const e = document.getElementById(id);
        if (!e) return;
        e.textContent = msg;
        e.classList.toggle('visible', !!msg);
    },
    clearErrors(...ids) { ids.forEach(id => this.setError(id, '')); },

    flash(msg, type = 'success') {
        const d = document.createElement('div');
        d.className = `flash flash--${type}`;
        d.textContent = msg;
        document.body.appendChild(d);
        setTimeout(() => d.remove(), 3000);
    }
};

// ── Header ────────────────────────────────────────────────────────────────────
function renderHeader(user = null) {
    const el = UI.el('appHeader');
    if (!el) return;
    el.innerHTML = `
        <header class="app-header">
            <div class="header-inner">
                <h1 class="app-logo">La Lista de la <span>Compra</span>&nbsp;&nbsp;<span class="logo-autor">Pedro Rios</span>&nbsp;&nbsp;<span class="logo-uoc">Proyecto B1 UOC</span></h1>
                ${user ? `
                <div class="header-user">
                    <span class="header-username">${user.nombre || user.usuario}</span>
                    <button class="btn btn-secondary" id="btnLogout">Salir</button>
                </div>` : ''}
            </div>
        </header>`;
    UI.el('btnLogout')?.addEventListener('click', () => { Session.clear(); location.href = 'login.html'; });
}

// ── Password toggles ─────────────────────────────────────────────────────────
const SVG_EYE = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
const SVG_EYE_OFF = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

function addPasswordToggles() {
    document.querySelectorAll('input[type="password"]').forEach(input => {
        const wrapper = document.createElement('div');
        wrapper.className = 'input-wrapper';
        input.parentNode.insertBefore(wrapper, input);
        wrapper.appendChild(input);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'input-toggle-pwd';
        btn.setAttribute('aria-label', 'Mostrar contraseña');
        btn.innerHTML = SVG_EYE;
        wrapper.appendChild(btn);

        btn.addEventListener('click', () => {
            const show = input.type === 'password';
            input.type  = show ? 'text' : 'password';
            btn.innerHTML = show ? SVG_EYE_OFF : SVG_EYE;
        });
    });
}

// ── Validators ────────────────────────────────────────────────────────────────
const Validate = {
    notEmpty:   v => v.trim() !== '',
    telefono:   v => /^[6789]\d{8}$/.test(v.replace(/\s/g, '')),
    correo:     v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    contrasena: v => v.length >= 8
                  && /[a-zA-Z]/.test(v)
                  && /\d/.test(v)
                  && /[.@#$]/.test(v)
};

// ── Page: LOGIN ───────────────────────────────────────────────────────────────
function initLogin() {
    renderHeader();
    addPasswordToggles();
    UI.el('btnNuevoUsuario')?.addEventListener('click', () => { location.href = 'registro.html'; });

    UI.el('loginForm')?.addEventListener('submit', e => {
        e.preventDefault();
        UI.clearErrors('usuarioError', 'contrasenaError', 'loginMsg');

        const usuario    = UI.val('usuario');
        const contrasena = UI.val('contrasena');

        if (!usuario)    { UI.setError('usuarioError', 'Introduce tu usuario'); return; }
        if (!contrasena) { UI.setError('contrasenaError', 'Introduce tu contraseña'); return; }

        const user = Session.findUsuario(usuario, contrasena);
        if (user) {
            const { contrasena: _, ...safe } = user;
            Session.setUser(safe);
            location.href = 'productos.html';
        } else {
            UI.setError('loginMsg', 'Usuario o contraseña incorrectos');
        }
    });
}

// ── Page: REGISTRO ────────────────────────────────────────────────────────────
function initRegistro() {
    renderHeader();
    addPasswordToggles();
    UI.el('btnVolver')?.addEventListener('click', () => { location.href = 'login.html'; });

    const sel = UI.el('poblacion');
    CATALOGO.municipios.forEach(m => {
        const opt = document.createElement('option');
        opt.value       = m.nombre;
        opt.dataset.cp  = m.cp;
        opt.textContent = m.nombre;
        sel.appendChild(opt);
    });

    sel.addEventListener('change', () => {
        const opt = sel.options[sel.selectedIndex];
        if (opt.dataset.cp) UI.el('codigoPostal').value = opt.dataset.cp;
    });

    UI.el('codigoPostal')?.addEventListener('blur', () => {
        const cp = UI.val('codigoPostal');
        for (const opt of sel.options) {
            if (opt.dataset.cp === cp) { sel.value = opt.value; break; }
        }
    });

    UI.el('registroForm')?.addEventListener('submit', e => {
        e.preventDefault();

        const campos = {
            nombre:       UI.val('nombre'),
            apellidos:    UI.val('apellidos'),
            direccion:    UI.val('direccion'),
            poblacion:    UI.val('poblacion'),
            codigoPostal: UI.val('codigoPostal'),
            telefono:     UI.val('telefono'),
            correo:       UI.val('correo'),
            usuario:      UI.val('usuario'),
            contrasena:   UI.val('contrasena'),
            confirmar:    UI.val('confirmar')
        };

        UI.clearErrors('nombreError','apellidosError','direccionError','poblacionError',
                       'codigoPostalError','telefonoError','correoError','usuarioError',
                       'contrasenaError','confirmarError');

        let valid = true;
        const req = k => { if (!Validate.notEmpty(campos[k])) { UI.setError(`${k}Error`, 'Campo obligatorio'); valid = false; } };

        ['nombre','apellidos','direccion','usuario'].forEach(req);
        if (!campos.poblacion)                       { UI.setError('poblacionError',  'Selecciona una población'); valid = false; }
        if (!Validate.telefono(campos.telefono))     { UI.setError('telefonoError',   'Formato: 6XX XXX XXX'); valid = false; }
        if (!Validate.correo(campos.correo))         { UI.setError('correoError',     'Email no válido'); valid = false; }
        if (!Validate.contrasena(campos.contrasena)) { UI.setError('contrasenaError', 'Mín. 8 caracteres, letras, números y 2 especiales'); valid = false; }
        if (campos.contrasena !== campos.confirmar)  { UI.setError('confirmarError',  'Las contraseñas no coinciden'); valid = false; }
        if (!valid) return;

        if (Session.getUsuarios().find(u => u.usuario === campos.usuario)) {
            UI.setError('usuarioError', 'El usuario ya existe');
            return;
        }

        const { confirmar, ...data } = campos;
        Session.saveUsuario(new Usuario(data).toJSON());
        UI.flash('Usuario registrado. Inicia sesión.');
        setTimeout(() => { location.href = 'login.html'; }, 1500);
    });
}

// ── Page: PRODUCTOS ───────────────────────────────────────────────────────────
function initProductos() {
    const user = Session.getUser();
    if (!user) { location.href = 'login.html'; return; }
    renderHeader(user);
    const lista = Session.getLista(user.usuario);
    let categoriaActual = null;

    const categorias = [...new Set(CATALOGO.productos.map(p => p.tipo))];
    renderCategorias();
    renderContador();

    function renderCategorias() {
        const bar = UI.el('categoriasContainer');
        bar.innerHTML = categorias.map(c =>
            `<button class="btn-categoria${c === categoriaActual ? ' active' : ''}" data-cat="${c}">${c}</button>`
        ).join('');
        bar.querySelectorAll('.btn-categoria').forEach(btn =>
            btn.addEventListener('click', () => {
                categoriaActual = btn.dataset.cat;
                renderCategorias();
                renderProductos(CATALOGO.productos.filter(p => p.tipo === categoriaActual));
            })
        );
    }

    function renderProductos(prods) {
        UI.html('productosGrid', prods.map(p => {
            const prod = new Producto(p);
            return `<div class="producto-card" data-nombre="${prod.nombre}">
                <img src="${prod.enlace}" alt="${prod.nombre}" class="producto-img"
                     onerror="this.src='assets/img/placeholder.svg'">
                <span class="producto-nombre">${prod.nombre}</span>
            </div>`;
        }).join(''));
        UI.el('productosGrid').querySelectorAll('.producto-card').forEach(card =>
            card.addEventListener('click', () => addProducto(card.dataset.nombre))
        );
    }

    // ── Modal cantidad ────────────────────────────────────────────────────────
    let _modalResolve = null;

    function abrirModal(nombre) {
        return new Promise(resolve => {
            _modalResolve = resolve;
            UI.el('modalTitulo').textContent = nombre;
            UI.el('modalCantidad').value = 1;
            UI.el('modalOverlay').classList.remove('hidden');
            UI.el('modalCantidad').focus();
        });
    }

    function cerrarModal(valor) {
        UI.el('modalOverlay').classList.add('hidden');
        if (_modalResolve) { _modalResolve(valor); _modalResolve = null; }
    }

    UI.el('btnQtyMinus')?.addEventListener('click', () => {
        const i = UI.el('modalCantidad');
        if (parseInt(i.value) > 1) i.value = parseInt(i.value) - 1;
    });
    UI.el('btnQtyPlus')?.addEventListener('click', () => {
        const i = UI.el('modalCantidad');
        i.value = parseInt(i.value) + 1;
    });
    UI.el('btnModalAceptar')?.addEventListener('click', () => {
        cerrarModal(parseInt(UI.el('modalCantidad').value) || 1);
    });
    UI.el('btnModalCancelar')?.addEventListener('click', () => cerrarModal(null));
    UI.el('modalOverlay')?.addEventListener('click', e => {
        if (e.target === UI.el('modalOverlay')) cerrarModal(null);
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') cerrarModal(null);
        if (e.key === 'Enter' && !UI.el('modalOverlay').classList.contains('hidden')) {
            cerrarModal(parseInt(UI.el('modalCantidad').value) || 1);
        }
    });

    async function addProducto(nombre) {
        const cant = await abrirModal(nombre);
        if (cant === null || cant < 1) return;
        lista.agregar(nombre, cant);
        Session.setLista(lista);
        renderContador(nombre);
    }

    // ── Carrito colapsable (móvil) ────────────────────────────────────────────
    let carritoAbierto = true;
    UI.el('carritoToggle')?.addEventListener('click', () => {
        carritoAbierto = !carritoAbierto;
        UI.el('carritoBody').classList.toggle('hidden', !carritoAbierto);
        UI.el('carritoToggle').querySelector('span').textContent = carritoAbierto ? 'Ocultar carrito' : 'Ver carrito';
        UI.el('carritoToggle').textContent = (carritoAbierto ? '▼ ' : '▲ ') + (carritoAbierto ? 'Ocultar carrito' : 'Ver carrito');
    });

    function renderContador(nombreNuevo = null) {
        const t = lista.total();
        UI.text('contadorLista', t > 0 ? `${t} artículos en lista` : 'Lista vacía');
        UI.text('carritoTotal', t);
        const items = UI.el('carritoItems');
        if (!lista.productos.length) {
            items.innerHTML = '<span class="carrito-vacio">Selecciona productos para añadirlos</span>';
            return;
        }
        items.innerHTML = lista.productos.map(([n, q]) => `
            <span class="carrito-chip${n === nombreNuevo ? ' carrito-chip--new' : ''}" data-chip="${n}">
                ${n}
                <span class="carrito-chip__qty">${q}</span>
                <button class="carrito-chip__rm" data-nombre="${n}" title="Quitar" aria-label="Quitar ${n}">✕</button>
            </span>`).join('');
        items.querySelectorAll('.carrito-chip__rm').forEach(btn =>
            btn.addEventListener('click', () => {
                lista.eliminar(btn.dataset.nombre);
                Session.setLista(lista);
                renderContador();
            })
        );
        // Quitar clase animación tras terminar
        items.querySelectorAll('.carrito-chip--new').forEach(chip =>
            chip.addEventListener('animationend', () => chip.classList.remove('carrito-chip--new'), { once: true })
        );
    }

    UI.el('btnGuardar')?.addEventListener('click', () => {
        if (lista.productos.length === 0) { UI.flash('La lista está vacía', 'error'); return; }
        Session.saveListaLocal(lista.toJSON());
        Session.clearLista();
        UI.flash('Lista guardada');
        renderContador();
    });

    UI.el('btnMostrar')?.addEventListener('click', () => {
        if (lista.productos.length === 0) { UI.flash('La lista está vacía', 'error'); return; }
        location.href = 'lista.html';
    });

    UI.el('btnListas')?.addEventListener('click', () => { location.href = 'historial.html'; });
}

// ── Page: LISTA ───────────────────────────────────────────────────────────────
function initLista() {
    const user = Session.getUser();
    if (!user) { location.href = 'login.html'; return; }
    renderHeader(user);
    const lista = Session.getLista(user.usuario);

    function render() {
        const c = UI.el('listaContainer');
        if (!lista.productos.length) {
            c.innerHTML = '<p class="lista-vacia">No hay productos en la lista</p>';
            return;
        }
        c.innerHTML = `
            <table class="lista-tabla">
                <thead><tr><th>Producto</th><th>Cantidad</th><th class="no-print"></th></tr></thead>
                <tbody>${lista.productos.map(([n, q]) => `
                    <tr>
                        <td>${n}</td>
                        <td>
                            <input type="number" class="qty-input" data-nombre="${n}"
                                   value="${q}" min="1" max="99">
                        </td>
                        <td class="no-print">
                            <button class="btn-icon btn-eliminar" data-nombre="${n}"
                                    title="Eliminar" aria-label="Eliminar ${n}">✕</button>
                        </td>
                    </tr>`).join('')}
                </tbody>
                <tfoot>
                    <tr><td><strong>Total artículos</strong></td>
                        <td><strong>${lista.total()}</strong></td>
                        <td class="no-print"></td></tr>
                </tfoot>
            </table>`;
        c.querySelectorAll('.qty-input').forEach(input =>
            input.addEventListener('change', () => {
                const cant = parseInt(input.value, 10);
                if (isNaN(cant) || cant < 1) { input.value = 1; return; }
                const idx = lista.productos.findIndex(p => p[0] === input.dataset.nombre);
                if (idx >= 0) { lista.productos[idx][1] = cant; Session.setLista(lista); render(); }
            })
        );
        c.querySelectorAll('.btn-eliminar').forEach(btn =>
            btn.addEventListener('click', () => {
                lista.eliminar(btn.dataset.nombre);
                Session.setLista(lista);
                render();
            })
        );
    }

    render();

    UI.el('formAddProducto')?.addEventListener('submit', e => {
        e.preventDefault();
        const nombre = UI.val('nuevoProducto');
        const cant   = parseInt(UI.val('nuevaCantidad'), 10) || 1;
        if (!nombre) return;
        lista.agregar(nombre, cant);
        Session.setLista(lista);
        UI.el('nuevoProducto').value = '';
        UI.el('nuevaCantidad').value = '1';
        render();
    });

    UI.el('btnImprimir')?.addEventListener('click', () => window.print());

    UI.el('btnVolver')?.addEventListener('click', () => { location.href = 'productos.html'; });

    UI.el('btnGuardar')?.addEventListener('click', () => {
        if (!lista.productos.length) return;
        Session.saveListaLocal(lista.toJSON());
        Session.clearLista();
        UI.flash('Lista guardada');
        setTimeout(() => { location.href = 'historial.html'; }, 1200);
    });
}

// ── Page: HISTORIAL ───────────────────────────────────────────────────────────
function initHistorial() {
    const user = Session.getUser();
    if (!user) { location.href = 'login.html'; return; }

    renderHeader(user);
    UI.el('btnNuevaLista')?.addEventListener('click', () => { location.href = 'productos.html'; });

    let listas = Session.getListas(user.usuario);
    const c = UI.el('historialContainer');

    function render() {
        if (!listas.length) { c.innerHTML = '<p class="lista-vacia">No tienes listas guardadas</p>'; return; }
        c.innerHTML = listas.map(l => `
            <div class="historial-card">
                <div class="historial-card__header" data-id="${l.id}">
                    <span class="historial-fecha">${l.fecha}</span>
                    <span class="historial-total">${l.productos.reduce((s,p) => s + p[1], 0)} artículos</span>
                    <div class="historial-card__actions">
                        <button class="btn btn-secondary btn-sm btn-recuperar" data-id="${l.id}" title="Recuperar lista">Recuperar</button>
                        <button class="btn-icon btn-eliminar-lista" data-id="${l.id}" title="Eliminar">✕</button>
                    </div>
                </div>
                <div class="historial-card__body hidden" id="detalle-${l.id}">
                    ${(() => {
                        const cats = {};
                        l.productos.forEach(([n, q]) => {
                            const p = CATALOGO.productos.find(p => p.nombre === n);
                            const cat = p ? p.tipo : 'Otros';
                            if (!cats[cat]) cats[cat] = [];
                            cats[cat].push([n, q]);
                        });
                        return Object.entries(cats).map(([cat, prods]) => `
                            <div class="historial-categoria">
                                <span class="historial-cat-label">${cat}</span>
                                <ul class="historial-detalle">
                                    ${prods.map(([n, q]) => `<li>${n}<span class="badge">${q}</span></li>`).join('')}
                                </ul>
                            </div>`).join('');
                    })()}
                </div>
            </div>`).join('');

        c.querySelectorAll('.historial-card__header').forEach(h =>
            h.addEventListener('click', e => {
                if (e.target.closest('.historial-card__actions')) return;
                UI.el(`detalle-${h.dataset.id}`)?.classList.toggle('hidden');
            })
        );

        c.querySelectorAll('.btn-recuperar').forEach(btn =>
            btn.addEventListener('click', e => {
                e.stopPropagation();
                const l = listas.find(l => l.id === btn.dataset.id);
                if (!l) return;
                Session.setLista(new Lista({ usuario: user.usuario, productos: l.productos }));
                location.href = 'lista.html';
            })
        );

        c.querySelectorAll('.btn-eliminar-lista').forEach(btn =>
            btn.addEventListener('click', e => {
                e.stopPropagation();
                if (!confirm('¿Eliminar esta lista?')) return;
                Session.deleteListaLocal(btn.dataset.id);
                listas = listas.filter(l => l.id !== btn.dataset.id);
                render();
            })
        );
    }

    render();
}

// ── Router ────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    const page = location.pathname.split('/').pop().replace('.html', '') || 'login';
    const pages = {
        login:     initLogin,
        registro:  initRegistro,
        productos: initProductos,
        lista:     initLista,
        historial: initHistorial
    };
    pages[page]?.();
});
