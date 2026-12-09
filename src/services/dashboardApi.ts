import { api } from '@/lib/apiClient';
import { Api } from '@/config/env';
import {
  parseDashboardSummary,
  parseRadarData,
  type DashboardSummary,
  type RadarData,
} from '@/types/dashboard';
import { parseSession, type Session } from '@/types/session';

export const dashboardApi = {
  async getSummary(): Promise<DashboardSummary> {
    const res = await api().get(Api.dashboardSummary);
    return parseDashboardSummary(res.data);
  },

  async getModuleStats(period = '30d'): Promise<RadarData> {
    const res = await api().get(Api.dashboardStats, { params: { period } });
    const parsed = parseRadarData(res.data);
    const hasOverall =
      parsed.data.OVERALL != null && Object.keys(parsed.data.OVERALL).length > 0;
    if (period === '30d' && !hasOverall) {
      const allRes = await api().get(Api.dashboardStats, { params: { period: 'all' } });
      return parseRadarData(allRes.data);
    }
    return parsed;
  },

  async getHistory(opts?: { moduleType?: string; limit?: number }): Promise<Session[]> {
    const wanted = Math.max(1, Math.min(opts?.limit ?? 100, 100));
    const history: Session[] = [];
    const seenCursors = new Set<string>();
    let cursor: string | undefined;

    do {
      const params: Record<string, unknown> = {
        limit: Math.min(50, wanted - history.length),
      };
      if (opts?.moduleType) params.moduleType = opts.moduleType;
      if (cursor) params.cursor = cursor;

      const res = await api().get(Api.sessionHistory, { params });
      const rawSessions = (res.data?.sessions ?? []) as any[];
      for (const raw of rawSessions) {
        if (raw?.discarded === true || raw?.answeredCount === 0) continue;
        history.push(parseSession(raw));
        if (history.length >= wanted) break;
      }

      const next = res.data?.nextCursor;
      cursor = typeof next === 'string' && next.length > 0 ? next : undefined;
      if (cursor && history.length < wanted && seenCursors.has(cursor)) {
        break;
      }
      if (cursor) seenCursors.add(cursor);
    } while (cursor && history.length < wanted);

    return history;
  },
};
