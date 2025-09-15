import { usePipeline } from '../../lib/stores/usePipeline';

export default function PipelineInfo() {
  const { sensorData, alerts, isTransmitting, particles } = usePipeline();
  
  const criticalAlerts = alerts.filter(alert => alert.type === 'critical').length;
  const warningAlerts = alerts.filter(alert => alert.type === 'warning').length;
  
  if (!sensorData) return null;

  return (
    <div className="absolute bottom-4 left-4 bg-black/80 text-white p-4 rounded-lg max-w-md">
      <div className="font-bold text-lg mb-3 text-cyan-400">
        Pipeline Status
      </div>
      
      {/* System Status */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-gray-800 rounded p-2">
          <div className="text-xs text-gray-400">Data Particles</div>
          <div className="text-lg font-bold text-green-400">{particles.length}</div>
        </div>
        <div className="bg-gray-800 rounded p-2">
          <div className="text-xs text-gray-400">Active Alerts</div>
          <div className="text-lg font-bold text-red-400">{alerts.length}</div>
        </div>
      </div>
      
      {/* Quick Health Metrics */}
      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Heart Rate:</span>
          <span className={`font-bold ${
            sensorData.heartRate > 100 || sensorData.heartRate < 60 ? 'text-red-400' : 'text-green-400'
          }`}>
            {sensorData.heartRate} BPM
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Blood Oxygen:</span>
          <span className={`font-bold ${
            sensorData.spO2 < 95 ? 'text-red-400' : 'text-green-400'
          }`}>
            {sensorData.spO2}%
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Temperature:</span>
          <span className={`font-bold ${
            sensorData.temperature > 37.2 || sensorData.temperature < 36.1 ? 'text-red-400' : 'text-green-400'
          }`}>
            {sensorData.temperature.toFixed(1)}°C
          </span>
        </div>
      </div>
      
      {/* Alert Summary */}
      {alerts.length > 0 && (
        <div className="border-t border-gray-600 pt-3">
          <div className="text-sm text-gray-400 mb-2">Recent Alerts:</div>
          {criticalAlerts > 0 && (
            <div className="text-xs text-red-400 mb-1">
              🚨 {criticalAlerts} Critical Alert{criticalAlerts !== 1 ? 's' : ''}
            </div>
          )}
          {warningAlerts > 0 && (
            <div className="text-xs text-yellow-400 mb-1">
              ⚠️ {warningAlerts} Warning{warningAlerts !== 1 ? 's' : ''}
            </div>
          )}
        </div>
      )}
      
      {/* Instructions */}
      <div className="text-xs text-gray-500 mt-3 pt-3 border-t border-gray-600">
        Click on pipeline components to view details
      </div>
    </div>
  );
}
