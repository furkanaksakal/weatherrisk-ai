import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

type Point = {
  label: string;
  veryHot: number;
  veryCold: number;
  veryWindy: number;
  veryWet: number;
  veryUncomfortable: number;
};

interface RiskTrendChartProps {
  data: Point[];
  title?: string;
  onSelect?: (index: number, point: Point) => void;
}

export function RiskTrendChart({ data, title = 'Risk Trendi', onSelect }: RiskTrendChartProps) {
  return (
    <Card className="animate-fade-in">
      <CardHeader className="pb-3 sm:pb-6">
        <CardTitle className="text-lg sm:text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        <ResponsiveContainer width="100%" height={280} className="sm:h-[320px]">
          <LineChart data={data} onClick={(e: any) => {
            if (!onSelect) return;
            const idx = e?.activeTooltipIndex;
            if (typeof idx === 'number' && idx >= 0 && idx < data.length) {
              onSelect(idx, data[idx]);
            }
          }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="label" 
              tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }} 
              tickLine={{ stroke: 'hsl(var(--border))' }}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              domain={[0, 100]} 
              tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }} 
              tickLine={{ stroke: 'hsl(var(--border))' }} 
            />
            <Legend />
            <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} />
            <Line type="monotone" dataKey="veryHot" name="Çok Sıcak" stroke="hsl(var(--chart-hot))" dot={false} />
            <Line type="monotone" dataKey="veryCold" name="Çok Soğuk" stroke="hsl(var(--chart-cold))" dot={false} />
            <Line type="monotone" dataKey="veryWindy" name="Çok Rüzgarlı" stroke="hsl(var(--chart-windy))" dot={false} />
            <Line type="monotone" dataKey="veryWet" name="Çok Islak" stroke="hsl(var(--chart-wet))" dot={false} />
            <Line type="monotone" dataKey="veryUncomfortable" name="Rahatsız" stroke="hsl(var(--chart-uncomfortable))" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}


