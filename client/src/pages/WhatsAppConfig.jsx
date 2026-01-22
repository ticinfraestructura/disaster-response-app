import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { MessageSquare, RefreshCw, Send, CheckCircle, XCircle } from 'lucide-react';
import { whatsappAPI } from '../lib/api';

const WhatsAppConfig = () => {
  const [status, setStatus] = useState(null);
  const [qrCode, setQrCode] = useState(null);
  const [loading, setLoading] = useState(true);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 5000); // Check every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const loadStatus = async () => {
    try {
      const response = await whatsappAPI.getStatus();
      setStatus(response.data);
      
      if (!response.data.isReady && response.data.hasQR) {
        loadQR();
      } else {
        setQrCode(null);
      }
    } catch (error) {
      console.error('Error al cargar estado');
    } finally {
      setLoading(false);
    }
  };

  const loadQR = async () => {
    try {
      const response = await whatsappAPI.getQR();
      if (response.data.qrCode) {
        setQrCode(response.data.qrCode);
      }
    } catch (error) {
      console.error('Error al cargar QR');
    }
  };

  const handleReconnect = async () => {
    try {
      await whatsappAPI.reconnect();
      toast.success('Reconectando WhatsApp...');
      setLoading(true);
      setTimeout(loadStatus, 3000);
    } catch (error) {
      toast.error('Error al reconectar');
    }
  };

  const onTestMessage = async (data) => {
    try {
      await whatsappAPI.sendTest(data);
      toast.success('Mensaje de prueba enviado');
      reset();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al enviar mensaje');
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Configuración WhatsApp</h1>
        <p className="text-gray-600 mt-1">Gestión de la conexión WhatsApp</p>
      </div>

      {/* Status Card */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <MessageSquare className="w-8 h-8 text-primary-600 mr-3" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">Estado de Conexión</h2>
              <p className="text-sm text-gray-600">
                Estado actual del servicio WhatsApp
              </p>
            </div>
          </div>
          <button
            onClick={loadStatus}
            className="btn btn-secondary flex items-center"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Actualizar
          </button>
        </div>

        <div className="flex items-center justify-center p-8 bg-gray-50 rounded-lg">
          {status?.isReady ? (
            <div className="text-center">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-green-600 mb-2">
                ✅ Conectado
              </h3>
              <p className="text-gray-600">
                WhatsApp está conectado y listo para enviar mensajes
              </p>
              <button
                onClick={handleReconnect}
                className="btn btn-secondary mt-4"
              >
                Reconectar
              </button>
            </div>
          ) : (
            <div className="text-center">
              <XCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-red-600 mb-2">
                ❌ Desconectado
              </h3>
              <p className="text-gray-600 mb-4">
                WhatsApp no está conectado. Escanea el código QR para conectar.
              </p>
              <button
                onClick={handleReconnect}
                className="btn btn-primary"
              >
                Iniciar Conexión
              </button>
            </div>
          )}
        </div>
      </div>

      {/* QR Code */}
      {qrCode && !status?.isReady && (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Escanear Código QR
          </h2>
          <div className="bg-white p-6 rounded-lg border-2 border-dashed border-gray-300">
            <div className="text-center">
              <img
                src={qrCode}
                alt="WhatsApp QR Code"
                className="mx-auto mb-4 max-w-xs"
              />
              <div className="space-y-2 text-sm text-gray-600">
                <p>1. Abre WhatsApp en tu teléfono</p>
                <p>2. Ve a <strong>Configuración</strong> → <strong>Dispositivos vinculados</strong></p>
                <p>3. Toca <strong>Vincular un dispositivo</strong></p>
                <p>4. Escanea este código QR</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Test Message */}
      {status?.isReady && (
        <div className="card">
          <div className="flex items-center mb-4">
            <Send className="w-6 h-6 text-primary-600 mr-2" />
            <h2 className="text-xl font-bold text-gray-900">
              Enviar Mensaje de Prueba
            </h2>
          </div>

          <form onSubmit={handleSubmit(onTestMessage)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Número de teléfono
              </label>
              <input
                {...register('phone', { required: true })}
                className="input"
                placeholder="573001234567 (con código de país)"
              />
              <p className="text-xs text-gray-500 mt-1">
                Formato: código de país + número (ej: 573001234567 para Colombia)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Mensaje
              </label>
              <textarea
                {...register('message', { required: true })}
                className="input"
                rows="4"
                placeholder="Escribe tu mensaje de prueba aquí..."
              />
            </div>

            <button type="submit" className="btn btn-primary flex items-center">
              <Send className="w-4 h-4 mr-2" />
              Enviar Mensaje de Prueba
            </button>
          </form>
        </div>
      )}

      {/* Instructions */}
      <div className="card bg-blue-50 border-blue-200">
        <h3 className="font-bold text-blue-900 mb-3">ℹ️ Información Importante</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li>• El servicio WhatsApp debe estar conectado para enviar notificaciones</li>
          <li>• La sesión se mantiene activa incluso después de reiniciar el servidor</li>
          <li>• Si la conexión se pierde, deberás escanear el código QR nuevamente</li>
          <li>• Los números deben incluir el código de país (ej: 57 para Colombia)</li>
          <li>• Las notificaciones se envían automáticamente al asignar tareas</li>
        </ul>
      </div>
    </div>
  );
};

export default WhatsAppConfig;
