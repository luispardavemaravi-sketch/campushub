import { Router } from 'express';
import { obtenerEstadisticas } from '../controllers/estadisticas.controller.js';
import { soloAdmin, verificarToken } from '../middlewares/auth.js';
const router = Router();
router.get('/', verificarToken, soloAdmin, obtenerEstadisticas);
export default router;
