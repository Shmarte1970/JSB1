'use strict';

class Lista {
    #id; #usuario; #fecha; #productos;

    constructor({ id = null, usuario, fecha = null, productos = [] }) {
        this.#id        = id;
        this.#usuario   = usuario;
        this.#fecha     = fecha || new Date().toISOString().split('T')[0];
        this.#productos = productos.map(p => [...p]); // [[nombre, cantidad], ...]
    }

    get id()        { return this.#id; }
    set id(v)       { this.#id = v; }
    get usuario()   { return this.#usuario; }
    set usuario(v)  { this.#usuario = v; }
    get fecha()     { return this.#fecha; }
    set fecha(v)    { this.#fecha = v; }
    get productos() { return this.#productos; }
    set productos(v){ this.#productos = v; }

    agregar(nombre, cantidad = 1) {
        const idx = this.#productos.findIndex(p => p[0] === nombre);
        if (idx >= 0) {
            this.#productos[idx][1] += cantidad;
        } else {
            this.#productos.push([nombre, cantidad]);
        }
    }

    eliminar(nombre) {
        this.#productos = this.#productos.filter(p => p[0] !== nombre);
    }

    total() {
        return this.#productos.reduce((sum, p) => sum + p[1], 0);
    }

    toJSON() {
        return {
            id:        this.#id,
            usuario:   this.#usuario,
            fecha:     this.#fecha,
            productos: this.#productos
        };
    }

    toString() { return JSON.stringify(this.toJSON()); }
}
