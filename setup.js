/**
 * Script de configuración inicial
 * Crea un usuario administrador por defecto
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  phone: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
});

async function setup() {
  try {
    console.log('🔧 Iniciando configuración...');
    
    // Conectar a MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/disaster-response', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Conectado a MongoDB');

    const User = mongoose.model('User', userSchema);

    // Verificar si ya existe un admin
    const existingAdmin = await User.findOne({ email: 'admin@demo.com' });
    
    if (existingAdmin) {
      console.log('⚠️  Usuario admin ya existe');
      console.log('Email: admin@demo.com');
      console.log('Password: admin123');
    } else {
      // Crear usuario admin
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);

      const admin = new User({
        name: 'Administrador',
        email: 'admin@demo.com',
        password: hashedPassword,
        role: 'admin',
        phone: '3001234567',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await admin.save();
      console.log('✅ Usuario administrador creado exitosamente');
      console.log('');
      console.log('📧 Email: admin@demo.com');
      console.log('🔑 Password: admin123');
      console.log('');
      console.log('⚠️  IMPORTANTE: Cambiar la contraseña después del primer inicio de sesión');
    }

    console.log('');
    console.log('✅ Configuración completada');
    console.log('');
    console.log('Próximos pasos:');
    console.log('1. Iniciar el servidor: npm run dev');
    console.log('2. Abrir http://localhost:5173');
    console.log('3. Iniciar sesión con las credenciales de arriba');
    console.log('4. Configurar WhatsApp en el menú WhatsApp');
    console.log('');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en la configuración:', error);
    process.exit(1);
  }
}

setup();
