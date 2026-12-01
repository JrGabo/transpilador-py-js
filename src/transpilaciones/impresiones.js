// src/transpilaciones/impresiones.js

export function transpilarImpresiones(codigoPython) {
    let codigoJS = codigoPython;

    // 1. Manejar f-strings: f"Hola {variable}" -> `Hola ${variable}`
    // Busca una 'f' seguida de comillas simples o dobles
    const regexFString = /f(["'])(.*?)\1/g;
    codigoJS = codigoJS.replace(regexFString, (match, quote, contenido) => {
        // Cambia las llaves {var} por ${var} de JS
        const contenidoTemplate = contenido.replace(/\{([^{}]+)\}/g, '${$1}');
        return `\`${contenidoTemplate}\``; // Envuelve todo en backticks (``)
    });

    // 2. Manejar print() -> console.log()
    const regexPrint = /print\s*\((.*?)\)/g;
    codigoJS = codigoJS.replace(regexPrint, (match, contenido) => {
        return `console.log(${contenido});`;
    });

    return codigoJS;
}