// src/transpilaciones/index.js

import { transpilarControlFlujo } from './control_flujo.js';
import { transpilarEstructurasDatos } from './estructuras_datos.js';
import { transpilarVariables } from './variables.js';
import { transpilarImpresiones } from './impresiones.js';

export function transpilarCodigoCompleto(codigoPython) {
    let codigoJS = codigoPython;

    // 1. Flujo (if, while, for) - Agrega las { }
    codigoJS = transpilarControlFlujo(codigoJS);
    
    // 2. Estructuras de datos (append, len, índices negativos, keys)
    codigoJS = transpilarEstructurasDatos(codigoJS);

    // 3. Variables (let, true, false)
    codigoJS = transpilarVariables(codigoJS);
    
    // 4. Impresiones (console.log, f-strings)
    codigoJS = transpilarImpresiones(codigoJS);

    return codigoJS;
}

