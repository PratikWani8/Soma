import React, { useState, useMemo } from 'react';
import { 
  Search, 
  ArrowUpDown, 
  Download, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Target
} from 'lucide-react';
import { useAnalysisStore } from '../../store/useAnalysisStore';
import { Detection } from '../../types';
import { api } from '../../services/api';

export const DetectionsTable: React.FC = () => {
  const { currentAnalysis, detections, selectedDetection, setSelectedDetection } = useAnalysisStore();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'SAFE' | 'CAUTION' | 'UNSAFE'>('ALL');
  const [sortField, setSortField] = useState<'confidence' | 'equivalentDiameter' | 'widthPixels'>('confidence');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const filteredDetections = useMemo(() => {
    return detections.filter((d) => {
      if (search && !d.detectionId.toLowerCase().includes(search.toLowerCase())) return false;
      if (categoryFilter !== 'ALL' && d.hazardCategory !== categoryFilter) return false;
      return true;
    }).sort((a, b) => {
      let valA = a[sortField] ?? 0;
      let valB = b[sortField] ?? 0;
      if (typeof valA === 'string') valA = parseFloat(valA) || 0;
      if (typeof valB === 'string') valB = parseFloat(valB) || 0;
      return sortOrder === 'asc' ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
    });
  }, [detections, search, categoryFilter, sortField, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredDetections.length / pageSize));
  const paginatedDetections = filteredDetections.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (field: 'confidence' | 'equivalentDiameter' | 'widthPixels') => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="bg-soma-panel border border-soma-border rounded flex flex-col h-full font-mono text-xs select-none overflow-hidden">
      {/* Top Filter and Search Bar */}
      <div className="p-3 border-b border-soma-border flex flex-wrap items-center justify-between gap-3 bg-soma-secondary/50">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-3.5 h-3.5 text-soma-dim absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Boulder ID (e.g. BOULDER_012)..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-8 pr-3 py-1.5 bg-soma-bg border border-soma-border focus:border-soma-accent rounded text-soma-primary placeholder-soma-dim outline-none text-xs"
          />
        </div>

        {/* Hazard Class Tabs */}
        <div className="flex items-center space-x-1">
          {(['ALL', 'SAFE', 'CAUTION', 'UNSAFE'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategoryFilter(cat);
                setPage(1);
              }}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors ${
                categoryFilter === cat
                  ? cat === 'SAFE'
                    ? 'bg-hazard-safe text-soma-bg border-hazard-safe'
                    : cat === 'CAUTION'
                    ? 'bg-hazard-caution text-soma-bg border-hazard-caution'
                    : cat === 'UNSAFE'
                    ? 'bg-hazard-unsafe text-soma-bg border-hazard-unsafe'
                    : 'bg-soma-surface text-soma-accent border-soma-accent'
                  : 'border-soma-border text-soma-muted hover:text-soma-primary bg-soma-bg'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Export Buttons */}
        {currentAnalysis && (
          <div className="flex items-center space-x-2">
            <a
              href={api.getExportCsvUrl(currentAnalysis._id)}
              download
              className="flex items-center space-x-1 px-2.5 py-1.5 bg-soma-bg border border-soma-border hover:border-soma-accent text-soma-muted hover:text-soma-primary rounded transition-colors text-[11px]"
            >
              <Download className="w-3 h-3 text-soma-accent" />
              <span>CSV</span>
            </a>
            <a
              href={api.getExportJsonUrl(currentAnalysis._id)}
              download
              className="flex items-center space-x-1 px-2.5 py-1.5 bg-soma-bg border border-soma-border hover:border-soma-accent text-soma-muted hover:text-soma-primary rounded transition-colors text-[11px]"
            >
              <Download className="w-3 h-3 text-soma-accent" />
              <span>JSON</span>
            </a>
          </div>
        )}
      </div>

      {/* Main Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse text-left">
          <thead className="bg-soma-secondary border-b border-soma-border text-[11px] text-soma-dim sticky top-0 z-10 uppercase tracking-wider">
            <tr>
              <th className="py-2.5 px-3 font-semibold">DETECTION ID</th>
              <th
                onClick={() => toggleSort('confidence')}
                className="py-2.5 px-3 font-semibold cursor-pointer hover:text-soma-primary"
              >
                <div className="flex items-center space-x-1">
                  <span>CONFIDENCE</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-2.5 px-3 font-semibold">CENTER (X, Y)</th>
              <th
                onClick={() => toggleSort('widthPixels')}
                className="py-2.5 px-3 font-semibold cursor-pointer hover:text-soma-primary"
              >
                <div className="flex items-center space-x-1">
                  <span>PIXEL SIZE (W×H)</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th
                onClick={() => toggleSort('equivalentDiameter')}
                className="py-2.5 px-3 font-semibold cursor-pointer hover:text-soma-primary"
              >
                <div className="flex items-center space-x-1">
                  <span>EQUIV DIAMETER</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-2.5 px-3 font-semibold">HAZARD CATEGORY</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-soma-border/60 text-xs">
            {paginatedDetections.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-soma-dim">
                  No boulder detections match the selected query criteria.
                </td>
              </tr>
            ) : (
              paginatedDetections.map((d: Detection) => {
                const isSelected = selectedDetection?.detectionId === d.detectionId;
                return (
                  <tr
                    key={d.detectionId}
                    onClick={() => setSelectedDetection(d)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-soma-selection/20 border-l-2 border-soma-selection'
                        : 'hover:bg-soma-surface/50'
                    }`}
                  >
                    <td className="py-2 px-3 font-semibold text-soma-primary">
                      <div className="flex items-center space-x-2">
                        {isSelected && <Target className="w-3 h-3 text-soma-selection shrink-0" />}
                        <span>{d.detectionId}</span>
                      </div>
                    </td>
                    <td className="py-2 px-3 text-soma-accent font-medium">
                      {(d.confidence * 100).toFixed(1)}%
                    </td>
                    <td className="py-2 px-3 text-soma-muted text-[11px]">
                      {d.center.x}, {d.center.y}
                    </td>
                    <td className="py-2 px-3 text-soma-muted">
                      {d.widthPixels} × {d.heightPixels} px
                    </td>
                    <td className="py-2 px-3 font-semibold text-soma-primary">
                      {d.equivalentDiameter !== null ? (
                        `${d.equivalentDiameter.toFixed(2)} m`
                      ) : (
                        <span className="text-soma-dim text-[11px]">Uncalibrated</span>
                      )}
                    </td>
                    <td className="py-2 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          d.hazardCategory === 'SAFE'
                            ? 'bg-hazard-safe-bg text-hazard-safe border border-hazard-safe-border'
                            : d.hazardCategory === 'CAUTION'
                            ? 'bg-hazard-caution-bg text-hazard-caution border border-hazard-caution-border'
                            : 'bg-hazard-unsafe-bg text-hazard-unsafe border border-hazard-unsafe-border'
                        }`}
                      >
                        {d.hazardCategory}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-2.5 border-t border-soma-border flex items-center justify-between text-[11px] text-soma-dim bg-soma-secondary/40">
        <div>
          Showing {filteredDetections.length > 0 ? (page - 1) * pageSize + 1 : 0} to{' '}
          {Math.min(page * pageSize, filteredDetections.length)} of {filteredDetections.length} detections
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-1 rounded bg-soma-bg border border-soma-border hover:border-soma-accent disabled:opacity-30 disabled:pointer-events-none text-soma-primary"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="text-soma-muted font-mono">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-1 rounded bg-soma-bg border border-soma-border hover:border-soma-accent disabled:opacity-30 disabled:pointer-events-none text-soma-primary"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
