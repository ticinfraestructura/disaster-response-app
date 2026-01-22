const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const Notification = require('../models/Notification');

class WhatsAppService {
  constructor() {
    this.client = null;
    this.isReady = false;
    this.qrCode = null;
    this.initialize();
  }

  initialize() {
    try {
      this.client = new Client({
        authStrategy: new LocalAuth({
          dataPath: process.env.WHATSAPP_SESSION_PATH || './whatsapp-session'
        }),
        puppeteer: {
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox']
        }
      });

      this.client.on('qr', async (qr) => {
        console.log('📱 Código QR generado. Escanea con WhatsApp:');
        this.qrCode = qr;
        
        // Generate QR code as data URL
        try {
          const qrDataUrl = await qrcode.toDataURL(qr);
          console.log('QR Code disponible en /api/whatsapp/qr');
        } catch (err) {
          console.error('Error generando QR:', err);
        }
      });

      this.client.on('ready', () => {
        console.log('✅ WhatsApp Client está listo!');
        this.isReady = true;
        this.qrCode = null;
      });

      this.client.on('authenticated', () => {
        console.log('✅ WhatsApp autenticado');
      });

      this.client.on('auth_failure', (msg) => {
        console.error('❌ Fallo de autenticación WhatsApp:', msg);
        this.isReady = false;
      });

      this.client.on('disconnected', (reason) => {
        console.log('⚠️ WhatsApp desconectado:', reason);
        this.isReady = false;
        this.qrCode = null;
      });

      this.client.initialize().catch(err => {
        console.error('⚠️ Error al inicializar WhatsApp:', err.message);
        this.isReady = false;
      });
    } catch (error) {
      console.error('⚠️ Error en la inicialización de WhatsApp:', error.message);
      this.isReady = false;
    }
  }

  async sendMessage(phone, message, notificationId) {
    if (!this.isReady) {
      throw new Error('WhatsApp client no está listo');
    }

    try {
      // Format phone number (remove special characters and add country code if needed)
      let formattedPhone = phone.replace(/\D/g, '');
      
      // Add country code if not present (assuming Colombia +57)
      if (!formattedPhone.startsWith('57') && formattedPhone.length === 10) {
        formattedPhone = '57' + formattedPhone;
      }

      const chatId = formattedPhone + '@c.us';
      
      await this.client.sendMessage(chatId, message);
      
      // Update notification status
      if (notificationId) {
        await Notification.findByIdAndUpdate(notificationId, {
          status: 'enviado',
          sentAt: new Date()
        });
      }

      return { success: true, message: 'Mensaje enviado correctamente' };
    } catch (error) {
      console.error('Error enviando mensaje WhatsApp:', error);
      
      // Update notification with error
      if (notificationId) {
        await Notification.findByIdAndUpdate(notificationId, {
          status: 'fallido',
          errorMessage: error.message,
          $inc: { retryCount: 1 }
        });
      }

      throw error;
    }
  }

  async getQRCode() {
    if (this.qrCode) {
      return await qrcode.toDataURL(this.qrCode);
    }
    return null;
  }

  getStatus() {
    return {
      isReady: this.isReady,
      hasQR: !!this.qrCode
    };
  }

  async disconnect() {
    if (this.client) {
      try {
        await this.client.destroy();
      } catch (error) {
        console.error('⚠️ Error al desconectar WhatsApp:', error.message);
        // Continue anyway to reset the state
      } finally {
        this.isReady = false;
        this.qrCode = null;
        this.client = null;
      }
    }
  }

  async reconnect() {
    try {
      await this.disconnect();
    } catch (error) {
      console.error('⚠️ Error durante la desconexión en reconnect:', error.message);
    }
    // Wait a bit before reinitializing
    setTimeout(() => {
      this.initialize();
    }, 1000);
  }
}

// Singleton instance
const whatsappService = new WhatsAppService();

module.exports = whatsappService;
