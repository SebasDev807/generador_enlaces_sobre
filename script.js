document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('link-form');
    const toast = document.getElementById('toast');
    const submitBtn = form.querySelector('.generate-btn');
    const originalBtnContent = submitBtn.innerHTML;

    // URL base de la invitación
    const BASE_URL = 'https://sobre-boda.vercel.app/';

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const invitado = document.getElementById('invitado').value.trim();
        const genero = document.getElementById('genero').value;
        const mesa = document.getElementById('mesa').value.trim();
        const errorSpan = document.getElementById('invitado-error');

        // Validación del nombre
        const invitadoInput = document.getElementById('invitado');
        if (!invitado) {
            errorSpan.classList.add('visible');
            invitadoInput.classList.add('error-field');
            invitadoInput.focus();
            return;
        }
        errorSpan.classList.remove('visible');
        invitadoInput.classList.remove('error-field');

        // Construir URL con parámetros
        const params = new URLSearchParams();
        params.append('invitado', invitado);
        
        // genero: si está vacío se omite (sin título), si tiene valor se envía
        // FM se mapea a "Familia" en la invitación, el parámetro g=FM indica eso
        if (genero) {
            params.append('g', genero);
        }
        
        if (mesa) {
            params.append('mesa', mesa);
        }

        const finalUrl = `${BASE_URL}?${params.toString()}`;

        // Feedback visual en el botón de que se está copiando
        submitBtn.innerHTML = `
            <span>Generando y Copiando...</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.59-9.21l-5.94 5.94"/></svg>
        `;
        submitBtn.style.opacity = '0.8';
        submitBtn.style.pointerEvents = 'none';

        // Copiar al portapapeles directamente
        try {
            await navigator.clipboard.writeText(finalUrl);
            showToast();
        } catch (err) {
            console.error('Error al copiar: ', err);
            // Fallback para navegadores antiguos o sin permisos de portapapeles (http)
            const textArea = document.createElement("textarea");
            textArea.value = finalUrl;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                showToast();
            } catch (fallbackErr) {
                console.error('Fallback falló: ', fallbackErr);
                alert("Tu navegador no soporta copiado automático. URL generada: \n\n" + finalUrl);
            }
            document.body.removeChild(textArea);
        } finally {
            // Restaurar botón
            setTimeout(() => {
                submitBtn.innerHTML = originalBtnContent;
                submitBtn.style.opacity = '1';
                submitBtn.style.pointerEvents = 'auto';
                
                // Limpiar el formulario y poner el foco en el primer input para agilizar la carga del siguiente invitado
                form.reset();
                document.getElementById('invitado').focus();
            }, 600);
        }
    });

    function showToast() {
        // Remover clase por si ya estaba mostrándose la animación
        toast.classList.remove('hidden', 'show');
        
        // Forzar un reflow para reiniciar la transición de CSS
        void toast.offsetWidth;
        
        // Mostrar popup
        toast.classList.add('show');
        
        // Ocultar automáticamente después de 4 segundos
        setTimeout(() => {
            toast.classList.remove('show');
        }, 4000);
    }
});
