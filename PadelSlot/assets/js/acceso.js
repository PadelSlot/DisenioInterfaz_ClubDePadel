// Inicio de sesión: envía al panel de administración o al portal del socio
// según el perfil elegido arriba («Socio del club» o «Administrador / Staff»).
// No se envían los datos en la URL, para que la contraseña no quede a la vista.
document.addEventListener('DOMContentLoaded', () => {
    const formulario = document.querySelector('.acceso form.formulario');

    if (!formulario) {
        return;
    }

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        const elegido = document.querySelector('input[name="perfil"]:checked');
        const destino = elegido && elegido.value === 'staff' ? 'inicioAdmin.html' : 'inicioSocio.html';
        window.location.href = destino;
    });
});
