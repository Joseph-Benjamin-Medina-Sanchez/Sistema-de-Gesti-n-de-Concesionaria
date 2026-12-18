const express = require('express');
const {
  listarVehiculos,
  obtenerVehiculoPorId,
  crearVehiculo,
  actualizarVehiculo,
  eliminarVehiculo,
} = require('../controllers/vehiculoController');

const router = express.Router();

router.get('/', listarVehiculos);
router.get('/:id', obtenerVehiculoPorId);
router.post('/', crearVehiculo);
router.put('/:id', actualizarVehiculo);
router.delete('/:id', eliminarVehiculo);

module.exports = router;
