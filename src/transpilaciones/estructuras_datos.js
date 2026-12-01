// src/transpilaciones/estructuras_datos.js

export function transpilarEstructurasDatos(codigoPython) {
    let codigoJS = codigoPython;

    // 1. Traducir .append() de listas a .push() de JS
    // Ejemplo: mi_lista.append(5) -> mi_lista.push(5)
    const regexAppend = /([a-zA-Z_]\w*)\.append\s*\((.*?)\)/g;
    codigoJS = codigoJS.replace(regexAppend, '$1.push($2)');

    // 2. Traducir len(variable) a variable.length
    // Ejemplo: len(mi_lista) -> mi_lista.length
    const regexLen = /len\s*\(\s*([a-zA-Z_]\w*)\s*\)/g;
    codigoJS = codigoJS.replace(regexLen, '$1.length');

    // 3. Traducir índices negativos en listas
    // En Python lista[-1] es el último elemento. En JS no existe, así que lo calculamos:
    // Ejemplo: mi_lista[-1] -> mi_lista[mi_lista.length - 1]
    const regexIndiceNegativo = /([a-zA-Z_]\w*)\[\s*-\s*(\d+)\s*\]/g;
    codigoJS = codigoJS.replace(regexIndiceNegativo, '$1[$1.length - $2]');

    // 4. Traducir métodos de diccionarios
    // Ejemplo: mi_dict.keys() -> Object.keys(mi_dict)
    const regexKeys = /([a-zA-Z_]\w*)\.keys\s*\(\s*\)/g;
    codigoJS = codigoJS.replace(regexKeys, 'Object.keys($1)');

    // Ejemplo: mi_dict.values() -> Object.values(mi_dict)
    const regexValues = /([a-zA-Z_]\w*)\.values\s*\(\s*\)/g;
    codigoJS = codigoJS.replace(regexValues, 'Object.values($1)');

    // Nota: La creación de listas [1, 2, 3] y diccionarios {"a": 1} es idéntica en JS,
    // por lo que no requiere traducción, el transpilador de variables ya las captura con "let".

    return codigoJS;
}