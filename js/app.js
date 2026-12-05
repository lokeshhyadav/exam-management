/**
 * app.js - Main Application Controller and Navigation State Machine
 */

import { State, DateUtils } from './state.js';
import { SittingPlan } from './sittingPlan.js';
import { MasterPlan } from './masterPlan.js';
import { Customizer } from './customizer.js';
import { DocxExport } from './docxExport.js';
import { PdfExport } from './pdfExport.js';
import { Auth } from './auth.js';
import { DlModule } from './dlModule.js';

class ExamSeatingApp {
  constructor() {
    this.currentScreen = 'screen-board-select'; // 'screen-board-select' | 'screen-project-menu' | 'screen-workspace'
    this.selectedBoard = null; // 'RPSC' | 'RSSB' | 'ANY OTHER'
    this.customBoardName = '';
    this.activeProject = null;
    this.workspaceTab = 'sitting-plan'; // 'sitting-plan' | 'master-plan' | 'desk-slips' | 'dl'
    this.sittingPlanStep = 1; // 1: basic info, 2: roll & rooms, 3: preview
    this.currentFilterRoom = 'all';

    this.init();
  }

  init() {
    this.cacheDom();
    this.bindEvents();
    // Auth guard
    if (!Auth.isSetupDone()) {
      this.appContainer.innerHTML = Auth.renderSetupScreen();
      this._bindAuthSetup();
      return;
    }
    if (!Auth.isLoggedIn()) {
      this.appContainer.innerHTML = Auth.renderLoginScreen();
      this._bindAuthLogin();
      return;
    }
    this.renderScreen();
  }

  cacheDom() {
    this.appContainer = document.getElementById('app-container');
    this.modalContainer = document.getElementById('modal-container');
  }

  bindEvents() {
    // Global delegation for navigation and actions
    document.addEventListener('click', (e) => {
      // Board selection cards
      const boardBtn = e.target.closest('[data-board-select]');
      if (boardBtn) {
        const board = boardBtn.getAttribute('data-board-select');
        this.handleBoardSelection(board);
        return;
      }

      // Back navigation
      if (e.target.closest('#btn-back-home')) {
        this.currentScreen = 'screen-board-select';
        this.selectedBoard = null;
        this.renderScreen();
        return;
      }

      if (e.target.closest('#btn-back-projects')) {
        this.currentScreen = 'screen-project-menu';
        this.renderScreen();
        return;
      }

      // Create new project button
      if (e.target.closest('#btn-menu-create-new')) {
        this.openCreateProjectDialog();
        return;
      }

      // View completed projects
      if (e.target.closest('#btn-menu-completed-projects')) {
        this.openCompletedProjectsModal();
        return;
      }

      // Workspace Tab switcher
      const tabBtn = e.target.closest('[data-workspace-tab]');
      if (tabBtn) {
        this.workspaceTab = tabBtn.getAttribute('data-workspace-tab');
        this.renderWorkspace();
        return;
      }

      // Reorder buttons (Move section up/down)
      const moveUpBtn = e.target.closest('.btn-move-section-up');
      if (moveUpBtn) {
        const sectionId = moveUpBtn.getAttribute('data-target-section');
        this.moveSection(sectionId, -1);
        return;
      }
      const moveDownBtn = e.target.closest('.btn-move-section-down');
      if (moveDownBtn) {
        const sectionId = moveDownBtn.getAttribute('data-target-section');
        this.moveSection(sectionId, 1);
        return;
      }
    });
  }

  // --- SCREEN 1: BOARD SELECTION ---
  handleBoardSelection(board) {
    this.selectedBoard = board;
    if (board === 'ANY OTHER') {
      this.openCustomBoardDialog();
    } else {
      this.customBoardName = board === 'RSSB' ? 'राजस्थान कर्मचारी चयन बोर्ड , जयपुर' : 'राजस्थान लोक सेवा आयोग, अजमेर (RPSC)';
      this.currentScreen = 'screen-project-menu';
      this.renderScreen();
    }
  }

  openCustomBoardDialog() {
    this.modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-gray-100">
          <h3 class="text-lg font-bold text-gray-900 mb-2">Custom Organization / Board Name</h3>
          <p class="text-xs text-gray-500 mb-4">Enter the name of your university, school, or examination board to print on documents.</p>
          <input type="text" id="input-custom-board" placeholder="e.g., Central Board of Secondary Education (CBSE)" 
            class="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm mb-4 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
          <div class="flex justify-end gap-2">
            <button id="btn-cancel-custom-board" class="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl font-medium">Cancel</button>
            <button id="btn-confirm-custom-board" class="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium">Continue</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-cancel-custom-board').onclick = () => {
      this.modalContainer.innerHTML = '';
    };

    document.getElementById('btn-confirm-custom-board').onclick = () => {
      const val = document.getElementById('input-custom-board').value.trim();
      this.customBoardName = val || 'EXAMINATION BOARD';
      this.modalContainer.innerHTML = '';
      this.currentScreen = 'screen-project-menu';
      this.renderScreen();
    };
  }

  // --- SCREEN 2: PROJECT MENU (Create New Project / Completed Projects) ---
  renderProjectMenu() {
    return `
      <div class="max-w-4xl mx-auto py-12 px-4">
        <!-- Top Nav & Breadcrumb -->
        <div class="flex items-center justify-between mb-8">
          <button id="btn-back-home" class="flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-blue-600 transition">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            <span>Change Board</span>
          </button>
          <div class="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-full text-xs font-semibold text-blue-800">
            <span>Active Board:</span>
            <strong>${this.selectedBoard} ${this.customBoardName ? `(${this.customBoardName})` : ''}</strong>
          </div>
        </div>

        <div class="text-center mb-10">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Project Dashboard</h2>
          <p class="text-gray-500 text-sm mt-2">Start a new exam seating plan or open previously saved projects</p>
        </div>

        <!-- 2 Main Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <!-- Card 1: Create New Project -->
          <div id="btn-menu-create-new" class="group bg-white p-8 rounded-2xl border-2 border-dashed border-blue-300 hover:border-blue-600 hover:shadow-xl transition-all cursor-pointer flex flex-col items-center text-center">
            <div class="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
            </div>
            <h3 class="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition">1. Create New Project</h3>
            <p class="text-xs text-gray-500 mt-2">Set up exam name, date, roll numbers, and generate 6×4 and 12×2 matrices</p>
            <span class="mt-6 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold shadow-sm group-hover:bg-blue-700 transition">Get Started &rarr;</span>
          </div>

          <!-- Card 2: Completed Projects -->
          <div id="btn-menu-completed-projects" class="group bg-white p-8 rounded-2xl border border-gray-200 hover:border-emerald-500 hover:shadow-xl transition-all cursor-pointer flex flex-col items-center text-center">
            <div class="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
            </div>
            <h3 class="text-xl font-bold text-gray-900 group-hover:text-emerald-600 transition">2. Completed Projects</h3>
            <p class="text-xs text-gray-500 mt-2">Access saved plans, re-download Word/PDF documents, and restore backups</p>
            <span class="mt-6 px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-semibold group-hover:bg-emerald-600 group-hover:text-white transition">View Saved Exams &rarr;</span>
          </div>
        </div>
      </div>
    `;
  }

  // --- DIALOGUE BOX: Write the Name of Project ---
  openCreateProjectDialog() {
    this.modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-200">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
            </div>
            <div>
              <h3 class="text-lg font-bold text-gray-900">Name Your Project</h3>
              <p class="text-xs text-gray-500">Give this exam sitting plan a recognizable title</p>
            </div>
          </div>

          <div class="mb-4">
            <label class="block text-xs font-bold text-gray-700 mb-1">PROJECT NAME <span class="text-red-500">*</span></label>
            <input type="text" id="input-new-project-name" 
              placeholder="e.g. RSSMB Sitting Plan 2024 - Centre 17472" 
              class="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" 
              autofocus />
          </div>

          <div class="flex justify-end gap-2">
            <button id="btn-cancel-new-project" class="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl font-medium">Cancel</button>
            <button id="btn-submit-new-project" class="px-5 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-sm">
              Create & Proceed &rarr;
            </button>
          </div>
        </div>
      </div>
    `;

    const input = document.getElementById('input-new-project-name');
    input.focus();

    const handleSubmit = () => {
      const name = input.value.trim() || 'Exam Seating Plan';
      const project = State.createNewProject(name, this.selectedBoard, this.customBoardName);
      State.saveProject(project);
      State.setActiveProjectId(project.id);
      this.activeProject = project;
      this.modalContainer.innerHTML = '';
      this.currentScreen = 'screen-workspace';
      this.sittingPlanStep = 1;
      this.workspaceTab = 'sitting-plan';
      this.renderScreen();
    };

    document.getElementById('btn-cancel-new-project').onclick = () => {
      this.modalContainer.innerHTML = '';
    };

    document.getElementById('btn-submit-new-project').onclick = handleSubmit;
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSubmit();
    });
  }

  // --- SCREEN 3: WORKSPACE (Sitting Plan vs Master Sitting Plan) ---
  renderWorkspace() {
    if (!this.activeProject) {
      this.activeProject = State.getActiveProject() || State.getProjects()[0];
    }
    const project = this.activeProject;
    Customizer.applyStyles(project.customStyles);

    return `
      <div class="max-w-7xl mx-auto py-6 px-4">
        <!-- Top Workspace Bar -->
        <div class="no-print bg-white p-4 rounded-2xl border border-gray-200 mb-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div class="flex items-center gap-3">
            <button id="btn-back-projects" class="p-2 hover:bg-gray-100 rounded-lg text-gray-600 transition" title="Back to Project Menu">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            </button>
            <div>
              <div class="flex items-center gap-2">
                <h1 class="text-lg font-extrabold text-gray-900">${project.name}</h1>
                <span class="px-2 py-0.5 bg-blue-100 text-blue-800 text-[11px] font-bold rounded">${project.board}</span>
              </div>
              <p class="text-xs text-gray-500">${project.basicInfo.centerName || 'Centre not configured'}</p>
            </div>
          </div>

          <!-- Main 3 Options: 1. Sitting Plan, 2. Master Sitting Plan, 3. Desk / Bench Slips -->
          <div class="flex items-center bg-gray-100 p-1 rounded-xl">
            <button data-workspace-tab="sitting-plan" 
              class="px-4 py-2 rounded-lg text-xs font-bold transition ${this.workspaceTab === 'sitting-plan' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'}">
              1. Sitting Plan (Performa 10[1])
            </button>
            <button data-workspace-tab="master-plan" 
              class="px-4 py-2 rounded-lg text-xs font-bold transition ${this.workspaceTab === 'master-plan' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'}">
              2. Master Sitting Plan
            </button>
            <button data-workspace-tab="desk-slips" 
              class="px-4 py-2 rounded-lg text-xs font-bold transition ${this.workspaceTab === 'desk-slips' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'}">
              3. Desk / Bench Slips
            </button>
            <button data-workspace-tab="dl" 
              class="px-4 py-2 rounded-lg text-xs font-bold transition ${this.workspaceTab === 'dl' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-600 hover:text-orange-600'}">
              4. DL
            </button>
          </div>

          <!-- Save status & actions -->
          <div class="flex items-center gap-2">
            <button id="btn-logout" class="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-lg flex items-center gap-1 transition" title="Logout">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
              <span class="hidden sm:inline">Logout</span>
            </button>
            <button id="btn-change-pass" class="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-semibold rounded-lg flex items-center gap-1 transition" title="Change Password">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>
              <span class="hidden sm:inline">Password</span>
            </button>
            <button id="btn-save-project-manual" class="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg flex items-center gap-1 transition">
              <svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
              <span>Saved</span>
            </button>
          </div>
        </div>

        <!-- Tab Body -->
        <div id="workspace-tab-content">
          ${this.workspaceTab === 'sitting-plan' ? this.renderSittingPlanTab() : ''}
          ${this.workspaceTab === 'master-plan' ? this.renderMasterPlanTab() : ''}
          ${this.workspaceTab === 'desk-slips' ? this.renderDeskSlipsTab() : ''}
          ${this.workspaceTab === 'dl' ? this.renderDlTab() : ''}
        </div>
      </div>
    `;
  }

  // --- SITTING PLAN TAB (Multi-Step Flow) ---
  renderSittingPlanTab() {
    const project = this.activeProject;
    const b = project.basicInfo || {};
    const a = project.allocation || {};

    if (this.sittingPlanStep === 1) {
      // Step 1: Basic Entries
      return `
        <div class="max-w-2xl mx-auto bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
          <div class="mb-6 border-b pb-4">
            <div class="inline-block px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-md mb-2">Step 1 of 3</div>
            <h2 class="text-xl font-bold text-gray-900">Exam Details & Center Entries</h2>
            <p class="text-xs text-gray-500">Fill in the basic examination information as required on the performa header.</p>
          </div>

          <form id="form-sitting-step-1" class="space-y-4 text-sm">
            <div>
              <label class="block font-semibold text-gray-700 mb-1">1. EXAM NAME <span class="text-red-500">*</span></label>
              <input type="text" name="examName" value="${b.examName || ''}" required 
                placeholder="e.g. SCHOOL LECTURER(SCHOOL EDU ) 2024 or IV GRADE" 
                class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>

            <div>
              <label class="block font-semibold text-gray-700 mb-1">2. EXAM CENTER NAME <span class="text-red-500">*</span></label>
              <input type="text" name="centerName" value="${b.centerName || ''}" required 
                placeholder="e.g. GANPATI VIDHYA BHAWAN SR.SEC.SCHOOL, JAIPUR" 
                class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-semibold text-gray-700 mb-1">3. EXAM DATE (DD-MM-YYYY) <span class="text-red-500">*</span></label>
                <input type="text" name="date" value="${DateUtils.formatToDDMMYYYY(b.date)}" required 
                  placeholder="e.g. 26-06-2025" 
                  class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">4. SHIFT <span class="text-red-500">*</span></label>
                <select name="shift" class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                  <option value="Morning" ${b.shift === 'Morning' ? 'selected' : ''}>Morning</option>
                  <option value="Afternoon" ${b.shift === 'Afternoon' ? 'selected' : ''}>Afternoon</option>
                  <option value="Evening" ${b.shift === 'Evening' ? 'selected' : ''}>Evening</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block font-semibold text-gray-700 mb-1">5. CENTER CODE <span class="text-red-500">*</span></label>
                <input type="text" name="centerCode" value="${b.centerCode || ''}" required 
                  placeholder="e.g. 17472" 
                  class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">6. TIME <span class="text-red-500">*</span></label>
                <input type="text" name="time" value="${b.time || ''}" required 
                  placeholder="e.g. 10.00 AM TO 11.30AM" 
                  class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label class="block font-semibold text-gray-700 mb-1">7. PRAPATRA NO. <span class="text-red-500">*</span></label>
                <input type="text" name="prapatraNo" value="${b.prapatraNo || '10[1]'}" required 
                  placeholder="e.g. 10[1]" 
                  class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
            </div>

            <div class="pt-4 flex justify-end">
              <button type="submit" class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow transition">
                Next: Roll No & Rooms &rarr;
              </button>
            </div>
          </form>
        </div>
      `;
    }

    if (this.sittingPlanStep === 2) {
      // Step 2: Roll numbers & 6x4 vs 12x2 Room setup
      return `
        <div class="max-w-3xl mx-auto bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
          <div class="mb-6 border-b pb-4 flex justify-between items-center">
            <div>
              <div class="inline-block px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-md mb-2">Step 2 of 3</div>
              <h2 class="text-xl font-bold text-gray-900">Roll Numbers & Room Allocation</h2>
              <p class="text-xs text-gray-500">Configure roll range and assign which rooms use 6×4 or 12×2 sitting matrices.</p>
            </div>
            <button id="btn-back-to-step1" class="text-xs text-blue-600 hover:underline font-semibold">&larr; Edit Step 1 Entries</button>
          </div>

          <form id="form-sitting-step-2" class="space-y-6 text-sm">
            <!-- Roll Range -->
            <div class="bg-blue-50 p-4 rounded-xl border border-blue-200">
              <h3 class="font-bold text-blue-900 mb-3 text-sm">Roll Number Range</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block font-semibold text-gray-700 mb-1">Starting Roll No <span class="text-red-500">*</span></label>
                  <input type="text" name="startRoll" value="${a.startRoll || ''}" required 
                    placeholder="e.g. 1446435" 
                    class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white font-mono" />
                </div>
                <div>
                  <label class="block font-semibold text-gray-700 mb-1">Ending Roll No <span class="text-red-500">*</span></label>
                  <input type="text" name="endRoll" value="${a.endRoll || ''}" required 
                    placeholder="e.g. 1446866" 
                    class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white font-mono" />
                </div>
              </div>
            </div>

            <!-- Room Plans: 6x4 and 12x2 -->
            <div class="space-y-4">
              <div class="border border-gray-200 p-4 rounded-xl bg-gray-50">
                <div class="flex items-center justify-between mb-2">
                  <div class="flex items-center gap-2">
                    <span class="w-6 h-6 bg-indigo-600 text-white rounded-md flex items-center justify-center font-bold text-xs">4×6</span>
                    <label class="font-bold text-gray-900">Room Numbers for 6×4 Sitting Plan (24 Seats per room)</label>
                  </div>
                  <span class="text-xs text-gray-500">6 rows × 4 columns</span>
                </div>
                <input type="text" name="rooms6x4" value="${a.rooms6x4 || ''}" 
                  placeholder="e.g. 02, 03, 04, 05, 06, 07, 10, 11, 12" 
                  class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white font-mono" />
                <p class="text-[11px] text-gray-500 mt-1">Separate room numbers with commas (e.g. 02, 03, 04)</p>
              </div>

              <div class="border border-gray-200 p-4 rounded-xl bg-gray-50">
                <div class="flex items-center justify-between mb-2">
                  <div class="flex items-center gap-2">
                    <span class="w-6 h-6 bg-purple-600 text-white rounded-md flex items-center justify-center font-bold text-xs">2×12</span>
                    <label class="font-bold text-gray-900">Room Numbers for 12×2 Sitting Plan (24 Seats per room)</label>
                  </div>
                  <span class="text-xs text-gray-500">12 rows × 2 columns</span>
                </div>
                <input type="text" name="rooms12x2" value="${a.rooms12x2 || ''}" 
                  placeholder="e.g. 17, 18, 21, 22, 24, 25, 26, 27, 28" 
                  class="w-full px-3.5 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white font-mono" />
                <p class="text-[11px] text-gray-500 mt-1">For long halls or 2-row arrangement (e.g. 17, 18, 21)</p>
              </div>
            </div>

            <div class="pt-4 flex justify-between items-center border-t">
              <button type="button" id="btn-load-rssmb-sample" class="text-xs text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg font-semibold border border-blue-200">
                ✨ Load RSSMB Docx Sample Data
              </button>
              <button type="submit" class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow transition">
                Generate & Preview Plan &rarr;
              </button>
            </div>
          </form>
        </div>
      `;
    }

    // Step 3: Preview, Customizer, Room Selector, Download as DOCX, Download as PDF
    return this.renderSittingPlanPreview();
  }

  // --- STEP 3: PREVIEW & CUSTOMIZER ---
  renderSittingPlanPreview() {
    const project = this.activeProject;
    const rooms = project.allocation.allocatedRooms || [];

    // Filter rooms based on "Ask for Room No" selector
    const displayedRooms = this.currentFilterRoom === 'all'
      ? rooms
      : rooms.filter(r => String(r.roomNo) === String(this.currentFilterRoom));

    const roomOptionsHtml = [
      `<option value="all" ${this.currentFilterRoom === 'all' ? 'selected' : ''}>All Rooms (${rooms.length} Rooms)</option>`,
      ...rooms.map(r => `<option value="${r.roomNo}" ${this.currentFilterRoom === String(r.roomNo) ? 'selected' : ''}>Room ${r.roomNo} - Rolls ${r.startRoll}..${r.endRoll}</option>`)
    ].join('');

    const performasHtml = displayedRooms.map((room, idx) => SittingPlan.renderRoomPerformaHtml(project, room, idx, displayedRooms.length)).join('');

    return `
      <div>
        <!-- Top Action & Filter Toolbar -->
        <div class="no-print bg-white p-4 rounded-xl border border-gray-200 mb-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <!-- "Ask for Room No" Selector (User-Requested Feature) -->
          <div class="flex items-center gap-3">
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold uppercase tracking-wider text-gray-600">Select Room:</span>
              <select id="select-active-room-filter" class="border-2 border-blue-500 bg-blue-50 text-blue-900 font-bold rounded-xl px-3 py-1.5 text-sm outline-none cursor-pointer">
                ${roomOptionsHtml}
              </select>
            </div>

            <!-- Student Roll No Search Bar -->
            <div class="relative">
              <input type="text" id="input-search-roll" placeholder="Search Roll No..." 
                class="w-40 sm:w-48 pl-8 pr-3 py-1.5 text-xs border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
              <svg class="w-4 h-4 text-gray-400 absolute left-2.5 top-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            </div>
            <div id="roll-search-result" class="text-xs font-bold text-emerald-700"></div>
          </div>

          <!-- Download & Print Actions -->
          <div class="flex items-center gap-2">
            <button id="btn-edit-entries" class="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition">
              &larr; Re-configure
            </button>
            <button id="btn-download-docx" class="px-4 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM6 20V4h7v5h5v11H6z"/></svg>
              <span>Download as DOCX</span>
            </button>
            <button id="btn-download-pdf" class="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/></svg>
              <span>Download PDF / Print</span>
            </button>
          </div>
        </div>

        <!-- Visual Customizer (User-Requested Size and Placement Customization) -->
        ${Customizer.renderToolbar(project)}

        <!-- Printable Canvas -->
        <div id="performas-container" class="preview-canvas border border-gray-300">
          ${performasHtml.length > 0 ? performasHtml : '<div class="text-center py-12 text-gray-500">No rooms allocated yet.</div>'}
        </div>
      </div>
    `;
  }

  // --- DL TAB ---
  renderDlTab() {
    const project = this.activeProject;
    if (!project.dlData) project.dlData = {};
    return DlModule.renderDlTab(project);
  }

  // --- MASTER SITTING PLAN TAB ---
  renderMasterPlanTab() {
    const project = this.activeProject;
    return MasterPlan.renderMasterNoticeBoard(project);
  }

  // --- DESK SLIPS TAB ---
  renderDeskSlipsTab() {
    const project = this.activeProject;
    const rooms = project.allocation.allocatedRooms || [];

    const displayedRooms = this.currentFilterRoom === 'all'
      ? rooms
      : rooms.filter(r => String(r.roomNo) === String(this.currentFilterRoom));

    const roomOptionsHtml = [
      `<option value="all" ${this.currentFilterRoom === 'all' ? 'selected' : ''}>All Rooms (${rooms.length} Rooms)</option>`,
      ...rooms.map(r => `<option value="${r.roomNo}" ${this.currentFilterRoom === String(r.roomNo) ? 'selected' : ''}>Room ${r.roomNo}</option>`)
    ].join('');

    const slipsHtml = displayedRooms.map(room => SittingPlan.renderDeskSlipsHtml(project, room)).join('');

    return `
      <div>
        <div class="no-print bg-white p-4 rounded-xl border border-gray-200 mb-6 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div class="flex items-center gap-3">
            <div>
              <h3 class="font-bold text-gray-900 text-sm">3. Desk & Bench Stickers (Slips)</h3>
              <p class="text-xs text-gray-500">24 slips per room with Roll No, Room No & Exam details (cut along dashed lines)</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold text-gray-600">Filter Room:</span>
            <select id="select-desk-slip-room" class="border border-blue-400 bg-blue-50 text-blue-900 font-bold rounded-xl px-2.5 py-1.5 text-xs outline-none">
              ${roomOptionsHtml}
            </select>
            <button onclick="window.print()" class="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
              <span>Print Desk Slips</span>
            </button>
          </div>
        </div>

        <div class="preview-canvas border border-gray-300">
          ${slipsHtml.length > 0 ? slipsHtml : '<div class="text-center py-12 text-gray-500">No rooms available for desk slips.</div>'}
        </div>
      </div>
    `;
  }

  // --- MODAL: COMPLETED PROJECTS ARCHIVE ---
  openCompletedProjectsModal() {
    const projects = State.getProjects();

    const projectCardsHtml = projects.map(p => {
      const roomCount = p.allocation?.allocatedRooms?.length || 0;
      const totalCandidates = p.allocation?.allocatedRooms?.reduce((acc, r) => acc + (r.totalAllocated || 0), 0) || 0;

      return `
        <div class="p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-blue-400 hover:shadow-md transition flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <h4 class="font-bold text-gray-900 text-base">${p.name}</h4>
              <span class="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold rounded">${p.board}</span>
            </div>
            <p class="text-xs text-gray-600 mt-1">${p.basicInfo.centerName || 'No centre specified'}</p>
            <div class="flex items-center gap-4 text-xs text-gray-500 mt-1">
              <span>Date: <strong>${p.basicInfo.date || 'N/A'}</strong> (${p.basicInfo.shift || 'Morning'})</span>
              <span>Rooms: <strong>${roomCount}</strong></span>
              <span>Candidates: <strong>${totalCandidates}</strong></span>
            </div>
          </div>
          <div class="flex items-center gap-2 self-end sm:self-center">
            <button class="btn-open-project px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-sm transition" data-id="${p.id}">
              Open
            </button>
            <button class="btn-export-p-docx px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg text-xs font-semibold transition" data-id="${p.id}" title="Direct Word Download">
              DOCX
            </button>
            <button class="btn-delete-project px-2.5 py-1.5 text-red-600 hover:bg-red-50 rounded-lg text-xs font-semibold transition" data-id="${p.id}" title="Delete Project">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
        </div>
      `;
    }).join('');

    this.modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-2xl p-6 w-full max-w-3xl shadow-2xl border border-gray-100 max-h-[90vh] flex flex-col">
          <div class="flex items-center justify-between border-b pb-4 mb-4">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              </div>
              <div>
                <h3 class="text-lg font-bold text-gray-900">Completed Projects Archive</h3>
                <p class="text-xs text-gray-500">All saved seating plans and backup files</p>
              </div>
            </div>
            <button id="btn-close-completed-modal" class="text-gray-400 hover:text-gray-700 text-xl font-bold p-1">&times;</button>
          </div>

          <!-- Backup & Restore Actions -->
          <div class="bg-blue-50 p-3 rounded-xl border border-blue-200 mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span class="text-blue-900 font-semibold">Backup & Storage Security:</span>
            <div class="flex items-center gap-2">
              <button id="btn-backup-export" class="px-3 py-1 bg-white hover:bg-gray-50 border border-blue-300 rounded-lg text-blue-700 font-semibold transition">
                📥 Export Backup (JSON)
              </button>
              <label class="px-3 py-1 bg-white hover:bg-gray-50 border border-blue-300 rounded-lg text-blue-700 font-semibold cursor-pointer transition">
                📤 Import Backup
                <input type="file" id="input-backup-import" accept=".json" class="hidden" />
              </label>
            </div>
          </div>

          <!-- Project List -->
          <div class="overflow-y-auto space-y-3 flex-1 pr-1">
            ${projectCardsHtml.length > 0 ? projectCardsHtml : '<div class="text-center py-8 text-gray-500 text-sm">No saved projects yet.</div>'}
          </div>

          <div class="border-t pt-4 mt-4 flex justify-end">
            <button id="btn-modal-done" class="px-5 py-2 bg-gray-800 hover:bg-black text-white text-xs font-bold rounded-xl transition">
              Close
            </button>
          </div>
        </div>
      </div>
    `;

    // Bind completed modal actions
    document.getElementById('btn-close-completed-modal').onclick = () => this.modalContainer.innerHTML = '';
    document.getElementById('btn-modal-done').onclick = () => this.modalContainer.innerHTML = '';

    document.querySelectorAll('.btn-open-project').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-id');
        const proj = State.getProject(id);
        if (proj) {
          this.activeProject = proj;
          State.setActiveProjectId(id);
          this.selectedBoard = proj.board;
          this.customBoardName = proj.customBoardName || '';
          this.modalContainer.innerHTML = '';
          this.currentScreen = 'screen-workspace';
          this.sittingPlanStep = 3;
          this.renderScreen();
        }
      };
    });

    document.querySelectorAll('.btn-export-p-docx').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-id');
        const proj = State.getProject(id);
        if (proj) DocxExport.downloadPerformasDocx(proj);
      };
    });

    document.querySelectorAll('.btn-delete-project').forEach(btn => {
      btn.onclick = () => {
        if (confirm('Are you sure you want to delete this project?')) {
          const id = btn.getAttribute('data-id');
          State.deleteProject(id);
          this.openCompletedProjectsModal(); // refresh
        }
      };
    });

    document.getElementById('btn-backup-export').onclick = () => State.exportBackup();
    document.getElementById('input-backup-import').onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (evt) => {
          if (State.importBackup(evt.target.result)) {
            alert('Backup restored successfully!');
            this.openCompletedProjectsModal();
          } else {
            alert('Invalid backup file.');
          }
        };
        reader.readAsText(file);
      }
    };
  }

  // --- RENDER MAIN SCREEN ---
  renderScreen() {
    if (this.currentScreen === 'screen-board-select') {
      this.appContainer.innerHTML = this.renderBoardSelection();
    } else if (this.currentScreen === 'screen-project-menu') {
      this.appContainer.innerHTML = this.renderProjectMenu();
    } else if (this.currentScreen === 'screen-workspace') {
      this.appContainer.innerHTML = this.renderWorkspace();
      this.bindWorkspaceEvents();
    }
  }

  // --- SCREEN 1: BOARD SELECTION HTML ---
  renderBoardSelection() {
    return `
      <div class="max-w-4xl mx-auto py-16 px-4 text-center">
        <!-- Logo / Title -->
        <div class="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-full text-xs font-bold text-blue-700 mb-6">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
          <span>Exam Seating & Performa Generator</span>
        </div>
        <h1 class="text-3xl sm:text-5xl font-black text-gray-900 tracking-tight mb-4">
          Select Examination Board
        </h1>
        <p class="text-gray-500 text-sm sm:text-base max-w-xl mx-auto mb-12">
          Choose an organization to load standard official performas (RSMSSB Performa 10[1], RPSC, or create custom exam seating plans).
        </p>

        <!-- The 3 User-Specified Options -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
          <!-- Option 1: RPSC -->
          <div data-board-select="RPSC" class="group bg-white p-8 rounded-3xl border-2 border-gray-200 hover:border-blue-600 hover:shadow-2xl transition-all cursor-pointer flex flex-col items-center">
            <div class="w-20 h-20 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-400 text-white flex items-center justify-center font-black text-2xl mb-6 shadow-md group-hover:scale-105 transition-transform">
              RPSC
            </div>
            <h3 class="text-2xl font-black text-gray-900 group-hover:text-blue-600 transition">1. RPSC</h3>
            <p class="text-xs text-gray-500 mt-2 font-medium">Rajasthan Public Service Commission, Ajmer</p>
            <span class="mt-6 px-4 py-1.5 bg-gray-100 group-hover:bg-blue-600 group-hover:text-white rounded-full text-xs font-bold transition">Select RPSC &rarr;</span>
          </div>

          <!-- Option 2: RSSB -->
          <div data-board-select="RSSB" class="group bg-white p-8 rounded-3xl border-2 border-blue-500 hover:border-blue-700 hover:shadow-2xl transition-all cursor-pointer flex flex-col items-center relative overflow-hidden">
            <div class="absolute top-3 right-3 px-2 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-md">Default</div>
            <div class="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-700 text-white flex items-center justify-center font-black text-2xl mb-6 shadow-md group-hover:scale-105 transition-transform">
              RSSB
            </div>
            <h3 class="text-2xl font-black text-gray-900 group-hover:text-blue-600 transition">2. RSSB</h3>
            <p class="text-xs text-gray-500 mt-2 font-medium">राजस्थान कर्मचारी चयन बोर्ड, जयपुर (RSMSSB)</p>
            <span class="mt-6 px-4 py-1.5 bg-blue-600 text-white rounded-full text-xs font-bold transition">Select RSSB &rarr;</span>
          </div>

          <!-- Option 3: ANY OTHER -->
          <div data-board-select="ANY OTHER" class="group bg-white p-8 rounded-3xl border-2 border-gray-200 hover:border-purple-600 hover:shadow-2xl transition-all cursor-pointer flex flex-col items-center">
            <div class="w-20 h-20 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center font-black text-xl mb-6 shadow-md group-hover:scale-105 transition-transform">
              OTHER
            </div>
            <h3 class="text-2xl font-black text-gray-900 group-hover:text-purple-600 transition">3. ANY OTHER</h3>
            <p class="text-xs text-gray-500 mt-2 font-medium">CBSE, State Board, College, or Custom Organization</p>
            <span class="mt-6 px-4 py-1.5 bg-gray-100 group-hover:bg-purple-600 group-hover:text-white rounded-full text-xs font-bold transition">Enter Custom &rarr;</span>
          </div>
        </div>
      </div>
    `;
  }

  // --- BIND WORKSPACE EVENTS ---
  bindWorkspaceEvents() {
    const project = this.activeProject;
    if (!project) return;

    // Step 1 Submit
    const formStep1 = document.getElementById('form-sitting-step-1');
    if (formStep1) {
      formStep1.onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(formStep1);
        project.basicInfo.examName = fd.get('examName');
        project.basicInfo.centerName = fd.get('centerName');
        project.basicInfo.date = DateUtils.formatToDDMMYYYY(fd.get('date'));
        project.basicInfo.shift = fd.get('shift');
        project.basicInfo.centerCode = fd.get('centerCode');
        project.basicInfo.time = fd.get('time');
        project.basicInfo.prapatraNo = fd.get('prapatraNo');
        State.saveProject(project);
        this.sittingPlanStep = 2;
        this.renderScreen();
      };
    }

    // Step 2 Submit (Rolls and Rooms)
    const formStep2 = document.getElementById('form-sitting-step-2');
    if (formStep2) {
      formStep2.onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(formStep2);
        project.allocation.startRoll = fd.get('startRoll').trim();
        project.allocation.endRoll = fd.get('endRoll').trim();
        project.allocation.rooms6x4 = fd.get('rooms6x4').trim();
        project.allocation.rooms12x2 = fd.get('rooms12x2').trim();

        try {
          SittingPlan.generateAllocation(project);
          State.saveProject(project);
          this.sittingPlanStep = 3;
          this.renderScreen();
        } catch (err) {
          alert(err.message);
        }
      };

      const btnStep1Back = document.getElementById('btn-back-to-step1');
      if (btnStep1Back) {
        btnStep1Back.onclick = () => {
          this.sittingPlanStep = 1;
          this.renderScreen();
        };
      }

      const btnLoadSample = document.getElementById('btn-load-rssmb-sample');
      if (btnLoadSample) {
        btnLoadSample.onclick = () => {
          project.allocation.startRoll = '1446435';
          project.allocation.endRoll = '1446866';
          project.allocation.rooms6x4 = '02, 03, 04, 05, 06, 07, 10, 11, 12';
          project.allocation.rooms12x2 = '17, 18, 21, 22, 24, 25, 26, 27, 28';
          this.renderScreen();
        };
      }
    }

    // Step 3 Actions (Preview, Customizer, Exports, "Ask for Room No")
    if (this.sittingPlanStep === 3 && this.workspaceTab === 'sitting-plan') {
      // "Ask for Room No" selector
      const selectRoomFilter = document.getElementById('select-active-room-filter');
      if (selectRoomFilter) {
        selectRoomFilter.onchange = (e) => {
          this.currentFilterRoom = e.target.value;
          this.renderScreen();
        };
      }

      // Roll search
      const inputRoll = document.getElementById('input-search-roll');
      const searchResult = document.getElementById('roll-search-result');
      if (inputRoll && searchResult) {
        inputRoll.oninput = (e) => {
          const val = parseInt(e.target.value.trim(), 10);
          if (isNaN(val)) {
            searchResult.textContent = '';
            return;
          }
          const foundRoom = project.allocation.allocatedRooms?.find(r => r.rollNumbers.includes(val));
          if (foundRoom) {
            searchResult.innerHTML = `✅ Found! <strong>Room ${foundRoom.roomNo}</strong> (${foundRoom.floor})`;
          } else {
            searchResult.textContent = '❌ Not in range';
          }
        };
      }

      // Back to edit
      const btnEdit = document.getElementById('btn-edit-entries');
      if (btnEdit) {
        btnEdit.onclick = () => {
          this.sittingPlanStep = 2;
          this.renderScreen();
        };
      }

      // Download DOCX
      const btnDocx = document.getElementById('btn-download-docx');
      if (btnDocx) {
        btnDocx.onclick = async () => {
          const origHtml = btnDocx.innerHTML;
          btnDocx.innerHTML = `<span>⏳ Preparing DOCX...</span>`;
          btnDocx.disabled = true;
          try {
            const roomToExport = this.currentFilterRoom === 'all' ? null : this.currentFilterRoom;
            await DocxExport.downloadPerformasDocx(project, roomToExport);
          } finally {
            btnDocx.innerHTML = origHtml;
            btnDocx.disabled = false;
          }
        };
      }

      // Download PDF / Print
      const btnPdf = document.getElementById('btn-download-pdf');
      if (btnPdf) {
        btnPdf.onclick = () => {
          PdfExport.printCurrentView(this.currentFilterRoom);
        };
      }

      // Customizer event listeners
      Customizer.attachEventListeners(project, (updatedProject, reRender = false) => {
        State.saveProject(updatedProject);
        if (reRender) this.renderScreen();
      });
    }

    // Master Plan Floor selectors
    if (this.workspaceTab === 'master-plan') {
      document.querySelectorAll('.floor-select').forEach(sel => {
        sel.onchange = (e) => {
          const idx = parseInt(e.target.getAttribute('data-room-index'), 10);
          if (project.allocation.allocatedRooms[idx]) {
            project.allocation.allocatedRooms[idx].floor = e.target.value;
            State.saveProject(project);
          }
        };
      });

      const btnAddFloor = document.getElementById('btn-add-new-floor');
      if (btnAddFloor) {
        btnAddFloor.onclick = () => {
          const newFloor = prompt('Enter custom floor name (e.g. Third Floor, Basement, Annex Ground Floor):');
          if (newFloor && newFloor.trim()) {
            project.customFloors = project.customFloors || ['Ground Floor', 'First Floor', 'Second Floor'];
            if (!project.customFloors.includes(newFloor.trim())) {
              project.customFloors.push(newFloor.trim());
              State.saveProject(project);
              this.renderScreen();
            }
          }
        };
      }
    }

    // DL Form submit
    if (this.workspaceTab === 'dl') {
      const formDl = document.getElementById('form-dl');
      if (formDl) {
        formDl.onsubmit = (e) => {
          e.preventDefault();
          const fd = new FormData(formDl);
          if (!project.dlData) project.dlData = {};
          project.dlData.selfName   = fd.get('selfName')   || '';
          project.dlData.schoolName = fd.get('schoolName') || '';
          project.dlData.startDate  = fd.get('startDate')  || '';
          project.dlData.endDate    = fd.get('endDate')    || '';
          project.dlData.role       = fd.get('role')       || 'वीक्षक';
          project.dlData.salary     = fd.get('salary')     || '';
          project.dlData.certDate   = fd.get('certDate')   || fd.get('endDate') || '';
          project.dlData.madSankhya = fd.get('madSankhya') || '';
          State.saveProject(project);
          // Update preview without full re-render
          const preview = document.getElementById('dl-certificate-preview');
          if (preview) {
            preview.innerHTML = DlModule.renderCertificateHtml(project, project.dlData);
          }
          // Flash save confirmation
          const btn = formDl.querySelector('button[type="submit"]');
          if (btn) {
            const orig = btn.innerHTML;
            btn.innerHTML = '✅ Saved!';
            btn.classList.replace('bg-orange-600','bg-green-600');
            setTimeout(() => { btn.innerHTML = orig; btn.classList.replace('bg-green-600','bg-orange-600'); }, 1800);
          }
        };
      }
    }

    // Desk Slips Room selector
    if (this.workspaceTab === 'desk-slips') {
      const selectDeskRoom = document.getElementById('select-desk-slip-room');
      if (selectDeskRoom) {
        selectDeskRoom.onchange = (e) => {
          this.currentFilterRoom = e.target.value;
          this.renderScreen();
        };
      }
    }

    // Logout button
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
      btnLogout.onclick = () => {
        if (confirm('Logout karna chahte hain?')) {
          Auth.logout();
          this.appContainer.innerHTML = Auth.renderLoginScreen();
          this._bindAuthLogin();
        }
      };
    }

    // Change Password button
    const btnChangePass = document.getElementById('btn-change-pass');
    if (btnChangePass) {
      btnChangePass.onclick = () => {
        document.body.insertAdjacentHTML('beforeend', Auth.renderChangePasswordModal());
        const cpForm = document.getElementById('form-change-pass');
        if (cpForm) {
          cpForm.onsubmit = (e) => {
            e.preventDefault();
            const oldP = document.getElementById('cp-old').value;
            const newU = document.getElementById('cp-newuser').value;
            const newP = document.getElementById('cp-new').value;
            const msgEl = document.getElementById('cp-msg');
            const res = Auth.changeCredentials(oldP, newU, newP);
            msgEl.classList.remove('hidden');
            if (res.ok) {
              msgEl.className = 'text-xs font-semibold px-3 py-2 rounded-lg bg-green-50 text-green-700';
              msgEl.textContent = '✅ password changed';
              setTimeout(() => document.getElementById('modal-change-pass')?.remove(), 1500);
            } else {
              msgEl.className = 'text-xs font-semibold px-3 py-2 rounded-lg bg-red-50 text-red-700';
              msgEl.textContent = res.msg;
            }
          };
        }
      };
    }

    // Manual Save confirmation
    const btnSave = document.getElementById('btn-save-project-manual');
    if (btnSave) {
      btnSave.onclick = () => {
        State.saveProject(project);
        btnSave.innerHTML = `
          <svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
          <span>Saved!</span>
        `;
        setTimeout(() => {
          btnSave.innerHTML = `
            <svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
            <span>Saved</span>
          `;
        }, 1500);
      };
    }
  }

  // ----- Auth Binding Methods -----
  _bindAuthSetup() {
    const form = document.getElementById('form-auth-setup');
    if (!form) return;
    form.onsubmit = (e) => {
      e.preventDefault();
      const user = document.getElementById('setup-username').value.trim();
      const pass = document.getElementById('setup-password').value;
      const pass2 = document.getElementById('setup-password-confirm').value;
      const errEl = document.getElementById('setup-error');
      if (pass !== pass2) {
        errEl.textContent = '❌ password is wrong.';
        errEl.classList.remove('hidden');
        return;
      }
      if (pass.length < 4) {
        errEl.textContent = '❌ password must be 4 characters.';
        errEl.classList.remove('hidden');
        return;
      }
      const result = Auth.setupCredentials(user, pass);
      if (result.ok) {
        this.appContainer.innerHTML = '';
        this.renderScreen();
      } else {
        errEl.textContent = result.msg;
        errEl.classList.remove('hidden');
      }
    };
  }

  _bindAuthLogin() {
    const form = document.getElementById('form-auth-login');
    if (!form) return;
    form.onsubmit = (e) => {
      e.preventDefault();
      const user = document.getElementById('login-username').value;
      const pass = document.getElementById('login-password').value;
      const result = Auth.login(user, pass);
      if (result.ok) {
        this.appContainer.innerHTML = '';
        this.renderScreen();
      } else {
        const errEl = document.getElementById('login-error');
        if (errEl) { errEl.textContent = result.msg; errEl.classList.remove('hidden'); }
      }
    };
  }

  // Helper to reorder sections
  moveSection(sectionId, direction) {
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (direction === -1 && el.previousElementSibling) {
      el.parentNode.insertBefore(el, el.previousElementSibling);
    } else if (direction === 1 && el.nextElementSibling) {
      el.parentNode.insertBefore(el.nextElementSibling, el);
    }
  }
}

// Instantiate on load
window.addEventListener('DOMContentLoaded', () => {
  window.app = new ExamSeatingApp();
});
