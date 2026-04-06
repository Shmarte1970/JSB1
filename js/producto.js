'use strict';

class Producto {
    #nombre; #tipo; #enlace;

    constructor({ nombre, tipo, enlace }) {
        this.#nombre = nombre;
        this.#tipo   = tipo;
        this.#enlace = enlace;
    }

    get nombre()  { return this.#nombre; }
    set nombre(v) { this.#nombre = v; }
    get tipo()    { return this.#tipo; }
    set tipo(v)   { this.#tipo = v; }
    get enlace()  { return this.#enlace; }
    set enlace(v) { this.#enlace = v; }

    toJSON()   { return { nombre: this.#nombre, tipo: this.#tipo, enlace: this.#enlace }; }
    toString() { return JSON.stringify(this.toJSON()); }
}
