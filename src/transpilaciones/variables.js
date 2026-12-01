// src/transpilaciones/variables.js

export function transpilarVariables(codigoPython) {
    // 1. Reemplazos globales de tipos de datos básicos
    let codigoJS = codigoPython
        .replace(/\bTrue\b/g, 'true')
        .replace(/\bFalse\b/g, 'false')
        .replace(/\bNone\b/g, 'null');

    const lineas = codigoJS.split('\n');
    const variablesDeclaradas = new Set(); // Guarda variables para no usar "let" dos veces

    const lineasTranspiladas = lineas.map(linea => {
        let lineaActual = linea;

        // Si la línea está vacía, la dejamos igual
        if (lineaActual.trim() === '') return lineaActual;

        // Obtener la indentación (espacios iniciales)
        const matchIndent = lineaActual.match(/^(\s*)/);
        const indentacion = matchIndent[1];

        // Manejar comentarios de Python (#) a JS (//)
        if (lineaActual.trim().startsWith('#')) {
            return lineaActual.replace(/#/g, '//');
        }
        // Comentarios al final de la línea (ej: x = 5 # hola)
        lineaActual = lineaActual.replace(/\s+#(.*)$/g, ' // $1');

        // 2. Detectar la palabra 'return'
        if (lineaActual.trim().startsWith('return ')) {
            let valorRetorno = lineaActual.trim().slice(7).trim();
            // Si hay un valor de retorno y no termina en punto y coma, se lo agregamos
            if (valorRetorno !== '' && !valorRetorno.endsWith(';')) {
                return `${indentacion}return ${valorRetorno};`;
            }
            return lineaActual;
        }

        // 3. Detectar asignaciones simples (ej: edad = 25 o nombre = "Juan")
        // Regex: espacios + nombre de variable + igual (que no sea ==) + el valor
        const regexAsignacion = /^(\s*)([a-zA-Z_]\w*)\s*=\s*(?!=)(.*)$/;
        const match = lineaActual.match(regexAsignacion);

        if (match) {
            const nombreVar = match[2];
            let valor = match[3].trim();

            // Quitar el punto y coma si el usuario lo escribió por error
            if (valor.endsWith(';')) {
                valor = valor.slice(0, -1).trim();
            }

            // Si ya está declarada, no usamos "let" (es una reasignación)
            let declaracion = 'let ';
            if (variablesDeclaradas.has(nombreVar)) {
                declaracion = '';
            } else {
                variablesDeclaradas.add(nombreVar);
            }

            // Retornamos la línea con sintaxis de JS
            return `${indentacion}${declaracion}${nombreVar} = ${valor};`;
        }

        // Si no es comentario, return ni asignación, se devuelve la línea tal cual
        // (Los prints y estructuras de control ya fueron procesados antes)
        return lineaActual;
    });

    return lineasTranspiladas.join('\n');
}