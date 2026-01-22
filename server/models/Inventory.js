const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  unidadMedida: {
    type: String,
    required: true,
    enum: ['unidades', 'kilogramos', 'litros', 'metros', 'cajas', 'paquetes', 'toneladas'],
    default: 'unidades'
  },
  proveedor: {
    type: String,
    required: true,
    trim: true
  },
  cantidadDisponible: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  esPerecedero: {
    type: Boolean,
    default: false
  },
  categoria: {
    type: String,
    required: true,
    enum: ['alimentos', 'aseo', 'cocina', 'otros'],
    default: 'otros'
  },
  descripcion: {
    type: String,
    trim: true
  },
  fechaVencimiento: {
    type: Date
  },
  ubicacion: {
    type: String,
    trim: true
  },
  nivelMinimo: {
    type: Number,
    default: 10,
    min: 0
  },
  costoUnitario: {
    type: Number,
    default: 0,
    min: 0
  },
  imagenUrl: {
    type: String
  },
  estado: {
    type: String,
    enum: ['disponible', 'bajo_stock', 'agotado'],
    default: 'disponible'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Middleware para actualizar el estado según la cantidad disponible
inventorySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  if (this.cantidadDisponible === 0) {
    this.estado = 'agotado';
  } else if (this.cantidadDisponible <= this.nivelMinimo) {
    this.estado = 'bajo_stock';
  } else {
    this.estado = 'disponible';
  }
  
  next();
});

// Método para reducir inventario
inventorySchema.methods.reducirInventario = async function(cantidad) {
  if (this.cantidadDisponible < cantidad) {
    throw new Error('Cantidad insuficiente en inventario');
  }
  this.cantidadDisponible -= cantidad;
  return await this.save();
};

// Método para aumentar inventario
inventorySchema.methods.aumentarInventario = async function(cantidad) {
  this.cantidadDisponible += cantidad;
  return await this.save();
};

module.exports = mongoose.model('Inventory', inventorySchema);
