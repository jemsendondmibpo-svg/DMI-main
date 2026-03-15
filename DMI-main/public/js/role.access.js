// Role-Based Access Control System
// Digital Minds BPO Services Inc.

// ==============================================
// ROLE DEFINITIONS AND PERMISSIONS
// ==============================================

const ROLES = {
    ADMIN: 'admin',
    IT_OFFICER: 'it-officer',
    HR_OFFICER: 'hr-officer'
};

const PERMISSIONS = {
    [ROLES.ADMIN]: {
        dashboard: { view: true, edit: true, delete: true, create: true },
        inventory: { view: true, edit: true, delete: true, create: true },
        assignments: { view: true, edit: true, delete: true, create: true },
        reports: { view: true, export: true },
        userManagement: { view: true, edit: true, delete: true, create: true },
        settings: { view: true, edit: true }
    },
    [ROLES.IT_OFFICER]: {
        dashboard: { view: true, edit: true, delete: true, create: true },
        inventory: { view: true, edit: true, delete: true, create: true },
        assignments: { view: true, edit: true, delete: true, create: true },
        reports: { view: true, export: true },
        userManagement: { view: false, edit: false, delete: false, create: false },
        settings: { view: true, edit: true }
    },
    [ROLES.HR_OFFICER]: {
        dashboard: { view: true, edit: true, delete: true, create: true },
        inventory: { view: true, edit: false, delete: false, create: false },
        assignments: { view: true, edit: false, delete: false, create: false },
        reports: { view: true, export: true },
        userManagement: { view: false, edit: false, delete: false, create: false },
        settings: { view: true, edit: true }
    }
};

// ==============================================
// USER SESSION MANAGEMENT
// ==============================================

class UserSession {
    static getCurrentRole() {
        return sessionStorage.getItem('userRole') || localStorage.getItem('userRole') || null;
    }

    static setRole(role) {
        sessionStorage.setItem('userRole', role);
        localStorage.setItem('userRole', role);
    }

    static getUserName() {
        return sessionStorage.getItem('userName') || localStorage.getItem('userName') || 'User';
    }

    static setUserName(name) {
        sessionStorage.setItem('userName', name);
        localStorage.setItem('userName', name);
    }

    static clearSession() {
        sessionStorage.clear();
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
    }

    static isLoggedIn() {
        return this.getCurrentRole() !== null;
    }
}

// ==============================================
// PERMISSION CHECKER
// ==============================================

class PermissionChecker {
    static hasPermission(module, action) {
        const role = UserSession.getCurrentRole();
        if (!role || !PERMISSIONS[role]) return false;
        
        const modulePerms = PERMISSIONS[role][module];
        if (!modulePerms) return false;
        
        return modulePerms[action] === true;
    }

    static canView(module) {
        return this.hasPermission(module, 'view');
    }

    static canCreate(module) {
        return this.hasPermission(module, 'create');
    }

    static canEdit(module) {
        return this.hasPermission(module, 'edit');
    }

    static canDelete(module) {
        return this.hasPermission(module, 'delete');
    }

    static canExport(module) {
        return this.hasPermission(module, 'export');
    }

    static isViewOnly(module) {
        return this.canView(module) && !this.canCreate(module) && !this.canEdit(module) && !this.canDelete(module);
    }
}

// ==============================================
// UI CONTROLLER
// ==============================================

class UIController {
    static applyRoleBasedUI() {
        const role = UserSession.getCurrentRole();
        
        // Update role badge
        this.updateRoleBadge(role);
        
        // Update user avatar
        this.updateUserAvatar(role);
        
        // Update navigation links
        this.updateNavigationLinks(role);
        
        // Apply module-specific permissions
        this.applyModulePermissions(role);
    }

    static updateRoleBadge(role) {
        const badgeContainer = document.querySelector('.role-badge-container');
        if (!badgeContainer) return;

        const badges = {
            [ROLES.ADMIN]: {
                class: 'role-badge-admin',
                icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',
                label: 'Administrator'
            },
            [ROLES.IT_OFFICER]: {
                class: 'role-badge-it',
                icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>',
                label: 'IT Officer'
            },
            [ROLES.HR_OFFICER]: {
                class: 'role-badge-hr',
                icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
                label: 'HR Officer'
            }
        };

        const badge = badges[role];
        if (badge) {
            badgeContainer.innerHTML = `
                <div class="role-badge ${badge.class}">
                    ${badge.icon}
                    <span>${badge.label}</span>
                </div>
            `;
        }
    }

    static updateUserAvatar(role) {
        const userAvatar = document.querySelector('.user-avatar');
        if (!userAvatar) return;

        userAvatar.classList.remove('user-avatar-admin', 'user-avatar-it', 'user-avatar-hr');
        
        const avatarClasses = {
            [ROLES.ADMIN]: 'user-avatar-admin',
            [ROLES.IT_OFFICER]: 'user-avatar-it',
            [ROLES.HR_OFFICER]: 'user-avatar-hr'
        };

        if (avatarClasses[role]) {
            userAvatar.classList.add(avatarClasses[role]);
        }

        // Update user name
        const userName = document.querySelector('.user-name');
        if (userName) {
            userName.textContent = UserSession.getUserName();
        }
    }

    static updateNavigationLinks(role) {
        const currentPage = window.location.pathname.split('/').pop();
        const navLinks = document.querySelectorAll('.nav-item');

        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            
            // Update links to point to role-specific pages
            if (href && !href.includes(role)) {
                if (href.includes('dashboard.html')) {
                    link.setAttribute('href', `dashboard-${role}.html`);
                } else if (href.includes('inventory.html')) {
                    link.setAttribute('href', `inventory-${role}.html`);
                } else if (href.includes('assignments.html')) {
                    link.setAttribute('href', `assignments-${role}.html`);
                } else if (href.includes('reports.html')) {
                    link.setAttribute('href', `reports-${role}.html`);
                } else if (href.includes('settings.html')) {
                    link.setAttribute('href', `settings-${role}.html`);
                } else if (href.includes('user-management.html')) {
                    if (role === ROLES.ADMIN) {
                        link.setAttribute('href', `user-management-${role}.html`);
                    } else {
                        link.style.display = 'none';
                    }
                }
            }

            // Hide User Management for non-admins
            if (href && href.includes('user-management') && role !== ROLES.ADMIN) {
                link.style.display = 'none';
            }
        });
    }

    static applyModulePermissions(role) {
        const currentPage = window.location.pathname.split('/').pop();
        
        // Detect current module
        let currentModule = null;
        if (currentPage.includes('inventory')) currentModule = 'inventory';
        else if (currentPage.includes('assignments')) currentModule = 'assignments';
        else if (currentPage.includes('reports')) currentModule = 'reports';
        else if (currentPage.includes('settings')) currentModule = 'settings';
        else if (currentPage.includes('user-management')) currentModule = 'userManagement';

        if (!currentModule) return;

        // Apply view-only mode if needed
        if (PermissionChecker.isViewOnly(currentModule)) {
            this.enableViewOnlyMode(currentModule);
        }

        // Hide/show buttons based on permissions
        this.controlCRUDButtons(currentModule);
    }

    static enableViewOnlyMode(module) {
        const mainContent = document.querySelector('.main-content');
        if (!mainContent) return;

        mainContent.classList.add('view-only-mode');

        // Add view-only banner
        const banner = document.createElement('div');
        banner.className = 'view-only-banner';
        banner.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
            </svg>
            <div class="view-only-banner-content">
                <h4>View-Only Mode</h4>
                <p>You can view all data but cannot create, edit, or delete records. Contact an IT Officer or Administrator to make changes.</p>
            </div>
        `;

        const contentHeader = mainContent.querySelector('.content-header') || mainContent.firstElementChild;
        if (contentHeader) {
            contentHeader.parentNode.insertBefore(banner, contentHeader.nextSibling);
        }
    }

    static controlCRUDButtons(module) {
        // Hide Add/Create buttons if no create permission
        if (!PermissionChecker.canCreate(module)) {
            document.querySelectorAll('.add-btn, .create-btn, .new-btn').forEach(btn => {
                btn.style.display = 'none';
            });
        }

        // Hide Edit buttons if no edit permission
        if (!PermissionChecker.canEdit(module)) {
            document.querySelectorAll('.edit-btn, .action-btn-edit, [data-action="edit"]').forEach(btn => {
                btn.style.display = 'none';
            });
        }

        // Hide Delete buttons if no delete permission
        if (!PermissionChecker.canDelete(module)) {
            document.querySelectorAll('.delete-btn, .action-btn-delete, [data-action="delete"]').forEach(btn => {
                btn.style.display = 'none';
            });
        }

        // Keep export buttons visible if export permission exists
        if (PermissionChecker.canExport(module)) {
            document.querySelectorAll('.export-btn, [data-action="export"]').forEach(btn => {
                btn.style.display = '';
            });
        }
    }

    static showAccessDenied(message = 'You do not have permission to perform this action.') {
        alert(message);
    }
}