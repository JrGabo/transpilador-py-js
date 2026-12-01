// src/transpilaciones/control_flujo.js

export function transpilarControlFlujo(codigoPython) {
    const lineas = codigoPython.split('\n');
    const resultado = [];
    const pilaBloques = []; 

    for (let i = 0; i < lineas.length; i++) {
        let linea = lineas[i];
        let lineaTrim = linea.trim();

        if (lineaTrim === '' || lineaTrim.startsWith('#')) {
            resultado.push(linea);
            continue;
        }

        const matchIndent = linea.match(/^(\s*)/);
        const indentacion = matchIndent[1];

        // 1. DETECTAR CIERRE DE BLOQUES
        while (pilaBloques.length > 0 && indentacion.length <= pilaBloques[pilaBloques.length - 1].indent.length) {
            const ultimoBloque = pilaBloques[pilaBloques.length - 1];
            
            if (indentacion.length === ultimoBloque.indent.length) {
                // Excepciones para no cerrar el bloque (if/elif/else y try/except/finally)
                if (ultimoBloque.type === 'if' && (lineaTrim.startsWith('elif ') || lineaTrim === 'else:')) {
                    break; 
                }
                if (ultimoBloque.type === 'try' && (lineaTrim.startsWith('except') || lineaTrim === 'finally:')) {
                    break;
                }
                if (ultimoBloque.type === 'except' && lineaTrim === 'finally:') {
                    break;
                }
            }
            // Cerramos el bloque (agregando la llave con la misma indentación)
            resultado.push(ultimoBloque.indent + '}');
            pilaBloques.pop();
        }

        // 2. PROCESAR ESTRUCTURAS
        if (lineaTrim.startsWith('if ') && lineaTrim.endsWith(':')) {
            const condicion = lineaTrim.slice(3, -1).trim();
            resultado.push(`${indentacion}if (${condicion}) {`);
            pilaBloques.push({ indent: indentacion, type: 'if' });
        } 
        else if (lineaTrim.startsWith('elif ') && lineaTrim.endsWith(':')) {
            const condicion = lineaTrim.slice(5, -1).trim();
            resultado.push(`${indentacion}} else if (${condicion}) {`);
        } 
        else if (lineaTrim === 'else:') {
            resultado.push(`${indentacion}} else {`);
        }
        else if (lineaTrim.startsWith('while ') && lineaTrim.endsWith(':')) {
            const condicion = lineaTrim.slice(6, -1).trim();
            resultado.push(`${indentacion}while (${condicion}) {`);
            pilaBloques.push({ indent: indentacion, type: 'loop' });
        }
        else if (lineaTrim.startsWith('for ') && lineaTrim.endsWith(':')) {
            const contenidoFor = lineaTrim.slice(4, -1).trim(); 
            const matchFor = contenidoFor.match(/^([a-zA-Z_]\w*)\s+in\s+(.+)$/);

            if (matchFor) {
                const variable = matchFor[1];
                const iterable = matchFor[2].trim();

                if (iterable.startsWith('range(') && iterable.endsWith(')')) {
                    const argsStr = iterable.slice(6, -1);
                    const args = argsStr.split(',').map(a => a.trim());
                    let inicio = "0", fin = args[0], paso = "1";

                    if (args.length === 2) { inicio = args[0]; fin = args[1]; } 
                    else if (args.length === 3) { inicio = args[0]; fin = args[1]; paso = args[2]; }

                    let operador = paso.startsWith('-') ? ">" : "<";
                    resultado.push(`${indentacion}for (let ${variable} = ${inicio}; ${variable} ${operador} ${fin}; ${variable} += ${paso}) {`);
                } else {
                    resultado.push(`${indentacion}for (const ${variable} of ${iterable}) {`);
                }
                pilaBloques.push({ indent: indentacion, type: 'loop' });
            } else {
                resultado.push(linea);
            }
        }
        // --- NUEVO: FUNCIONES ---
        else if (lineaTrim.startsWith('def ') && lineaTrim.endsWith(':')) {
            // def mi_funcion(a, b):  ->  function mi_funcion(a, b) {
            const firma = lineaTrim.slice(4, -1).trim(); 
            resultado.push(`${indentacion}function ${firma} {`);
            pilaBloques.push({ indent: indentacion, type: 'def' });
        }
        // --- NUEVO: CONTROL DE ERRORES ---
        else if (lineaTrim === 'try:') {
            resultado.push(`${indentacion}try {`);
            pilaBloques.push({ indent: indentacion, type: 'try' });
        }
        else if (lineaTrim.startsWith('except')) {
            // except Exception as e:  ->  catch (e) {
            let nombreError = "e";
            const matchAs = lineaTrim.match(/as\s+([a-zA-Z_]\w*)/);
            if (matchAs) { nombreError = matchAs[1]; }
            
            resultado.push(`${indentacion}} catch (${nombreError}) {`);
            pilaBloques[pilaBloques.length - 1].type = 'except'; // Cambiamos el tipo
        }
        else if (lineaTrim === 'finally:') {
            resultado.push(`${indentacion}} finally {`);
            pilaBloques[pilaBloques.length - 1].type = 'finally';
        }
        else {
            resultado.push(linea);
        }
    }

    // Cerrar bloques pendientes al final
    while (pilaBloques.length > 0) {
        resultado.push(pilaBloques[pilaBloques.length - 1].indent + '}');
        pilaBloques.pop();
    }

    return resultado.join('\n');
}