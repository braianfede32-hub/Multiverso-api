import express from 'express';
import {
  getAllPersonajes,
  getPersonajesByUniverso,
  getPersonajeById,
  createPersonaje,
  updatePersonaje,
  deletePersonaje,
  getHabilidadesByPersonaje,
  getObjetosByPersonaje,
  createHabilidad,
  createObjeto,
  getGruposByPersonaje,
  createGrupo,
  asignarGrupo,
} from '../controllers/personajesController.js';

const router = express.Router();

// Relaciones (ANTES de /:id)
router.get('/:id/habilidades',   getHabilidadesByPersonaje);
router.post('/:id/habilidades',  createHabilidad);
router.get('/:id/objetos',       getObjetosByPersonaje);
router.post('/:id/objetos',      createObjeto);
router.get('/:id/grupos',        getGruposByPersonaje);
router.post('/:id/grupos',       createGrupo);       // crea grupo nuevo y lo asigna
router.post('/:id/grupos/asignar', asignarGrupo);    // asigna grupo existente

// CRUD
router.get('/',                      getAllPersonajes);
router.get('/universo/:id_universo', getPersonajesByUniverso);
router.get('/:id',                   getPersonajeById);
router.post('/',                     createPersonaje);
router.put('/:id',                   updatePersonaje);
router.delete('/:id',                deletePersonaje);

export default router;
