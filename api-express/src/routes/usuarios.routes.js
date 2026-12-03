import { Router } from 'express';
import { listarUsuarios, obtenerUsuario } from '../controllers/usuarios.controller.js';
import { verificarToken } from '../middlewares/auth.js';
const router = Router();
router.get('/', verificarToken, listarUsuarios);
router.get('/:id', verificarToken, obtenerUsuario);
export default router;
