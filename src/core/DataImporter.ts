/**
 * DataImporter - Parse CSV/Excel files and manage participant data
 * Uses SheetJS (xlsx) for file parsing
 * Avatars are stored as file paths in public/avatars/ folder
 */

import * as XLSX from 'xlsx';

// Storage keys
const STORAGE_KEY_PARTICIPANTS = 'hrd_participants';

// Avatar folder path (relative to public)
const AVATAR_FOLDER = '/avatars/';

// Column detection keywords (lowercase)
const NAME_KEYWORDS = ['name', 'tên', 'full name', 'họ tên', 'fullname', 'ten', 'ho ten', 'player', 'nguoi choi'];
const AVATAR_KEYWORDS = ['avatar', 'ảnh', 'anh', 'image', 'photo', 'picture', 'hình', 'hinh', 'file'];

export interface ParsedRow {
    name: string;
    originalIndex: number;
    isDuplicate: boolean;
}

export interface ImportPreview {
    headers: string[];
    rows: Record<string, string>[];
    detectedNameColumn: string | null;
    detectedAvatarColumn: string | null;
    duplicateCount: number;
}

export interface ImportResult {
    success: boolean;
    participants: ParticipantData[];
    error?: string;
}

export interface ParticipantData {
    id: string;
    name: string;
    avatar?: string; // File path like "/avatars/nguyen_van_a.jpg"
}

export class DataImporter {
    private static normalizeText(text: string): string {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'D')
            .trim();
    }

    /**
     * Get list of available avatar files from /avatars/avatars.json
     */
    static async getAvailableAvatars(): Promise<string[]> {
        try {
            // Fetch avatar list from JSON file
            const response = await fetch('/avatars/avatars.json');
            if (!response.ok) return [];

            const avatars = await response.json();
            return Array.isArray(avatars) ? avatars.sort() : [];
        } catch {
            console.warn('Could not load avatar list');
            return [];
        }
    }

    /**
     * Add a single participant manually
     */
    static addParticipant(name: string, avatar?: string): ParticipantData | null {
        if (!name || name.trim() === '') return null;

        const participants = this.loadParticipants();
        const normalizedName = this.normalizeText(name);

        // Check for duplicates
        const isDuplicate = participants.some(p =>
            this.normalizeText(p.name) === normalizedName
        );
        if (isDuplicate) return null;

        const newParticipant: ParticipantData = {
            id: `p_${Date.now()}_manual`,
            name: name.trim(),
            avatar: avatar ? this.buildAvatarPath(avatar) : undefined,
        };

        participants.push(newParticipant);
        this.saveParticipants(participants);

        return newParticipant;
    }

    /**
     * Parse file and return preview data
     */
    static parseFile(file: File): Promise<ImportPreview> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target?.result as ArrayBuffer);
                    const workbook = XLSX.read(data, { type: 'array' });

                    // Get first sheet
                    const firstSheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[firstSheetName];

                    // Convert to JSON (raw array mode)
                    const jsonData = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
                        header: 1,
                        defval: '',
                    });

                    if (jsonData.length < 2) {
                        reject(new Error('File không có dữ liệu hoặc chỉ có header'));
                        return;
                    }

                    // First row is headers
                    const rawHeaders = jsonData[0] as unknown[];
                    const headers = rawHeaders.map(h => String(h).trim());
                    const rows: Record<string, string>[] = [];

                    // Parse data rows
                    for (let i = 1; i < jsonData.length; i++) {
                        const rowArray = jsonData[i] as unknown[];
                        const rowObj: Record<string, string> = {};
                        headers.forEach((header, idx) => {
                            rowObj[header] = String(rowArray[idx] || '').trim();
                        });
                        // Skip empty rows
                        if (Object.values(rowObj).some(v => v !== '')) {
                            rows.push(rowObj);
                        }
                    }

                    // Detect name column
                    const detectedNameColumn = this.detectNameColumn(headers);

                    // Detect avatar column
                    const detectedAvatarColumn = this.detectAvatarColumn(headers);

                    // Count duplicates
                    let duplicateCount = 0;
                    if (detectedNameColumn) {
                        const names = rows.map(r => this.normalizeText(r[detectedNameColumn] || ''));
                        const seen = new Set<string>();
                        names.forEach(name => {
                            if (seen.has(name)) duplicateCount++;
                            else seen.add(name);
                        });
                    }

                    resolve({
                        headers,
                        rows,
                        detectedNameColumn,
                        detectedAvatarColumn,
                        duplicateCount,
                    });
                } catch (error) {
                    reject(new Error('Không thể đọc file. Hãy kiểm tra định dạng.'));
                }
            };

            reader.onerror = () => reject(new Error('Lỗi đọc file'));
            reader.readAsArrayBuffer(file);
        });
    }

    /**
     * Detect which column contains names
     */
    private static detectNameColumn(headers: string[]): string | null {
        for (const header of headers) {
            const normalized = this.normalizeText(header);
            if (NAME_KEYWORDS.some(kw => normalized.includes(kw))) {
                return header;
            }
        }
        // Fallback: first column if not detected
        return headers.length > 0 ? headers[0] : null;
    }

    /**
     * Detect which column contains avatar file names
     */
    private static detectAvatarColumn(headers: string[]): string | null {
        for (const header of headers) {
            const normalized = this.normalizeText(header);
            if (AVATAR_KEYWORDS.some(kw => normalized.includes(kw))) {
                return header;
            }
        }
        return null;
    }

    /**
     * Build avatar path from filename
     */
    static buildAvatarPath(filename: string | undefined): string | undefined {
        if (!filename || filename.trim() === '') return undefined;

        const cleanName = filename.trim();
        // If already a path, return as-is
        if (cleanName.startsWith('/') || cleanName.startsWith('http')) {
            return cleanName;
        }
        // Otherwise, prepend avatar folder
        return AVATAR_FOLDER + cleanName;
    }

    /**
     * Import participants from parsed data
     */
    static importParticipants(
        rows: Record<string, string>[],
        nameColumn: string,
        avatarColumn?: string | null
    ): ImportResult {
        try {
            const participants: ParticipantData[] = [];
            const seenNames = new Set<string>();

            rows.forEach((row, index) => {
                const name = row[nameColumn]?.trim();
                if (!name) return;

                const normalizedName = this.normalizeText(name);

                // Skip duplicates
                if (seenNames.has(normalizedName)) return;
                seenNames.add(normalizedName);

                // Get avatar from column if specified
                const avatarFilename = avatarColumn ? row[avatarColumn]?.trim() : undefined;
                const avatarPath = this.buildAvatarPath(avatarFilename);

                participants.push({
                    id: `p_${Date.now()}_${index}`,
                    name: name,
                    avatar: avatarPath,
                });
            });

            // Save to LocalStorage
            this.saveParticipants(participants);

            return { success: true, participants };
        } catch (error) {
            return {
                success: false,
                participants: [],
                error: 'Lỗi import dữ liệu',
            };
        }
    }

    /**
     * Save participants to LocalStorage
     */
    static saveParticipants(participants: ParticipantData[]): void {
        localStorage.setItem(STORAGE_KEY_PARTICIPANTS, JSON.stringify(participants));
    }

    /**
     * Load participants from LocalStorage only
     */
    static loadParticipants(): ParticipantData[] {
        const data = localStorage.getItem(STORAGE_KEY_PARTICIPANTS);
        return data ? JSON.parse(data) : [];
    }

    /**
     * Load from JSON file (public/data/participants.json)
     */
    static async loadFromJsonFile(): Promise<ParticipantData[]> {
        try {
            const response = await fetch('/data/participants.json');
            if (!response.ok) {
                console.warn('participants.json not found, using empty list');
                return [];
            }
            const data = await response.json();
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.warn('Error loading participants.json:', error);
            return [];
        }
    }

    /**
     * Load participants with fallback:
     * 1. First check LocalStorage (runtime changes)
     * 2. If empty, load from JSON file
     */
    static async loadParticipantsWithFallback(): Promise<ParticipantData[]> {
        // Check LocalStorage first (has runtime changes)
        const localData = this.loadParticipants();
        if (localData.length > 0) {
            return localData;
        }

        // Fallback to JSON file
        const jsonData = await this.loadFromJsonFile();
        if (jsonData.length > 0) {
            // Cache to LocalStorage for this session
            this.saveParticipants(jsonData);
            return jsonData;
        }

        return [];
    }

    /**
     * Clear all participants
     */
    static clearParticipants(): void {
        localStorage.removeItem(STORAGE_KEY_PARTICIPANTS);
    }

    /**
     * Update participant avatar path
     */
    static updateAvatar(participantId: string, avatarPath: string): void {
        const participants = this.loadParticipants();
        const participant = participants.find(p => p.id === participantId);
        if (participant) {
            participant.avatar = avatarPath;
            this.saveParticipants(participants);
        }
    }

    /**
     * Export participants as JSON file download
     */
    static exportToJson(participants: ParticipantData[]): void {
        const json = JSON.stringify(participants, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = 'participants.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        console.log('📥 Exported participants.json');
    }

    /**
     * Get participant count
     */
    static getParticipantCount(): number {
        return this.loadParticipants().length;
    }
}
