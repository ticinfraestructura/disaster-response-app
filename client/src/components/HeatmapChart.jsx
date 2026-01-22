import { useMemo } from 'react';

const HeatmapChart = ({ data }) => {
  // Días de la semana (1=Domingo, 7=Sábado en MongoDB)
  const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const hours = Array.from({ length: 24 }, (_, i) => i);

  // Crear matriz de datos
  const heatmapMatrix = useMemo(() => {
    const matrix = {};
    
    // Inicializar matriz con 0s
    for (let day = 1; day <= 7; day++) {
      matrix[day] = {};
      for (let hour = 0; hour < 24; hour++) {
        matrix[day][hour] = 0;
      }
    }

    // Llenar con datos reales
    data.forEach(item => {
      if (matrix[item.day] && matrix[item.day][item.hour] !== undefined) {
        matrix[item.day][item.hour] = item.value;
      }
    });

    return matrix;
  }, [data]);

  // Calcular valor máximo para escala de colores
  const maxValue = useMemo(() => {
    return Math.max(...data.map(d => d.value), 1);
  }, [data]);

  // Función para obtener color basado en valor
  const getColor = (value) => {
    if (value === 0) return '#f3f4f6';
    
    const intensity = value / maxValue;
    
    if (intensity < 0.2) return '#dbeafe';
    if (intensity < 0.4) return '#93c5fd';
    if (intensity < 0.6) return '#60a5fa';
    if (intensity < 0.8) return '#3b82f6';
    return '#1d4ed8';
  };

  return (
    <div className="space-y-4">
      {/* Leyenda */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">Actividad por Día y Hora</span>
        <div className="flex items-center gap-2">
          <span className="text-gray-500">Menos</span>
          <div className="flex gap-1">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#f3f4f6' }}></div>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#dbeafe' }}></div>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#93c5fd' }}></div>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#60a5fa' }}></div>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#3b82f6' }}></div>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#1d4ed8' }}></div>
          </div>
          <span className="text-gray-500">Más</span>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <table className="border-collapse">
            <thead>
              <tr>
                <th className="w-24 text-left text-xs font-medium text-gray-500 p-2"></th>
                {hours.map(hour => (
                  <th key={hour} className="text-center text-xs font-medium text-gray-500 p-1 w-8">
                    {hour}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((day, dayIndex) => (
                <tr key={day}>
                  <td className="text-xs font-medium text-gray-700 p-2 whitespace-nowrap">
                    {day}
                  </td>
                  {hours.map(hour => {
                    const value = heatmapMatrix[dayIndex + 1]?.[hour] || 0;
                    return (
                      <td key={hour} className="p-1">
                        <div
                          className="w-8 h-8 rounded cursor-pointer transition-transform hover:scale-110 flex items-center justify-center"
                          style={{ backgroundColor: getColor(value) }}
                          title={`${day} ${hour}:00 - ${value} emergencias`}
                        >
                          {value > 0 && (
                            <span className="text-xs font-semibold text-white">
                              {value}
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Insights */}
      {data.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Día más activo</p>
            <p className="text-lg font-bold text-blue-900">
              {(() => {
                const dayTotals = {};
                data.forEach(item => {
                  dayTotals[item.day] = (dayTotals[item.day] || 0) + item.value;
                });
                const maxDay = Object.entries(dayTotals).sort((a, b) => b[1] - a[1])[0];
                return maxDay ? days[parseInt(maxDay[0]) - 1] : 'N/A';
              })()}
            </p>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Hora pico</p>
            <p className="text-lg font-bold text-green-900">
              {(() => {
                const hourTotals = {};
                data.forEach(item => {
                  hourTotals[item.hour] = (hourTotals[item.hour] || 0) + item.value;
                });
                const maxHour = Object.entries(hourTotals).sort((a, b) => b[1] - a[1])[0];
                return maxHour ? `${maxHour[0]}:00` : 'N/A';
              })()}
            </p>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Total emergencias</p>
            <p className="text-lg font-bold text-purple-900">
              {data.reduce((sum, item) => sum + item.value, 0)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default HeatmapChart;
