/**
 * state.js - LocalStorage State Management for Exam Seating Plan
 */

const STORAGE_KEY = 'exam_seating_plan_projects';
const ACTIVE_PROJECT_KEY = 'exam_seating_plan_active_id';

export const DateUtils = {
  // Convert any date string (including YYYY-MM-DD) to DD-MM-YYYY format
  formatToDDMMYYYY(dateStr) {
    if (!dateStr) return this.getTodayDDMMYYYY();
    const str = String(dateStr).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      const parts = str.split('-');
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    if (/^\d{4}\/\d{2}\/\d{2}$/.test(str)) {
      const parts = str.split('/');
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
      const parts = str.split('/');
      return `${parts[0]}-${parts[1]}-${parts[2]}`;
    }
    return str;
  },

  // Returns current date in DD-MM-YYYY
  getTodayDDMMYYYY() {
    const today = new Date();
    const d = String(today.getDate()).padStart(2, '0');
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const y = today.getFullYear();
    return `${d}-${m}-${y}`;
  }
};

export const State = {
  // Load all projects
  getProjects() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        // Initialize with default sample matching user's RSSMB file
        const defaultProjects = [this.createSampleProject()];
        this.saveAllProjects(defaultProjects);
        return defaultProjects;
      }
      const parsed = JSON.parse(data);
      // Auto-migrate any existing date to DD-MM-YYYY format
      if (Array.isArray(parsed)) {
        parsed.forEach(p => {
          if (p.basicInfo && p.basicInfo.date) {
            p.basicInfo.date = DateUtils.formatToDDMMYYYY(p.basicInfo.date);
          }
        });
      }
      return parsed;
    } catch (e) {
      console.error('Error loading projects', e);
      return [];
    }
  },

  // Save all projects
  saveAllProjects(projects) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch (e) {
      console.error('Error saving projects', e);
    }
  },

  // Get single project
  getProject(id) {
    const projects = this.getProjects();
    return projects.find(p => p.id === id) || null;
  },

  // Save or update single project
  saveProject(project) {
    const projects = this.getProjects();
    const index = projects.findIndex(p => p.id === project.id);
    project.updatedAt = new Date().toISOString();
    
    if (index >= 0) {
      projects[index] = project;
    } else {
      projects.unshift(project);
    }
    this.saveAllProjects(projects);
    return project;
  },

  // Delete project
  deleteProject(id) {
    let projects = this.getProjects();
    projects = projects.filter(p => p.id !== id);
    this.saveAllProjects(projects);
    if (this.getActiveProjectId() === id) {
      localStorage.removeItem(ACTIVE_PROJECT_KEY);
    }
    return projects;
  },

  // Active Project ID
  getActiveProjectId() {
    return localStorage.getItem(ACTIVE_PROJECT_KEY);
  },

  setActiveProjectId(id) {
    localStorage.setItem(ACTIVE_PROJECT_KEY, id);
  },

  getActiveProject() {
    const id = this.getActiveProjectId();
    if (!id) return null;
    return this.getProject(id);
  },

  // Create fresh project template
  createNewProject(name, board, customBoardName = '') {
    return {
      id: 'proj_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      name: name.trim() || 'Untitled Exam Project',
      board: board, // 'RPSC' | 'RSSB' | 'ANY OTHER'
      customBoardName: customBoardName,
      status: 'active', // 'active' | 'completed'
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      basicInfo: {
        examName: board === 'RSSB' ? 'IV GRADE' : 'SCHOOL LECTURER (SCHOOL EDU) 2024',
        centerName: 'GANPATI VIDHYA BHAWAN SR.SEC. SCHOOL SHUBHRAMPURA JAIPUR',
        centerCode: '17472',
        date: DateUtils.getTodayDDMMYYYY(),
        shift: 'Morning',
        time: '9:00 AM TO 12:30 PM',
        prapatraNo: '10[1]'
      },
      allocation: {
        startRoll: '1446435',
        endRoll: '1446866',
        rooms6x4: '02, 03, 04, 05, 06, 07, 10, 11, 12','17, 18, 21, 22, 24, 25, 26, 27'
        rooms12x2: '28'
        allocatedRooms: []
      },
      customFloors: ['Ground Floor', 'First Floor', 'Second Floor', 'Third Floor'],
      dlData: {
        selfName: '',
        schoolName: '',
        startDate: '',
        endDate: '',
        role: 'वीक्षक',
        salary: '',
        certDate: '',
        madSankhya: ''
      },
      customStyles: {
        headerFontSize: 15,
        tableFontSize: 13,
        signatureFontSize: 12,
        cellPadding: 3,
        sectionSpacing: 6,
        layoutFormat: 'two-per-page', // 'two-per-page' | 'one-per-page'
        fillDirection: 'column' // 'column' | 'row'
      }
    };
  },

  // Pre-configured sample matching the user's RSSMB docx file
  createSampleProject() {
    const proj = {
      id: 'proj_sample_rssb_2024',
      name: 'RSSMB SITTING PLAN 2024 (Sample)',
      board: 'RSSB',
      customBoardName: 'राजस्थान कर्मचारी चयन बोर्ड , जयपुर',
      status: 'completed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      basicInfo: {
        examName: 'IV GRADE',
        centerName: 'GANPATI VIDHYA BHAWAN SR.SEC. SCHOOL SHUBHRAMPURA JAIPUR',
        centerCode: '17472',
        date: '20-09-2025',
        shift: 'Morning',
        time: '9:00 AM TO 12:30 PM',
        prapatraNo: '10[1]'
      },
      allocation: {
        startRoll: '1446435',
        endRoll: '1446866',
        rooms6x4: '02, 03, 04, 05, 06, 07, 10, 11, 12',
        rooms12x2: '17, 18, 21, 22, 24, 25, 26, 27, 28',
        allocatedRooms: []
      },
      customFloors: ['Ground Floor', 'First Floor', 'Second Floor', 'Third Floor'],
      dlData: {
        selfName: '',
        schoolName: '',
        startDate: '',
        endDate: '',
        role: 'वीक्षक',
        salary: '',
        certDate: '',
        madSankhya: ''
      },
      customStyles: {
        headerFontSize: 15,
        tableFontSize: 13,
        signatureFontSize: 12,
        cellPadding: 6,
        sectionSpacing: 12,
        layoutFormat: 'two-per-page',
        fillDirection: 'column'
      }
    };
    return proj;
  },

  // Export all projects as downloadable JSON backup
  exportBackup() {
    const projects = this.getProjects();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projects, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `exam_sitting_plan_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  },

  // Import projects from uploaded JSON backup
  importBackup(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed)) {
        this.saveAllProjects(parsed);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Import failed', e);
      return false;
    }
  }
};
