import { useTrades } from '../context/TradesContext';
import { SummaryBar } from './SummaryBar';
import { Filters } from './Filters';
import { TradesTable } from './TradesTable';
import { EquityCurveChart } from './charts/EquityCurveChart';
import { DailyPnLChart } from './charts/DailyPnLChart';
import { CalendarHeatmap } from './charts/CalendarHeatmap';
import { WinRateBySymbolChart } from './charts/WinRateBySymbolChart';
import { WinRateByDayOfWeekChart } from './charts/WinRateByDayOfWeekChart';
import { WinRateByTimeOfDayChart } from './charts/WinRateByTimeOfDayChart';

export function Dashboard() {
  const { filteredTrades } = useTrades();

  return (
    <div>
      <SummaryBar trades={filteredTrades} />
      <Filters />

      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="lg:col-span-2">
          <EquityCurveChart trades={filteredTrades} />
        </div>
        <DailyPnLChart trades={filteredTrades} />
        <div className="lg:col-span-2">
          <CalendarHeatmap trades={filteredTrades} />
        </div>
        <WinRateBySymbolChart trades={filteredTrades} />
        <WinRateByDayOfWeekChart trades={filteredTrades} />
        <WinRateByTimeOfDayChart trades={filteredTrades} />
      </div>

      <TradesTable trades={filteredTrades} />
    </div>
  );
}
