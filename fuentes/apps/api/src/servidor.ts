import { app } from './app.js';
import { iniciarAvisosAutomaticos } from './modulos/avisos/avisos.servicio.js';

const puerto = Number(process.env.API_PORT ?? 3000);
app.listen(puerto, () => {
  console.log(`API Mucho Texto en http://localhost:${puerto}  ·  docs: http://localhost:${puerto}/api/docs`);
});

// RF-07.5 Avisos automáticos (vencimientos, reservas, multas y descuentos).
iniciarAvisosAutomaticos();
