import { useEffect, useRef, useState } from 'react';
import { fabric } from 'fabric';
import {
  Square,
  Circle,
  Ruler,
  Move,
  MousePointer,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Save,
  Trash2,
  Type,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/format';

interface BlueprintViewerProps {
  imageUrl: string;
  onMeasurementCreate?: (measurement: any) => void;
  onMeasurementUpdate?: (measurement: any) => void;
  onMeasurementDelete?: (id: string) => void;
  existingMeasurements?: any[];
}

type Tool = 'select' | 'pan' | 'area' | 'linear' | 'count' | 'text';

interface Measurement {
  id: string;
  type: 'area' | 'linear' | 'count';
  value: number;
  unit: string;
  label: string;
  color: string;
  object: fabric.Object;
}

export const BlueprintViewer = ({
  imageUrl,
  onMeasurementCreate,
  onMeasurementUpdate,
  onMeasurementDelete,
  existingMeasurements = [],
}: BlueprintViewerProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvas, setCanvas] = useState<fabric.Canvas | null>(null);
  const [activeTool, setActiveTool] = useState<Tool>('select');
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [scale, setScale] = useState(1); // 1 unit = 1 pixel, adjustable
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [currentShape, setCurrentShape] = useState<fabric.Object | null>(null);

  // Initialize canvas
  useEffect(() => {
    if (!canvasRef.current) return;

    const fabricCanvas = new fabric.Canvas(canvasRef.current, {
      width: 1200,
      height: 800,
      backgroundColor: '#f8fafc',
      selection: activeTool === 'select',
    });

    setCanvas(fabricCanvas);

    // Load blueprint image
    fabric.Image.fromURL(imageUrl, (img) => {
      const canvasWidth = fabricCanvas.width!;
      const canvasHeight = fabricCanvas.height!;
      const imgWidth = img.width!;
      const imgHeight = img.height!;

      const scale = Math.min(canvasWidth / imgWidth, canvasHeight / imgHeight) * 0.9;

      img.scale(scale);
      img.set({
        left: (canvasWidth - imgWidth * scale) / 2,
        top: (canvasHeight - imgHeight * scale) / 2,
        selectable: false,
        evented: false,
      });

      fabricCanvas.add(img);
      fabricCanvas.sendToBack(img);
      fabricCanvas.renderAll();
    });

    return () => {
      fabricCanvas.dispose();
    };
  }, [imageUrl]);

  // Handle tool changes
  useEffect(() => {
    if (!canvas) return;

    canvas.isDrawingMode = false;
    canvas.selection = activeTool === 'select';

    // Reset cursor
    canvas.defaultCursor = activeTool === 'pan' ? 'grab' : 'default';
    canvas.hoverCursor = activeTool === 'select' ? 'move' : 'crosshair';
  }, [activeTool, canvas]);

  // Mouse down handler
  const handleMouseDown = (e: fabric.IEvent) => {
    if (!canvas || activeTool === 'select' || activeTool === 'pan') return;

    const pointer = canvas.getPointer(e.e);
    setIsDrawing(true);
    setStartPoint({ x: pointer.x, y: pointer.y });

    if (activeTool === 'area') {
      const rect = new fabric.Rect({
        left: pointer.x,
        top: pointer.y,
        width: 0,
        height: 0,
        fill: 'rgba(59, 130, 246, 0.3)',
        stroke: '#3b82f6',
        strokeWidth: 2,
        selectable: false,
      });
      canvas.add(rect);
      setCurrentShape(rect);
    } else if (activeTool === 'linear') {
      const line = new fabric.Line([pointer.x, pointer.y, pointer.x, pointer.y], {
        stroke: '#ef4444',
        strokeWidth: 3,
        selectable: false,
      });
      canvas.add(line);
      setCurrentShape(line);
    } else if (activeTool === 'count') {
      const circle = new fabric.Circle({
        left: pointer.x - 10,
        top: pointer.y - 10,
        radius: 10,
        fill: '#10b981',
        stroke: '#059669',
        strokeWidth: 2,
        selectable: true,
      });
      canvas.add(circle);

      const newMeasurement: Measurement = {
        id: Date.now().toString(),
        type: 'count',
        value: 1,
        unit: 'ea',
        label: 'Item',
        color: '#10b981',
        object: circle,
      };

      setMeasurements((prev) => [...prev, newMeasurement]);
      onMeasurementCreate?.(newMeasurement);
      setIsDrawing(false);
      setActiveTool('select');
    }
  };

  // Mouse move handler
  const handleMouseMove = (e: fabric.IEvent) => {
    if (!canvas || !isDrawing || !startPoint || !currentShape) return;

    const pointer = canvas.getPointer(e.e);

    if (activeTool === 'area') {
      const rect = currentShape as fabric.Rect;
      const width = Math.abs(pointer.x - startPoint.x);
      const height = Math.abs(pointer.y - startPoint.y);

      rect.set({
        width,
        height,
        left: Math.min(startPoint.x, pointer.x),
        top: Math.min(startPoint.y, pointer.y),
      });
      canvas.renderAll();
    } else if (activeTool === 'linear') {
      const line = currentShape as fabric.Line;
      line.set({ x2: pointer.x, y2: pointer.y });
      canvas.renderAll();
    }
  };

  // Mouse up handler
  const handleMouseUp = () => {
    if (!canvas || !isDrawing || !currentShape || !startPoint) return;

    setIsDrawing(false);
    currentShape.set({ selectable: true });

    let measurement: Measurement | null = null;

    if (activeTool === 'area') {
      const rect = currentShape as fabric.Rect;
      const area = (rect.width! * rect.height!) * scale * scale;
      measurement = {
        id: Date.now().toString(),
        type: 'area',
        value: area,
        unit: 'sq ft',
        label: 'Área',
        color: '#3b82f6',
        object: rect,
      };
    } else if (activeTool === 'linear') {
      const line = currentShape as fabric.Line;
      const dx = line.x2! - line.x1!;
      const dy = line.y2! - line.y1!;
      const length = Math.sqrt(dx * dx + dy * dy) * scale;
      measurement = {
        id: Date.now().toString(),
        type: 'linear',
        value: length,
        unit: 'ft',
        label: 'Longitud',
        color: '#ef4444',
        object: line,
      };
    }

    if (measurement) {
      setMeasurements((prev) => [...prev, measurement!]);
      onMeasurementCreate?.(measurement);
    }

    setCurrentShape(null);
    setStartPoint(null);
    setActiveTool('select');
  };

  // Attach event handlers
  useEffect(() => {
    if (!canvas) return;

    canvas.on('mouse:down', handleMouseDown);
    canvas.on('mouse:move', handleMouseMove);
    canvas.on('mouse:up', handleMouseUp);

    return () => {
      canvas.off('mouse:down');
      canvas.off('mouse:move');
      canvas.off('mouse:up');
    };
  }, [canvas, activeTool, isDrawing, startPoint, currentShape]);

  const handleZoomIn = () => {
    if (!canvas) return;
    canvas.setZoom(canvas.getZoom() * 1.1);
  };

  const handleZoomOut = () => {
    if (!canvas) return;
    canvas.setZoom(canvas.getZoom() * 0.9);
  };

  const handleFitToScreen = () => {
    if (!canvas) return;
    canvas.setZoom(1);
    canvas.viewportTransform = [1, 0, 0, 1, 0, 0];
    canvas.renderAll();
  };

  const handleDeleteSelected = () => {
    if (!canvas) return;
    const activeObjects = canvas.getActiveObjects();
    activeObjects.forEach((obj) => {
      const measurement = measurements.find((m) => m.object === obj);
      if (measurement) {
        setMeasurements((prev) => prev.filter((m) => m.id !== measurement.id));
        onMeasurementDelete?.(measurement.id);
      }
      canvas.remove(obj);
    });
    canvas.discardActiveObject();
    canvas.renderAll();
  };

  const tools = [
    { id: 'select', icon: MousePointer, label: 'Seleccionar' },
    { id: 'pan', icon: Move, label: 'Mover' },
    { id: 'area', icon: Square, label: 'Área' },
    { id: 'linear', icon: Ruler, label: 'Lineal' },
    { id: 'count', icon: Circle, label: 'Contador' },
    { id: 'text', icon: Type, label: 'Texto' },
  ];

  return (
    <div className="flex gap-4 h-full">
      {/* Toolbar */}
      <Card padding="sm" className="w-16 flex flex-col gap-2">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id as Tool)}
              className={cn(
                'w-full aspect-square flex items-center justify-center rounded-lg transition-colors',
                activeTool === tool.id
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-secondary-600 hover:bg-secondary-100'
              )}
              title={tool.label}
            >
              <Icon className="w-5 h-5" />
            </button>
          );
        })}
        <div className="border-t border-secondary-200 my-2" />
        <button
          onClick={handleZoomIn}
          className="w-full aspect-square flex items-center justify-center rounded-lg text-secondary-600 hover:bg-secondary-100"
          title="Acercar"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button
          onClick={handleZoomOut}
          className="w-full aspect-square flex items-center justify-center rounded-lg text-secondary-600 hover:bg-secondary-100"
          title="Alejar"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <button
          onClick={handleFitToScreen}
          className="w-full aspect-square flex items-center justify-center rounded-lg text-secondary-600 hover:bg-secondary-100"
          title="Ajustar"
        >
          <Maximize2 className="w-5 h-5" />
        </button>
        <button
          onClick={handleDeleteSelected}
          className="w-full aspect-square flex items-center justify-center rounded-lg text-red-600 hover:bg-red-50"
          title="Eliminar"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </Card>

      {/* Canvas */}
      <Card padding="none" className="flex-1">
        <canvas ref={canvasRef} />
      </Card>

      {/* Measurements Panel */}
      <Card className="w-80">
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Mediciones</h3>
        <div className="space-y-3">
          {measurements.length === 0 ? (
            <p className="text-sm text-secondary-500 text-center py-8">
              No hay mediciones aún. Usa las herramientas para crear mediciones.
            </p>
          ) : (
            measurements.map((measurement) => (
              <div
                key={measurement.id}
                className="p-3 border border-secondary-200 rounded-lg hover:border-primary-300 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-sm font-medium text-secondary-900">{measurement.label}</span>
                  <Badge variant="default" size="sm">
                    {measurement.type}
                  </Badge>
                </div>
                <div className="text-lg font-semibold text-primary-600">
                  {formatNumber(measurement.value, 2)} {measurement.unit}
                </div>
              </div>
            ))
          )}
        </div>
        {measurements.length > 0 && (
          <div className="mt-4 pt-4 border-t border-secondary-200">
            <div className="flex items-center justify-between text-sm font-medium">
              <span className="text-secondary-900">Total de mediciones:</span>
              <span className="text-primary-600">{measurements.length}</span>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
