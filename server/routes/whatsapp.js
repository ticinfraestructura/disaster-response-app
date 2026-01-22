const express = require('express');
const router = express.Router();
const whatsappService = require('../services/whatsappService');
const { auth, authorize } = require('../middleware/auth');

// Get WhatsApp status
router.get('/status', auth, async (req, res) => {
  try {
    const status = whatsappService.getStatus();
    res.json(status);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener estado de WhatsApp' });
  }
});

// Get QR code
router.get('/qr', auth, async (req, res) => {
  try {
    const qrCode = await whatsappService.getQRCode();
    if (qrCode) {
      res.json({ qrCode });
    } else {
      res.json({ message: 'WhatsApp ya está conectado o no hay QR disponible' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener código QR' });
  }
});

// Reconnect WhatsApp
router.post('/reconnect', auth, authorize('admin'), async (req, res) => {
  try {
    await whatsappService.reconnect();
    res.json({ message: 'Reconectando WhatsApp...' });
  } catch (error) {
    res.status(500).json({ message: 'Error al reconectar WhatsApp' });
  }
});

// Send test message
router.post('/test', auth, authorize('admin', 'coordinator'), async (req, res) => {
  try {
    const { phone, message } = req.body;
    
    if (!phone || !message) {
      return res.status(400).json({ message: 'Teléfono y mensaje son requeridos' });
    }

    await whatsappService.sendMessage(phone, message, null);
    res.json({ message: 'Mensaje de prueba enviado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
