// Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
// Font Awesome
import '@fortawesome/fontawesome-free/css/all.min.css';
// CSS propio
import './css/main.css';
// src/index.js
// src/index.js
import { transpilarCodigoCompleto } from './transpilaciones/index.js';
document.addEventListener('DOMContentLoaded', () => {
    // Elementos del DOM
    const btnTranspilar = document.getElementById('btn-transpilar');
    const btnLimpiar = document.getElementById('btn-limpiar');
    const btnCopiar = document.getElementById('btn-copiar');
    const inputPython = document.getElementById('python-code');
    const outputJS = document.getElementById('js-code');
    // 1. Lógica del Botón Transpilar
    btnTranspilar.addEventListener('click', () => {
        const codigoEntrada = inputPython.value;

        if (codigoEntrada.trim() === '') {
            alert('Por favor, ingresa algún código Python primero.');
            return;
        }
        const codigoSalida = transpilarCodigoCompleto(codigoEntrada);
        outputJS.value = codigoSalida;
    });
    // 2. Lógica del Botón Limpiar
    btnLimpiar.addEventListener('click', () => {
        // Limpiamos ambos textareas
        inputPython.value = '';
        outputJS.value = '';
        // Ponemos el cursor de vuelta en el área de Python
        inputPython.focus();
    });

    // 3. Lógica del Botón Copiar
    btnCopiar.addEventListener('click', async () => {
        const codigoParaCopiar = outputJS.value;

        if (codigoParaCopiar.trim() === '') {
            alert('No hay código JavaScript para copiar.');
            return;
        }
        try {
            // API moderna para copiar al portapapeles
            await navigator.clipboard.writeText(codigoParaCopiar);
            
            // Efecto visual de éxito
            const textoOriginal = btnCopiar.innerHTML;
            btnCopiar.innerHTML = '¡Copiado con éxito!';
            btnCopiar.classList.remove('btn-outline-primary');
            btnCopiar.classList.add('btn-success');
            // Restaurar el botón después de 2 segundos
            setTimeout(() => {
                btnCopiar.innerHTML = textoOriginal;
                btnCopiar.classList.remove('btn-success');
                btnCopiar.classList.add('btn-outline-primary');
            }, 2000);
        } catch (err) {
            console.error('Error al copiar al portapapeles: ', err);
            alert('Hubo un error al intentar copiar el código.');
        }
    });
});