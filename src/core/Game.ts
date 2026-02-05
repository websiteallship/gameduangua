/**
 * Game - Main game controller
 * Manages canvas, game loop, state machine, and race engine
 */

import { GameLoop } from './GameLoop';
import { GameStateMachine } from './StateMachine';
import type { GameState } from './StateMachine';
import { TrackRenderer } from '../rendering/TrackRenderer';
import { HorseRenderer } from '../rendering/HorseRenderer';
import { RaceEngine } from '../engine/RaceEngine';
import { Camera } from './Camera';
import type { HorseData } from '../entities/Horse';
import { CONFIG } from '../config';
import { DataImporter, type ParticipantData, type ImportPreview } from './DataImporter';
import { RaceHistoryStorage, type RaceWinner } from './RaceHistoryStorage';
import { FireworksRenderer } from '../rendering/FireworksRenderer';

// Leaderboard animation state
interface LeaderboardAnimState {
    currentY: number;      // Current animated Y position
    targetY: number;       // Target Y position
    flashTimer: number;    // Flash effect when just finished
}

export class Game {
    private canvas!: HTMLCanvasElement;
    private ctx!: CanvasRenderingContext2D;
    private gameLoop!: GameLoop;
    private stateMachine!: GameStateMachine;

    // Renderers
    private trackRenderer!: TrackRenderer;
    private horseRenderer!: HorseRenderer;

    // Camera system
    private camera!: Camera;

    // Race Engine
    private raceEngine!: RaceEngine;

    // Fireworks for results modal
    private fireworksRenderer!: FireworksRenderer;

    // Race state
    private currentLaneCount: number = 8;
    private useDynamicMode: boolean = true; // Enable crowd mode by default
    private lastFrameTime: number = 0;

    // Race settings (configurable via settings panel)
    private raceSettings = {
        topN: 3,             // Number of winners (1-50)
        duration: 30000,     // Race duration in ms (10s-120s)
    };

    // Leaderboard Tracker state
    private leaderboardScrollOffset: number = 0;
    private leaderboardAnimStates: Map<string, LeaderboardAnimState> = new Map();
    private leaderboardLastFinishCount: number = 0;

    // Import & Participant state
    private importedParticipants: ParticipantData[] = [];
    private excludedParticipantIds: Set<string> = new Set(); // Excluded from race but not deleted
    private currentImportPreview: ImportPreview | null = null;

    // Target resolution for Full HD display
    private readonly TARGET_WIDTH = 1920;
    private readonly TARGET_HEIGHT = 1080;

    init(): void {
        this.setupCanvas();
        this.setupStateMachine();
        this.setupRenderers();
        this.setupRaceEngine();
        this.setupGameLoop();
        this.bindEvents();

        // Initialize race history session
        RaceHistoryStorage.initSession();

        console.log('🐴 Horse Race Lucky Draw initialized!');
        console.log(`Canvas: ${this.canvas.width}x${this.canvas.height}`);

        // Start with SETUP state
        this.stateMachine.transition('INIT');
        this.gameLoop.start();
    }

    private setupCanvas(): void {
        this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;

        if (!this.canvas) {
            throw new Error('Canvas element #game-canvas not found!');
        }

        this.ctx = this.canvas.getContext('2d')!;

        // Handle Retina displays
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = this.TARGET_WIDTH * dpr;
        this.canvas.height = this.TARGET_HEIGHT * dpr;
        this.canvas.style.width = `${this.TARGET_WIDTH}px`;
        this.canvas.style.height = `${this.TARGET_HEIGHT}px`;
        this.ctx.scale(dpr, dpr);

        // Enable image smoothing for sprites
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.imageSmoothingQuality = 'high';
    }

    private setupStateMachine(): void {
        this.stateMachine = new GameStateMachine('IDLE');

        // Register all game states
        this.stateMachine.registerState('IDLE', {
            transitions: { 'INIT': 'SETUP' }
        });

        this.stateMachine.registerState('SETUP', {
            onEnter: () => this.onEnterSetup(),
            transitions: {
                'START_RACE': 'READY',
                'VIEW_HISTORY': 'REVIEW'
            }
        });

        this.stateMachine.registerState('READY', {
            onEnter: () => this.onEnterReady(),
            onExit: () => this.onExitReady(),
            transitions: {
                'BEGIN_RACE': 'RACING',
                'GO_BACK': 'SETUP'
            }
        });

        this.stateMachine.registerState('RACING', {
            onEnter: () => this.onEnterRacing(),
            onUpdate: (dt: number) => this.onUpdateRacing(dt),
            onExit: () => this.onExitRacing(),
            transitions: {
                'RACE_COMPLETE': 'FINISH'
            }
        });

        this.stateMachine.registerState('FINISH', {
            onEnter: () => this.onEnterFinish(),
            transitions: {
                'RACE_AGAIN': 'READY',
                'VIEW_HISTORY': 'REVIEW',
                'GO_HOME': 'SETUP'
            }
        });

        this.stateMachine.registerState('REVIEW', {
            onEnter: () => this.onEnterReview(),
            transitions: {
                'GO_BACK': 'SETUP',
                'NEW_RACE': 'READY'
            }
        });

        // Subscribe to state changes for UI sync
        this.stateMachine.subscribe((state: GameState) => this.onStateChange(state));
    }

    private setupRenderers(): void {
        this.trackRenderer = new TrackRenderer(this.ctx, this.TARGET_WIDTH, this.TARGET_HEIGHT);
        this.horseRenderer = new HorseRenderer(this.ctx);

        // Initialize camera for dynamic crowd mode
        this.camera = new Camera(
            this.TARGET_WIDTH,
            this.TARGET_HEIGHT,
            CONFIG.track.worldWidth,
            this.TARGET_HEIGHT
        );
    }

    private setupRaceEngine(): void {
        this.raceEngine = new RaceEngine();
    }

    private setupGameLoop(): void {
        this.gameLoop = new GameLoop(
            (dt: number) => this.update(dt),
            (alpha: number) => this.render(alpha)
        );
    }

    private bindEvents(): void {
        // Window resize handling
        window.addEventListener('resize', () => this.handleResize());

        // Start button
        this.setupStartButton();

        // Mouse wheel for leaderboard scroll
        this.canvas.addEventListener('wheel', (e) => this.handleLeaderboardScroll(e));

        // Settings panel events
        this.setupSettingsPanel();

        // Import modal events
        this.setupImportModal();

        // Participant manager events
        this.setupParticipantManager();

        // Results modal events
        this.setupResultsModal();

        // Load saved participants (with JSON fallback)
        this.loadInitialParticipants();
    }

    private async loadInitialParticipants(): Promise<void> {
        this.importedParticipants = await DataImporter.loadParticipantsWithFallback();
        this.updateParticipantCount();
        console.log(`📋 Loaded ${this.importedParticipants.length} participants`);
    }

    private setupSettingsPanel(): void {
        const settingsBtn = document.getElementById('settings-btn');
        const settingsModal = document.getElementById('settings-modal');
        const settingsClose = document.getElementById('settings-close');
        const settingsSave = document.getElementById('settings-save');
        const topNSlider = document.getElementById('top-n-slider') as HTMLInputElement;
        const topNValue = document.getElementById('top-n-value');
        const durationSlider = document.getElementById('duration-slider') as HTMLInputElement;
        const durationValue = document.getElementById('duration-value');

        if (!settingsBtn || !settingsModal) return;

        // Open settings
        settingsBtn.addEventListener('click', () => {
            settingsModal.classList.remove('hidden');
            // Sync sliders with current settings
            if (topNSlider) topNSlider.value = String(this.raceSettings.topN);
            if (topNValue) topNValue.textContent = String(this.raceSettings.topN);
            if (durationSlider) durationSlider.value = String(this.raceSettings.duration / 1000);
            if (durationValue) durationValue.textContent = `${this.raceSettings.duration / 1000}s`;
            // Sync participant count
            this.updateParticipantCount();
            // Sync history display
            this.updateHistoryDisplay();
        });

        // Manage button opens participant manager
        const manageBtn = document.getElementById('manage-btn');
        manageBtn?.addEventListener('click', async () => {
            settingsModal.classList.add('hidden');
            const participantModal = document.getElementById('participant-modal');
            participantModal?.classList.remove('hidden');
            this.renderParticipantList();
            await this.loadAvatarDropdown();
        });

        // Close settings
        settingsClose?.addEventListener('click', () => {
            settingsModal.classList.add('hidden');
        });

        // Click outside to close
        settingsModal.addEventListener('click', (e) => {
            if (e.target === settingsModal) {
                settingsModal.classList.add('hidden');
            }
        });

        // Top N slider
        topNSlider?.addEventListener('input', () => {
            if (topNValue) topNValue.textContent = topNSlider.value;
        });

        // Duration slider
        durationSlider?.addEventListener('input', () => {
            if (durationValue) durationValue.textContent = `${durationSlider.value}s`;
        });

        // Save settings
        settingsSave?.addEventListener('click', () => {
            if (topNSlider) this.raceSettings.topN = parseInt(topNSlider.value);
            if (durationSlider) this.raceSettings.duration = parseInt(durationSlider.value) * 1000;
            console.log('⚙️ Settings saved:', this.raceSettings);
            settingsModal.classList.add('hidden');
        });

        // Race History Export Buttons
        this.setupHistoryExportButtons();
    }

    private setupHistoryExportButtons(): void {
        const exportCsvBtn = document.getElementById('export-history-csv-btn');
        const exportJsonBtn = document.getElementById('export-history-json-btn');
        const clearHistoryBtn = document.getElementById('clear-history-btn');

        exportCsvBtn?.addEventListener('click', () => {
            RaceHistoryStorage.exportSessionToCsv();
        });

        exportJsonBtn?.addEventListener('click', () => {
            RaceHistoryStorage.exportToJson();
        });

        clearHistoryBtn?.addEventListener('click', () => {
            if (confirm('Bạn có chắc muốn xóa toàn bộ lịch sử đua?')) {
                RaceHistoryStorage.clearAll();
                RaceHistoryStorage.initSession(); // Start new session
                this.updateHistoryDisplay();
                alert('Đã xóa lịch sử!');
            }
        });
    }

    private updateHistoryDisplay(): void {
        const raceCountEl = document.getElementById('current-session-races');
        if (raceCountEl) {
            const races = RaceHistoryStorage.getCurrentSessionRaces();
            raceCountEl.textContent = String(races.length);
        }
    }

    private setupImportModal(): void {
        const importBtn = document.getElementById('import-btn');
        const importModal = document.getElementById('import-modal');
        const dropZone = document.getElementById('drop-zone');
        const fileInput = document.getElementById('file-input') as HTMLInputElement;
        const nameColumnSelect = document.getElementById('name-column') as HTMLSelectElement;
        const importConfirm = document.getElementById('import-confirm') as HTMLButtonElement;
        const importCancel = document.getElementById('import-cancel');

        if (!importBtn || !importModal) return;

        // Open import modal
        importBtn.addEventListener('click', () => {
            importModal.classList.remove('hidden');
            this.resetImportModal();
        });

        // Close import modal
        importCancel?.addEventListener('click', () => {
            importModal.classList.add('hidden');
        });

        // Click outside to close
        importModal.addEventListener('click', (e) => {
            if (e.target === importModal) {
                importModal.classList.add('hidden');
            }
        });

        // Drop zone click to open file picker
        dropZone?.addEventListener('click', () => {
            fileInput?.click();
        });

        // Drag & drop events
        dropZone?.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        });

        dropZone?.addEventListener('dragleave', () => {
            dropZone.classList.remove('dragover');
        });

        dropZone?.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
            const file = e.dataTransfer?.files[0];
            if (file) this.handleFileImport(file);
        });

        // File input change
        fileInput?.addEventListener('change', () => {
            const file = fileInput.files?.[0];
            if (file) this.handleFileImport(file);
        });

        // Column selection change
        nameColumnSelect?.addEventListener('change', () => {
            if (this.currentImportPreview) {
                this.updatePreviewTable(nameColumnSelect.value);
            }
        });

        // Confirm import
        importConfirm?.addEventListener('click', () => {
            if (!this.currentImportPreview) return;

            const nameColumn = nameColumnSelect?.value || this.currentImportPreview.detectedNameColumn || '';
            const avatarColumn = this.currentImportPreview.detectedAvatarColumn;
            const result = DataImporter.importParticipants(this.currentImportPreview.rows, nameColumn, avatarColumn);

            if (result.success) {
                this.importedParticipants = result.participants;
                importModal.classList.add('hidden');

                // Show participant manager
                const participantModal = document.getElementById('participant-modal');
                participantModal?.classList.remove('hidden');
                this.renderParticipantList();

                console.log(`📥 Imported ${result.participants.length} participants`);
            } else {
                alert(result.error || 'Lỗi import');
            }
        });
    }

    private resetImportModal(): void {
        this.currentImportPreview = null;
        const columnSelector = document.getElementById('column-selector');
        const previewContainer = document.getElementById('preview-container');
        const importConfirm = document.getElementById('import-confirm') as HTMLButtonElement;
        const dropZone = document.getElementById('drop-zone');
        const fileInput = document.getElementById('file-input') as HTMLInputElement;

        columnSelector?.classList.add('hidden');
        previewContainer?.classList.add('hidden');
        if (importConfirm) importConfirm.disabled = true;
        if (fileInput) fileInput.value = '';

        // Reset drop zone content
        const dropContent = dropZone?.querySelector('.drop-zone-content');
        if (dropContent) {
            dropContent.innerHTML = `
                <span class="drop-icon">📂</span>
                <p>Kéo thả file CSV/Excel vào đây</p>
                <p class="drop-hint">hoặc click để chọn file</p>
            `;
        }
    }

    private async handleFileImport(file: File): Promise<void> {
        try {
            const preview = await DataImporter.parseFile(file);
            this.currentImportPreview = preview;

            // Update drop zone to show loaded file
            const dropZone = document.getElementById('drop-zone');
            const dropContent = dropZone?.querySelector('.drop-zone-content');
            if (dropContent) {
                dropContent.innerHTML = `
                    <span class="drop-icon">✅</span>
                    <p><strong>${file.name}</strong></p>
                    <p class="drop-hint">${preview.rows.length} dòng dữ liệu</p>
                `;
            }

            // Show column selector
            const columnSelector = document.getElementById('column-selector');
            const nameColumnSelect = document.getElementById('name-column') as HTMLSelectElement;
            columnSelector?.classList.remove('hidden');

            // Populate column options
            if (nameColumnSelect) {
                nameColumnSelect.innerHTML = preview.headers.map(h =>
                    `<option value="${h}" ${h === preview.detectedNameColumn ? 'selected' : ''}>${h}</option>`
                ).join('');
            }

            // Update preview table
            this.updatePreviewTable(preview.detectedNameColumn || preview.headers[0]);

            // Enable import button
            const importConfirm = document.getElementById('import-confirm') as HTMLButtonElement;
            if (importConfirm) importConfirm.disabled = false;

        } catch (error) {
            alert(error instanceof Error ? error.message : 'Lỗi đọc file');
        }
    }

    private updatePreviewTable(nameColumn: string): void {
        if (!this.currentImportPreview) return;

        const previewContainer = document.getElementById('preview-container');
        const previewTable = document.getElementById('preview-table');
        const previewCount = document.getElementById('preview-count');
        const duplicateWarning = document.getElementById('duplicate-warning');
        const duplicateCount = document.getElementById('duplicate-count');

        previewContainer?.classList.remove('hidden');

        const rows = this.currentImportPreview.rows;

        // Count duplicates
        const names = rows.map(r => r[nameColumn]?.trim().toLowerCase()).filter(n => n);
        const seen = new Set<string>();
        const duplicates = new Set<string>();
        names.forEach(name => {
            if (seen.has(name)) duplicates.add(name);
            else seen.add(name);
        });

        if (previewCount) previewCount.textContent = String(names.length);
        if (duplicateCount) duplicateCount.textContent = String(duplicates.size);
        if (duplicateWarning) {
            if (duplicates.size > 0) {
                duplicateWarning.classList.remove('hidden');
            } else {
                duplicateWarning.classList.add('hidden');
            }
        }

        // Build table
        if (previewTable) {
            const thead = previewTable.querySelector('thead tr');
            const tbody = previewTable.querySelector('tbody');

            if (thead) {
                thead.innerHTML = `<th>#</th><th>Tên</th>`;
            }

            if (tbody) {
                tbody.innerHTML = rows.slice(0, 10).map((row, idx) => {
                    const name = row[nameColumn]?.trim() || '';
                    const isDuplicate = duplicates.has(name.toLowerCase());
                    return `
                        <tr class="${isDuplicate ? 'duplicate-row' : ''}">
                            <td>${idx + 1}</td>
                            <td>${name}</td>
                        </tr>
                    `;
                }).join('');

                if (rows.length > 10) {
                    tbody.innerHTML += `<tr><td colspan="2" style="text-align:center;color:#888">... và ${rows.length - 10} người khác</td></tr>`;
                }
            }
        }
    }

    private setupParticipantManager(): void {
        const participantModal = document.getElementById('participant-modal');
        const participantClose = document.getElementById('participant-close');
        const clearAllBtn = document.getElementById('clear-all-btn');
        const exportJsonBtn = document.getElementById('export-json-btn');
        const startRaceBtn = document.getElementById('start-race-btn');

        // Close participant modal
        participantClose?.addEventListener('click', () => {
            participantModal?.classList.add('hidden');
        });

        // Click outside to close
        participantModal?.addEventListener('click', (e) => {
            if (e.target === participantModal) {
                participantModal.classList.add('hidden');
            }
        });

        // Reload from JSON file (clear cache)
        const reloadJsonBtn = document.getElementById('reload-json-btn');
        reloadJsonBtn?.addEventListener('click', async () => {
            if (confirm('Xóa cache và reload danh sách từ participants.json?')) {
                DataImporter.clearParticipants(); // Clear LocalStorage
                this.importedParticipants = await DataImporter.loadFromJsonFile();
                DataImporter.saveParticipants(this.importedParticipants); // Cache new data
                this.renderParticipantList();
                this.updateParticipantCount();
                console.log(`🔄 Reloaded ${this.importedParticipants.length} participants from JSON`);
            }
        });

        // Export to JSON file
        exportJsonBtn?.addEventListener('click', () => {
            if (this.importedParticipants.length === 0) {
                alert('Không có người chơi để export!');
                return;
            }
            DataImporter.exportToJson(this.importedParticipants);
        });

        // Clear all participants
        clearAllBtn?.addEventListener('click', () => {
            if (confirm('Bạn có chắc muốn xóa tất cả người chơi?')) {
                DataImporter.clearParticipants();
                this.importedParticipants = [];
                this.renderParticipantList();
                this.updateParticipantCount();
            }
        });

        // Start race with imported participants - show confirmation modal
        startRaceBtn?.addEventListener('click', () => {
            const activeCount = this.getActiveParticipants().length;
            if (activeCount < 2) {
                alert('Cần ít nhất 2 người chơi để đua!');
                return;
            }
            participantModal?.classList.add('hidden');
            this.showRaceStartModal(); // Show confirmation modal instead of starting directly
        });

        // Add player form handling
        const addPlayerBtn = document.getElementById('add-player-btn');
        const newPlayerName = document.getElementById('new-player-name') as HTMLInputElement;

        addPlayerBtn?.addEventListener('click', () => {
            this.handleAddManualPlayer();
        });

        newPlayerName?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.handleAddManualPlayer();
            }
        });
    }

    // Cached avatar list for dropdowns
    private cachedAvatarList: string[] = [];

    private async loadAvatarDropdown(): Promise<void> {
        const select = document.getElementById('new-player-avatar') as HTMLSelectElement;
        if (!select) return;

        // Load and cache avatars if not already done
        if (this.cachedAvatarList.length === 0) {
            this.cachedAvatarList = await DataImporter.getAvailableAvatars();
        }

        select.innerHTML = '<option value="">-- Chọn avatar --</option>' +
            this.cachedAvatarList.map(a =>
                `<option value="${a}">${decodeURIComponent(a)}</option>`
            ).join('');
    }

    private handleAddManualPlayer(): void {
        const nameInput = document.getElementById('new-player-name') as HTMLInputElement;
        const avatarSelect = document.getElementById('new-player-avatar') as HTMLSelectElement;

        const name = nameInput?.value.trim();
        if (!name) {
            alert('Vui lòng nhập tên người chơi!');
            return;
        }

        const avatar = avatarSelect?.value || undefined;
        const newParticipant = DataImporter.addParticipant(name, avatar);

        if (!newParticipant) {
            alert('Tên này đã tồn tại trong danh sách!');
            return;
        }

        this.importedParticipants.push(newParticipant);
        this.renderParticipantList();
        nameInput.value = '';
        if (avatarSelect) avatarSelect.value = '';
        nameInput.focus();
        console.log(`➕ Added manual participant: ${name}`);
    }


    private renderParticipantList(): void {
        const participantList = document.getElementById('participant-list');
        const participantTotal = document.getElementById('participant-total');

        // Count active (non-excluded) participants
        const activeCount = this.importedParticipants.filter(p => !this.excludedParticipantIds.has(p.id)).length;
        const totalCount = this.importedParticipants.length;

        if (participantTotal) {
            participantTotal.textContent = `${activeCount}/${totalCount}`;
        }

        // Also update settings panel count
        this.updateParticipantCount();

        if (!participantList) return;

        participantList.innerHTML = this.importedParticipants.map((p, idx) => {
            const initials = p.name.slice(0, 2).toUpperCase();
            const avatarContent = p.avatar
                ? `<img src="${p.avatar}" alt="${p.name}">`
                : initials;

            const isExcluded = this.excludedParticipantIds.has(p.id);
            const excludeIcon = isExcluded ? '➕' : '➖';
            const excludeTitle = isExcluded ? 'Thêm vào phiên đua' : 'Loại khỏi phiên đua';
            const excludedClass = isExcluded ? 'excluded' : '';

            return `
                <div class="participant-item ${excludedClass}" data-id="${p.id}">
                    <span class="participant-index">${idx + 1}</span>
                    <div class="participant-avatar" data-id="${p.id}" title="Click để upload avatar">
                        ${avatarContent}
                    </div>
                    <span class="participant-name">${p.name}</span>
                    <div class="participant-actions">
                        <button class="btn-icon btn-exclude" data-id="${p.id}" title="${excludeTitle}">${excludeIcon}</button>
                        <button class="btn-icon btn-delete" data-id="${p.id}" title="Xóa người chơi">🗑️</button>
                    </div>
                </div>
            `;
        }).join('');

        // Bind avatar click events
        participantList.querySelectorAll('.participant-avatar').forEach(avatar => {
            avatar.addEventListener('click', () => {
                const participantId = (avatar as HTMLElement).dataset.id;
                if (participantId) this.handleAvatarUpload(participantId);
            });
        });

        // Bind exclude toggle button events
        participantList.querySelectorAll('.btn-exclude').forEach(btn => {
            btn.addEventListener('click', () => {
                const participantId = (btn as HTMLElement).dataset.id;
                if (participantId) this.toggleParticipantExclude(participantId);
            });
        });

        // Bind delete button events
        participantList.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                const participantId = (btn as HTMLElement).dataset.id;
                if (participantId) this.handleDeleteParticipant(participantId);
            });
        });
    }

    private toggleParticipantExclude(participantId: string): void {
        if (this.excludedParticipantIds.has(participantId)) {
            this.excludedParticipantIds.delete(participantId);
        } else {
            this.excludedParticipantIds.add(participantId);
        }
        this.renderParticipantList();
    }

    /**
     * Get active participants (not excluded)
     */
    private getActiveParticipants(): ParticipantData[] {
        return this.importedParticipants.filter(p => !this.excludedParticipantIds.has(p.id));
    }

    private handleDeleteParticipant(participantId: string): void {
        const participant = this.importedParticipants.find(p => p.id === participantId);
        if (!participant) return;

        if (confirm(`Xóa "${participant.name}" khỏi danh sách?`)) {
            // Remove from local array
            this.importedParticipants = this.importedParticipants.filter(p => p.id !== participantId);
            // Save to LocalStorage
            DataImporter.saveParticipants(this.importedParticipants);
            // Re-render
            this.renderParticipantList();
            console.log(`🗑️ Deleted participant: ${participant.name}`);
        }
    }

    private handleAvatarUpload(participantId: string): void {
        const participant = this.importedParticipants.find(p => p.id === participantId);
        if (!participant) return;

        // Build dropdown HTML with cached avatars
        const currentAvatar = participant.avatar?.replace('/avatars/', '') || '';
        const options = ['<option value="">-- Không avatar --</option>']
            .concat(this.cachedAvatarList.map(a =>
                `<option value="${a}" ${a === currentAvatar ? 'selected' : ''}>${decodeURIComponent(a)}</option>`
            )).join('');

        // Create temporary dropdown dialog
        const dialog = document.createElement('div');
        dialog.className = 'avatar-dialog';
        dialog.innerHTML = `
            <div class="avatar-dialog-content">
                <h3>Chọn avatar cho "${participant.name}"</h3>
                <select id="avatar-dialog-select" class="select-input">${options}</select>
                <div class="avatar-dialog-buttons">
                    <button id="avatar-dialog-save" class="btn btn-primary btn-sm">Lưu</button>
                    <button id="avatar-dialog-cancel" class="btn btn-secondary btn-sm">Hủy</button>
                </div>
            </div>
        `;
        document.body.appendChild(dialog);

        const select = document.getElementById('avatar-dialog-select') as HTMLSelectElement;
        const saveBtn = document.getElementById('avatar-dialog-save');
        const cancelBtn = document.getElementById('avatar-dialog-cancel');

        const closeDialog = () => {
            document.body.removeChild(dialog);
        };

        saveBtn?.addEventListener('click', () => {
            const filename = select.value;
            const avatarPath = DataImporter.buildAvatarPath(filename);
            DataImporter.updateAvatar(participantId, avatarPath || '');
            participant.avatar = avatarPath;
            this.renderParticipantList();
            console.log(`📷 Updated avatar for ${participant.name}: ${avatarPath}`);
            closeDialog();
        });

        cancelBtn?.addEventListener('click', closeDialog);
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) closeDialog();
        });
    }

    private startRaceWithParticipants(): void {
        const activeParticipants = this.getActiveParticipants();
        const horseData: HorseData[] = activeParticipants.map((p, i) => ({
            id: p.id,
            name: p.name,
            lane: i,
            avatar: p.avatar,
        }));

        this.currentLaneCount = horseData.length;
        this.camera.reset_position();

        this.raceEngine.setupRace(horseData, {
            duration: this.raceSettings.duration,
            topN: this.raceSettings.topN,
            dramaticLevel: 80,
        });

        console.log(`🏁 Starting race with ${horseData.length} imported participants`);
        this.stateMachine.transition('START_RACE');
    }

    private updateParticipantCount(): void {
        const countDisplay = document.getElementById('settings-participant-count');
        if (countDisplay) {
            countDisplay.textContent = String(this.importedParticipants.length);
        }
    }

    // Keyboard shortcuts removed - use Start button instead
    private setupStartButton(): void {
        const startBtn = document.getElementById('start-btn');
        if (!startBtn) return;

        startBtn.addEventListener('click', () => {
            const state = this.stateMachine.getState();

            if (state === 'SETUP') {
                if (this.importedParticipants.length >= 2) {
                    // Show race start confirmation modal
                    this.showRaceStartModal();
                } else {
                    alert('⚠️ Chưa có danh sách người chơi!\n\nVào Settings ⚙️ → Quản lý để thêm người chơi.');
                }
            } else if (state === 'FINISH' || state === 'RACING') {
                // Reset to setup then show modal for new race
                this.hideResultsModal();
                this.stateMachine.transition('GO_HOME');
                // Show modal for new race after reset
                setTimeout(() => {
                    if (this.stateMachine.getState() === 'SETUP' && this.importedParticipants.length >= 2) {
                        this.showRaceStartModal();
                    }
                }, 100);
            }
        });

        // Setup race start modal buttons
        this.setupRaceStartModal();
    }

    private showRaceStartModal(): void {
        const modal = document.getElementById('race-start-modal');
        const countEl = document.getElementById('race-participant-count');

        if (modal && countEl) {
            const activeCount = this.getActiveParticipants().length;
            countEl.textContent = `${activeCount} người tham gia`;
            modal.classList.remove('hidden');
        }
    }

    private hideRaceStartModal(): void {
        const modal = document.getElementById('race-start-modal');
        modal?.classList.add('hidden');
    }

    private setupRaceStartModal(): void {
        const goBtn = document.getElementById('race-go-btn');
        const cancelBtn = document.getElementById('race-cancel-btn');
        const modal = document.getElementById('race-start-modal');

        goBtn?.addEventListener('click', () => {
            this.hideRaceStartModal();
            // Start race
            this.startRaceWithParticipants();
            setTimeout(() => {
                if (this.stateMachine.getState() === 'READY') {
                    this.stateMachine.transition('BEGIN_RACE');
                }
            }, 300);
        });

        cancelBtn?.addEventListener('click', () => {
            this.hideRaceStartModal();
        });

        // Click outside to close
        modal?.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.hideRaceStartModal();
            }
        });

        // View participants button
        const viewParticipantsBtn = document.getElementById('view-participants-btn');
        viewParticipantsBtn?.addEventListener('click', () => {
            this.showParticipantsListModal();
        });

        // Setup participants list modal close
        this.setupParticipantsListModal();
    }

    private showParticipantsListModal(): void {
        const modal = document.getElementById('participants-list-modal');
        const columnsContainer = document.getElementById('participants-columns');

        if (!modal || !columnsContainer) return;

        // Clear previous content
        columnsContainer.innerHTML = '';

        // Split into columns of max 10 each - show only active participants
        const maxPerColumn = 10;
        const participants = this.getActiveParticipants();
        const columnCount = Math.ceil(participants.length / maxPerColumn);

        for (let col = 0; col < columnCount; col++) {
            const columnDiv = document.createElement('div');
            columnDiv.className = 'participant-column';

            const start = col * maxPerColumn;
            const end = Math.min(start + maxPerColumn, participants.length);

            for (let i = start; i < end; i++) {
                const p = participants[i];
                const initials = p.name.slice(0, 2).toUpperCase();
                const avatarContent = p.avatar
                    ? `<img src="${p.avatar}" alt="${p.name}">`
                    : initials;

                columnDiv.innerHTML += `
                    <div class="participant-column-item">
                        <span class="participant-number">#${i + 1}</span>
                        <div class="participant-avatar-small">${avatarContent}</div>
                        <span class="participant-name-small" title="${p.name}">${p.name}</span>
                    </div>
                `;
            }

            columnsContainer.appendChild(columnDiv);
        }

        modal.classList.remove('hidden');
    }

    private hideParticipantsListModal(): void {
        const modal = document.getElementById('participants-list-modal');
        modal?.classList.add('hidden');
    }

    private setupParticipantsListModal(): void {
        const closeBtn = document.getElementById('participants-list-close');
        const modal = document.getElementById('participants-list-modal');

        closeBtn?.addEventListener('click', () => {
            this.hideParticipantsListModal();
        });

        modal?.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.hideParticipantsListModal();
            }
        });
    }

    private handleLeaderboardScroll(e: WheelEvent): void {
        // Only scroll when racing
        if (this.stateMachine.getState() !== 'RACING') return;

        // Get mouse position relative to canvas
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.TARGET_WIDTH / rect.width;
        const scaleY = this.TARGET_HEIGHT / rect.height;
        const mouseX = (e.clientX - rect.left) * scaleX;
        const mouseY = (e.clientY - rect.top) * scaleY;

        // Leaderboard panel bounds (from drawLeaderboardTracker constants)
        const PANEL_X = 20;
        const PANEL_Y = 120;
        const PANEL_WIDTH = 280;
        const PANEL_HEIGHT = 600; // Approximate max height

        // Check if mouse is within leaderboard panel
        if (mouseX >= PANEL_X && mouseX <= PANEL_X + PANEL_WIDTH &&
            mouseY >= PANEL_Y && mouseY <= PANEL_Y + PANEL_HEIGHT) {

            e.preventDefault();

            // Calculate max scroll based on racing entries
            const leaderboard = this.raceEngine.getLeaderboard();
            const topN = this.raceSettings.topN;
            const racingEntries = leaderboard.filter(entry =>
                !entry.finished ||
                (entry.finished && leaderboard.filter(x => x.finished).indexOf(entry) >= topN)
            );
            const MAX_VISIBLE = 15;
            const maxScroll = Math.max(0, racingEntries.length - MAX_VISIBLE);

            // Update scroll offset
            const scrollDelta = e.deltaY > 0 ? 1 : -1;
            this.leaderboardScrollOffset = Math.max(0, Math.min(maxScroll, this.leaderboardScrollOffset + scrollDelta));
        }
    }

    private handleResize(): void {
        // Maintain aspect ratio on resize
        const container = this.canvas.parentElement;
        if (!container) return;

        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        const aspectRatio = this.TARGET_WIDTH / this.TARGET_HEIGHT;

        let width = containerWidth;
        let height = containerWidth / aspectRatio;

        if (height > containerHeight) {
            height = containerHeight;
            width = containerHeight * aspectRatio;
        }

        this.canvas.style.width = `${width}px`;
        this.canvas.style.height = `${height}px`;
    }

    // Game loop methods
    private update(dt: number): void {
        this.stateMachine.update(dt);
    }

    private render(_alpha: number): void {
        const state = this.stateMachine.getState();
        const now = performance.now();
        const deltaTime = now - this.lastFrameTime;
        this.lastFrameTime = now;

        // Clear canvas
        this.ctx.fillStyle = '#1A1A2E';
        this.ctx.fillRect(0, 0, this.TARGET_WIDTH, this.TARGET_HEIGHT);

        // Render based on state
        switch (state) {
            case 'SETUP':
                this.renderSetup();
                break;
            case 'READY':
                this.renderReady(deltaTime);
                break;
            case 'RACING':
                this.renderRacing(deltaTime);
                break;
            case 'FINISH':
                this.renderFinish(deltaTime);
                break;
            case 'REVIEW':
                this.renderReview();
                break;
            default:
                this.renderSetup();
        }

        // Update Results button visibility based on game state
        this.updateResultsButtonVisibility();
    }

    // Render methods for each state
    private renderSetup(): void {
        // Draw title
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('🐴 HORSE RACE LUCKY DRAW', this.TARGET_WIDTH / 2, 200);

        // Instructions
        this.ctx.font = '24px Arial';
        this.ctx.fillStyle = '#AAAAAA';
        this.ctx.fillText('Nhấn SPACE để bắt đầu demo race', this.TARGET_WIDTH / 2, 300);

        // Draw preview track (dynamic mode - no lane numbers)
        if (this.useDynamicMode) {
            this.trackRenderer.renderDynamic();
        } else {
            this.trackRenderer.render(this.currentLaneCount);
        }
    }

    private renderReady(deltaTime: number): void {
        if (this.useDynamicMode) {
            // Dynamic crowd mode
            this.trackRenderer.renderDynamic();

            // Draw horses at starting position (Z-sorted)
            const horses = this.raceEngine.getHorses();
            this.horseRenderer.renderAllDynamic(horses, deltaTime);
        } else {
            // Legacy lane mode
            this.trackRenderer.render(this.currentLaneCount);

            const horses = this.raceEngine.getHorses();
            this.horseRenderer.renderAll(
                horses,
                (lane: number) => this.trackRenderer.getLaneY(lane),
                deltaTime
            );
        }

        // Old canvas overlay removed - now using HTML modal (race-start-modal)
    }

    private renderRacing(deltaTime: number): void {
        const horses = this.raceEngine.getHorses();

        if (this.useDynamicMode) {
            // Find the leading horse for camera follow
            const leader = horses.reduce((max, h) => h.x > max.x ? h : max, horses[0]);
            this.camera.update(leader.x);

            // Apply camera transform for world rendering
            this.camera.apply(this.ctx);

            // Draw track (world space)
            this.trackRenderer.renderDynamic();
            this.trackRenderer.drawProgressMarkers();

            // Update and render dust particles (behind horses)
            this.horseRenderer.updateDustParticles(deltaTime);
            this.horseRenderer.renderDustParticles();

            // Draw horses (Z-sorted, world space)
            this.horseRenderer.renderAllDynamic(horses, deltaTime);

            // Draw celebration badges for finished horses (world space)
            horses.forEach(horse => {
                if (horse.finished) {
                    this.horseRenderer.drawCelebration(horse, horse.y);
                }
            });

            // Reset camera before drawing UI
            this.camera.reset(this.ctx);
        } else {
            // Legacy mode
            this.trackRenderer.render(this.currentLaneCount);
            this.trackRenderer.drawProgressMarkers();

            // Update and render dust particles
            this.horseRenderer.updateDustParticles(deltaTime);
            this.horseRenderer.renderDustParticles();

            this.horseRenderer.renderAll(
                horses,
                (lane: number) => this.trackRenderer.getLaneY(lane),
                deltaTime
            );

            // Draw celebration badges for finished horses
            horses.forEach(horse => {
                if (horse.finished) {
                    this.horseRenderer.drawCelebration(
                        horse,
                        this.trackRenderer.getLaneY(horse.lane)
                    );
                }
            });
        }

        // Draw race progress bar (screen space, always on top)
        this.drawProgressBar();

        // Draw race timer
        this.drawRaceTimer();

        // Draw Leaderboard Tracker (top-left)
        this.drawLeaderboardTracker();
    }

    private renderFinish(deltaTime: number): void {
        const horses = this.raceEngine.getHorses();

        if (this.useDynamicMode) {
            // Draw track
            this.trackRenderer.renderDynamic();

            // Draw horses (Z-sorted)
            this.horseRenderer.renderAllDynamic(horses, deltaTime);

            // Draw celebration for winners
            const winners = this.raceEngine.getTopN(this.raceSettings.topN);
            winners.forEach(result => {
                const horse = horses.find(h => h.id === result.horseId);
                if (horse) {
                    this.horseRenderer.drawCelebration(horse, horse.y);
                }
            });
        } else {
            // Legacy mode
            this.trackRenderer.render(this.currentLaneCount);

            this.horseRenderer.renderAll(
                horses,
                (lane: number) => this.trackRenderer.getLaneY(lane),
                deltaTime
            );

            const winners = this.raceEngine.getTopN(this.raceSettings.topN);
            winners.forEach(result => {
                const horse = horses.find(h => h.id === result.horseId);
                if (horse) {
                    this.horseRenderer.drawCelebration(
                        horse,
                        this.trackRenderer.getLaneY(horse.lane)
                    );
                }
            });
        }

        // Results overlay removed - use Results button (🏆) instead
    }

    private renderReview(): void {
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 36px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('📜 LỊCH SỬ ĐUA', this.TARGET_WIDTH / 2, 100);

        this.ctx.font = '24px Arial';
        this.ctx.fillStyle = '#AAAAAA';
        this.ctx.fillText('Nhấn ESC để quay lại', this.TARGET_WIDTH / 2, 160);
    }

    // UI Drawing helpers
    private drawProgressBar(): void {
        // Get leading horse's progress
        const horses = this.raceEngine.getHorses();
        const leader = horses.reduce((max, h) => h.progress > max.progress ? h : max, horses[0]);
        const progress = leader ? Math.min(leader.progress, 1) : 0;

        const barWidth = 500;
        const barHeight = 8;
        const x = (this.TARGET_WIDTH - barWidth) / 2;
        const y = 45;

        // Label
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('🏇 Race Tracker', x + barWidth / 2, y - 12);

        // Track background (dark bar)
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        this.ctx.beginPath();
        this.ctx.roundRect(x, y, barWidth, barHeight, 4);
        this.ctx.fill();

        // Track line (lighter inner)
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.beginPath();
        this.ctx.roundRect(x + 2, y + 2, barWidth - 4, barHeight - 4, 2);
        this.ctx.fill();

        // Start marker (green flag)
        this.ctx.fillStyle = '#4CAF50';
        this.ctx.beginPath();
        this.ctx.arc(x, y + barHeight / 2, 10, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '12px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('🏁', x, y + barHeight / 2 + 4);

        // Finish marker (red flag)
        this.ctx.fillStyle = '#F44336';
        this.ctx.beginPath();
        this.ctx.arc(x + barWidth, y + barHeight / 2, 10, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fillText('🏆', x + barWidth, y + barHeight / 2 + 4);

        // Moving dot (horse indicator)
        const dotX = x + (barWidth * progress);
        const dotRadius = 12;

        // Outer glow
        this.ctx.beginPath();
        this.ctx.arc(dotX, y + barHeight / 2, dotRadius + 3, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(255, 100, 100, 0.4)';
        this.ctx.fill();

        // Main dot (red)
        this.ctx.beginPath();
        this.ctx.arc(dotX, y + barHeight / 2, dotRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = '#FF4444';
        this.ctx.fill();
        this.ctx.strokeStyle = '#FFFFFF';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        // Horse emoji on dot
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 10px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('🐴', dotX, y + barHeight / 2 + 3);
    }

    private drawRaceTimer(): void {
        const elapsedTime = performance.now() - this.raceEngine.getRaceStartTime();
        const remainingTime = Math.max(0, this.raceSettings.duration - elapsedTime);

        const remaining = Math.ceil(remainingTime / 1000);

        const formatTime = (seconds: number): string => {
            const mins = Math.floor(seconds / 60);
            const secs = seconds % 60;
            return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        };

        // Position: centered, below Race Tracker
        const timerWidth = 120;
        const timerHeight = 40;
        const x = (this.TARGET_WIDTH - timerWidth) / 2;
        const y = 70; // Below Race Tracker (which is at y=45)

        // Dark background with rounded corners
        this.ctx.fillStyle = 'rgba(40, 40, 50, 0.9)';
        this.ctx.beginPath();
        this.ctx.roundRect(x, y, timerWidth, timerHeight, 8);
        this.ctx.fill();

        // Clock icon and countdown time
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 20px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`🕐 ${formatTime(remaining)}`, x + timerWidth / 2, y + 27);
    }

    /**
     * Draw real-time Leaderboard Tracker
     * - Pinned Top N winners at top
     * - Scrollable racing section when > 15 entries
     * - Smooth rank jump animations
     */
    private drawLeaderboardTracker(): void {
        const leaderboard = this.raceEngine.getLeaderboard();
        const topN = this.raceSettings.topN;

        // Check if race time has elapsed (for DNF detection)
        const elapsedTime = performance.now() - this.raceEngine.getRaceStartTime();
        const isRaceTimeUp = elapsedTime >= this.raceSettings.duration;

        // UI Constants
        const PANEL_X = 20;
        const PANEL_Y = 120;
        const PANEL_WIDTH = 280;
        const ENTRY_HEIGHT = 28;
        const HEADER_HEIGHT = 36;
        const SECTION_GAP = 8;
        const MAX_VISIBLE_RACING = 15;
        const LERP_SPEED = 0.12;

        // Split leaderboard into finished (Top N) and racing
        const finishedTopN = leaderboard.filter(e => e.finished).slice(0, topN);
        const racingEntries = leaderboard.filter(e => !e.finished || (e.finished && leaderboard.filter(x => x.finished).indexOf(e) >= topN));

        // Calculate panel height
        const pinnedSectionHeight = finishedTopN.length > 0
            ? HEADER_HEIGHT + finishedTopN.length * ENTRY_HEIGHT + SECTION_GAP
            : 0;
        const racingVisible = Math.min(racingEntries.length, MAX_VISIBLE_RACING);
        const racingSectionHeight = racingVisible > 0
            ? HEADER_HEIGHT + racingVisible * ENTRY_HEIGHT
            : 0;
        const totalHeight = HEADER_HEIGHT + pinnedSectionHeight + racingSectionHeight + 20;

        // Draw panel background
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        this.ctx.beginPath();
        this.ctx.roundRect(PANEL_X, PANEL_Y, PANEL_WIDTH, totalHeight, 12);
        this.ctx.fill();

        // Draw border
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        this.ctx.lineWidth = 1;
        this.ctx.stroke();

        let currentY = PANEL_Y + 8;

        // Panel title
        this.ctx.fillStyle = '#FFD700';
        this.ctx.font = 'bold 16px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.fillText('🏆 BẢNG XẾP HẠNG', PANEL_X + 12, currentY + 20);
        currentY += HEADER_HEIGHT;

        // === PINNED WINNERS SECTION ===
        if (finishedTopN.length > 0) {
            // Section divider
            this.ctx.strokeStyle = 'rgba(255, 215, 0, 0.5)';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(PANEL_X + 10, currentY);
            this.ctx.lineTo(PANEL_X + PANEL_WIDTH - 10, currentY);
            this.ctx.stroke();
            currentY += 4;

            const medals = ['🥇', '🥈', '🥉'];

            finishedTopN.forEach((entry, index) => {
                const entryY = currentY + index * ENTRY_HEIGHT + 18;

                // Update animation state
                let animState = this.leaderboardAnimStates.get(entry.horseId);
                if (!animState) {
                    animState = { currentY: entryY, targetY: entryY, flashTimer: 500 };
                    this.leaderboardAnimStates.set(entry.horseId, animState);
                }
                animState.targetY = entryY;
                animState.currentY += (animState.targetY - animState.currentY) * LERP_SPEED;

                // Flash effect for newly finished
                const isFlashing = animState.flashTimer > 0;
                if (isFlashing) {
                    animState.flashTimer -= 16; // ~60fps
                    this.ctx.fillStyle = `rgba(255, 215, 0, ${0.3 * (animState.flashTimer / 500)})`;
                    this.ctx.fillRect(PANEL_X + 8, animState.currentY - 16, PANEL_WIDTH - 16, ENTRY_HEIGHT - 2);
                }

                // Medal/rank
                const medal = index < 3 ? medals[index] : `#${index + 1}`;
                this.ctx.fillStyle = index < 3 ? '#FFFFFF' : '#CCCCCC';
                this.ctx.font = 'bold 14px Arial';
                this.ctx.textAlign = 'left';
                this.ctx.fillText(medal, PANEL_X + 14, animState.currentY);

                // Name (show full name)
                const maxNameWidth = 200;
                this.ctx.font = '13px Arial';
                let displayName = entry.name;
                while (this.ctx.measureText(displayName).width > maxNameWidth && displayName.length > 3) {
                    displayName = displayName.slice(0, -4) + '...';
                }
                this.ctx.fillText(displayName, PANEL_X + 42, animState.currentY);
                this.ctx.fillText(displayName, PANEL_X + 42, animState.currentY);

                // Finish time
                if (entry.finishTime) {
                    this.ctx.fillStyle = '#4CAF50';
                    this.ctx.font = '12px Arial';
                    this.ctx.textAlign = 'right';
                    this.ctx.fillText(`✓ ${(entry.finishTime / 1000).toFixed(1)}s`, PANEL_X + PANEL_WIDTH - 14, animState.currentY);
                }
            });

            currentY += finishedTopN.length * ENTRY_HEIGHT + SECTION_GAP;
        }

        // === RACING SECTION (with scroll) ===
        if (racingEntries.length > 0) {
            // Section header
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(PANEL_X + 10, currentY);
            this.ctx.lineTo(PANEL_X + PANEL_WIDTH - 10, currentY);
            this.ctx.stroke();

            currentY += 4;
            const stillRacing = racingEntries.filter(e => !e.finished).length;
            const sectionLabel = stillRacing > 0
                ? `Còn lại (${racingEntries.length} | 🏃 ${stillRacing})`
                : `Đã về đích (${racingEntries.length})`;
            this.ctx.fillStyle = '#888888';
            this.ctx.font = '11px Arial';
            this.ctx.textAlign = 'left';
            this.ctx.fillText(sectionLabel, PANEL_X + 14, currentY + 14);
            currentY += 20;

            // Auto-scroll logic: follow new finishers
            const currentFinishCount = leaderboard.filter(e => e.finished).length;
            if (currentFinishCount > this.leaderboardLastFinishCount) {
                // New finisher - scroll up slightly
                this.leaderboardScrollOffset = Math.max(0, this.leaderboardScrollOffset - 1);
                this.leaderboardLastFinishCount = currentFinishCount;
            }

            // Apply scroll if needed
            const needsScroll = racingEntries.length > MAX_VISIBLE_RACING;
            const scrollStart = needsScroll ? this.leaderboardScrollOffset : 0;
            const visibleRacing = racingEntries.slice(scrollStart, scrollStart + MAX_VISIBLE_RACING);

            // Draw scroll indicator if needed
            if (needsScroll) {
                if (scrollStart > 0) {
                    this.ctx.fillStyle = '#666666';
                    this.ctx.font = '10px Arial';
                    this.ctx.textAlign = 'center';
                    this.ctx.fillText('▲', PANEL_X + PANEL_WIDTH / 2, currentY - 2);
                }
            }

            visibleRacing.forEach((entry, displayIndex) => {
                const entryY = currentY + displayIndex * ENTRY_HEIGHT + 14;
                const actualRank = leaderboard.findIndex(e => e.horseId === entry.horseId) + 1;

                // Update animation state
                let animState = this.leaderboardAnimStates.get(entry.horseId);
                if (!animState) {
                    animState = { currentY: entryY, targetY: entryY, flashTimer: 0 };
                    this.leaderboardAnimStates.set(entry.horseId, animState);
                }
                animState.targetY = entryY;
                animState.currentY += (animState.targetY - animState.currentY) * LERP_SPEED;

                // Rank
                this.ctx.fillStyle = entry.finished ? '#4CAF50' : '#AAAAAA';
                this.ctx.font = '12px Arial';
                this.ctx.textAlign = 'left';
                this.ctx.fillText(`#${actualRank}`, PANEL_X + 14, animState.currentY);

                // Name (show full name)
                this.ctx.fillStyle = entry.finished ? '#FFFFFF' : '#DDDDDD';
                this.ctx.font = '12px Arial';
                let displayName = entry.name;
                const maxNameWidth = 180;
                while (this.ctx.measureText(displayName).width > maxNameWidth && displayName.length > 3) {
                    displayName = displayName.slice(0, -4) + '...';
                }
                this.ctx.fillText(displayName, PANEL_X + 44, animState.currentY);

                // Status: Finish time OR DNF OR Progress bar
                if (entry.finished && entry.finishTime) {
                    // Finished outside Top N - show checkmark + time
                    this.ctx.fillStyle = '#4CAF50';
                    this.ctx.font = '11px Arial';
                    this.ctx.textAlign = 'right';
                    this.ctx.fillText(`✓ ${(entry.finishTime / 1000).toFixed(1)}s`, PANEL_X + PANEL_WIDTH - 14, animState.currentY);
                } else if (isRaceTimeUp && !entry.finished) {
                    // DNF - Time ran out but horse didn't finish
                    this.ctx.fillStyle = '#F44336';
                    this.ctx.font = 'bold 11px Arial';
                    this.ctx.textAlign = 'right';
                    this.ctx.fillText('DNF', PANEL_X + PANEL_WIDTH - 14, animState.currentY);
                } else {
                    // Still racing - show progress bar
                    const barX = PANEL_X + 160;
                    const barWidth = 80;
                    const barHeight = 8;
                    const barY = animState.currentY - 6;

                    // Background
                    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
                    this.ctx.fillRect(barX, barY, barWidth, barHeight);

                    // Progress fill
                    const progressColor = entry.progress > 0.7 ? '#4CAF50' : '#60A5FA';
                    this.ctx.fillStyle = progressColor;
                    this.ctx.fillRect(barX, barY, barWidth * entry.progress, barHeight);

                    // Progress text
                    this.ctx.fillStyle = '#888888';
                    this.ctx.font = '10px Arial';
                    this.ctx.textAlign = 'right';
                    this.ctx.fillText(`${Math.floor(entry.progress * 100)}%`, PANEL_X + PANEL_WIDTH - 14, animState.currentY);
                }
            });

            // Bottom scroll indicator
            if (needsScroll && scrollStart + MAX_VISIBLE_RACING < racingEntries.length) {
                const bottomY = currentY + MAX_VISIBLE_RACING * ENTRY_HEIGHT + 4;
                this.ctx.fillStyle = '#666666';
                this.ctx.font = '10px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText('▼', PANEL_X + PANEL_WIDTH / 2, bottomY);
            }
        }
    }

    // drawResultsOverlay removed - using Results Modal instead

    // State lifecycle handlers
    private onStateChange(state: GameState): void {
        console.log(`State changed to: ${state}`);
        // Update UI screens
        document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
        document.getElementById(`screen-${state.toLowerCase()}`)?.classList.add('active');
    }

    private onEnterSetup(): void {
        console.log('📋 Entering SETUP state');

        // Reset results button visibility for new race
        const resultsBtn = document.getElementById('results-btn');
        resultsBtn?.classList.add('hidden');

        // Hide results modal if open
        this.hideResultsModal();
    }

    private onEnterReady(): void {
        console.log('🏁 Entering READY state');
        // Reset horses to starting positions
        const horses = this.raceEngine.getHorses();
        horses.forEach(horse => {
            horse.x = CONFIG.lanes.startX;
            horse.progress = 0;
            horse.finished = false;
        });
        // Reset dust particles for new race
        this.horseRenderer.reset();

        // Reset leaderboard tracker state
        this.leaderboardScrollOffset = 0;
        this.leaderboardAnimStates.clear();
        this.leaderboardLastFinishCount = 0;
    }

    private onExitReady(): void {
        console.log('Exiting READY state');
    }

    private onEnterRacing(): void {
        console.log('🏇 Race started!');
        this.raceEngine.start();
    }

    private onUpdateRacing(_dt: number): void {
        // Update race engine
        this.raceEngine.update(performance.now());

        // Race will stay in RACING state even after completion
        // User must press hotkey to view results overlay
    }

    private onExitRacing(): void {
        console.log('Race ended');
    }

    private onEnterFinish(): void {
        console.log('🏆 Entering FINISH state');
        const results = this.raceEngine.getTopN(this.raceSettings.topN);
        console.log(`Top ${this.raceSettings.topN} winners:`, results.map(r => r.horseName));
    }

    private onEnterReview(): void {
        console.log('📜 Entering REVIEW state');
    }

    // Public API
    getStateMachine(): GameStateMachine {
        return this.stateMachine;
    }

    getCanvas(): HTMLCanvasElement {
        return this.canvas;
    }

    getRaceEngine(): RaceEngine {
        return this.raceEngine;
    }

    // ===================================
    // RESULTS MODAL & PODIUM METHODS
    // ===================================

    private setupResultsModal(): void {
        // Initialize fireworks renderer
        this.fireworksRenderer = new FireworksRenderer();

        const resultsBtn = document.getElementById('results-btn');
        const resultsModal = document.getElementById('results-modal');
        const resultsClose = document.getElementById('results-close');

        // Open results modal
        resultsBtn?.addEventListener('click', () => {
            this.showResultsModal();
        });

        // Close results modal
        resultsClose?.addEventListener('click', () => {
            this.hideResultsModal();
        });

        // Click outside to close
        resultsModal?.addEventListener('click', (e) => {
            if (e.target === resultsModal) {
                this.hideResultsModal();
            }
        });
    }

    private showResultsModal(): void {
        const resultsModal = document.getElementById('results-modal');
        const podiumTop3 = document.querySelector('.podium-top3');
        const podiumRest = document.getElementById('podium-rest');

        if (!resultsModal || !podiumTop3 || !podiumRest) return;

        // Get race results
        const results = this.raceEngine.getTopN(this.raceSettings.topN);
        const horses = this.raceEngine.getHorses();

        // Generate Top 1-2-3 podium
        const medals = ['🥇', '🥈', '🥉'];
        const podiumOrder = [1, 0, 2]; // Display order: 2nd, 1st, 3rd (center is 1st)

        podiumOrder.forEach((rankIndex, displayIndex) => {
            const result = results[rankIndex];
            const podiumEntry = podiumTop3.children[displayIndex] as HTMLElement;

            // Debug log to find issue
            console.log(`Podium ${rankIndex + 1}: result=`, result, `name="${result?.horseName}"`);

            if (podiumEntry) {
                if (result) {
                    const horse = horses.find(h => h.id === result.horseId);
                    const avatar = horse?.avatar;
                    // Force a name value - use result.horseName, or horse.name, or fallback
                    const rawName = result.horseName || horse?.name || '';
                    const displayName = rawName || `Ngựa #${result.lane + 1}`;
                    const initials = displayName.slice(0, 2).toUpperCase() || '??';
                    const avatarContent = avatar
                        ? `<img src="${avatar}" alt="${displayName}">`
                        : initials;

                    podiumEntry.innerHTML = `
                        <div class="podium-avatar">${avatarContent}</div>
                        <div class="podium-block">
                            <div class="podium-rank">${medals[rankIndex]}</div>
                            <div class="podium-name" title="${displayName}">${displayName}</div>
                            <div class="podium-horse-id">🐴 #${result.lane + 1}</div>
                        </div>
                    `;
                } else {
                    // No result for this position - show placeholder
                    podiumEntry.innerHTML = `
                        <div class="podium-avatar">--</div>
                        <div class="podium-block">
                            <div class="podium-rank">${medals[rankIndex]}</div>
                            <div class="podium-name">Chưa có</div>
                        </div>
                    `;
                }
            }
        });

        // Generate Top 4+ flat row
        const restResults = results.slice(3);
        if (restResults.length > 0) {
            podiumRest.innerHTML = restResults.map((result, idx) => {
                const horse = horses.find(h => h.id === result.horseId);
                const avatar = horse?.avatar;
                const initials = result.horseName.slice(0, 2).toUpperCase();
                const avatarContent = avatar
                    ? `<img src="${avatar}" alt="${result.horseName}">`
                    : initials;

                return `
                    <div class="podium-rest-entry">
                        <span class="podium-rest-rank">#${idx + 4}</span>
                        <div class="podium-rest-avatar">${avatarContent}</div>
                        <span class="podium-rest-name" title="${result.horseName}">${result.horseName}</span>
                        <span class="podium-rest-horse">🐴 #${result.lane + 1}</span>
                    </div>
                `;
            }).join('');
        } else {
            podiumRest.innerHTML = '';
        }

        // Show modal
        resultsModal.classList.remove('hidden');

        // Start fireworks
        this.fireworksRenderer.start();

        // Auto-save race to history
        this.saveRaceToHistory(results);
    }

    /**
     * Save race results to history storage
     */
    private saveRaceToHistory(results: ReturnType<typeof this.raceEngine.getTopN>): void {
        const horses = this.raceEngine.getHorses();

        const winners: RaceWinner[] = results.map((result, idx) => {
            const horse = horses.find(h => h.id === result.horseId);
            return {
                rank: idx + 1,
                name: result.horseName || horse?.name || `Ngựa #${result.lane + 1}`,
                horseLane: result.lane + 1,
                finishTime: result.finishTime,
                avatar: horse?.avatar,
            };
        });

        RaceHistoryStorage.saveRace(
            winners,
            this.raceSettings.topN,
            this.raceSettings.duration,
            this.importedParticipants.length
        );
    }

    private hideResultsModal(): void {
        const resultsModal = document.getElementById('results-modal');
        resultsModal?.classList.add('hidden');

        // Stop fireworks
        this.fireworksRenderer.stop();
    }

    private updateResultsButtonVisibility(): void {
        const resultsBtn = document.getElementById('results-btn');
        if (!resultsBtn) return;

        const state = this.stateMachine.getState();
        const horses = this.raceEngine.getHorses();
        const finishedCount = horses.filter(h => h.finished).length;

        // Show button when:
        // 1. In RACING state and at least 1 horse has finished, OR
        // 2. In RACING state and race timer has completed (!isActive()), OR
        // 3. In FINISH state
        const hasAnyFinisher = state === 'RACING' && finishedCount >= 1;
        const isRaceTimerDone = state === 'RACING' && !this.raceEngine.isActive();
        const isFinishState = state === 'FINISH';

        if (hasAnyFinisher || isRaceTimerDone || isFinishState) {
            resultsBtn.classList.remove('hidden');
        } else {
            resultsBtn.classList.add('hidden');
        }
    }
}

