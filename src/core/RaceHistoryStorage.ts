/**
 * RaceHistoryStorage - Lưu trữ lịch sử các phiên đua
 * 
 * Data Structure:
 * - Session: Một phiên làm việc (mở app -> đóng app)
 * - Race: Một cuộc đua trong session
 * 
 * Storage Keys:
 * - hrd_sessions: Mảng các session
 * - hrd_currentSession: ID session hiện tại
 */

// Storage keys
const STORAGE_KEY_SESSIONS = 'hrd_race_sessions';
const STORAGE_KEY_CURRENT_SESSION = 'hrd_current_session';

// Types
export interface RaceWinner {
    rank: number;
    name: string;
    horseLane: number;
    finishTime: number | undefined;
    avatar?: string;
}

export interface RaceRecord {
    id: string;
    timestamp: number;
    topN: number;
    raceDuration: number;
    totalParticipants: number;
    winners: RaceWinner[];
}

export interface SessionRecord {
    id: string;
    startTime: number;
    endTime?: number;
    races: RaceRecord[];
}

export class RaceHistoryStorage {
    private static currentSessionId: string | null = null;

    /**
     * Initialize or resume current session
     */
    static initSession(): string {
        // Check if there's an active session
        const storedSessionId = localStorage.getItem(STORAGE_KEY_CURRENT_SESSION);

        if (storedSessionId) {
            this.currentSessionId = storedSessionId;
            console.log('📂 Resumed session:', storedSessionId);
        } else {
            // Create new session
            this.currentSessionId = `session_${Date.now()}`;
            localStorage.setItem(STORAGE_KEY_CURRENT_SESSION, this.currentSessionId);

            // Create session record
            const sessions = this.getAllSessions();
            sessions.push({
                id: this.currentSessionId,
                startTime: Date.now(),
                races: [],
            });
            this.saveSessions(sessions);
            console.log('📂 Created new session:', this.currentSessionId);
        }

        return this.currentSessionId;
    }

    /**
     * Get current session ID
     */
    static getCurrentSessionId(): string | null {
        return this.currentSessionId || localStorage.getItem(STORAGE_KEY_CURRENT_SESSION);
    }

    /**
     * Save a race result to current session
     */
    static saveRace(
        winners: RaceWinner[],
        topN: number,
        raceDuration: number,
        totalParticipants: number
    ): RaceRecord {
        const sessionId = this.getCurrentSessionId();
        if (!sessionId) {
            this.initSession();
        }

        const raceRecord: RaceRecord = {
            id: `race_${Date.now()}`,
            timestamp: Date.now(),
            topN,
            raceDuration,
            totalParticipants,
            winners,
        };

        // Add to current session
        const sessions = this.getAllSessions();
        const session = sessions.find(s => s.id === this.currentSessionId);

        if (session) {
            session.races.push(raceRecord);
            session.endTime = Date.now();
            this.saveSessions(sessions);
            console.log('💾 Race saved:', raceRecord.id);
        }

        return raceRecord;
    }

    /**
     * Get all sessions from storage
     */
    static getAllSessions(): SessionRecord[] {
        const data = localStorage.getItem(STORAGE_KEY_SESSIONS);
        return data ? JSON.parse(data) : [];
    }

    /**
     * Get current session
     */
    static getCurrentSession(): SessionRecord | null {
        const sessionId = this.getCurrentSessionId();
        if (!sessionId) return null;

        const sessions = this.getAllSessions();
        return sessions.find(s => s.id === sessionId) || null;
    }

    /**
     * Get all races from current session
     */
    static getCurrentSessionRaces(): RaceRecord[] {
        const session = this.getCurrentSession();
        return session?.races || [];
    }

    /**
     * Get total race count across all sessions
     */
    static getTotalRaceCount(): number {
        const sessions = this.getAllSessions();
        return sessions.reduce((sum, s) => sum + s.races.length, 0);
    }

    /**
     * Get all unique winners across current session
     */
    static getCurrentSessionWinners(): Map<string, number> {
        const races = this.getCurrentSessionRaces();
        const winnerCounts = new Map<string, number>();

        races.forEach(race => {
            race.winners.forEach(w => {
                const count = winnerCounts.get(w.name) || 0;
                winnerCounts.set(w.name, count + 1);
            });
        });

        return winnerCounts;
    }

    /**
     * End current session
     */
    static endSession(): void {
        const sessions = this.getAllSessions();
        const session = sessions.find(s => s.id === this.currentSessionId);

        if (session) {
            session.endTime = Date.now();
            this.saveSessions(sessions);
        }

        localStorage.removeItem(STORAGE_KEY_CURRENT_SESSION);
        this.currentSessionId = null;
        console.log('📂 Session ended');
    }

    /**
     * Clear all history
     */
    static clearAll(): void {
        localStorage.removeItem(STORAGE_KEY_SESSIONS);
        localStorage.removeItem(STORAGE_KEY_CURRENT_SESSION);
        this.currentSessionId = null;
        console.log('🗑️ All race history cleared');
    }

    /**
     * Export all sessions as JSON
     */
    static exportToJson(): void {
        const sessions = this.getAllSessions();
        const json = JSON.stringify(sessions, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `race_history_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        console.log('📥 Exported race history');
    }

    /**
     * Export current session races as CSV
     */
    static exportSessionToCsv(): void {
        const races = this.getCurrentSessionRaces();
        if (races.length === 0) {
            alert('Chưa có kết quả đua nào trong phiên này!');
            return;
        }

        let csv = '🏆 KẾT QUẢ ĐUA NGỰA - SESSION EXPORT\n\n';
        csv += 'Race #,Thời gian,Top N,Tổng người,';

        // Find max winners to determine columns
        const maxWinners = Math.max(...races.map(r => r.winners.length));
        for (let i = 0; i < maxWinners; i++) {
            csv += `Hạng ${i + 1},`;
        }
        csv += '\n';

        races.forEach((race, idx) => {
            const time = new Date(race.timestamp).toLocaleString('vi-VN');
            csv += `${idx + 1},${time},${race.topN},${race.totalParticipants},`;
            race.winners.forEach(w => {
                csv += `${w.name},`;
            });
            csv += '\n';
        });

        // Add UTF-8 BOM for Excel to recognize Vietnamese characters
        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `race_results_${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        console.log('📥 Exported race results CSV');
    }

    /**
     * Get storage usage info
     */
    static getStorageInfo(): { used: number; available: number } {
        const data = localStorage.getItem(STORAGE_KEY_SESSIONS) || '';
        const usedBytes = new Blob([data]).size;

        // Estimate available (browsers typically allow ~5-10MB)
        const estimatedMax = 5 * 1024 * 1024; // 5MB

        return {
            used: usedBytes,
            available: estimatedMax - usedBytes,
        };
    }

    /**
     * Save sessions to storage
     */
    private static saveSessions(sessions: SessionRecord[]): void {
        localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
    }
}
