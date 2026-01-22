const mongoose = require('mongoose');

const deliveryItemSchema = new mongoose.Schema({
  inventoryItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Inventory',
    required: true
  },
  cantidad: {
    type: Number,
    required: true,
    min: 1
  },
  unidadMedida: {
    type: String,
    required: true
  }
});

const deliverySchema = new mongoose.Schema({
  numeroEntrega: {
    type: String,
    unique: true,
    required: true
  },
  beneficiario: {
    nombre: {
      type: String,
      required: true,
      trim: true
    },
    identificacion: {
      type: String,
      required: true,
      trim: true
    },
    telefono: {
      type: String,
      trim: true
    },
    direccion: {
      type: String,
      required: true,
      trim: true
    },
    numeroFamiliares: {
      type: Number,
      default: 1,
      min: 1
    }
  },
  items: [deliveryItemSchema],
  tipoEntrega: {
    type: String,
    enum: ['emergencia', 'programada', 'especial'],
    default: 'programada'
  },
  prioridad: {
    type: String,
    enum: ['baja', 'media', 'alta', 'urgente'],
    default: 'media'
  },
  estado: {
    type: String,
    enum: ['pendiente', 'preparando', 'en_camino', 'entregada', 'cancelada'],
    default: 'pendiente'
  },
  fechaProgramada: {
    type: Date,
    required: true
  },
  fechaEntregaReal: {
    type: Date
  },
  responsable: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  conductor: {
    nombre: {
      type: String,
      trim: true
    },
    telefono: {
      type: String,
      trim: true
    },
    vehiculo: {
      type: String,
      trim: true
    }
  },
  observaciones: {
    type: String,
    trim: true
  },
  evidencias: [{
    tipo: {
      type: String,
      enum: ['foto', 'firma', 'documento']
    },
    url: {
      type: String
    },
    descripcion: {
      type: String
    }
  }],
  valorTotal: {
    type: Number,
    default: 0
  },
  firmaRecepcion: {
    type: String
  },
  horaRecepcion: {
    type: Date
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

// Generar número de entrega automático
deliverySchema.pre('save', async function(next) {
  this.updatedAt = Date.now();
  
  if (!this.numeroEntrega) {
    const count = await mongoose.model('Delivery').countDocuments();
    const date = new Date();
    this.numeroEntrega = `ENT-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}-${String(count + 1).padStart(5, '0')}`;
  }
  
  next();
});

// Índices para búsquedas más eficientes
deliverySchema.index({ numeroEntrega: 1 });
deliverySchema.index({ 'beneficiario.identificacion': 1 });
deliverySchema.index({ estado: 1, fechaProgramada: 1 });

module.exports = mongoose.model('Delivery', deliverySchema);
