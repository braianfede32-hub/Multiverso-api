import express from 'express';
import {
  getAllUniversos,
  getUniversoById,
  createUniverso,
  updateUniverso,
  deleteUniverso,
  getDimensionesByUniverso,
  createDimension,
} from '../controllers/universosController.js';

const router = express.Router();

router.get('/',                      getAllUniversos);
router.get('/:id',                   getUniversoById);
router.post('/',                     createUniverso);
router.put('/:id',                   updateUniverso);
router.delete('/:id',                deleteUniverso);
router.get('/:id/dimensiones',       getDimensionesByUniverso);
router.post('/:id/dimensiones',      createDimension);

export default router;
