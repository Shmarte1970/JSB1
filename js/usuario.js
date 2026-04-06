'use strict';

class Usuario {
    #nombre; #apellidos; #direccion; #poblacion;
    #codigoPostal; #telefono; #correo; #usuario; #contrasena;

    constructor({ nombre, apellidos, direccion, poblacion, codigoPostal,
                  telefono, correo, usuario, contrasena }) {
        this.#nombre       = nombre;
        this.#apellidos    = apellidos;
        this.#direccion    = direccion;
        this.#poblacion    = poblacion;
        this.#codigoPostal = codigoPostal;
        this.#telefono     = telefono;
        this.#correo       = correo;
        this.#usuario      = usuario;
        this.#contrasena   = contrasena;
    }

    get nombre()        { return this.#nombre; }
    set nombre(v)       { this.#nombre = v; }
    get apellidos()     { return this.#apellidos; }
    set apellidos(v)    { this.#apellidos = v; }
    get direccion()     { return this.#direccion; }
    set direccion(v)    { this.#direccion = v; }
    get poblacion()     { return this.#poblacion; }
    set poblacion(v)    { this.#poblacion = v; }
    get codigoPostal()  { return this.#codigoPostal; }
    set codigoPostal(v) { this.#codigoPostal = v; }
    get telefono()      { return this.#telefono; }
    set telefono(v)     { this.#telefono = v; }
    get correo()        { return this.#correo; }
    set correo(v)       { this.#correo = v; }
    get usuario()       { return this.#usuario; }
    set usuario(v)      { this.#usuario = v; }
    get contrasena()    { return this.#contrasena; }
    set contrasena(v)   { this.#contrasena = v; }

    toJSON() {
        return {
            nombre:       this.#nombre,
            apellidos:    this.#apellidos,
            direccion:    this.#direccion,
            poblacion:    this.#poblacion,
            codigoPostal: this.#codigoPostal,
            telefono:     this.#telefono,
            correo:       this.#correo,
            usuario:      this.#usuario,
            contrasena:   this.#contrasena
        };
    }

    toString() { return JSON.stringify(this.toJSON()); }
}
