const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  apellido: {
    type: String,
    required: true,
    trim: true
  },
  razonSocial: {
    type: String,
    required: true,
    trim: true
  },
  nit: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  telefono: {
    type: String,
    required: true,
    trim: true
  },
  correoInstitucional: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  nombreContacto: {
    type: String,
    required: true,
    trim: true
  },
  direccion: {
    type: String,
    trim: true
  },
  ciudad: {
    type: String,
    trim: true
  },
  pais: {
    type: String,
    default: 'Colombia',
    trim: true
  },
  tipoProveedor: {
    type: String,
    enum: ['alimentos', 'aseo', 'cocina', 'medicamentos', 'construccion', 'transporte', 'otros'],
    default: 'otros'
  },
  estado: {
    type: String,
    enum: ['activo', 'inactivo', 'suspendido'],
    default: 'activo'
  },
  calificacion: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  observaciones: {
    type: String,
    trim: true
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

// Middleware para actualizar timestamp
supplierSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Índices para búsquedas más eficientes
supplierSchema.index({ nit: 1 });
supplierSchema.index({ razonSocial: 1 });
supplierSchema.index({ estado: 1 });

// Método para obtener nombre completo
supplierSchema.virtual('nombreCompleto').get(function() {
  return `${this.nombre} ${this.apellido}`;
});

module.exports = mongoose.model('Supplier', supplierSchema);
